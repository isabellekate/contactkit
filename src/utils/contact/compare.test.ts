import { describe, expect, it } from "vitest";
import type { Contact, ContactValue } from "../../types/contact";
import { compareContacts } from "./compare";

const v = (original: string): ContactValue => ({ original });
const contact = (id: string, fields: Partial<Pick<Contact, "firstName" | "lastName" | "displayName" | "emails" | "phones">> = {}): Contact => ({ id, emails: [], phones: [], ...fields });
const result = (existing: Contact[], incoming: Contact[]) => compareContacts(existing, incoming);

describe("compareContacts", () => {
  it("classifies exact identifiers as existing and returns IDs and readable reasons", () => {
    const out = result([contact("old-1", { firstName: v("Mina"), lastName: v("Example"), emails: [v("mina@EXAMPLE.test")] })], [contact("new-1", { firstName: v("Mina"), lastName: v("Example"), emails: [v("mina@example.test")] })]);
    expect(out[0]).toMatchObject({ classification: "existing", matchedContactIds: ["old-1"] });
    expect(out[0].reasons.join(" ")).toContain("Email mina@example.test matches");
  });

  it("classifies records without identifiers or credible name candidates as new", () => {
    expect(result([], [contact("in", { firstName: v("Nora"), lastName: v("Sample") })])[0].classification).toBe("new");
  });

  it("marks matching names and case-insensitive email candidates as possible matches", () => {
    const existing = [contact("name-match", { firstName: v("Nora"), lastName: v("Sample") }), contact("case-match", { emails: [v("Nora@example.test")] })];
    const out = result(existing, [contact("name-in", { firstName: v("nora"), lastName: v("sample") }), contact("case-in", { emails: [v("nora@example.test")] })]);
    expect(out.map(({ classification }) => classification)).toEqual(["possible-match", "possible-match"]);
    expect(out[1].matchedContactIds).toEqual(["case-match"]);
    expect(out[1].reasons.join(" ")).toContain("differs only by letter case");
  });

  it("marks local and international phone variants as possible without adding a country code", () => {
    const out = result([contact("intl", { phones: [v("+1 (415) 555-2671")] })], [contact("local", { phones: [v("415-555-2671")] })]);
    expect(out[0].classification).toBe("possible-match");
    expect(out[0].matchedContactIds).toEqual(["intl"]);
    expect(out[0].reasons.join(" ")).toContain("local/international variant");
  });

  it("returns conflict when identifiers point to separate existing contacts", () => {
    const existing = [contact("email-owner", { emails: [v("shared@example.test")] }), contact("phone-owner", { phones: [v("+1 415 555 0100")] })];
    const out = result(existing, [contact("incoming", { emails: [v("shared@example.test")], phones: [v("+1 (415) 555-0100")] })])[0];
    expect(out.classification).toBe("conflict");
    expect(out.matchedContactIds).toEqual(["email-owner", "phone-owner"]);
    expect(out.reasons.join(" ")).toContain("different existing contacts");
  });

  it("returns conflict when an exact identifier has conflicting name evidence", () => {
    const out = result([contact("old", { firstName: v("Rae"), lastName: v("Other"), emails: [v("rae@example.test")] })], [contact("incoming", { firstName: v("Rae"), lastName: v("Person"), emails: [v("rae@example.test")] })])[0];
    expect(out.classification).toBe("conflict");
    expect(out.reasons.join(" ")).toContain("conflicting name information");
  });

  it("reports all matching candidates when an identifier is duplicated in the existing dataset", () => {
    const out = result([contact("old-a", { emails: [v("dupe@example.test")] }), contact("old-b", { emails: [v("dupe@example.test")] })], [contact("incoming", { emails: [v("dupe@example.test")] })])[0];
    expect(out.classification).toBe("conflict");
    expect(out.matchedContactIds).toEqual(["old-a", "old-b"]);
  });

  it("keeps duplicates within incoming data separate and identifies the prior record", () => {
    const out = result([], [contact("first", { emails: [v("same@example.test")] }), contact("second", { emails: [v("same@example.test")] })]);
    expect(out.map(({ classification }) => classification)).toEqual(["new", "possible-match"]);
    expect(out[1].matchedContactIds).toEqual(["first"]);
    expect(out[1].reasons.join(" ")).toContain("repeats an identifier");
    const caseVariant = result([], [contact("first", { emails: [v("Same@example.test")] }), contact("second", { emails: [v("same@example.test")] })]);
    expect(caseVariant[1].classification).toBe("possible-match");
    expect(caseVariant[1].matchedContactIds).toEqual(["first"]);
  });

  it("supports multiple emails, phones, and candidates, and handles empty datasets", () => {
    const existing = [contact("one", { emails: [v("a@example.test"), v("b@example.test")] }), contact("two", { phones: [v("+1 415 555 0200"), v("+1 415 555 0300")] })];
    const out = result(existing, [contact("multi", { emails: [v("b@example.test")], phones: [v("+1 (415) 555-0200"), v("+1 (415) 555-0300")] })]);
    expect(out[0].classification).toBe("conflict");
    expect(out[0].matchedContactIds).toEqual(["one", "two"]);
    expect(result([], [])[0]).toBeUndefined();
    expect(result([], [contact("only", { firstName: v("Lee") })])[0].classification).toBe("new");
  });

  it("marks invalid and empty contacts invalid", () => {
    const out = result([], [contact("bad", { emails: [v("not-an-email")] }), contact("empty")]);
    expect(out.map(({ classification }) => classification)).toEqual(["invalid", "invalid"]);
    expect(out[0].reasons[0]).toContain("@");
  });

  it("classifies spreadsheet error-cell values as invalid", () => {
    const out = result([], [contact("sheet-error", { emails: [v("#REF!")] })]);
    expect(out[0].classification).toBe("invalid");
    expect(out[0].reasons.join(" ")).toContain("spreadsheet error cell");
  });

  it("does not mutate source contacts or nested values", () => {
    const existing = [contact("old", { firstName: v("Kai"), emails: [v("kai@example.test")] })];
    const incoming = [contact("new", { firstName: v("Kai"), emails: [v("kai@example.test")] })];
    const before = structuredClone({ existing, incoming });
    result(existing, incoming);
    expect({ existing, incoming }).toEqual(before);
  });
});
