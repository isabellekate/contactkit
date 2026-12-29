import type { ContactComparison } from "./compare";
import type { Contact } from "../../types/contact";
import { validateCard } from "./cardGenerator";

export function canSelectComparison(result: ContactComparison, reviewed: ReadonlySet<string>, duplicateIds: ReadonlySet<string> = new Set()): boolean {
  if (result.classification === "invalid" || result.classification === "existing") return false;
  if (result.classification === "new" && !duplicateIds.has(result.incomingContactId)) return true;
  return reviewed.has(result.incomingContactId);
}

export function selectAllNewContacts(results: readonly ContactComparison[], duplicateIds: ReadonlySet<string> = new Set()): Set<string> {
  return new Set(results.filter((result) => result.classification === "new" && !duplicateIds.has(result.incomingContactId)).map((result) => result.incomingContactId));
}

/** Rechecks current classification, review state, duplicate status, and card validation at export time. */
export function getEligibleSelectedContacts(results: readonly ContactComparison[], contactsById: ReadonlyMap<string, Contact>, selected: ReadonlySet<string>, reviewed: ReadonlySet<string>, duplicateIds: ReadonlySet<string>): Contact[] {
  return results.filter((result) => selected.has(result.incomingContactId) && canSelectComparison(result, reviewed, duplicateIds))
    .map((result) => contactsById.get(result.incomingContactId))
    .filter((contact): contact is Contact => contact !== undefined && validateCard(contact).valid);
}

export function keepUnchangedSelections(previous: readonly ContactComparison[], next: readonly ContactComparison[], selected: ReadonlySet<string>): Set<string> {
  const signature = (result: ContactComparison) => JSON.stringify([result.classification, [...result.matchedContactIds].sort(), [...result.reasons].sort()]);
  const oldById = new Map(previous.map((result) => [result.incomingContactId, signature(result)]));
  return new Set(next.filter((result) => selected.has(result.incomingContactId) && oldById.get(result.incomingContactId) === signature(result) && result.classification !== "invalid").map((result) => result.incomingContactId));
}
