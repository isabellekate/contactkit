import type { Contact } from "../../types/contact";
import { isEmptyContact, validateContact } from "./contact";
import { normalizeEmail, normalizePhone } from "./normalize";

export type ComparisonClassification = "existing" | "new" | "possible-match" | "conflict" | "invalid";

export interface ContactComparison {
  incomingContactId: string;
  classification: ComparisonClassification;
  matchedContactIds: string[];
  reasons: string[];
}

type IndexedContact = { contact: Contact; emails: Set<string>; phones: Set<string>; names: Set<string> };

function nameKeys(contact: Contact): Set<string> {
  const keys = new Set<string>();
  const full = [contact.firstName, contact.middleName, contact.lastName]
    .map((part) => part?.original.trim().toLocaleLowerCase() ?? "").filter(Boolean).join(" ");
  const display = contact.displayName?.original.trim().toLocaleLowerCase();
  if (full) keys.add(full);
  if (display) keys.add(display);
  return keys;
}

function identityConflicts(left: IndexedContact, right: IndexedContact): boolean {
  return left.names.size > 0 && right.names.size > 0 && ![...left.names].some((name) => right.names.has(name));
}

function indexContact(contact: Contact): IndexedContact {
  return {
    contact,
    emails: new Set(contact.emails.map(({ original }) => normalizeEmail(original)).filter(Boolean)),
    phones: new Set(contact.phones.map(({ original }) => normalizePhone(original)).filter(Boolean)),
    names: nameKeys(contact),
  };
}

/** Compares incoming contacts without changing either source collection. Lookups are indexed by identifiers and names. */
export function compareContacts(existingContacts: readonly Contact[], incomingContacts: readonly Contact[]): ContactComparison[] {
  const indexedExisting = existingContacts.map(indexContact);
  const byEmail = new Map<string, Set<number>>();
  const byEmailCaseFolded = new Map<string, Set<number>>();
  const byPhone = new Map<string, Set<number>>();
  const byName = new Map<string, Set<number>>();
  const add = (index: Map<string, Set<number>>, key: string, contactIndex: number) => {
    const matches = index.get(key) ?? new Set<number>();
    matches.add(contactIndex);
    index.set(key, matches);
  };
  indexedExisting.forEach((entry, contactIndex) => {
    entry.emails.forEach((email) => add(byEmail, email, contactIndex));
    entry.emails.forEach((email) => add(byEmailCaseFolded, email.toLocaleLowerCase(), contactIndex));
    entry.phones.forEach((phone) => {
      add(byPhone, phone, contactIndex);
      const digits = phone.replace(/\D/g, "");
      if (phone.startsWith("+") && digits.length >= 7) add(byPhone, `local-suffix:${digits.slice(-7)}`, contactIndex);
      if (!phone.startsWith("+") && digits.length >= 7) add(byPhone, `international-suffix:${digits.slice(-7)}`, contactIndex);
    });
    entry.names.forEach((name) => add(byName, name, contactIndex));
  });

  const seenIncomingByEmail = new Map<string, Set<string>>();
  const seenIncomingByPhone = new Map<string, Set<string>>();
  const results: ContactComparison[] = [];

  incomingContacts.forEach((contact) => {
    const validation = validateContact(contact);
    if (isEmptyContact(contact) || validation.errors.length) {
      results.push({ incomingContactId: contact.id, classification: "invalid", matchedContactIds: [], reasons: [isEmptyContact(contact) ? "Contact has no populated information." : validation.errors.map((error) => error.message).join(" ")] });
      return;
    }

    const incoming = indexContact(contact);
    const exactHits = new Map<number, Set<string>>();
    const possibleHits = new Map<number, Set<string>>();
    const addReason = (target: Map<number, Set<string>>, contactIndex: number, reason: string) => {
      const reasons = target.get(contactIndex) ?? new Set<string>();
      reasons.add(reason);
      target.set(contactIndex, reasons);
    };

    incoming.emails.forEach((email) => {
      byEmail.get(email)?.forEach((i) => addReason(exactHits, i, `Email ${email} matches.`));
      byEmailCaseFolded.get(email.toLocaleLowerCase())?.forEach((i) => {
        if (!indexedExisting[i].emails.has(email)) addReason(possibleHits, i, `Email ${email} differs only by letter case.`);
      });
    });
    incoming.phones.forEach((phone) => {
      byPhone.get(phone)?.forEach((i) => addReason(exactHits, i, `Phone ${phone} matches.`));
      const digits = phone.replace(/\D/g, "");
      if (digits.length >= 7) {
        const suffixKey = `${phone.startsWith("+") ? "international" : "local"}-suffix:${digits.slice(-7)}`;
        byPhone.get(suffixKey)?.forEach((i) => addReason(possibleHits, i, `Phone ${phone} may be a local/international variant.`));
      }
    });
    incoming.names.forEach((name) => byName.get(name)?.forEach((i) => addReason(possibleHits, i, `Name “${name}” matches.`)));

    const ownEmailCandidates = new Set<string>();
    incoming.emails.forEach((email) => {
      seenIncomingByEmail.get(email)?.forEach((id) => ownEmailCandidates.add(id));
      seenIncomingByEmail.get(`casefold:${email.toLocaleLowerCase()}`)?.forEach((id) => ownEmailCandidates.add(id));
    });
    const ownPhoneCandidates = new Set<string>();
    incoming.phones.forEach((phone) => seenIncomingByPhone.get(phone)?.forEach((id) => ownPhoneCandidates.add(id)));
    const duplicateIds = new Set([...ownEmailCandidates, ...ownPhoneCandidates]);

    const exactIndices = [...exactHits.keys()];
    const exactEntries = exactIndices.map((i) => indexedExisting[i]);
    const allExactIds = exactEntries.map(({ contact }) => contact.id);
    const conflictingIdentity = exactEntries.some((entry) => identityConflicts(incoming, entry));
    const candidates = new Set<number>([...exactIndices, ...possibleHits.keys()]);
    const matchedContactIds = [...new Set([...allExactIds, ...[...candidates].map((i) => indexedExisting[i].contact.id), ...duplicateIds])];
    const reasons = [...new Set([...exactHits.values(), ...possibleHits.values()].flatMap((set) => [...set]))];

    if (duplicateIds.size) reasons.push(`Incoming contact repeats an identifier from ${[...duplicateIds].join(", ")}.`);
    const exactPointsToMultiple = exactIndices.length > 1;
    const identifiersDisagree = [...exactHits.values()].some((ids) => ids.size > 0) && exactIndices.some((i) => {
      const matchedReasons = exactHits.get(i)!;
      return [...matchedReasons].some((reason) => reason.startsWith("Email ")) && [...exactIndices].some((other) => other !== i && [...(exactHits.get(other) ?? [])].some((r) => r.startsWith("Phone ")));
    });

    let classification: ComparisonClassification;
    if (exactIndices.length && (conflictingIdentity || exactPointsToMultiple || identifiersDisagree)) {
      classification = "conflict";
      if (conflictingIdentity) reasons.push("A matching identifier has conflicting name information.");
      if (exactPointsToMultiple) reasons.push("Matching identifiers point to multiple existing contacts.");
      if (identifiersDisagree) reasons.push("Email and phone identifiers point to different existing contacts.");
    } else if (exactIndices.length) {
      classification = "existing";
    } else if (candidates.size || duplicateIds.size) {
      classification = "possible-match";
      if (!reasons.length) reasons.push("A credible candidate needs review.");
    } else {
      classification = "new";
      reasons.push("No matching identifiers or credible possible matches were found.");
    }
    results.push({ incomingContactId: contact.id, classification, matchedContactIds, reasons });

    incoming.emails.forEach((email) => {
      const ids = seenIncomingByEmail.get(email) ?? new Set<string>();
      ids.add(contact.id);
      seenIncomingByEmail.set(email, ids);
      const foldedKey = `casefold:${email.toLocaleLowerCase()}`;
      const foldedIds = seenIncomingByEmail.get(foldedKey) ?? new Set<string>();
      foldedIds.add(contact.id);
      seenIncomingByEmail.set(foldedKey, foldedIds);
    });
    incoming.phones.forEach((phone) => {
      const ids = seenIncomingByPhone.get(phone) ?? new Set<string>();
      ids.add(contact.id);
      seenIncomingByPhone.set(phone, ids);
    });
  });
  return results;
}
