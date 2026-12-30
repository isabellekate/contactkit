import type { ContactValue, ValidationResult } from "../../types/contact";
import { normalizePhone } from "./normalize";

/** Checks common email syntax only; this does not verify deliverability or full RFC compliance. */
export function validateEmail(value: ContactValue, itemIndex?: number): ValidationResult {
  const email = value.original.trim();
  const result = (status: ValidationResult["status"], code: string, message: string): ValidationResult => ({
    field: "emails",
    ...(itemIndex === undefined ? {} : { itemIndex }),
    status,
    code,
    message,
  });

  if (!email) return result("invalid", "email.missing", "Email address is empty.");
  if (/\s/.test(email)) return result("invalid", "email.whitespace", "Email address cannot contain internal whitespace.");
  const atCount = [...email].filter((character) => character === "@").length;
  if (atCount === 0) return result("invalid", "email.missing_at", "Email address must contain @.");
  if (atCount > 1) return result("invalid", "email.multiple_at", "Email address must contain exactly one @.");

  const [local, domain] = email.split("@");
  if (!local) return result("invalid", "email.missing_local", "Email address must have text before @.");
  if (!domain) return result("invalid", "email.missing_domain", "Email address must have a domain after @.");
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return result("invalid", "email.malformed_local", "Email local part has an invalid dot placement.");
  }
  const labels = domain.split(".");
  if (labels.length < 2 || labels.some((label) => !label)) {
    return result("invalid", "email.malformed_domain", "Email domain must contain non-empty labels and a suffix.");
  }
  if (labels.some((label) => !/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label))) {
    return result("invalid", "email.malformed_domain", "Email domain labels may use letters, numbers, and internal hyphens.");
  }
  if (!/^[A-Za-z]{2,}$/.test(labels.at(-1)!)) {
    return result("invalid", "email.malformed_domain", "Email domain suffix must contain at least two letters.");
  }
  return result("valid", "email.valid", "Email address has a common valid format.");
}

/** Checks phone syntax only; it cannot verify that a real number is assigned or reachable. */
export function validatePhone(value: ContactValue, itemIndex?: number): ValidationResult {
  const phone = normalizePhone(value.original);
  const result = (status: ValidationResult["status"], code: string, message: string): ValidationResult => ({
    field: "phones",
    ...(itemIndex === undefined ? {} : { itemIndex }),
    status,
    code,
    message,
  });

  if (!phone) return result("invalid", "phone.missing", "Phone number is empty.");
  const extensionParts = phone.split(/;ext=/i);
  if (extensionParts.length > 2) return result("invalid", "phone.malformed_extension", "Phone number has more than one extension marker.");
  const main = extensionParts[0];
  if (extensionParts.length === 2 && !/^\d+$/.test(extensionParts[1])) {
    return result("invalid", "phone.malformed_extension", "Extension must contain digits only.");
  }
  if (main.includes("+") && (!main.startsWith("+") || main.indexOf("+") !== main.lastIndexOf("+"))) {
    return result("invalid", "phone.malformed_prefix", "A single plus sign is allowed only at the beginning of a phone number.");
  }
  if (!/^(?:\+)?[\d\s().-]+$/.test(main)) {
    return result("invalid", "phone.invalid_characters", "Phone number contains unsupported characters or extension syntax.");
  }
  if (main.includes("+") && !main.startsWith("+")) {
    return result("invalid", "phone.malformed_prefix", "A plus sign is allowed only at the beginning of a phone number.");
  }
  const digits = main.replace(/\D/g, "");
  if (!digits) return result("invalid", "phone.missing_digits", "Phone number must contain digits.");
  if (main.startsWith("+")) return result("warning", "phone.regional_validity_unknown", "Phone syntax is valid, but regional validity is unknown.");
  return result("warning", "phone.regional_validity_unknown", "Phone syntax is valid, but without a country code regional validity is unknown.");
}
