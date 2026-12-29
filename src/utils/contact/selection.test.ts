import { describe, expect, it } from "vitest";
import type { Contact } from "../../types/contact";
import type { ContactComparison } from "./compare";
import { canSelectComparison, getEligibleSelectedContacts, keepUnchangedSelections, selectAllNewContacts } from "./selection";

const result = (incomingContactId: string, classification: ContactComparison["classification"]): ContactComparison => ({ incomingContactId, classification, matchedContactIds: [], reasons: [] });

describe("comparison selection", () => {
  it("allows New contacts and excludes invalid and Existing contacts", () => {
    expect(canSelectComparison(result("new", "new"), new Set())).toBe(true);
    expect(canSelectComparison(result("invalid", "invalid"), new Set())).toBe(false);
    expect(canSelectComparison(result("existing", "existing"), new Set())).toBe(false);
  });

  it("requires explicit review for possible matches and conflicts", () => {
    const reviewed = new Set(["possible"]);
    expect(canSelectComparison(result("possible", "possible-match"), reviewed)).toBe(true);
    expect(canSelectComparison(result("conflict", "conflict"), reviewed)).toBe(false);
  });

  it("requires review for flagged duplicates even when the first duplicate is New", () => {
    const duplicate = result("duplicate-first", "new");
    const duplicateIds = new Set(["duplicate-first"]);
    expect(canSelectComparison(duplicate, new Set(), duplicateIds)).toBe(false);
    expect(canSelectComparison(duplicate, new Set(["duplicate-first"]), duplicateIds)).toBe(true);
    expect(selectAllNewContacts([duplicate, result("ordinary-new", "new")], duplicateIds)).toEqual(new Set(["ordinary-new"]));
  });

  it("selects every New result across the full result set", () => {
    expect(selectAllNewContacts([result("a", "new"), result("b", "invalid"), result("c", "new")])).toEqual(new Set(["a", "c"]));
  });

  it("preserves selected IDs only while their classifications stay unchanged", () => {
    const previous = [result("a", "new"), result("b", "possible-match"), result("c", "new")];
    const next = [result("a", "new"), result("b", "new"), result("c", "invalid")];
    expect(keepUnchangedSelections(previous, next, new Set(["a", "b", "c"]))).toEqual(new Set(["a"]));
  });

  it("invalidates a selection when matching evidence changes within the same classification", () => {
    const previous = [{ ...result("a", "possible-match"), matchedContactIds: ["old"], reasons: ["Name matches"] }];
    const next = [{ ...result("a", "possible-match"), matchedContactIds: ["new"], reasons: ["Phone may match"] }];
    expect(keepUnchangedSelections(previous, next, new Set(["a"]))).toEqual(new Set());
  });

  it("rechecks eligibility and returns the current edited working contact values", () => {
    const edited = { id: "new", firstName: { original: "Edited" }, emails: [{ original: "edited@example.test" }], phones: [] };
    const eligible = getEligibleSelectedContacts([result("new", "new")], new Map([["new", edited]]), new Set(["new"]), new Set(), new Set());
    expect(eligible).toEqual([edited]);
    expect(getEligibleSelectedContacts([result("new", "invalid")], new Map([["new", edited]]), new Set(["new"]), new Set(), new Set())).toEqual([]);
    const invalidEdit = { ...edited, emails: [{ original: "not-an-email" }] };
    expect(getEligibleSelectedContacts([result("new", "new")], new Map([["new", invalidEdit]]), new Set(["new"]), new Set(), new Set())).toEqual([]);
  });

  it("returns no contacts for an empty selection", () => {
    expect(getEligibleSelectedContacts([result("new", "new")], new Map(), new Set(), new Set(), new Set())).toEqual([]);
  });

  it("exports only valid New contacts and ambiguous contacts with current review", () => {
    const contacts = new Map<string, Contact>([
      ["new", { id: "new", firstName: { original: "New" }, emails: [], phones: [] }],
      ["possible", { id: "possible", firstName: { original: "Possible" }, emails: [], phones: [] }],
      ["conflict", { id: "conflict", firstName: { original: "Conflict" }, emails: [], phones: [] }],
      ["duplicate", { id: "duplicate", firstName: { original: "Duplicate" }, emails: [], phones: [] }],
      ["existing", { id: "existing", firstName: { original: "Existing" }, emails: [], phones: [] }],
      ["invalid", { id: "invalid", firstName: { original: "Invalid" }, emails: [{ original: "bad-email" }], phones: [] }],
    ]);
    const results = [result("new", "new"), result("possible", "possible-match"), result("conflict", "conflict"), result("duplicate", "new"), result("existing", "existing"), result("invalid", "invalid")];
    const selected = new Set(contacts.keys());
    const exported = getEligibleSelectedContacts(results, contacts, selected, new Set(["conflict", "duplicate"]), new Set(["duplicate"]));
    expect(exported.map(({ id }) => id)).toEqual(["new", "conflict", "duplicate"]);
  });
});
