import { describe, expect, it } from "vitest";
import { generateCombinedVCard, generateVCard } from "./vcard";
import { importVCardFile, parseVCardText, VCardImportError } from "./vcardImport";
import type { Contact } from "../../types/contact";

describe("vCard import", () => {
  it("imports all generated common fields and preserves each original card block", () => {
    const source: Contact = {
      id: "fictional", firstName: { original: "Zoë" }, middleName: { original: "M." }, lastName: { original: "Example" },
      emails: [{ original: "zoe@example.test", label: "work" }, { original: "z@example.test", label: "home" }],
      phones: [{ original: "+1 555 010 0200", label: "mobile" }, { original: "555-0101", label: "home" }],
      organization: { original: "Example, Inc." }, jobTitle: { original: "Director; Research" },
      address: { original: "12 Sample St; Suite 4, North" }, website: { original: "https://example.test/a,b" },
      notes: { original: "First line\nSecond line" },
    };
    const text = generateVCard(source);
    const result = parseVCardText(text);
    expect(result.issues).toEqual([]);
    expect(result.contacts).toHaveLength(1);
    expect(result.contacts[0].sourceText).toBe(text.trimEnd());
    const imported = result.contacts[0].contact;
    expect(imported.firstName?.original).toBe("Zoë");
    expect(imported.middleName?.original).toBe("M.");
    expect(imported.lastName?.original).toBe("Example");
    expect(imported.emails.map(({ original, label }) => [original, label])).toEqual([["zoe@example.test", "work"], ["z@example.test", "home"]]);
    expect(imported.phones.map(({ original, label }) => [original, label])).toEqual([["+1 555 010 0200", "mobile"], ["555-0101", "home"]]);
    expect(imported.organization?.original).toBe("Example, Inc.");
    expect(imported.jobTitle?.original).toBe("Director; Research");
    expect(imported.address?.original).toBe("12 Sample St; Suite 4, North");
    expect(imported.website?.original).toBe("https://example.test/a,b");
    expect(imported.notes?.original).toBe("First line\nSecond line");
    expect(imported.emails[0].normalized).toBe("zoe@example.test");
  });

  it("accepts 2.1 quoted-printable, 3.0, and 4.0 URI phone values", () => {
    const result = parseVCardText([
      "BEGIN:VCARD\nVERSION:2.1\nN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:Example;Zo=C3=AB;;;\nFN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:Zo=C3=AB Example\nEMAIL;INTERNET:zoe@example.test\nEND:VCARD",
      "BEGIN:VCARD\nVERSION:3.0\nFN:Lee Example\nEND:VCARD",
      "BEGIN:VCARD\nVERSION:4.0\nFN:Sam Example\nTEL;TYPE=cell:tel:+15550102\nEND:VCARD",
    ].join("\r\n"));
    expect(result.contacts).toHaveLength(3);
    expect(result.contacts[0].contact.displayName?.original).toBe("Zoë Example");
    expect(result.contacts[0].contact.firstName?.original).toBe("Zoë");
    expect(result.contacts[1].contact.displayName?.original).toBe("Lee Example");
    expect(result.contacts[2].contact.phones[0]).toMatchObject({ original: "+15550102", label: "cell" });
  });

  it("unfolds lines and retains malformed and unsupported field diagnostics while importing good cards", () => {
    const result = parseVCardText([
      "BEGIN:VCARD\nVERSION:3.0\nFN:Long Contact\nNOTE:hello\n world\nX-CUSTOM:kept nowhere\nEMAIL;CHARSET=made-up:a@example.test\nEND:VCARD",
      "BEGIN:VCARD\nVERSION:9.9\nFN:Unsupported\nEND:VCARD",
      "BEGIN:VCARD\nVERSION:3.0\nFN:Missing End",
    ].join("\n"));
    expect(result.contacts).toHaveLength(1);
    expect(result.contacts[0].contact.notes?.original).toBe("helloworld");
    expect(result.issues.map((issue) => issue.kind)).toEqual(expect.arrayContaining(["skipped-field", "unsupported-encoding", "malformed-record"]));
  });

  it("imports combined exports once per contact and recovers a malformed sibling", () => {
    const first: Contact = { id: "a", displayName: { original: "Ada Example" }, emails: [], phones: [] };
    const second: Contact = { id: "b", displayName: { original: "Lee Example" }, emails: [], phones: [] };
    const combined = generateCombinedVCard([first, second]);
    const result = parseVCardText(combined.replace("END:VCARD\r\nBEGIN:VCARD", "END:VCARD\r\nBEGIN:VCARD\nVERSION:8.0\nEND:VCARD\r\nBEGIN:VCARD"));
    expect(result.contacts.map((entry) => entry.contact.displayName?.original)).toEqual(["Ada Example", "Lee Example"]);
    expect(result.issues).toHaveLength(1);
  });

  it("reads UTF-16 local files and enforces the existing size limit", async () => {
    const text = "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Unicode Contact\r\nEND:VCARD\r\n";
    const encoded = new TextEncoder().encode(text);
    const bytes = new Uint8Array(2 + encoded.length * 2);
    bytes.set([0xff, 0xfe]);
    encoded.forEach((byte, index) => { bytes[2 + index * 2] = byte; });
    const file = new File([bytes], "contacts.vcf");
    expect((await importVCardFile(file)).contacts[0].contact.displayName?.original).toBe("Unicode Contact");
    const tooLarge = { name: "large.vcf", size: 10 * 1024 * 1024 + 1 } as File;
    await expect(importVCardFile(tooLarge)).rejects.toThrow(VCardImportError);
  });
});
