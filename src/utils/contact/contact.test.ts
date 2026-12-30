import { describe, expect, it } from "vitest";
import type { Contact, ContactValue } from "../../types/contact";
import { contactFixtures } from "./fixtures";
import { createContact, getDisplayName, isEmptyContact, normalizeContact, normalizeText, validateContact } from "./contact";
import { normalizeEmail, normalizePhone } from "./normalize";
import { validateEmail, validatePhone } from "./validate";

const value = (original: string): ContactValue => ({ original });
const blank = (): Contact => ({ id: "test", emails: [], phones: [] });

describe("contact utilities", () => {
  it("creates unique contacts with independent initialized arrays", () => {
    const a = createContact(); const b = createContact();
    expect(a.id).toBeTruthy(); expect(b.id).not.toBe(a.id);
    expect(a.emails).toEqual([]); expect(a.phones).toEqual([]);
    a.emails.push(value("a@example.test"));
    expect(b.emails).toEqual([]);
  });

  it.each([["  Ada  ", "Ada"], ["\nhello\nworld\n", "hello\nworld"]])("normalizes text %j", (input, expected) => {
    expect(normalizeText(input)).toBe(expected);
  });

  it.each([
    ["  User.Tag+promo@EXAMPLE.COM ", "User.Tag+promo@example.com"],
    ["USER@MAIL.EXAMPLE", "USER@mail.example"],
  ])("normalizes email without destructive local-part edits", (input, expected) => expect(normalizeEmail(input)).toBe(expected));

  it.each([
    ["+44 (020) 0123-4567 ext 089", "+4402001234567;ext=089"],
    ["'+44 (020) 0123-4567;ext=089", "+4402001234567;ext=089"],
    ["001-234-567", "001234567"],
  ])("normalizes phone %s", (input, expected) => expect(normalizePhone(input)).toBe(expected));

  it.each([
    ["ada@example.test", "valid"], ["", "email.missing"], ["a@@b.test", "email.multiple_at"],
    ["a b@example.test", "email.whitespace"], ["a@-bad.test", "email.malformed_domain"],
  ])("validates email %s", (input, expected) => {
    const result = validateEmail(value(input));
    expect(result.status === "valid" ? result.status : result.code).toBe(expected);
  });

  it.each([
    ["+1 555 123 4567;ext=09", "warning"], ["'+1 555 123 4567;ext=09", "warning"], ["0012345", "warning"], ["", "phone.missing"],
    ["+1 555 ABC", "phone.invalid_characters"], ["12+34", "phone.malformed_prefix"],
    ["555;ext=ab", "phone.malformed_extension"], ["'++1 555 123 4567", "phone.malformed_prefix"], ["'+1 555+123", "phone.malformed_prefix"],
  ])("validates phone %s", (input, expected) => {
    const result = validatePhone(value(input));
    expect(result.status === "warning" ? result.status : result.code).toBe(expected);
  });

  it("keeps spreadsheet protection visible in originals while normalizing and validating the phone", () => {
    const contact = normalizeContact({ ...blank(), phones: [value("'+1 (202) 555-0121 ext 089")] });
    expect(contact.phones[0]).toEqual({ original: "'+1 (202) 555-0121 ext 089", normalized: "+12025550121;ext=089" });
    expect(validateContact(contact).errors).toEqual([]);
  });

  it("uses display name fallbacks in order", () => {
    expect(getDisplayName({ ...blank(), displayName: value("Preferred"), firstName: value("Ada") })).toBe("Preferred");
    expect(getDisplayName({ ...blank(), firstName: value("Ada"), middleName: value("M"), lastName: value("Example") })).toBe("Ada M Example");
    expect(getDisplayName({ ...blank(), emails: [value(" "), value("a@example.test")], phones: [value("555")]})).toBe("a@example.test");
    expect(getDisplayName({ ...blank(), phones: [value("555")]})).toBe("555");
    expect(getDisplayName(blank())).toBe("Unnamed contact");
  });

  it("recognizes empty and populated contacts without requiring optional fields", () => {
    expect(isEmptyContact(blank())).toBe(true);
    expect(isEmptyContact({ ...blank(), notes: value("\n  ") })).toBe(true);
    expect(isEmptyContact({ ...blank(), notes: value("memo") })).toBe(false);
  });

  it("normalizes without mutating or losing originals, labels, IDs, or multiline notes", () => {
    const source = structuredClone(contactFixtures[0]);
    const before = structuredClone(source);
    const normalized = normalizeContact(source);
    expect(source).toEqual(before);
    expect(normalized.id).toBe(source.id);
    expect(normalized.emails[0]).toMatchObject({ original: source.emails[0].original, label: "work", normalized: "Ada+demo@example.test" });
    expect(normalized.phones[0].original).toBe(source.phones[0].original);
    expect(normalized.notes?.original).toBe("Line one\nLine two");
    expect(normalized.notes?.normalized).toBe("Line one\nLine two");
  });

  it("keeps missing optional fields out of validation and separates warnings", () => {
    const result = validateContact({ ...blank(), emails: [value("bad@@example.test")], phones: [value("555-0100")] });
    expect(result.errors.map((item) => item.code)).toEqual(["email.multiple_at"]);
    expect(result.warnings.map((item) => item.code)).toEqual(["phone.regional_validity_unknown"]);
    expect(validateContact(blank())).toEqual({ errors: [], warnings: [] });
  });
});
