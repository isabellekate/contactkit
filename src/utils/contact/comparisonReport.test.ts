import { describe, expect, it } from "vitest";
import type { Contact } from "../../types/contact";
import { parseCsvText } from "../formatter/tableFiles";
import type { ContactComparison } from "./compare";
import { buildComparisonCsvReport } from "./comparisonReport";

const result = (id: string, classification: ContactComparison["classification"], matchedContactIds: string[] = []): ContactComparison => ({
  incomingContactId: id, classification, matchedContactIds, reasons: [`Reason for ${id}`],
});
const contact = (id: string, firstName: string, email = ""): Contact => ({ id, firstName: { original: firstName }, emails: email ? [{ original: email }] : [], phones: [], notes: { original: "A note" } });

describe("comparison CSV report", () => {
  it("includes all incoming contacts, classifications, match evidence, duplicate and selection status", () => {
    const incoming = new Map([["one", contact("one", "Edited", "edited@example.test")], ["two", contact("two", "Other")]]);
    const existing = new Map([["old", contact("old", "Old contact", "old@example.test")]]);
    const csv = buildComparisonCsvReport([result("one", "existing", ["old"]), result("two", "new")], incoming, existing, new Set(["two"]), new Set(["two"]), new Set(["two"]));
    const rows = parseCsvText(csv).rows;
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain("Edited");
    expect(rows[0]).toContain("existing");
    expect(rows[0].join(" ")).toContain("old@example.test");
    expect(rows[1]).toContain("new");
    expect(rows[1]).toContain("Yes");
    expect(rows[1]).toContain("Selected and eligible");
  });

  it("uses formula protected CSV serialization for edited contact and match text", () => {
    const incoming = new Map([["new", contact("new", "=HYPERLINK(\"x\")")]]);
    const existing = new Map<string, Contact>();
    const csv = buildComparisonCsvReport([result("new", "new")], incoming, existing, new Set(), new Set(), new Set());
    expect(csv).toContain("'=HYPERLINK");
    expect(parseCsvText(csv).rows[0][1]).toContain("'=HYPERLINK");
  });
});
