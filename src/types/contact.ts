/** A contact value keeps its source text; normalization is stored separately. */
export interface ContactValue {
  /** Unmodified value as entered or imported. */
  original: string;
  /** Optional comparison or cleanup value; never replaces `original`. */
  normalized?: string;
  /** Optional context such as "work" or "mobile". */
  label?: string;
}

/** Shared contact shape used by the formatter, card generator, and comparer. */
export interface Contact {
  id: string;
  firstName?: ContactValue;
  middleName?: ContactValue;
  lastName?: ContactValue;
  displayName?: ContactValue;
  /** Initialize to [] when creating a contact with no email values. */
  emails: ContactValue[];
  /** Initialize to [] when creating a contact with no phone values. */
  phones: ContactValue[];
  organization?: ContactValue;
  jobTitle?: ContactValue;
  address?: ContactValue;
  website?: ContactValue;
  notes?: ContactValue;
}

/** Contact property a validation result refers to. */
export type ContactField =
  | "firstName"
  | "middleName"
  | "lastName"
  | "displayName"
  | "emails"
  | "phones"
  | "organization"
  | "jobTitle"
  | "address"
  | "website"
  | "notes";

/** One field-level validation outcome; itemIndex selects an email or phone. */
export interface ValidationResult {
  field: ContactField;
  itemIndex?: number;
  status: "valid" | "invalid" | "warning";
  code: string;
  message: string;
}
