import { describe, expect, it } from "vitest";
import { compareContacts } from "./contact/compare";
import type { Contact } from "../types/contact";
import { normalizeEmail, normalizePhone } from "./contact/normalize";
import { MAX_VCARD_CONTACTS, parseVCardText } from "./contact/vcardImport";
import { MAX_IMPORT_ROWS, parseCsvText } from "./formatter/tableFiles";

const measuredRows = [10_000, MAX_IMPORT_ROWS - 1] as const;

function makeFictionalContacts(count: number): Contact[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `fictional-${index}`,
    displayName: { original: `Contact ${index}` },
    emails: [{ original: `contact-${index}@example.test` }],
    phones: [],
  }));
}

describe("v0.9 synthetic performance audit", () => {
  it("imports and normalizes representative and near-limit fictional rows", () => {
    const csv = ["Name,Email", ...Array.from({ length: MAX_IMPORT_ROWS - 1 }, (_, index) => `Contact ${index},contact-${index}@example.test`)].join("\n");
    const importStart = performance.now();
    const imported = parseCsvText(csv, "fictional-performance.csv");
    const importMs = performance.now() - importStart;
    expect(imported.rows).toHaveLength(MAX_IMPORT_ROWS - 1);

    const vcardText = Array.from({ length: MAX_VCARD_CONTACTS }, (_, index) =>
      `BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Contact ${index}\r\nEMAIL:contact-${index}@example.test\r\nEND:VCARD\r\n`,
    ).join("");
    const vcardImportStart = performance.now();
    const importedVcards = parseVCardText(vcardText);
    const vcardImportMs = performance.now() - vcardImportStart;
    expect(importedVcards.contacts).toHaveLength(MAX_VCARD_CONTACTS);

    const normalizationTimings: number[] = [];
    for (const count of measuredRows) {
      const normalizeStart = performance.now();
      for (let index = 0; index < count; index++) {
        normalizeEmail(` Contact-${index}@EXAMPLE.TEST `);
        normalizePhone(`+1 (555) 000-${String(index).padStart(4, "0")} ext 09`);
      }
      normalizationTimings.push(performance.now() - normalizeStart);
    }

    const comparisonTimings = measuredRows.map((count) => {
      const existing = makeFictionalContacts(count);
      const incoming = makeFictionalContacts(count);
      const compareStart = performance.now();
      const results = compareContacts(existing, incoming);
      const elapsed = performance.now() - compareStart;
      expect(results).toHaveLength(count);
      expect(results.every((result) => result.classification === "existing")).toBe(true);
      return elapsed;
    });

    console.info(JSON.stringify({
      audit: "fictional-dataset-performance-ms",
      csvImport: { rows: imported.rows.length, elapsed: Number(importMs.toFixed(1)) },
      vcardImport: { contacts: importedVcards.contacts.length, elapsed: Number(vcardImportMs.toFixed(1)) },
      normalization: measuredRows.map((rows, index) => ({ records: rows, elapsed: Number(normalizationTimings[index].toFixed(1)) })),
      comparison: measuredRows.map((contacts, index) => ({ existing: contacts, incoming: contacts, elapsed: Number(comparisonTimings[index].toFixed(1)) })),
    }));
  }, 60_000);
});
