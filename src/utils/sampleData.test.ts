import { describe, expect, it } from "vitest";
import { processEmailList } from "./formatter/emailFormatter";
import { compareSampleData, comparisonIncomingContacts, contactCardContacts, emailSampleEntries, validContactCardContacts } from "./sampleData";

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
});
