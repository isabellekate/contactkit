import type { Contact, ContactValue } from "../../types/contact";
import { normalizeContact } from "./contact";
import { MAX_IMPORT_BYTES } from "../formatter/tableFiles";

export const MAX_VCARD_CONTACTS = 50_000;

export interface VCardImportIssue {
  kind: "malformed-record" | "unsupported-encoding" | "skipped-field";
  record: number;
  property?: string;
  message: string;
}

export interface ImportedVCard {
  contact: Contact;
  /** Exact vCard block text supplied to the parser, before unfolding or decoding. */
  sourceText: string;
}

export interface VCardImportResult {
  contacts: ImportedVCard[];
  issues: VCardImportIssue[];
}

export class VCardImportError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "VCardImportError";
  }
}

function splitCards(text: string): { blocks: string[]; issues: VCardImportIssue[] } {
  const blocks: string[] = [];
  const issues: VCardImportIssue[] = [];
  let current: string[] | undefined;
  let record = 0;
  for (const line of text.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/)) {
    if (/^BEGIN:VCARD\s*$/i.test(line.trim())) {
      if (current) issues.push({ kind: "malformed-record", record: ++record, message: "A new BEGIN:VCARD appeared before the previous card ended." });
      current = [line];
      continue;
    }
    if (!current) {
      if (line.trim()) issues.push({ kind: "malformed-record", record: record + 1, message: "Content outside a vCard record was ignored." });
      continue;
    }
    current.push(line);
    if (/^END:VCARD\s*$/i.test(line.trim())) {
      blocks.push(current.join("\r\n"));
      current = undefined;
      record++;
      if (blocks.length > MAX_VCARD_CONTACTS) throw new VCardImportError(`File exceeds the ${MAX_VCARD_CONTACTS.toLocaleString()} contact limit.`);
    }
  }
  if (current) issues.push({ kind: "malformed-record", record: record + 1, message: "The vCard record is missing END:VCARD." });
  return { blocks, issues };
}

function unfold(block: string): string[] {
  const physical = block.split(/\r\n|\n|\r/);
  const lines: string[] = [];
  for (const line of physical) {
    if (/^[ \t]/.test(line) && lines.length) lines[lines.length - 1] += line.slice(1);
    else if (line) lines.push(line);
  }
  return lines;
}

function decodeQuotedPrintable(value: string, charset: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < value.length; i++) {
    if (value[i] === "=" && /^[\da-f]{2}$/i.test(value.slice(i + 1, i + 3))) {
      bytes.push(Number.parseInt(value.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(...new TextEncoder().encode(value[i]));
    }
  }
  return new TextDecoder(charset).decode(new Uint8Array(bytes));
}

function unescapeText(value: string): string {
  return value.replace(/\\([\\,;nN])/g, (_match, escaped: string) => {
    if (escaped.toLowerCase() === "n") return "\n";
    return escaped;
  });
}

function splitEscaped(value: string, separator: string): string[] {
  const parts: string[] = [];
  let current = "";
  let escaped = false;
  for (const character of value) {
    if (character === separator && !escaped) { parts.push(current); current = ""; }
    else current += character;
    if (character === "\\" && !escaped) escaped = true;
    else escaped = false;
  }
  parts.push(current);
  return parts;
}

interface PropertyLine {
  name: string;
  params: Map<string, string[]>;
  value: string;
  raw: string;
}

function parseProperty(line: string): PropertyLine | undefined {
  let colon = -1;
  let quoted = false;
  for (let index = 0; index < line.length; index++) {
    if (line[index] === '"') quoted = !quoted;
    else if (line[index] === ":" && !quoted) { colon = index; break; }
  }
  if (colon < 1) return undefined;
  const [namePart, ...paramParts] = line.slice(0, colon).split(";");
  const name = namePart.split(".").at(-1)!.toUpperCase();
  const params = new Map<string, string[]>();
  for (const item of paramParts) {
    const equals = item.indexOf("=");
    if (equals < 0) params.set("TYPE", [...(params.get("TYPE") ?? []), item.replace(/^"|"$/g, "")]);
    else {
      const key = item.slice(0, equals).toUpperCase();
      const value = item.slice(equals + 1).replace(/^"|"$/g, "");
      params.set(key, [...(params.get(key) ?? []), ...value.split(",")]);
    }
  }
  return { name, params, value: line.slice(colon + 1), raw: line };
}

function propertyValue(property: PropertyLine, issues: VCardImportIssue[], record: number): string | undefined {
  const encodings = property.params.get("ENCODING")?.map((value) => value.toUpperCase()) ?? [];
  const charset = property.params.get("CHARSET")?.[0] ?? "utf-8";
  if (!/^(utf-8|us-ascii|iso-8859-1|windows-1252)$/i.test(charset)) {
    issues.push({ kind: "unsupported-encoding", record, property: property.name, message: `Unsupported ${charset} character encoding; this property was skipped.` });
    return undefined;
  }
  if (encodings.includes("QUOTED-PRINTABLE")) {
    try { return decodeQuotedPrintable(property.value, charset); }
    catch { issues.push({ kind: "unsupported-encoding", record, property: property.name, message: `Could not decode ${charset} quoted-printable text; this property was skipped.` }); return undefined; }
  }
  if (encodings.some((encoding) => encoding !== "8BIT" && encoding !== "B" && encoding !== "BASE64")) {
    issues.push({ kind: "unsupported-encoding", record, property: property.name, message: `Unsupported ${encodings.join(", ")} encoding; this property was skipped.` });
    return undefined;
  }
  if (encodings.some((encoding) => encoding === "B" || encoding === "BASE64")) {
    issues.push({ kind: "unsupported-encoding", record, property: property.name, message: "Base64 encoded contact fields are not supported and were skipped." });
    return undefined;
  }
  return property.value;
}

const value = (original: string, label?: string): ContactValue => ({ original, ...(label ? { label } : {}) });

function parseCard(block: string, record: number, issues: VCardImportIssue[]): Contact | undefined {
  const lines = unfold(block);
  const properties = lines.slice(1, -1).map(parseProperty);
  if (lines.length < 3 || !/^VERSION:(2\.1|3\.0|4\.0)$/i.test(lines[1] ?? "")) {
    issues.push({ kind: "malformed-record", record, message: "Card is missing a supported VERSION (2.1, 3.0, or 4.0)." });
    return undefined;
  }
  const version = lines[1].slice(lines[1].indexOf(":") + 1);
  const contact: Contact = { id: crypto.randomUUID(), emails: [], phones: [] };
  const decoded = properties.map((property) => property ? { property, text: propertyValue(property, issues, record) } : undefined);
  const get = (name: string) => decoded.filter((entry): entry is { property: PropertyLine; text: string } => Boolean(entry?.property.name === name && entry.text !== undefined));
  for (const entry of decoded) {
    if (!entry) { issues.push({ kind: "skipped-field", record, message: "A malformed property line was skipped." }); continue; }
    const { property, text } = entry;
    if (text === undefined) continue;
    const label = property.params.get("TYPE")?.join(", ");
    switch (property.name) {
      case "FN": contact.displayName = value(unescapeText(text)); break;
      case "N": {
        const parts = splitEscaped(text, ";").map(unescapeText);
        contact.lastName = parts[0] ? value(parts[0]) : undefined;
        contact.firstName = parts[1] ? value(parts[1]) : undefined;
        contact.middleName = parts[2] ? value(parts[2]) : undefined;
        break;
      }
      case "EMAIL": contact.emails.push(value(unescapeText(text), label)); break;
      case "TEL": contact.phones.push(value(unescapeText(text.replace(/^tel:/i, "")), label)); break;
      case "ORG": contact.organization = value(splitEscaped(text, ";").map(unescapeText).filter(Boolean).join("; ")); break;
      case "TITLE": contact.jobTitle = value(unescapeText(text)); break;
      case "ADR": {
        const parts = splitEscaped(text, ";").map(unescapeText).filter(Boolean);
        contact.address = value(parts.join("; ")); break;
      }
      case "URL": contact.website = value(unescapeText(text)); break;
      case "NOTE": contact.notes = value(unescapeText(text)); break;
      case "VERSION": case "PRODID": case "UID": case "REV": break;
      default: issues.push({ kind: "skipped-field", record, property: property.name, message: `The ${property.name} field is not supported and was skipped.` });
    }
  }
  if (!contact.displayName && !contact.firstName && !contact.lastName && !contact.emails.length && !contact.phones.length) {
    const known = get("N").length > 0;
    if (!known) issues.push({ kind: "malformed-record", record, message: `vCard ${version} has no usable name, email, or phone fields.` });
  }
  return normalizeContact(contact);
}

/** Parses individual or combined vCard text while retaining each original block and all recovery diagnostics. */
export function parseVCardText(text: string): VCardImportResult {
  if (typeof text !== "string") throw new VCardImportError("VCF content must be text.");
  const { blocks, issues } = splitCards(text);
  if (!blocks.length && !issues.length) throw new VCardImportError("The VCF file contains no contacts.");
  const contacts: ImportedVCard[] = [];
  blocks.forEach((sourceText, index) => {
    const before = issues.length;
    const contact = parseCard(sourceText, index + 1, issues);
    if (contact) contacts.push({ contact, sourceText });
    if (issues.length > before) { /* diagnostics intentionally remain attached to this result */ }
  });
  return { contacts, issues };
}

/** Reads and decodes a local .vcf file; contact data never leaves the browser. */
export async function importVCardFile(file: File): Promise<VCardImportResult> {
  if (file.size > MAX_IMPORT_BYTES) throw new VCardImportError(`File exceeds the ${MAX_IMPORT_BYTES / 1024 / 1024} MiB limit.`);
  if (!file.name.toLowerCase().endsWith(".vcf")) throw new VCardImportError("Choose a .vcf file.");
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let text: string;
    if (bytes[0] === 0xff && bytes[1] === 0xfe) text = new TextDecoder("utf-16le").decode(bytes.subarray(2));
    else if (bytes[0] === 0xfe && bytes[1] === 0xff) text = new TextDecoder("utf-16be").decode(bytes.subarray(2));
    else {
      const body = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf ? bytes.subarray(3) : bytes;
      try { text = new TextDecoder("utf-8", { fatal: true }).decode(body); }
      catch { text = new TextDecoder("windows-1252").decode(body); }
    }
    return parseVCardText(text);
  } catch (error) {
    if (error instanceof VCardImportError) throw error;
    throw new VCardImportError("The VCF file is damaged or could not be decoded.", { cause: error });
  }
}
