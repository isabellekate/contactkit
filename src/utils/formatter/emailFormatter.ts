import type { Contact, ContactValue } from "../../types/contact";
import { normalizeEmail } from "../contact/normalize";
import { validateEmail } from "../contact/validate";

export type EmailEntryStatus = "valid" | "invalid" | "empty";

export interface EmailListEntry {
  /** Exact source token, including surrounding whitespace. */
  original: string;
  /** Optional source contact kept paired with this email through sorting. */
  contact?: Contact;
}

export interface ProcessedEmailEntry extends EmailListEntry {
  normalized: string;
  status: EmailEntryStatus;
  duplicate: boolean;
}

export interface EmailFormatterOptions {
  deduplicate?: boolean;
  sortAlphabetically?: boolean;
  separator?: ", " | "; " | "\n";
  /** Contacts correspond to parsed tokens by position, including empty tokens. */
  contacts?: readonly (Contact | undefined)[];
}

export interface EmailFormatterResult {
  entries: ProcessedEmailEntry[];
  outputEntries: ProcessedEmailEntry[];
  formatted: string;
  statistics: {
    total: number;
    valid: number;
    invalid: number;
    empty: number;
    duplicates: number;
    output: number;
  };
}

/** Splits pasted email lists on the supported delimiters without dropping blank tokens. */
export function parseEmailList(input: string): string[] {
  return input.split(/[,;\t]|\r\n|\r|\n/);
}

/** Validates, marks duplicates, optionally cleans the result, and formats a pasted list. */
export function processEmailList(
  input: string | readonly EmailListEntry[],
  options: EmailFormatterOptions = {},
): EmailFormatterResult {
  const sourceEntries: EmailListEntry[] = typeof input === "string"
    ? parseEmailList(input).map((original, index) => ({ original, contact: options.contacts?.[index] }))
    : input.map((entry) => ({ original: entry.original, ...(entry.contact ? { contact: entry.contact } : {}) }));

  const seen = new Set<string>();
  let duplicateCount = 0;
  const entries = sourceEntries.map((entry): ProcessedEmailEntry => {
    const emailValue: ContactValue = { original: entry.original };
    const normalized = normalizeEmail(entry.original);
    const status: EmailEntryStatus = entry.original.trim() === ""
      ? "empty"
      : validateEmail(emailValue).status === "valid" ? "valid" : "invalid";
    const duplicate = status !== "empty" && seen.has(normalized);
    if (status !== "empty") {
      if (duplicate) duplicateCount += 1;
      else seen.add(normalized);
    }
    return { ...entry, normalized, status, duplicate };
  });

  let outputEntries = entries.filter((entry) => entry.status === "valid");
  if (options.deduplicate) outputEntries = outputEntries.filter((entry) => !entry.duplicate);
  if (options.sortAlphabetically) {
    outputEntries = [...outputEntries].sort((a, b) => a.normalized.localeCompare(b.normalized));
  }

  return {
    entries,
    outputEntries,
    formatted: outputEntries.map((entry) => entry.original.trim()).join(options.separator ?? "\n"),
    statistics: {
      total: entries.length,
      valid: entries.filter((entry) => entry.status === "valid").length,
      invalid: entries.filter((entry) => entry.status === "invalid").length,
      empty: entries.filter((entry) => entry.status === "empty").length,
      duplicates: duplicateCount,
      output: outputEntries.length,
    },
  };
}
