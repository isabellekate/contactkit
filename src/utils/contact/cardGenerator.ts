import { zipSync, strToU8 } from "fflate";
import type { Contact, ContactValue } from "../../types/contact";
import { createContact, getDisplayName, isEmptyContact, validateContact } from "./contact";
import { generateVCard } from "./vcard";

export type CardField = "firstName" | "middleName" | "lastName" | "displayName" | "email" | "phone" | "organization" | "jobTitle" | "address" | "website" | "notes";
export const cardFields: { key: CardField; label: string; guesses: RegExp }[] = [
  { key: "firstName", label: "First name", guesses: /first.?name|given.?name/i },
  { key: "middleName", label: "Middle name", guesses: /middle.?name/i },
  { key: "lastName", label: "Last name", guesses: /last.?name|surname|family.?name/i },
  { key: "displayName", label: "Display name", guesses: /display.?name|full.?name/i },
  { key: "email", label: "Email", guesses: /e.?mail/i },
  { key: "phone", label: "Phone", guesses: /phone|mobile|telephone/i },
  { key: "organization", label: "Organization", guesses: /organization|company|employer/i },
  { key: "jobTitle", label: "Job title", guesses: /job.?title|title|position/i },
  { key: "address", label: "Address", guesses: /address/i },
  { key: "website", label: "Website", guesses: /website|url/i },
  { key: "notes", label: "Notes", guesses: /notes?|comments?/i },
];

export type CardMapping = { [K in CardField]?: number } & { emails?: number[]; phones?: number[] };
export const emptyCardMapping = (): CardMapping => Object.fromEntries(cardFields.map(({ key }) => [key, undefined])) as CardMapping;
export function guessCardMapping(headers: readonly string[]): CardMapping {
  const mapping = emptyCardMapping();
  for (const field of cardFields) mapping[field.key] = headers.findIndex((header) => field.guesses.test(header)) < 0 ? undefined : headers.findIndex((header) => field.guesses.test(header));
  return mapping;
}

export function contactFromMappedRow(row: Readonly<Record<string, string>>, id: string): Contact {
  const value = (key: CardField): ContactValue | undefined => row[key]?.trim() ? { original: row[key] } : undefined;
  const contact = createContact();
  contact.id = id;
  contact.firstName = value("firstName"); contact.middleName = value("middleName"); contact.lastName = value("lastName"); contact.displayName = value("displayName");
  contact.emails = value("email") ? [{ ...value("email")! }] : [];
  contact.phones = value("phone") ? [{ ...value("phone")! }] : [];
  contact.organization = value("organization"); contact.jobTitle = value("jobTitle"); contact.address = value("address"); contact.website = value("website"); contact.notes = value("notes");
  return contact;
}

export function contactFromMappedColumns(row: readonly string[], headers: readonly string[], mapping: CardMapping, id: string): Contact {
  const contact = contactFromMappedRow(Object.fromEntries(Object.entries(mapping).filter(([key, index]) => typeof index === "number" && key !== "emails" && key !== "phones").map(([key, index]) => [key, row[index as number] ?? ""])), id);
  const selectedEmails = mapping.emails?.length ? mapping.emails : mapping.email === undefined ? [] : [mapping.email];
  const selectedPhones = mapping.phones?.length ? mapping.phones : mapping.phone === undefined ? [] : [mapping.phone];
  contact.emails = selectedEmails.map((index) => ({ original: row[index] ?? "", label: headers[index] })).filter((value) => value.original.trim());
  contact.phones = selectedPhones.map((index) => ({ original: row[index] ?? "", label: headers[index] })).filter((value) => value.original.trim());
  return contact;
}

export function paginateContacts<T>(items: readonly T[], page: number, pageSize = 25): T[] {
  return items.slice(Math.max(0, page - 1) * pageSize, Math.max(0, page - 1) * pageSize + pageSize);
}

export function replaceContactById(items: readonly Contact[], updated: Contact): Contact[] {
  return items.map((contact) => contact.id === updated.id ? updated : contact);
}

export function validateCard(contact: Contact): { valid: boolean; errors: string[] } {
  if (isEmptyContact(contact)) return { valid: false, errors: ["Contact has no information."] };
  const errors = validateContact(contact).errors.map(({ message }) => message);
  for (const [field, values] of [["Email", contact.emails], ["Phone", contact.phones]] as const) {
    values.forEach((value, index) => {
      if (/^#(?:REF!|VALUE!|DIV\/0!|N\/A|NAME\?|NUM!|NULL!|ERROR!)$/i.test(value.original.trim())) errors.push(`${field} ${index + 1} contains a spreadsheet error cell (${value.original}).`);
    });
  }
  return { valid: errors.length === 0, errors };
}

export function uniqueVCardFilenames(contacts: readonly Contact[]): string[] {
  const used = new Set<string>();
  return contacts.map((contact) => {
    const raw = getDisplayName(contact).normalize("NFKC").replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, "_").replace(/[. ]+$/g, "").trim().slice(0, 110) || "contact";
    let name = `${raw}.vcf`, suffix = 2;
    while (used.has(name.toLocaleLowerCase())) name = `${raw} (${suffix++}).vcf`;
    used.add(name.toLocaleLowerCase());
    return name;
  });
}

/** Yields between bounded ZIP batches so large generation does not monopolize the UI thread. */
export async function generateVCardZip(contacts: readonly Contact[], onProgress?: (done: number, total: number) => void): Promise<Uint8Array> {
  if (!contacts.length) throw new Error("Add at least one valid contact before creating a ZIP.");
  const filenames = uniqueVCardFilenames(contacts);
  const files: Record<string, Uint8Array> = {};
  for (let start = 0; start < contacts.length; start += 100) {
    const end = Math.min(start + 100, contacts.length);
    for (let index = start; index < end; index++) files[filenames[index]] = strToU8(generateVCard(contacts[index]));
    onProgress?.(end, contacts.length);
    if (end < contacts.length) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  return zipSync(files, { level: 1 });
}

export function createManualContact(values: Record<Exclude<CardField, "email" | "phone">, string>, emails: ContactValue[], phones: ContactValue[]): Contact {
  const contact = createContact();
  contact.firstName = values.firstName ? { original: values.firstName } : undefined;
  contact.middleName = values.middleName ? { original: values.middleName } : undefined;
  contact.lastName = values.lastName ? { original: values.lastName } : undefined;
  contact.displayName = values.displayName ? { original: values.displayName } : undefined;
  contact.organization = values.organization ? { original: values.organization } : undefined;
  contact.jobTitle = values.jobTitle ? { original: values.jobTitle } : undefined;
  contact.address = values.address ? { original: values.address } : undefined;
  contact.website = values.website ? { original: values.website } : undefined;
  contact.notes = values.notes ? { original: values.notes } : undefined;
  contact.emails = emails; contact.phones = phones;
  return contact;
}
