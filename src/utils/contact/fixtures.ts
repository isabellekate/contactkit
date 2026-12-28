import type { Contact, ContactValue } from "../../types/contact";

const value = (original: string, label?: string): ContactValue => ({ original, ...(label ? { label } : {}) });

/** Fictional records for contact utility tests only. */
export const contactFixtures: Contact[] = [
  { id: "fixture-ada", firstName: value("Ada"), lastName: value("Example"), emails: [value("Ada+demo@EXAMPLE.test", "work")], phones: [value("+44 (020) 0123-4567 ext 89", "office")], notes: value("Line one\nLine two") },
  { id: "fixture-missing", emails: [], phones: [] },
  { id: "fixture-bad", emails: [value("bad@@example..test")], phones: [value("+1 (555) 12A-0000") ] },
];
