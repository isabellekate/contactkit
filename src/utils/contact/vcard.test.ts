import { afterEach, describe, expect, it, vi } from "vitest";
import type { Contact, ContactValue } from "../../types/contact";
import { downloadCombinedVCard, downloadVCard, generateCombinedVCard, generateVCard, getVCardFilename, VCardGenerationError } from "./vcard";

const value = (original: string, label?: string): ContactValue => ({ original, ...(label ? { label } : {}) });
const card: Contact = {
  id: "fixture-card",
  firstName: value("Zoë"), middleName: value("M."), lastName: value("Example"),
  emails: [value("zoe@example.test", "work"), value("z@example.test", "home")],
  phones: [value("+1 555 010 0200", "mobile"), value("555-0101", "desk")],
  organization: value("Example, Inc."), jobTitle: value("Director; Research"),
  address: value("12 Sample St; Suite 4, North"), website: value("https://example.test/a,b"),
  notes: value("First line\nSecond line"),
};

describe("vCard 3.0 generation", () => {
  it("serializes all supported fields, repeated values, and labels", () => {
    const output = generateVCard(card);
    expect(output).toContain("VERSION:3.0\r\n");
    expect(output).toContain("N:Example;Zoë;M.;;\r\n");
    expect(output).toContain("FN:Zoë M. Example\r\n");
    expect(output).toContain("EMAIL;TYPE=work:zoe@example.test\r\nEMAIL;TYPE=home:z@example.test\r\n");
    expect(output).toContain("TEL;TYPE=mobile:+1 555 010 0200\r\nTEL;TYPE=desk:555-0101\r\n");
    expect(output).toContain("ORG:Example\\, Inc.\r\nTITLE:Director\\; Research\r\n");
    expect(output).toContain("ADR:;;12 Sample St\\; Suite 4\\, North;;;;\r\n");
    expect(output).toContain("URL:https://example.test/a\\,b\r\n");
    expect(output).toContain("NOTE:First line\\nSecond line\r\n");
    expect(output.endsWith("END:VCARD\r\n")).toBe(true);
    expect(output).not.toMatch(/(?<!\r)\n/);
  });

  it("escapes injected properties and omits unsafe labels", () => {
    const malicious: Contact = {
      id: "injection", firstName: value("A\r\nBEGIN:VCARD\nTEL:555"), emails: [value("safe@example.test", "work\r\nTEL:attacker")], phones: [],
      notes: value("memo\r\nX-ATTACK:yes"),
    };
    const output = generateVCard(malicious);
    expect(output).toContain("N:;A\\nBEGIN:VCARD\\nTEL:555;;;\r\n");
    expect(output).toContain("EMAIL:safe@example.test\r\n");
    expect(output).toContain("NOTE:memo\\nX-ATTACK:yes\r\n");
    expect(output.match(/^TEL:/gm)).toBeNull();
    expect(output.match(/^BEGIN:VCARD$/gm)).toHaveLength(1);
  });

  it("folds long Unicode lines at no more than 75 UTF-8 octets", () => {
    const output = generateVCard({ id: "long", firstName: value("界".repeat(40)), emails: [], phones: [] });
    for (const line of output.split("\r\n").slice(0, -1)) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
    expect(output).toContain("\r\n ");
    expect(output.replace(/\r\n /g, "")).toContain("界".repeat(40));
  });

  it("generates combined cards once each and rejects empty or malformed input", () => {
    const output = generateCombinedVCard([card, { ...card, id: "fixture-second" }]);
    expect(output.match(/^BEGIN:VCARD$/gm)).toHaveLength(2);
    expect(output.match(/^END:VCARD$/gm)).toHaveLength(2);
    expect(() => generateCombinedVCard([])).toThrow(VCardGenerationError);
    expect(() => generateVCard({ ...card, emails: [value("bad@@example.test")] })).toThrowError(VCardGenerationError);
    expect(() => generateVCard({ ...card, emails: null as unknown as Contact["emails"] })).toThrowError("malformed");
    expect(() => generateVCard({ ...card, emails: [null] as unknown as Contact["emails"] })).toThrowError("malformed");
    try {
      generateVCard({ ...card, phones: [value("555;ext=bad")] });
    } catch (error) {
      expect(error).toBeInstanceOf(VCardGenerationError);
      expect((error as VCardGenerationError).validationErrors[0].field).toBe("phones");
    }
  });

  it("preserves source contact data and creates safe filenames", () => {
    const source = structuredClone(card);
    const before = structuredClone(source);
    generateVCard(source);
    expect(source).toEqual(before);
    expect(getVCardFilename({ ...card, displayName: value("../Zoë: Example? ") })).toBe(".._Zoë_ Example_.vcf");
    expect(getVCardFilename({ ...card, displayName: value("CON") })).toBe("_CON.vcf");
    expect(getVCardFilename({ ...card, displayName: value("   ") })).toBe("Zoë M. Example.vcf");
  });

  it("downloads generated files through browser object URLs", () => {
    const click = vi.fn();
    const anchor = { href: "", download: "", hidden: false, click, remove: vi.fn() };
    const append = vi.fn();
    vi.stubGlobal("document", { createElement: vi.fn(() => anchor), body: { append } });
    const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    downloadVCard(card, "Zoë: Card");
    downloadCombinedVCard([card]);
    expect(create).toHaveBeenCalledTimes(2);
    expect(revoke).toHaveBeenCalledTimes(2);
    expect(click).toHaveBeenCalledTimes(2);
    expect(anchor.download).toBe("contacts.vcf");
    click.mockRestore(); create.mockRestore(); revoke.mockRestore();
  });
});

afterEach(() => vi.unstubAllGlobals());
