import { useMemo, useRef, useState } from "react";
import { Fragment } from "react";
import type { ChangeEvent } from "react";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { FileUpload } from "../components/ui/FileUpload";
import { ContactEditor } from "../components/contact/ContactEditor";
import { Container } from "../components/ui/Container";
import type { Contact } from "../types/contact";
import { getDisplayName, validateContact } from "../utils/contact/contact";
import { compareContacts, type ComparisonClassification, type ContactComparison } from "../utils/contact/compare";
import {
  cardFields,
  contactFromMappedColumns,
  guessCardMapping,
  paginateContacts,
  generateVCardZip,
  validateCard,
  type CardMapping,
} from "../utils/contact/cardGenerator";
import { importVCardFile, type ImportedVCard, type VCardImportIssue } from "../utils/contact/vcardImport";
import { importCsvFile, importXlsxFile, type TabularImport } from "../utils/formatter/tableFiles";
import { canSelectComparison, getEligibleSelectedContacts, keepUnchangedSelections, selectAllNewContacts } from "../utils/contact/selection";
import { downloadCombinedVCard, generateCombinedVCard } from "../utils/contact/vcard";
import { buildComparisonCsvReport } from "../utils/contact/comparisonReport";
import { comparisonExistingContacts, comparisonIncomingCsv, comparisonIncomingContacts, comparisonIncomingHeaders, comparisonIncomingRows, downloadSampleFile, sampleXlsx } from "../utils/sampleData";

type ExistingData = { fileName: string; contacts: ImportedVCard[]; issues: VCardImportIssue[] };
type IncomingData =
  | { kind: "vcard"; fileName: string; contacts: ImportedVCard[]; issues: VCardImportIssue[] }
  | { kind: "table"; file: File; data: TabularImport; mapping: CardMapping };

const PAGE_SIZE = 25;
const PREVIEW_PAGE_SIZE = 5;
const classifications: { value: ComparisonClassification | "all"; label: string }[] = [
  { value: "all", label: "All classifications" },
  { value: "existing", label: "Existing" },
  { value: "new", label: "New" },
  { value: "possible-match", label: "Possible Match" },
  { value: "conflict", label: "Conflict" },
  { value: "invalid", label: "Invalid" },
];

function values(contact: Contact, field: "emails" | "phones"): string {
  return contact[field].map((value) => value.original).filter(Boolean).join(", ") || "—";
}

function downloadBlob(filename: string, bytes: BlobPart, mime: string): void {
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; anchor.hidden = true;
  document.body.append(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
}

function classificationLabel(classification: ComparisonClassification): string {
  return classifications.find((item) => item.value === classification)?.label ?? classification;
}

function ResultContactDetails({ contact, title }: { contact: Contact; title: string }) {
  return <article className="grid min-w-0 gap-1 rounded-lg border border-border bg-background p-3 text-sm">
    <h5 className="min-w-0 break-words font-semibold text-primary [overflow-wrap:anywhere]">{title}: {getDisplayName(contact)}</h5>
    <p className="break-words text-secondary [overflow-wrap:anywhere]">Email: {values(contact, "emails")}</p>
    <p className="break-words text-secondary [overflow-wrap:anywhere]">Phone: {values(contact, "phones")}</p>
  </article>;
}

function ContactPreview({ contact }: { contact: Contact }) {
  const validation = validateContact(contact);
  const warningGroups = [...validation.warnings.reduce((groups, warning) => {
    const group = groups.get(warning.message) ?? [];
    group.push(warning);
    groups.set(warning.message, group);
    return groups;
  }, new Map<string, typeof validation.warnings>())];
  const fields = [
    ...contact.emails.map((item) => `Email: ${item.original}${item.label ? ` (${item.label})` : ""}`),
    ...contact.phones.map((item) => `Phone: ${item.original}${item.label ? ` (${item.label})` : ""}`),
    ...[
      ["Organization", contact.organization], ["Job title", contact.jobTitle], ["Address", contact.address],
      ["Website", contact.website], ["Notes", contact.notes],
    ].flatMap(([label, item]) => item ? [`${label}: ${(item as { original: string }).original}`] : []),
  ];
  return <article className="grid min-w-0 gap-2 rounded-lg border border-border p-4">
    <h4 className="font-semibold text-primary">{getDisplayName(contact)}</h4>
    {fields.length ? <ul className="grid gap-1 break-words text-sm text-secondary">{fields.map((field, index) => <li key={`${index}-${field}`}>{field}</li>)}</ul> : <p className="text-sm text-secondary">No populated details.</p>}
    {validation.errors.length > 0 && <div><p className="text-sm font-semibold text-accent">Validation errors</p><ul className="list-inside list-disc text-sm text-accent">{validation.errors.map((error, index) => <li key={`${error.code}-${index}`}>{error.message}</li>)}</ul></div>}
    {validation.warnings.length > 0 && <details className="text-sm text-secondary"><summary className="cursor-pointer font-semibold">{validation.warnings.length} validation {validation.warnings.length === 1 ? "warning" : "warnings"}</summary><ul className="mt-2 list-inside list-disc">{warningGroups.map(([message, warnings]) => <li key={message}>{warnings.length > 1 ? `${warnings.length} occurrences: ` : ""}{message}</li>)}</ul></details>}
  </article>;
}

function ContactList({ contacts, page, onPageChange, label }: { contacts: Contact[]; page: number; onPageChange: (page: number) => void; label: string }) {
  const pageCount = Math.max(1, Math.ceil(contacts.length / PREVIEW_PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  if (!contacts.length) return <p className="text-sm text-secondary">No valid contact records were found in this file.</p>;
  return <details className="grid gap-3 rounded-lg border border-border p-3">
    <summary className="cursor-pointer font-semibold text-primary">Show imported contact preview ({contacts.length.toLocaleString()} {contacts.length === 1 ? "contact" : "contacts"})</summary>
    <div className="grid gap-3 pt-2">
    <p className="text-sm text-secondary">Showing {(safePage - 1) * PREVIEW_PAGE_SIZE + 1}–{Math.min(safePage * PREVIEW_PAGE_SIZE, contacts.length)} of {contacts.length.toLocaleString()} contacts · page {safePage} of {pageCount}</p>
    <div className="grid gap-3">{paginateContacts(contacts, safePage, PREVIEW_PAGE_SIZE).map((contact) => <ContactPreview key={contact.id} contact={contact} />)}</div>
    {pageCount > 1 && <nav aria-label={`${label} preview pages`} className="flex items-center justify-between gap-3">
      <Button type="button" variant="outline" disabled={safePage <= 1} onClick={() => onPageChange(safePage - 1)}>Previous</Button>
      <span className="text-sm text-secondary">Page {safePage} of {pageCount}</span>
      <Button type="button" variant="outline" disabled={safePage >= pageCount} onClick={() => onPageChange(safePage + 1)}>Next</Button>
    </nav>}
    </div>
  </details>;
}

function IssueList({ issues }: { issues: VCardImportIssue[] }) {
  if (!issues.length) return null;
  const malformed = issues.filter((issue) => issue.kind === "malformed-record");
  const warnings = issues.filter((issue) => issue.kind !== "malformed-record");
  const warningGroups = [...warnings.reduce((groups, issue) => {
    const group = groups.get(issue.message) ?? [];
    group.push(issue);
    groups.set(issue.message, group);
    return groups;
  }, new Map<string, VCardImportIssue[]>())];
  return <div className="grid gap-3">
    {malformed.length > 0 && <Alert variant="error"><p className="font-semibold">Malformed records ({malformed.length})</p><ul className="mt-1 list-inside list-disc">{malformed.map((issue, index) => <li key={`${issue.record}-${index}`}>Record {issue.record}: {issue.message}</li>)}</ul></Alert>}
    {warnings.length > 0 && <Alert variant="warning"><details><summary className="cursor-pointer font-semibold">{warnings.length} import {warnings.length === 1 ? "warning" : "warnings"} across {warningGroups.length} {warningGroups.length === 1 ? "type" : "types"}</summary><ul className="mt-1 list-inside list-disc">{warningGroups.map(([message, occurrences]) => <li key={message}>{occurrences.length > 1 ? `${occurrences.length} occurrences. ` : ""}{message}<details className="ml-4"><summary className="cursor-pointer">Show affected records</summary><ul className="list-inside list-disc">{occurrences.map((issue, index) => <li key={`${issue.record}-${index}`}>Record {issue.record}{issue.property ? ` · ${issue.property}` : ""}</li>)}</ul></details></li>)}</ul></details></Alert>}
  </div>;
}

export function ContactComparisonPage() {
  const [existing, setExisting] = useState<ExistingData | null>(null);
  const [incoming, setIncoming] = useState<IncomingData | null>(null);
  const [existingLoading, setExistingLoading] = useState(false);
  const [incomingLoading, setIncomingLoading] = useState(false);
  const [existingError, setExistingError] = useState("");
  const [incomingError, setIncomingError] = useState("");
  const [existingPage, setExistingPage] = useState(1);
  const [incomingPage, setIncomingPage] = useState(1);
  const [comparisonSnapshot, setComparisonSnapshot] = useState<{ existingSource: ExistingData; incomingSource: IncomingData; incomingContacts: Contact[]; results: ContactComparison[] } | null>(null);
  const [comparing, setComparing] = useState(false);
  const [comparisonError, setComparisonError] = useState("");
  const [classificationFilter, setClassificationFilter] = useState<ComparisonClassification | "all">("all");
  const [search, setSearch] = useState("");
  const [resultsPage, setResultsPage] = useState(1);
  const [expandedResults, setExpandedResults] = useState<Set<string>>(new Set());
  const [incomingEdits, setIncomingEdits] = useState<Record<string, Contact>>({});
  const [editingIncoming, setEditingIncoming] = useState<Contact | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set());
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  const sourceIncomingContacts = useMemo(() => {
    if (!incoming) return [];
    if (incoming.kind === "vcard") return incoming.contacts.map((entry) => entry.contact);
    return incoming.data.rows.map((row, index) => contactFromMappedColumns(row, incoming.data.headers, incoming.mapping, `incoming-${index}`));
  }, [incoming]);
  const incomingContacts = useMemo(() => sourceIncomingContacts.map((contact) => incomingEdits[contact.id] ?? contact), [sourceIncomingContacts, incomingEdits]);

  const existingValidation = useMemo(() => existing?.contacts.map(({ contact }) => validateCard(contact)) ?? [], [existing]);
  const incomingValidation = useMemo(() => incomingContacts.map(validateCard), [incomingContacts]);

  async function loadExisting(file: File) {
    setExistingLoading(true); setExistingError("");
    try {
      const result = await importVCardFile(file);
      setExisting({ fileName: file.name, contacts: result.contacts, issues: result.issues });
      setComparisonSnapshot(null);
      setExistingPage(1);
      setSelectedIds(new Set()); setReviewedIds(new Set());
    } catch (error) { setExistingError(error instanceof Error ? error.message : "Could not read this VCF file."); }
    finally { setExistingLoading(false); }
  }

  async function loadIncoming(file: File, worksheet?: string) {
    setIncomingLoading(true); setIncomingError("");
    try {
      if (file.name.toLowerCase().endsWith(".vcf")) {
        const result = await importVCardFile(file);
        setIncoming({ kind: "vcard", fileName: file.name, contacts: result.contacts, issues: result.issues });
      } else {
        const data = file.name.toLowerCase().endsWith(".xlsx") ? await importXlsxFile(file, worksheet) : await importCsvFile(file);
        setIncoming({ kind: "table", file, data, mapping: { ...guessCardMapping(data.headers), email: undefined, phone: undefined, emails: data.headers.flatMap((header, index) => /e.?mail/i.test(header) ? [index] : []), phones: data.headers.flatMap((header, index) => /phone|mobile|telephone/i.test(header) ? [index] : []) } });
      }
      setComparisonSnapshot(null);
      setIncomingEdits({}); setEditingIncoming(null); setSelectedIds(new Set()); setReviewedIds(new Set());
      setIncomingPage(1);
    } catch (error) { setIncomingError(error instanceof Error ? error.message : "Could not read this incoming file."); }
    finally { setIncomingLoading(false); }
  }

  async function trySampleData() {
    if ((existing || incoming) && !window.confirm("Replace the current comparison datasets with the fictional sample files?")) return;
    const existingFile = new File([generateCombinedVCard(comparisonExistingContacts)], "contactkit-existing-sample.vcf", { type: "text/vcard" });
    const incomingFile = new File([comparisonIncomingCsv()], "contactkit-incoming-sample.csv", { type: "text/csv" });
    await loadExisting(existingFile);
    await loadIncoming(incomingFile);
  }

  async function downloadComparisonSample(format: "existing-vcf" | "incoming-csv" | "incoming-xlsx" | "incoming-vcf") {
    try {
      if (format === "existing-vcf") downloadSampleFile("contactkit-existing-sample.vcf", generateCombinedVCard(comparisonExistingContacts), "text/vcard;charset=utf-8");
      else if (format === "incoming-csv") downloadSampleFile("contactkit-incoming-sample.csv", comparisonIncomingCsv(), "text/csv;charset=utf-8");
      else if (format === "incoming-xlsx") { const bytes = await sampleXlsx(comparisonIncomingHeaders, comparisonIncomingRows); const buffer = new ArrayBuffer(bytes.byteLength); new Uint8Array(buffer).set(bytes); downloadSampleFile("contactkit-incoming-sample.xlsx", buffer, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
      else downloadSampleFile("contactkit-incoming-valid-sample.vcf", generateCombinedVCard(comparisonIncomingContacts.filter((contact) => validateCard(contact).valid)), "text/vcard;charset=utf-8");
    } catch (cause) { setIncomingError(cause instanceof Error ? cause.message : "Could not create the sample download."); }
  }

  function existingFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void loadExisting(file);
    event.target.value = "";
  }
  function incomingFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void loadIncoming(file);
    event.target.value = "";
  }
  function clearExisting() { setExisting(null); setComparisonSnapshot(null); setExistingError(""); setExistingPage(1); setSelectedIds(new Set()); setReviewedIds(new Set()); }
  function clearIncoming() { setIncoming(null); setComparisonSnapshot(null); setIncomingError(""); setIncomingPage(1); setIncomingEdits({}); setEditingIncoming(null); setSelectedIds(new Set()); setReviewedIds(new Set()); }

  const existingContacts = useMemo(() => existing?.contacts.map(({ contact }) => contact) ?? [], [existing]);
  const currentComparison = useMemo(() => {
    if (comparisonSnapshot?.existingSource !== existing || comparisonSnapshot.incomingSource !== incoming) return null;
    return comparisonSnapshot.incomingContacts === incomingContacts
      ? comparisonSnapshot.results
      : compareContacts(existing?.contacts.map(({ contact }) => contact) ?? [], incomingContacts);
  }, [comparisonSnapshot, existing, incoming, incomingContacts]);
  const incomingById = useMemo(() => new Map(incomingContacts.map((contact) => [contact.id, contact])), [incomingContacts]);
  const existingById = useMemo(() => new Map(existingContacts.map((contact) => [contact.id, contact])), [existingContacts]);
  const comparisonCounts = useMemo(() => {
    const counts: Record<ComparisonClassification, number> = { existing: 0, new: 0, "possible-match": 0, conflict: 0, invalid: 0 };
    currentComparison?.forEach(({ classification }) => { counts[classification]++; });
    return counts;
  }, [currentComparison]);
  const duplicateIncomingIds = useMemo(() => {
    const ids = new Set<string>();
    currentComparison?.forEach((result) => {
      if (result.reasons.some((reason) => reason.startsWith("Incoming contact repeats an identifier from "))) {
        ids.add(result.incomingContactId);
        result.matchedContactIds.forEach((id) => { if (incomingById.has(id)) ids.add(id); });
      }
    });
    return ids;
  }, [currentComparison, incomingById]);
  const eligibleSelectedContacts = useMemo(() => getEligibleSelectedContacts(currentComparison ?? [], incomingById, selectedIds, reviewedIds, duplicateIncomingIds), [currentComparison, incomingById, selectedIds, reviewedIds, duplicateIncomingIds]);
  const exportStateRef = useRef({ contacts: eligibleSelectedContacts, results: currentComparison, incomingById, existingById, duplicateIds: duplicateIncomingIds, selectedIds, reviewedIds });
  exportStateRef.current = { contacts: eligibleSelectedContacts, results: currentComparison, incomingById, existingById, duplicateIds: duplicateIncomingIds, selectedIds, reviewedIds };
  function recheckSelectedContacts(): Contact[] {
    const state = exportStateRef.current;
    return getEligibleSelectedContacts(state.results ?? [], state.incomingById, state.selectedIds, state.reviewedIds, state.duplicateIds);
  }
  const filteredResults = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    return (currentComparison ?? []).filter((result) => {
      if (classificationFilter !== "all" && result.classification !== classificationFilter) return false;
      if (!needle) return true;
      const incomingContact = incomingById.get(result.incomingContactId);
      const matchedContacts = result.matchedContactIds.map((id) => existingById.get(id) ?? incomingById.get(id)).filter((item): item is Contact => Boolean(item));
      const searchable = [incomingContact, ...matchedContacts].filter((item): item is Contact => Boolean(item)).flatMap((item) => [getDisplayName(item), ...item.emails.map((value) => value.original), ...item.phones.map((value) => value.original)]);
      return searchable.some((value) => value.toLocaleLowerCase().includes(needle));
    });
  }, [currentComparison, classificationFilter, search, incomingById, existingById]);
  const resultsPageCount = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const safeResultsPage = Math.min(resultsPage, resultsPageCount);
  const visibleResults = filteredResults.slice((safeResultsPage - 1) * PAGE_SIZE, safeResultsPage * PAGE_SIZE);

  function downloadSelectedVcf() {
    const contacts = recheckSelectedContacts();
    if (!contacts.length) { setExportError("Select at least one eligible contact before downloading contact cards."); return; }
    setExportError("");
    try { downloadCombinedVCard(contacts, "selected-contacts.vcf"); }
    catch (error) { setExportError(error instanceof Error ? error.message : "Could not create the selected VCF."); }
  }

  async function downloadSelectedZip() {
    const initial = recheckSelectedContacts();
    if (!initial.length) { setExportError("Select at least one eligible contact before downloading contact cards."); return; }
    setExporting(true); setExportError("");
    try {
      const bytes = await generateVCardZip(initial);
      const latest = recheckSelectedContacts();
      const unchanged = latest.length === initial.length && latest.every((contact, index) => contact === initial[index]);
      if (!unchanged) throw new Error("Selection, contact data, or eligibility changed during ZIP creation. Please review the selected contacts and try again.");
      downloadBlob("selected-contacts.zip", new Uint8Array(bytes).buffer, "application/zip");
    } catch (error) { setExportError(error instanceof Error ? error.message : "Could not create the selected contact ZIP."); }
    finally { setExporting(false); }
  }

  function downloadFullReport() {
    const { results, incomingById: latestIncoming, existingById: latestExisting, duplicateIds, selectedIds: latestSelected } = exportStateRef.current;
    if (!results) return;
    const eligibleIds = new Set(recheckSelectedContacts().map(({ id }) => id));
    const csv = buildComparisonCsvReport(results, latestIncoming, latestExisting, duplicateIds, latestSelected, eligibleIds);
    downloadBlob("comparison-report.csv", csv, "text/csv;charset=utf-8");
  }

  function saveIncomingEdit(contact: Contact) {
    const before = currentComparison ?? [];
    const nextContacts = incomingContacts.map((item) => item.id === contact.id ? contact : item);
    const after = existing ? compareContacts(existing.contacts.map(({ contact: item }) => item), nextContacts) : [];
    setIncomingEdits((current) => ({ ...current, [contact.id]: contact }));
    setSelectedIds((current) => { const next = keepUnchangedSelections(before, after, current); next.delete(contact.id); return next; });
    setReviewedIds((current) => { const next = keepUnchangedSelections(before, after, current); next.delete(contact.id); return next; });
    setEditingIncoming(null);
  }

  async function runComparison() {
    if (!existing || !incoming) return;
    setComparing(true);
    setComparisonError("");
    setResultsPage(1);
    setExpandedResults(new Set());
    try {
      // Yield once so the busy state is announced before processing starts.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      const contactsAtComparison = incomingContacts;
      const results = compareContacts(existing.contacts.map(({ contact }) => contact), contactsAtComparison);
      setComparisonSnapshot({ existingSource: existing, incomingSource: incoming, incomingContacts: contactsAtComparison, results });
    } catch (error) {
      setComparisonError(error instanceof Error ? error.message : "Comparison could not be completed. Please try again.");
    } finally {
      setComparing(false);
    }
  }
  const tableData = incoming?.kind === "table" ? incoming.data : null;
  const tableMapping = incoming?.kind === "table" ? incoming.mapping : null;
  const updateMapping = (update: (mapping: CardMapping) => CardMapping) => {
    if (incoming?.kind === "table") { setIncoming({ ...incoming, mapping: update(incoming.mapping) }); setComparisonSnapshot(null); setIncomingEdits({}); setSelectedIds(new Set()); setReviewedIds(new Set()); }
  };
  const incomingLabel = incoming?.kind === "vcard" ? incoming.fileName : incoming?.data.fileName;

  function matchedContactsFor(result: ContactComparison) {
    return result.matchedContactIds
      .map((id) => ({ contact: existingById.get(id) ?? incomingById.get(id), id }))
      .filter((item): item is { contact: Contact; id: string } => Boolean(item.contact));
  }

  function needsReview(result: ContactComparison, contact: Contact, matches: { contact: Contact; id: string }[]): boolean {
    return result.classification !== "existing" && result.classification !== "invalid"
      && (result.classification === "possible-match" || result.classification === "conflict"
        || matches.length > 1 || duplicateIncomingIds.has(contact.id));
  }

  function editContact(contact: Contact) {
    setEditingIncoming({ ...contact, emails: contact.emails.map((value) => ({ ...value })), phones: contact.phones.map((value) => ({ ...value })) });
  }

  function toggleReview(contactId: string) {
    const wasReviewed = reviewedIds.has(contactId);
    setReviewedIds((current) => { const next = new Set(current); if (wasReviewed) next.delete(contactId); else next.add(contactId); return next; });
    if (wasReviewed) setSelectedIds((current) => { const next = new Set(current); next.delete(contactId); return next; });
  }

  function restoreContact(contactId: string) {
    const restored = sourceIncomingContacts.find((item) => item.id === contactId);
    if (!restored || !existing) return;
    const before = currentComparison ?? [];
    const after = compareContacts(existingContacts, incomingContacts.map((item) => item.id === contactId ? restored : item));
    setIncomingEdits((current) => { const next = { ...current }; delete next[contactId]; return next; });
    setSelectedIds((current) => { const next = keepUnchangedSelections(before, after, current); next.delete(contactId); return next; });
    setReviewedIds((current) => { const next = keepUnchangedSelections(before, after, current); next.delete(contactId); return next; });
    setEditingIncoming(null);
  }

  return <Container className="grid gap-6 py-8 sm:gap-8 sm:py-12">
    <Card className="grid gap-3"><div><h2 className="font-semibold text-primary">Try the comparison sample</h2><p className="text-sm text-secondary">Five existing and twelve incoming fictional contacts demonstrate all five classifications and an incoming duplicate pair.</p></div><div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap"><Button type="button" onClick={() => void trySampleData()}>Try sample data</Button><Button type="button" variant="outline" onClick={() => void downloadComparisonSample("existing-vcf")}>Download existing sample VCF</Button><Button type="button" variant="outline" onClick={() => void downloadComparisonSample("incoming-csv")}>Download incoming sample CSV</Button><Button type="button" variant="outline" onClick={() => void downloadComparisonSample("incoming-xlsx")}>Download incoming sample XLSX</Button><Button type="button" variant="outline" onClick={() => void downloadComparisonSample("incoming-vcf")}>Download valid incoming sample VCF</Button></div></Card>
    <header className="grid gap-3">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">Clean. Compare. Connect.</p>
      <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Contact Comparison</h1>
      <p className="max-w-2xl leading-relaxed text-secondary">Load an existing VCF contact book and a separate incoming contact list. Files are read and compared locally in this browser.</p>
    </header>

    <section aria-labelledby="imports-heading" className="grid min-w-0 gap-3">
    <div className="grid min-w-0 grid-cols-1 gap-2 sm:flex sm:items-center sm:justify-between"><h2 id="imports-heading" className="text-xl font-semibold text-primary">Contact files</h2>{existing && incoming && <Button type="button" className="w-full sm:w-auto" onClick={() => void runComparison()} disabled={existingLoading || incomingLoading || comparing}>{comparing ? "Comparing contacts…" : "Compare Contacts"}</Button>}</div>
    <div className="grid min-w-0 items-start gap-6 xl:grid-cols-2">
      <Card className="grid min-w-0 self-start content-start gap-5">
        <div><h2 className="text-xl font-semibold text-primary">Existing contacts</h2><p className="mt-1 text-sm text-secondary">Upload a VCF contact book to use as the existing collection.</p></div>
        {existingError && <Alert variant="error">{existingError}</Alert>}
        <FileUpload id="existing-vcf" label="Existing VCF contact book" accept=".vcf,text/vcard" formats="VCF" limit="10 MiB and 50,000 contacts" loading={existingLoading} fileName={existing?.fileName} status={`${existing?.contacts.length.toLocaleString()} contacts imported successfully`} onFile={existingFileChange} onClear={clearExisting} />
        {existingLoading && <Alert variant="info" aria-live="polite">Reading existing contacts locally…</Alert>}
        {existing && <div className="grid gap-4 border-t border-border pt-4">
          <div className="min-w-0"><h3 className="break-words font-semibold text-primary [overflow-wrap:anywhere]">{existing.fileName}</h3><p className="text-sm text-secondary">{existing.contacts.length.toLocaleString()} contacts · {existingValidation.filter((result) => result.valid).length.toLocaleString()} valid · {existingValidation.filter((result) => !result.valid).length.toLocaleString()} with validation errors</p></div>
          <IssueList issues={existing.issues} />
          {existingValidation.some((result) => !result.valid) && <Alert variant="warning"><p className="font-semibold">Contact validation errors</p><p>{existingValidation.filter((result) => !result.valid).length.toLocaleString()} contacts contain invalid email or phone values. Details appear in each preview.</p></Alert>}
          <ContactList contacts={existingContacts} page={existingPage} onPageChange={setExistingPage} label="Existing contacts" />
        </div>}
      </Card>

      <Card className="grid min-w-0 self-start content-start gap-5">
        <div><h2 className="text-xl font-semibold text-primary">Incoming contacts</h2><p className="mt-1 text-sm text-secondary">Upload a separate CSV, XLSX, or VCF file of contacts to review.</p></div>
        {incomingError && <Alert variant="error">{incomingError}</Alert>}
        <FileUpload id="incoming-file" label="Incoming contact file" accept=".csv,.xlsx,.vcf,text/vcard" formats="CSV, XLSX, or VCF" limit="10 MiB and 50,000 rows or contacts, with up to 100 spreadsheet columns" loading={incomingLoading} fileName={incomingLabel} status={`${incomingContacts.length.toLocaleString()} contacts imported successfully`} onFile={incomingFileChange} onClear={clearIncoming} />
        {incomingLoading && <Alert variant="info" aria-live="polite">Reading incoming contacts locally…</Alert>}
        {incoming && <div className="grid min-w-0 gap-4 border-t border-border pt-4">
          <div className="min-w-0"><h3 className="break-words font-semibold text-primary [overflow-wrap:anywhere]">{incomingLabel}</h3><p className="text-sm text-secondary">{incomingContacts.length.toLocaleString()} contacts · {incomingValidation.filter((result) => result.valid).length.toLocaleString()} valid · {incomingValidation.filter((result) => !result.valid).length.toLocaleString()} with validation errors</p></div>
          {incoming.kind === "vcard" && <IssueList issues={incoming.issues} />}
          {incomingValidation.some((result) => !result.valid) && <Alert variant="warning"><p className="font-semibold">Contact validation errors</p><p>{incomingValidation.filter((result) => !result.valid).length.toLocaleString()} contacts contain invalid email or phone values. Details appear in each preview.</p></Alert>}

          {tableData && tableMapping && incoming.kind === "table" && <div className="grid min-w-0 gap-4 rounded-lg border border-border p-4">
            <p className="text-sm text-secondary">{tableData.rows.length.toLocaleString()} data rows · {tableData.headers.length} columns · source values remain unchanged</p>
            {tableData.worksheetNames.length > 1 && <label htmlFor="incoming-worksheet" className="grid max-w-sm gap-1 text-sm font-medium text-primary">Worksheet
              <select id="incoming-worksheet" name="worksheet" value={tableData.selectedWorksheet} disabled={incomingLoading} onChange={(event) => void loadIncoming(incoming.file, event.target.value)} className="min-h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3">{tableData.worksheetNames.map((name) => <option key={name} value={name}>{name}</option>)}</select>
            </label>}
            <fieldset className="grid min-w-0 gap-2 sm:grid-cols-2"><legend className="mb-2 text-sm font-semibold text-primary">Email columns (select any number)</legend>{tableData.headers.map((header, index) => <label key={`email-${index}`} htmlFor={`comparison-email-column-${index}`} className="flex min-w-0 items-center gap-2 text-sm text-primary"><input id={`comparison-email-column-${index}`} name="emailColumns" type="checkbox" checked={Boolean(tableMapping.emails?.includes(index) || (!tableMapping.emails?.length && tableMapping.email === index))} onChange={(event) => updateMapping((current) => ({ ...current, emails: event.target.checked ? [...(current.emails ?? []), index] : (current.emails ?? []).filter((column) => column !== index) }))} /> <span className="min-w-0 break-words [overflow-wrap:anywhere]">{header || `Column ${index + 1}`}</span></label>)}</fieldset>
            <fieldset className="grid min-w-0 gap-2 sm:grid-cols-2"><legend className="mb-2 text-sm font-semibold text-primary">Phone columns (select any number)</legend>{tableData.headers.map((header, index) => <label key={`phone-${index}`} htmlFor={`comparison-phone-column-${index}`} className="flex min-w-0 items-center gap-2 text-sm text-primary"><input id={`comparison-phone-column-${index}`} name="phoneColumns" type="checkbox" checked={Boolean(tableMapping.phones?.includes(index) || (!tableMapping.phones?.length && tableMapping.phone === index))} onChange={(event) => updateMapping((current) => ({ ...current, phones: event.target.checked ? [...(current.phones ?? []), index] : (current.phones ?? []).filter((column) => column !== index) }))} /> <span className="min-w-0 break-words [overflow-wrap:anywhere]">{header || `Column ${index + 1}`}</span></label>)}</fieldset>
            <fieldset className="grid min-w-0 gap-3 sm:grid-cols-2"><legend className="mb-2 text-sm font-semibold text-primary">Map other contact fields</legend>{cardFields.filter(({ key }) => key !== "email" && key !== "phone").map(({ key, label }) => <label key={key} htmlFor={`incoming-map-${key}`} className="grid min-w-0 gap-1 text-sm font-medium text-primary">{label}<select id={`incoming-map-${key}`} name={`mapping-${key}`} value={tableMapping[key] ?? ""} onChange={(event) => updateMapping((current) => ({ ...current, [key]: event.target.value === "" ? undefined : Number(event.target.value) }))} className="min-h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3 font-normal"><option value="">Do not map</option>{tableData.headers.map((header, index) => <option key={index} value={index}>{header || `Column ${index + 1}`}</option>)}</select></label>)}</fieldset>
          </div>}
          <ContactList contacts={incomingContacts} page={incomingPage} onPageChange={setIncomingPage} label="Incoming contacts" />
        </div>}
      </Card>
    </div>
    </section>
    <Card className="grid min-w-0 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-semibold text-primary">Comparison results</h2><p className="mt-1 text-sm text-secondary">Compare loaded contacts and review each result. No contacts are changed or merged.</p></div>
      </div>
      {!existing || !incoming ? <Alert variant="info">Load both datasets to compare contacts.</Alert> : null}
      {(existingLoading || incomingLoading) && <Alert variant="info" aria-live="polite">A contact dataset is loading. Comparison is available when loading finishes.</Alert>}
      {comparing && <Alert variant="info" aria-live="polite" aria-busy="true">Comparing contacts locally…</Alert>}
      {comparisonError && <Alert variant="error">{comparisonError} You can try comparing again.</Alert>}
      {currentComparison && <>
        <div className="grid min-w-0 gap-3 rounded-lg border border-border bg-background p-3 sm:flex sm:items-center sm:justify-between"><p className="text-sm font-medium text-primary" aria-live="polite">{selectedIds.size.toLocaleString()} contacts selected · {eligibleSelectedContacts.length.toLocaleString()} eligible for contact download</p><div className="grid min-w-0 grid-cols-1 gap-2 sm:flex"><Button type="button" variant="secondary" className="w-full sm:w-auto" disabled={exporting} onClick={() => setSelectedIds(selectAllNewContacts(currentComparison, duplicateIncomingIds))}>Select All New Contacts</Button><Button type="button" variant="outline" className="w-full sm:w-auto" disabled={exporting} onClick={() => setSelectedIds(new Set())}>Deselect All</Button></div></div>
        <p className="text-sm text-secondary">Each incoming contact has one classification. Invalid contacts cannot be selected. Possible matches, conflicts, and incoming duplicates need explicit review before selection.</p>
        {exportError && <Alert variant="error" role="alert">{exportError}</Alert>}
        <section aria-labelledby="comparison-exports-heading" className="grid gap-4 rounded-lg border border-border p-4">
          <div><h3 id="comparison-exports-heading" className="font-semibold text-primary">Downloads</h3><p className="text-sm text-secondary">Contact downloads contain selected eligible contacts. The comparison report contains every incoming contact.</p></div>
          <div className="grid min-w-0 gap-3 lg:grid-cols-2">
            <div className="grid min-w-0 content-start gap-2 rounded-lg bg-background p-3"><h4 className="font-semibold text-primary">Selected contact cards ({eligibleSelectedContacts.length})</h4><p className="text-sm text-secondary">Download the selected eligible contacts as one combined VCF or as individual VCF files in a ZIP.</p><div className="grid min-w-0 grid-cols-1 gap-2 sm:flex sm:flex-wrap"><Button type="button" className="w-full sm:w-auto" disabled={!eligibleSelectedContacts.length || exporting} onClick={downloadSelectedVcf}>Download selected contacts as VCF</Button><Button type="button" variant="secondary" className="w-full sm:w-auto" disabled={!eligibleSelectedContacts.length || exporting} onClick={() => void downloadSelectedZip()}>{exporting ? "Creating ZIP…" : "Download selected contacts as ZIP"}</Button></div></div>
            <div className="grid min-w-0 content-start gap-2 rounded-lg bg-background p-3"><h4 className="font-semibold text-primary">Full comparison report</h4><p className="text-sm text-secondary">CSV includes all incoming contacts, classifications, match reasons and details, duplicate flags, and selection status.</p><Button type="button" variant="outline" className="w-full sm:w-auto" disabled={exporting} onClick={downloadFullReport}>Download full comparison report as CSV</Button></div>
          </div>
        </section>
        <dl aria-label="Comparison summary" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {classifications.filter((item): item is { value: ComparisonClassification; label: string } => item.value !== "all").map(({ value, label }) => <div key={value} className="rounded-lg border border-border bg-background p-3">
            <dt className="text-sm text-secondary">{label}</dt><dd className="mt-1 text-2xl font-semibold text-primary">{comparisonCounts[value]}</dd>
          </div>)}
        </dl>
        <div className="grid gap-3 sm:grid-cols-2">
          <label htmlFor="comparison-filter" className="grid gap-1 text-sm font-medium text-primary">Filter by classification
            <select id="comparison-filter" name="classification" value={classificationFilter} onChange={(event) => { setClassificationFilter(event.target.value as ComparisonClassification | "all"); setResultsPage(1); }} className="min-h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3">
              {classifications.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label htmlFor="comparison-search" className="grid gap-1 text-sm font-medium text-primary">Search name, email, or phone
            <input id="comparison-search" name="search" type="search" value={search} onChange={(event) => { setSearch(event.target.value); setResultsPage(1); }} placeholder="Search results" className="min-h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-primary placeholder:text-secondary" />
          </label>
        </div>
        <p className="text-sm text-secondary" aria-live="polite">Showing {filteredResults.length ? (safeResultsPage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(safeResultsPage * PAGE_SIZE, filteredResults.length)} of {filteredResults.length.toLocaleString()} results</p>
        {currentComparison.length === 0 ? <Alert variant="info">There are no incoming contacts to compare.</Alert> : filteredResults.length === 0 ? <Alert variant="info">No results match these filters. Try another classification or search.</Alert> : <>
          <div className="grid min-w-0 gap-3 lg:hidden">
            {visibleResults.map((result) => {
              const contact = incomingById.get(result.incomingContactId);
              if (!contact) return null;
              const expanded = expandedResults.has(contact.id);
              const matchedContacts = matchedContactsFor(result);
              const ambiguous = needsReview(result, contact, matchedContacts);
              const eligible = canSelectComparison(result, reviewedIds, duplicateIncomingIds) && validateCard(contact).valid;
              return <article key={`mobile-${contact.id}`} className="grid min-w-0 gap-3 rounded-lg border border-border bg-surface p-3">
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 break-words font-semibold text-primary [overflow-wrap:anywhere]">{getDisplayName(contact)}</h3>
                  <span className={`inline-flex shrink-0 rounded-full border border-border px-2 py-1 text-xs font-semibold ${result.classification === "conflict" || result.classification === "invalid" ? "bg-alert-error" : result.classification === "possible-match" ? "bg-alert-warning" : result.classification === "existing" ? "bg-alert-success" : "bg-alert-info"} text-primary`}>{classificationLabel(result.classification)}</span>
                </div>
                <label htmlFor={`comparison-mobile-select-${contact.id}`} className="flex min-h-11 min-w-0 items-center gap-3 rounded-md border border-border px-3 text-sm font-medium text-primary">
                  <input id={`comparison-mobile-select-${contact.id}`} name="selectedContacts" type="checkbox" checked={selectedIds.has(contact.id)} disabled={!eligible || exporting} onChange={(event) => setSelectedIds((current) => { const next = new Set(current); if (event.target.checked) next.add(contact.id); else next.delete(contact.id); return next; })} className="size-5 shrink-0 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" />
                  <span>{eligible ? "Select contact for download" : result.classification === "invalid" || result.classification === "existing" ? "Not eligible for contact download" : "Review required before selection"}</span>
                </label>
                {duplicateIncomingIds.has(contact.id) && <span className="w-fit rounded-full border border-border bg-alert-warning px-2 py-1 text-xs font-medium text-primary">Incoming duplicate</span>}
                <dl className="grid min-w-0 gap-2 text-sm">
                  <div className="min-w-0"><dt className="font-semibold text-primary">Email</dt><dd className="break-words text-secondary [overflow-wrap:anywhere]">{values(contact, "emails")}</dd></div>
                  <div className="min-w-0"><dt className="font-semibold text-primary">Phone</dt><dd className="break-words text-secondary [overflow-wrap:anywhere]">{values(contact, "phones")}</dd></div>
                </dl>
                <div className="grid min-w-0 gap-2">
                  <h4 className="text-sm font-semibold text-primary">Match reasons</h4>
                  <ul className="grid min-w-0 gap-1 break-words text-sm text-secondary [overflow-wrap:anywhere]">{result.reasons.map((reason, index) => <li key={`${index}-${reason}`}>{reason}</li>)}</ul>
                  {ambiguous && <p className="text-xs font-medium text-secondary">{reviewedIds.has(contact.id) ? "Reviewed" : "Review required"}</p>}
                  {ambiguous && <Button type="button" variant="secondary" className="w-full sm:w-auto" disabled={exporting} onClick={() => toggleReview(contact.id)}>{reviewedIds.has(contact.id) ? "Undo review acknowledgement" : "Mark reviewed to allow selection"}</Button>}
                  {matchedContacts.length > 0 && <div className="grid min-w-0 gap-2">
                    <button type="button" aria-expanded={expanded} aria-controls={`matched-mobile-${contact.id}`} onClick={() => setExpandedResults((current) => { const next = new Set(current); if (next.has(contact.id)) next.delete(contact.id); else next.add(contact.id); return next; })} className="min-h-10 w-full rounded-md px-2 text-left font-medium text-accent underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:w-fit">
                      {expanded ? "Hide matched contacts" : `Inspect ${matchedContacts.length} matched ${matchedContacts.length === 1 ? "contact" : "contacts"}`}
                    </button>
                    {expanded && <div id={`matched-mobile-${contact.id}`} className="grid min-w-0 gap-2">{matchedContacts.map(({ contact: matched, id }) => <ResultContactDetails key={`mobile-${id}`} contact={matched} title={incomingById.has(id) ? "Incoming duplicate" : "Existing contact"} />)}</div>}
                  </div>}
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-2 sm:flex sm:flex-wrap">
                  <Button type="button" variant="outline" className="w-full sm:w-auto" disabled={exporting} onClick={() => editContact(contact)}>Edit</Button>
                  {incomingEdits[contact.id] && <Button type="button" variant="outline" className="w-full sm:w-auto" disabled={exporting} onClick={() => restoreContact(contact.id)}>Restore original</Button>}
                </div>
                {editingIncoming?.id === contact.id && <section className="grid min-w-0 w-full max-w-full gap-3 border-t border-border pt-3" aria-labelledby={`mobile-editor-heading-${contact.id}`}>
                  <div className="min-w-0"><h4 id={`mobile-editor-heading-${contact.id}`} className="text-lg font-semibold text-primary">Edit incoming contact</h4><p className="break-words text-sm text-secondary">The imported source stays unchanged. Saving updates a browser-local working copy, validation, and comparison results.</p></div>
                  <ContactEditor contact={editingIncoming} onChange={setEditingIncoming} prefix={`comparison-mobile-edit-${editingIncoming.id}`} />
                  <div className="grid min-w-0 grid-cols-1 gap-2 sm:flex"><Button type="button" className="w-full sm:w-auto" onClick={() => saveIncomingEdit(editingIncoming)}>Save edits</Button><Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setEditingIncoming(null)}>Cancel</Button></div>
                </section>}
              </article>;
            })}
          </div>
          <div className="hidden overflow-x-auto rounded-lg border border-border lg:block">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <caption className="sr-only">Contact comparison results</caption>
              <thead className="bg-background text-primary"><tr>
                <th scope="col" className="p-3 font-semibold">Select</th><th scope="col" className="p-3 font-semibold">Incoming contact</th><th scope="col" className="p-3 font-semibold">Emails</th><th scope="col" className="p-3 font-semibold">Phones</th><th scope="col" className="p-3 font-semibold">Classification</th><th scope="col" className="p-3 font-semibold">Match reasons and contacts</th>
              </tr></thead>
              <tbody>{visibleResults.map((result) => {
                const contact = incomingById.get(result.incomingContactId);
                if (!contact) return null;
                const expanded = expandedResults.has(contact.id);
                const matchedContacts = matchedContactsFor(result);
                const ambiguous = needsReview(result, contact, matchedContacts);
                const eligible = canSelectComparison(result, reviewedIds, duplicateIncomingIds) && validateCard(contact).valid;
                return <Fragment key={`${contact.id}-${result.classification}`}><tr className="border-t border-border align-top">
                  <td className="p-3"><input id={`comparison-desktop-select-${contact.id}`} name="selectedContacts" type="checkbox" aria-label={`Select ${getDisplayName(contact)}`} checked={selectedIds.has(contact.id)} disabled={!eligible || exporting} onChange={(event) => setSelectedIds((current) => { const next = new Set(current); if (event.target.checked) next.add(contact.id); else next.delete(contact.id); return next; })} className="size-5 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" /></td>
                  <th scope="row" className="p-3 font-medium text-primary"><div>{getDisplayName(contact)}</div>
                    {duplicateIncomingIds.has(contact.id) && <span className="mt-2 inline-flex rounded-full border border-border bg-alert-warning px-2 py-1 text-xs font-medium text-primary">Incoming duplicate</span>}
                    <div className="mt-2 flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={exporting} onClick={() => editContact(contact)}>Edit</Button>{incomingEdits[contact.id] && <Button type="button" variant="outline" disabled={exporting} onClick={() => restoreContact(contact.id)}>Restore original</Button>}</div>
                  </th>
                  <td className="max-w-56 break-words p-3 text-secondary [overflow-wrap:anywhere]">{values(contact, "emails")}</td>
                  <td className="max-w-56 break-words p-3 text-secondary [overflow-wrap:anywhere]">{values(contact, "phones")}</td>
                  <td className="p-3"><span className={`inline-flex rounded-full border border-border px-2 py-1 text-xs font-semibold ${result.classification === "conflict" || result.classification === "invalid" ? "bg-alert-error" : result.classification === "possible-match" ? "bg-alert-warning" : result.classification === "existing" ? "bg-alert-success" : "bg-alert-info"}`}>{classificationLabel(result.classification)}</span>
                    {ambiguous && <span className="mt-2 block text-xs font-medium text-secondary">{reviewedIds.has(contact.id) ? "Reviewed" : "Review required"}</span>}
                  </td>
                  <td className="min-w-64 p-3">
                    <ul className="grid gap-1 break-words text-secondary [overflow-wrap:anywhere]">{result.reasons.map((reason, index) => <li key={`${index}-${reason}`}>{reason}</li>)}</ul>
                    {ambiguous && <Button type="button" variant="secondary" className="mt-2" disabled={exporting} onClick={() => { const wasReviewed = reviewedIds.has(contact.id); setReviewedIds((current) => { const next = new Set(current); if (wasReviewed) next.delete(contact.id); else next.add(contact.id); return next; }); if (wasReviewed) setSelectedIds((current) => { const next = new Set(current); next.delete(contact.id); return next; }); }}>{reviewedIds.has(contact.id) ? "Undo review acknowledgement" : "Mark reviewed to allow selection"}</Button>}
                    {matchedContacts.length > 0 && <div className="mt-2">
                      <button type="button" aria-expanded={expanded} aria-controls={`matched-desktop-${contact.id}`} onClick={() => setExpandedResults((current) => { const next = new Set(current); if (next.has(contact.id)) next.delete(contact.id); else next.add(contact.id); return next; })} className="min-h-9 rounded-md px-2 text-left font-medium text-accent underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                        {expanded ? "Hide matched contacts" : `Inspect ${matchedContacts.length} matched ${matchedContacts.length === 1 ? "contact" : "contacts"}`}
                      </button>
                      {expanded && <div id={`matched-desktop-${contact.id}`} className="mt-2 grid gap-2">{matchedContacts.map(({ contact: matched, id }) => <ResultContactDetails key={`desktop-${id}`} contact={matched} title={incomingById.has(id) ? "Incoming duplicate" : "Existing contact"} />)}</div>}
                    </div>}
                  </td>
                </tr>{editingIncoming?.id === contact.id && <tr><td colSpan={6} className="border-t border-border bg-background p-4"><div className="grid min-w-0 gap-4"><div><h3 className="text-lg font-semibold text-primary">Edit incoming contact</h3><p className="text-sm text-secondary">The imported source stays unchanged. Saving updates a browser-local working copy, validation, and comparison results.</p></div><ContactEditor contact={editingIncoming} onChange={setEditingIncoming} prefix={`comparison-desktop-edit-${editingIncoming.id}`} /><div className="flex flex-wrap gap-2"><Button type="button" onClick={() => saveIncomingEdit(editingIncoming)}>Save edits</Button><Button type="button" variant="outline" onClick={() => setEditingIncoming(null)}>Cancel</Button></div></div></td></tr>}</Fragment>;
              })}</tbody>
            </table>
          </div>
        </>}
        {filteredResults.length > PAGE_SIZE && <nav aria-label="Comparison result pages" className="grid min-w-0 grid-cols-1 gap-2 sm:flex sm:items-center sm:justify-between">
          <Button type="button" variant="outline" className="w-full sm:w-auto" disabled={safeResultsPage <= 1} onClick={() => setResultsPage(safeResultsPage - 1)}>Previous results</Button>
          <span className="text-sm text-secondary">Page {safeResultsPage} of {resultsPageCount}</span>
          <Button type="button" variant="outline" className="w-full sm:w-auto" disabled={safeResultsPage >= resultsPageCount} onClick={() => setResultsPage(safeResultsPage + 1)}>Next results</Button>
        </nav>}
      </>}
    </Card>
  </Container>;
}
