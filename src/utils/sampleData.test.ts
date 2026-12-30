import { describe, expect, it } from "vitest";
import { processEmailList } from "./formatter/emailFormatter";
import { compareContacts } from "./contact/compare";
import { validateContact } from "./contact/contact";
import { contactFromMappedColumns, validateCard } from "./contact/cardGenerator";
import { contactFromMappedRow } from "./contact/cardGenerator";
import { compareSampleData, comparisonExistingContacts, comparisonIncomingContacts, comparisonIncomingHeaders, comparisonIncomingRows, contactCardCsv, contactCardHeaders, contactCardMapping, contactCardRows, contactCardContacts, emailSampleEntries, validContactCardContacts, sampleXlsx } from "./sampleData";
import { exportCsv, importCsvFile, importXlsxFile } from "./formatter/tableFiles";

const file = (name: string, content: string | Uint8Array) => {
  if (typeof content === "string") return new File([content], name);
  const buffer = new ArrayBuffer(content.byteLength);
  new Uint8Array(buffer).set(content);
  return new File([buffer], name);
};

async function importSample(format: "csv" | "xlsx", headers: string[], rows: string[][]) {
  return format === "csv"
    ? importCsvFile(file("sample.csv", exportCsv(headers, rows)))
    : importXlsxFile(file("sample.xlsx", await sampleXlsx(headers, rows)));
}

describe("fictional sample datasets", () => {
  it("keeps the email sample at 15 entries and exercises validation and duplicates", () => {
    const result = processEmailList(emailSampleEntries.join("\n"));
    expect(result.statistics).toMatchObject({ total: 15, valid: 10, invalid: 4, empty: 1, duplicates: 2 });
  });

  it("builds eight contact cards with multiple fields and one invalid contact", () => {
    expect(contactCardContacts).toHaveLength(8);
    expect(contactCardContacts[0].emails).toHaveLength(2);
    expect(contactCardContacts[0].phones).toHaveLength(2);
    expect(validContactCardContacts).toHaveLength(7);
  });

  it("runs the comparison sample through comparison logic and covers all five outcomes", () => {
    expect(comparisonIncomingContacts).toHaveLength(12);
    const results = compareSampleData();
    expect(Object.fromEntries(["existing", "new", "possible-match", "conflict", "invalid"].map((kind) => [kind, results.filter((result) => result.classification === kind).length])))
      .toEqual({ existing: 2, new: 5, "possible-match": 3, conflict: 1, invalid: 1 });
    expect(results[8].classification).toBe("new");
    expect(results[9].classification).toBe("possible-match");
    expect(results[9].reasons.some((reason) => reason.startsWith("Incoming contact repeats an identifier"))).toBe(true);
  });

  it.each(["csv", "xlsx"] as const)("round trips the downloadable comparison %s through import, validation, and comparison", async (format) => {
    const imported = await importSample(format, comparisonIncomingHeaders, comparisonIncomingRows);
    const contacts = imported.rows.map((row, index) => contactFromMappedRow({
      firstName: row[0], lastName: row[1], email: row[2], phone: row[3],
    }, `roundtrip-${index + 1}`));

    expect(contacts).toHaveLength(12);
    expect(contacts[0].phones[0]).toMatchObject({ original: "'+1 202-555-0121" });
    expect(validateContact(contacts[0]).errors).toEqual([]);
    const results = compareContacts(comparisonExistingContacts, contacts);
    expect(Object.fromEntries(["existing", "new", "possible-match", "conflict", "invalid"].map((kind) => [kind, results.filter((result) => result.classification === kind).length])))
      .toEqual({ existing: 2, new: 5, "possible-match": 3, conflict: 1, invalid: 1 });
  });

  it.each(["csv", "xlsx"] as const)("round trips downloadable Contact Cards %s and preserves protected phone originals", async (format) => {
    const imported = format === "csv"
      ? await importCsvFile(file("cards.csv", contactCardCsv()))
      : await importXlsxFile(file("cards.xlsx", await sampleXlsx(contactCardHeaders, contactCardRows)));
    const contacts = imported.rows.map((row, index) => contactFromMappedColumns(row, imported.headers, contactCardMapping, `roundtrip-card-${index + 1}`));
    expect(contacts).toHaveLength(8);
    expect(contacts[0].phones[0].original).toBe("'+1 202-555-0101");
    expect(contacts.filter((contact) => validateCard(contact).valid)).toHaveLength(7);
  });

  it.each(["csv", "xlsx"] as const)("round trips the Email Formatter %s sample through its import utility", async (format) => {
    const headers = ["Email"];
    const imported = await importSample(format, headers, emailSampleEntries.map((email) => [email]));
    const result = processEmailList(imported.rows.map((row) => row[0]).join("\n"));
    expect(result.statistics).toMatchObject(format === "csv"
      ? { total: 14, valid: 10, invalid: 4, empty: 0, duplicates: 2 }
      : { total: 15, valid: 10, invalid: 4, empty: 1, duplicates: 2 });
  });
});
