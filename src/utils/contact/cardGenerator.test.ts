import { describe, expect, it } from "vitest";
import { unzipSync, strFromU8 } from "fflate";
import { parseCsvText } from "../formatter/tableFiles";
import { contactFromMappedColumns, contactFromMappedRow, generateVCardZip, guessCardMapping, paginateContacts, replaceContactById, uniqueVCardFilenames, validateCard } from "./cardGenerator";
import { generateVCard } from "./vcard";

describe("contact card generation", () => {
  it("maps fictional CSV values and retains source text", () => {
    const parsed = parseCsvText("Full Name,Email address,Mobile,Company\nAda Example,ada@example.test,555-0100,Sample Co");
    const mapping = guessCardMapping(parsed.headers);
    const mapped = Object.fromEntries(Object.entries(mapping).filter(([, i]) => typeof i === "number").map(([key, i]) => [key, parsed.rows[0][i as number]])) as Record<string, string>;
    const contact = contactFromMappedRow(mapped, "row-1");
    expect(contact.firstName?.original).toBeUndefined();
    expect(contact.emails[0].original).toBe("ada@example.test");
    expect(generateVCard(contact)).toContain("ORG:Sample Co\r\n");
  });

  it("validates imported email, phone and spreadsheet errors, counts them, and excludes them from exports", async () => {
    const parsed = parseCsvText("Name,Email,Phone\nGood,ada@example.test,555-0100\nBad email,bad@@example.test,5550101\nBad phone,lee@example.test,123abc\nCell error,#ERROR!,555-0102\nPhone error,sam@example.test,#VALUE!");
    const mapping = guessCardMapping(parsed.headers);
    const contacts = parsed.rows.map((row, index) => contactFromMappedRow(Object.fromEntries(Object.entries(mapping).filter(([, i]) => typeof i === "number").map(([key, i]) => [key, row[i as number]])), `row-${index}`));
    const statuses = contacts.map(validateCard);
    expect(statuses.filter((result) => result.valid)).toHaveLength(1);
    expect(statuses.filter((result) => !result.valid)).toHaveLength(4);
    expect(statuses[1].errors.join(" ")).toMatch(/exactly one @/);
    expect(statuses[2].errors.join(" ")).toMatch(/unsupported characters/);
    expect(statuses[3].errors.join(" ")).toMatch(/spreadsheet error cell/);
    expect(statuses[4].errors.join(" ")).toMatch(/spreadsheet error cell/);
    const downloadable = contacts.filter((_, index) => statuses[index].valid);
    const zip = unzipSync(await generateVCardZip(downloadable));
    expect(Object.keys(zip)).toHaveLength(1);
    expect(Object.values(zip).map((bytes) => strFromU8(bytes)).join(" ")).toContain("ada@example.test");
    expect(Object.values(zip).map((bytes) => strFromU8(bytes)).join(" ")).not.toMatch(/bad@@|123abc|#ERROR|#VALUE/);
  });

  it("identifies empty contacts", () => {
    expect(validateCard({ id: "empty", emails: [], phones: [] }).valid).toBe(false);
  });

  it("maps multiple labeled contact columns while preserving legacy email and phone keys", () => {
    const headers = ["Work Email", "Personal Email", "Mobile Phone", "Home Phone"];
    const row = ["ada@work.test", "ada@home.test", "555-0100", "555-0101"];
    const legacy = contactFromMappedRow({ email: row[0], phone: row[2] }, "legacy");
    expect(legacy.emails).toHaveLength(1);
    const mapped = contactFromMappedColumns(row, headers, { ...guessCardMapping(headers), emails: [0, 1], phones: [2, 3] }, "multi");
    expect(mapped.emails.map((value) => [value.original, value.label])).toEqual([[row[0], headers[0]], [row[1], headers[1]]]);
    expect(mapped.phones).toHaveLength(2);
    expect(validateCard(mapped).valid).toBe(true);
  });

  it("paginates all contacts and replaces an edited contact by id", () => {
    const contacts = Array.from({ length: 61 }, (_, i) => ({ id: String(i), displayName: { original: `Person ${i}` }, emails: [], phones: [] }));
    expect(paginateContacts(contacts, 1)).toHaveLength(25);
    expect(paginateContacts(contacts, 3)).toHaveLength(11);
    expect(paginateContacts(contacts, 3)[0].id).toBe("50");
    const updated = { ...contacts[0], emails: [{ original: "fixed@example.test" }] };
    expect(replaceContactById(contacts, updated)[0].emails[0].original).toBe("fixed@example.test");
  });

  it("creates distinct sanitized archive paths for repeated unsafe names", () => {
    const contacts = ["../Ada/Example", "../Ada/Example"].map((name, index) => ({ id: String(index), displayName: { original: name }, emails: [], phones: [] }));
    expect(uniqueVCardFilenames(contacts)).toEqual([".._Ada_Example.vcf", ".._Ada_Example (2).vcf"]);
  });

  it("packages one VCF per contact and reports progress", async () => {
    const contacts = ["Ada Example", "Lee Example"].map((name, index) => ({ id: String(index), displayName: { original: name }, emails: [{ original: `${index}@example.test` }], phones: [] }));
    const progress: number[] = [];
    const bytes = await generateVCardZip(contacts, (done) => progress.push(done));
    const files = unzipSync(bytes);
    expect(Object.keys(files).sort()).toEqual(["Ada Example.vcf", "Lee Example.vcf"]);
    expect(strFromU8(files["Ada Example.vcf"])).toContain("EMAIL:0@example.test");
    expect(progress).toEqual([2]);
  });
});
