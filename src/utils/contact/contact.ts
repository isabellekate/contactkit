import type { Contact, ContactValue, ValidationResult } from "../../types/contact";
import { normalizeEmail, normalizePhone } from "./normalize";
import { validateEmail, validatePhone } from "./validate";

/** Creates a blank contact with a unique browser-generated ID and empty lists. */
export function createContact(): Contact {
  return { id: crypto.randomUUID(), emails: [], phones: [] };
}

/** Trims surrounding whitespace without changing internal text or line breaks. */
export function normalizeText(text: string): string {
  return text.trim();
}

/** Chooses a human-readable name from available contact values. */
export function getDisplayName(contact: Contact): string {
  const explicit = contact.displayName?.original.trim();
  if (explicit) return explicit;
  const name = [contact.firstName, contact.middleName, contact.lastName]
    .map((value) => value?.original.trim() ?? "")
    .filter(Boolean)
    .join(" ");
  if (name) return name;
  const email = contact.emails.find((value) => value.original.trim())?.original.trim();
  if (email) return email;
  const phone = contact.phones.find((value) => value.original.trim())?.original.trim();
  return phone || "Unnamed contact";
}

/** Returns true when no contact field contains non-whitespace text. */
export function isEmptyContact(contact: Contact): boolean {
  const fields: (ContactValue | undefined)[] = [
    contact.firstName, contact.middleName, contact.lastName, contact.displayName,
    contact.organization, contact.jobTitle, contact.address, contact.website, contact.notes,
    ...contact.emails, ...contact.phones,
  ];
  return fields.every((value) => !value?.original.trim());
}

/** Adds normalized comparison values while retaining IDs, originals, labels, and notes. */
export function normalizeContact(contact: Contact): Contact {
  const normalizeValue = (value: ContactValue | undefined): ContactValue | undefined =>
    value ? { ...value, normalized: normalizeText(value.original) } : undefined;
  return {
    ...contact,
    firstName: normalizeValue(contact.firstName),
    middleName: normalizeValue(contact.middleName),
    lastName: normalizeValue(contact.lastName),
    displayName: normalizeValue(contact.displayName),
    emails: contact.emails.map((value) => ({ ...value, normalized: normalizeEmail(value.original) })),
    phones: contact.phones.map((value) => ({ ...value, normalized: normalizePhone(value.original) })),
    organization: normalizeValue(contact.organization),
    jobTitle: normalizeValue(contact.jobTitle),
    address: normalizeValue(contact.address),
    website: normalizeValue(contact.website),
    // Notes retain their exact original text, including leading/trailing newlines.
    notes: contact.notes ? { ...contact.notes, normalized: contact.notes.original } : undefined,
  };
}

/** Validates populated emails and phones, separating errors from uncertain warnings. */
export function validateContact(contact: Contact): { errors: ValidationResult[]; warnings: ValidationResult[] } {
  const results = [
    ...contact.emails.flatMap((value, index) => value.original.trim() ? [validateEmail(value, index)] : []),
    ...contact.phones.flatMap((value, index) => value.original.trim() ? [validatePhone(value, index)] : []),
  ];
  return {
    errors: results.filter((result) => result.status === "invalid"),
    warnings: results.filter((result) => result.status === "warning"),
  };
}
