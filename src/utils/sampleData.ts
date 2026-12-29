import type { Contact, ContactValue } from "../types/contact";
import { contactFromMappedColumns, validateCard, type CardMapping } from "./contact/cardGenerator";
import { compareContacts } from "./contact/compare";
import { exportCsv, exportXlsx } from "./formatter/tableFiles";

export const emailSampleEntries = [
  "  aria.north@example.com  ", "milo.river@example.test", "SAGE.PARK@example.org", "hello+team@example.net",
  "aria.north@example.com", "milo.river@example.test", "not-an-address", "no-at-sign.example.com",
  "two@@example.com", "", " devon.lake@example.com ", "NOVA.STONE@EXAMPLE.COM", " ivy.fern@example.test ",
  "contact@", "quinn.west@example.org",
];

export const contactCardHeaders = ["First Name", "Last Name", "Display Name", "Email 1", "Email 2", "Phone 1", "Phone 2", "Organization", "Job Title", "Address", "Website", "Notes"];
export const contactCardRows = [
  ["Aria", "North", "", "aria.north@example.com", "aria.work@example.test", "+1 202-555-0101", "+1 202-555-0102", "Northwind Studio", "Designer", "14 Example Way", "https://example.com/aria", "Primary contact"],
  ["Milo", "River", "", "milo.river@example.test", "", "+1 202-555-0103", "", "River & Co.", "", "", "", ""],
  ["Sage", "Park", "Sage P.", "sage.park@example.org", "sage.alt@example.net", "+1 202-555-0104", "+1 202-555-0105", "", "Coordinator", "", "https://example.org", "Two email addresses and phones"],
  ["Devon", "Lake", "", "devon.lake@example.com", "", "+1 202-555-0106", "", "Lakeview Works", "Analyst", "8 Sample Street", "", ""],
  ["Nova", "Stone", "", "nova.stone@example.net", "nova.team@example.org", "+1 202-555-0107", "", "Stonebridge", "", "", "", "Optional fields omitted"],
  ["Ivy", "Fern", "", "ivy.fern@example.test", "", "+1 202-555-0108", "+1 202-555-0109", "Fern Office", "Manager", "", "https://example.test/ivy", ""],
  ["Quinn", "West", "", "quinn.west@example.org", "", "", "", "West Group", "", "22 Demo Road", "", "Phone omitted"],
  ["Rory", "Cloud", "", "rory@@example.com", "", "+1 202-555-0110", "", "Cloud Nine", "Specialist", "", "", "Invalid email for validation practice"],
];
export const contactCardMapping: CardMapping = { firstName: 0, lastName: 1, displayName: 2, email: undefined, phone: undefined, emails: [3, 4], phones: [5, 6], organization: 7, jobTitle: 8, address: 9, website: 10, notes: 11 };

export function makeContact(id: string, first: string, last: string, email: string, phone: string): Contact {
  const value = (original: string): ContactValue => ({ original });
  return { id, firstName: value(first), lastName: value(last), emails: email ? [value(email)] : [], phones: phone ? [value(phone)] : [] };
}

export const comparisonExistingContacts = [
  makeContact("sample-existing-1", "Avery", "North", "avery.north@example.com", "+1 202-555-0121"),
  makeContact("sample-existing-2", "Bailey", "River", "bailey.river@example.test", "+1 202-555-0122"),
  makeContact("sample-existing-3", "Casey", "Park", "casey.park@example.org", "+1 202-555-0123"),
  makeContact("sample-existing-4", "Drew", "Lake", "drew.lake@example.net", "+1 202-555-0124"),
  makeContact("sample-existing-5", "Emery", "Stone", "emery.stone@example.com", "+1 202-555-0125"),
];

export const comparisonIncomingContacts = [
  makeContact("sample-incoming-1", "Avery", "North", "avery.north@example.com", "+1 202-555-0121"),
  makeContact("sample-incoming-2", "Bailey", "River", "bailey.river@example.test", "+1 202-555-0122"),
  makeContact("sample-incoming-3", "Finley", "Meadow", "finley.meadow@example.com", "+1 202-555-0126"),
  makeContact("sample-incoming-4", "Harper", "Vale", "harper.vale@example.test", "+1 202-555-0127"),
  makeContact("sample-incoming-5", "Indigo", "Reed", "indigo.reed@example.org", "+1 202-555-0128"),
  makeContact("sample-incoming-6", "Casey", "Park", "casey.new@example.org", "+1 202-555-0129"),
  makeContact("sample-incoming-7", "Taylor", "Example", "avery.north@example.com", "+1 202-555-0130"),
  makeContact("sample-incoming-8", "Jordan", "Cloud", "jordan@@example.com", "+1 202-555-0131"),
  makeContact("sample-incoming-9", "Morgan", "Field", "pair@example.test", "+1 202-555-0132"),
  makeContact("sample-incoming-10", "Parker", "Woods", "pair@example.test", "+1 202-555-0133"),
  makeContact("sample-incoming-11", "Riley", "Brook", "riley.brook@example.net", "+1 202-555-0134"),
  makeContact("sample-incoming-12", "Drew", "Lake", "drew.alt@example.net", "+1 202-555-0135"),
];

export function compareSampleData() { return compareContacts(comparisonExistingContacts, comparisonIncomingContacts); }
export const contactCardContacts = contactCardRows.map((row, index) => contactFromMappedColumns(row, contactCardHeaders, contactCardMapping, `sample-card-${index + 1}`));
export const validContactCardContacts = contactCardContacts.filter((contact) => validateCard(contact).valid);
export const contactCardCsv = () => exportCsv(contactCardHeaders, contactCardRows);
export const comparisonIncomingHeaders = ["First Name", "Last Name", "Email", "Phone"];
export const comparisonIncomingRows = comparisonIncomingContacts.map((contact) => [contact.firstName?.original ?? "", contact.lastName?.original ?? "", contact.emails[0]?.original ?? "", contact.phones[0]?.original ?? ""]);
export const comparisonIncomingCsv = () => exportCsv(comparisonIncomingHeaders, comparisonIncomingRows);
export const sampleXlsx = (headers: string[], rows: string[][]) => exportXlsx(headers, rows);

export function downloadSampleFile(filename: string, content: BlobPart, mime: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
