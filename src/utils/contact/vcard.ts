import type { Contact, ContactValue, ValidationResult } from "../../types/contact";
import { getDisplayName, validateContact } from "./contact";

/** Generation failure with validation details for malformed populated values. */
export class VCardGenerationError extends Error {
  readonly validationErrors: ValidationResult[];

  constructor(message: string, validationErrors: ValidationResult[] = []) {
    super(message);
    this.name = "VCardGenerationError";
    this.validationErrors = validationErrors;
  }
}

/** Escapes vCard 3.0 text so contact content cannot create additional properties. */
function escapeText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n|\u2028|\u2029/g, "\\n")
    .replace(/([,;])/g, "\\$1")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "");
}

/** Labels are untrusted parameter tokens; invalid tokens are omitted completely. */
function safeType(label: string | undefined): string | undefined {
  const trimmed = label?.trim();
  return trimmed && /^[A-Za-z0-9-]+$/.test(trimmed) ? trimmed : undefined;
}

function property(name: string, value: string, type?: string): string {
  return `${name}${type ? `;TYPE=${type}` : ""}:${escapeText(value)}`;
}

function utf8Length(text: string): number {
  return new TextEncoder().encode(text).length;
}

/** Folds at 75 UTF-8 octets without splitting a Unicode code point. */
function foldLine(line: string): string {
  const folded: string[] = [];
  let current = "";
  let octets = 0;
  for (const character of line) {
    const size = utf8Length(character);
    if (octets + size > 75) {
      folded.push(current);
      current = ` ${character}`;
      octets = 1 + size;
    } else {
      current += character;
      octets += size;
    }
  }
  folded.push(current);
  return folded.join("\r\n");
}

function populated(value: ContactValue | undefined): value is ContactValue {
  return Boolean(value?.original.trim());
}

function isContactValue(value: unknown): value is ContactValue {
  return typeof value === "object" && value !== null
    && typeof (value as ContactValue).original === "string"
    && ((value as ContactValue).label === undefined || typeof (value as ContactValue).label === "string");
}

function hasValidShape(contact: Contact): boolean {
  const singleValues = [contact.firstName, contact.middleName, contact.lastName, contact.displayName,
    contact.organization, contact.jobTitle, contact.address, contact.website, contact.notes];
  return singleValues.every((value) => value === undefined || isContactValue(value))
    && contact.emails.every(isContactValue)
    && contact.phones.every(isContactValue);
}

/** Serializes one unchanged contact as a CRLF-terminated vCard 3.0 document. */
export function generateVCard(contact: Contact): string {
  if (!contact || typeof contact !== "object" || !Array.isArray(contact.emails) || !Array.isArray(contact.phones)
    || !hasValidShape(contact)) {
    throw new VCardGenerationError("Contact data is malformed.");
  }
  const validation = validateContact(contact);
  if (validation.errors.length) {
    throw new VCardGenerationError("Contact has invalid email or phone values.", validation.errors);
  }

  const lines = ["BEGIN:VCARD", "VERSION:3.0"];
  const first = contact.firstName?.original ?? "";
  const middle = contact.middleName?.original ?? "";
  const last = contact.lastName?.original ?? "";
  lines.push(`N:${[last, first, middle, "", ""].map(escapeText).join(";")}`);
  lines.push(property("FN", getDisplayName(contact)));

  for (const email of contact.emails) {
    if (populated(email)) lines.push(property("EMAIL", email.original, safeType(email.label)));
  }
  for (const phone of contact.phones) {
    if (populated(phone)) lines.push(property("TEL", phone.original, safeType(phone.label)));
  }
  if (populated(contact.organization)) lines.push(property("ORG", contact.organization.original));
  if (populated(contact.jobTitle)) lines.push(property("TITLE", contact.jobTitle.original));
  if (populated(contact.address)) lines.push(`ADR:;;${escapeText(contact.address.original)};;;;`);
  if (populated(contact.website)) lines.push(property("URL", contact.website.original));
  if (populated(contact.notes)) lines.push(property("NOTE", contact.notes.original));
  lines.push("END:VCARD");
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

/** Serializes each contact exactly once into one combined VCF document. */
export function generateCombinedVCard(contacts: readonly Contact[]): string {
  if (!Array.isArray(contacts)) throw new VCardGenerationError("Contacts must be an array.");
  if (contacts.length === 0) throw new VCardGenerationError("At least one contact is required.");
  return contacts.map(generateVCard).join("");
}

/** Creates a filesystem-safe filename from a contact's display name. */
export function getVCardFilename(contact: Contact): string {
  const base = getDisplayName(contact)
    .normalize("NFKC")
    .replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, "_")
    .replace(/[. ]+$/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 120)
    .trim();
  return `${base || "contact"}.vcf`;
}

/** Triggers a user-initiated, browser-local VCF download. */
export function downloadVCard(contact: Contact, filename = getVCardFilename(contact)): void {
  const blob = new Blob([generateVCard(contact)], { type: "text/vcard;charset=utf-8" });
  downloadBlob(blob, filename);
}

/** Triggers a user-initiated download containing multiple vCards. */
export function downloadCombinedVCard(contacts: readonly Contact[], filename = "contacts.vcf"): void {
  const blob = new Blob([generateCombinedVCard(contacts)], { type: "text/vcard;charset=utf-8" });
  downloadBlob(blob, filename);
}

function downloadBlob(blob: Blob, filename: string): void {
  const safeFilename = filename.replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, "_").replace(/[. ]+$/g, "") || "contacts.vcf";
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = safeFilename.toLowerCase().endsWith(".vcf") ? safeFilename : `${safeFilename}.vcf`;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
