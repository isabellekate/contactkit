import type { Contact } from "../../types/contact";
import type { ContactComparison } from "./compare";
import { exportCsv } from "../formatter/tableFiles";
import { getDisplayName } from "./contact";

const reportHeaders = [
  "Contact ID", "Name", "First name", "Middle name", "Last name", "Display name", "Emails", "Phones",
  "Organization", "Job title", "Address", "Website", "Notes", "Classification", "Match reasons",
  "Matched contact details", "Incoming duplicate", "Selection status",
];

const text = (value: Contact["firstName"]): string => value?.original ?? "";
const values = (contact: Contact, field: "emails" | "phones"): string => contact[field].map((value) => value.original).filter(Boolean).join(" | ");

function matchedDetails(ids: readonly string[], existing: ReadonlyMap<string, Contact>, incoming: ReadonlyMap<string, Contact>): string {
  return ids.map((id) => {
    const contact = existing.get(id) ?? incoming.get(id);
    if (!contact) return `ID ${id}`;
    return [
      `ID ${id}`, `Name ${getDisplayName(contact)}`, `Emails ${values(contact, "emails")}`,
      `Phones ${values(contact, "phones")}`, `Organization ${text(contact.organization)}`,
      `Job title ${text(contact.jobTitle)}`, `Address ${text(contact.address)}`,
      `Website ${text(contact.website)}`, `Notes ${text(contact.notes)}`,
    ].filter((part) => !part.endsWith(" ")).join("; ");
  }).join(" || ");
}

/** Builds a full incoming-record report using the existing formula-protected CSV serializer. */
export function buildComparisonCsvReport(
  results: readonly ContactComparison[],
  incoming: ReadonlyMap<string, Contact>,
  existing: ReadonlyMap<string, Contact>,
  duplicateIds: ReadonlySet<string>,
  selectedIds: ReadonlySet<string>,
  eligibleIds: ReadonlySet<string>,
): string {
  const rows = results.flatMap((result) => {
    const contact = incoming.get(result.incomingContactId);
    if (!contact) return [];
    const id = contact.id;
    return [[
      id, getDisplayName(contact), text(contact.firstName), text(contact.middleName), text(contact.lastName), text(contact.displayName),
      values(contact, "emails"), values(contact, "phones"), text(contact.organization), text(contact.jobTitle), text(contact.address),
      text(contact.website), text(contact.notes), result.classification, result.reasons.join(" | "),
      matchedDetails(result.matchedContactIds, existing, incoming), duplicateIds.has(id) ? "Yes" : "No",
      selectedIds.has(id) ? eligibleIds.has(id) ? "Selected and eligible" : "Selected but ineligible" : "Not selected",
    ]];
  });
  return exportCsv(reportHeaders, rows);
}
