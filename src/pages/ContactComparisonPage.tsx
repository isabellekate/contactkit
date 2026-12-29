import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Container } from "../components/ui/Container";
import type { Contact } from "../types/contact";
import { getDisplayName, validateContact } from "../utils/contact/contact";
import {
  cardFields,
  contactFromMappedColumns,
  guessCardMapping,
  paginateContacts,
  validateCard,
  type CardMapping,
} from "../utils/contact/cardGenerator";
import { importVCardFile, type ImportedVCard, type VCardImportIssue } from "../utils/contact/vcardImport";
import { importCsvFile, importXlsxFile, type TabularImport } from "../utils/formatter/tableFiles";

type ExistingData = { fileName: string; contacts: ImportedVCard[]; issues: VCardImportIssue[] };
type IncomingData =
  | { kind: "vcard"; fileName: string; contacts: ImportedVCard[]; issues: VCardImportIssue[] }
  | { kind: "table"; file: File; data: TabularImport; mapping: CardMapping };

const PAGE_SIZE = 25;

function ContactPreview({ contact }: { contact: Contact }) {
  const validation = validateContact(contact);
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
    {validation.warnings.length > 0 && <div><p className="text-sm font-semibold text-secondary">Validation warnings</p><ul className="list-inside list-disc text-sm text-secondary">{validation.warnings.map((warning, index) => <li key={`${warning.code}-${index}`}>{warning.message}</li>)}</ul></div>}
  </article>;
}

function ContactList({ contacts, page, onPageChange, label }: { contacts: Contact[]; page: number; onPageChange: (page: number) => void; label: string }) {
  const pageCount = Math.max(1, Math.ceil(contacts.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  if (!contacts.length) return <p className="text-sm text-secondary">No valid contact records were found in this file.</p>;
  return <div className="grid gap-3">
    <p className="text-sm text-secondary">Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, contacts.length)} of {contacts.length.toLocaleString()} contacts · page {safePage} of {pageCount}</p>
    <div className="grid gap-3">{paginateContacts(contacts, safePage, PAGE_SIZE).map((contact) => <ContactPreview key={contact.id} contact={contact} />)}</div>
    {pageCount > 1 && <nav aria-label={`${label} preview pages`} className="flex items-center justify-between gap-3">
      <Button type="button" variant="outline" disabled={safePage <= 1} onClick={() => onPageChange(safePage - 1)}>Previous</Button>
      <span className="text-sm text-secondary">Page {safePage} of {pageCount}</span>
      <Button type="button" variant="outline" disabled={safePage >= pageCount} onClick={() => onPageChange(safePage + 1)}>Next</Button>
    </nav>}
  </div>;
}

function IssueList({ issues }: { issues: VCardImportIssue[] }) {
  if (!issues.length) return null;
  const malformed = issues.filter((issue) => issue.kind === "malformed-record");
  const warnings = issues.filter((issue) => issue.kind !== "malformed-record");
  return <div className="grid gap-3">
    {malformed.length > 0 && <Alert variant="error"><p className="font-semibold">Malformed records ({malformed.length})</p><ul className="mt-1 list-inside list-disc">{malformed.map((issue, index) => <li key={`${issue.record}-${index}`}>Record {issue.record}: {issue.message}</li>)}</ul></Alert>}
    {warnings.length > 0 && <Alert variant="warning"><p className="font-semibold">Import warnings ({warnings.length})</p><ul className="mt-1 list-inside list-disc">{warnings.map((issue, index) => <li key={`${issue.record}-${index}`}>Record {issue.record}{issue.property ? ` · ${issue.property}` : ""}: {issue.message}</li>)}</ul></Alert>}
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

  const incomingContacts = useMemo(() => {
    if (!incoming) return [];
    if (incoming.kind === "vcard") return incoming.contacts.map((entry) => entry.contact);
    return incoming.data.rows.map((row, index) => contactFromMappedColumns(row, incoming.data.headers, incoming.mapping, `incoming-${index}`));
  }, [incoming]);

  const existingValidation = useMemo(() => existing?.contacts.map(({ contact }) => validateCard(contact)) ?? [], [existing]);
  const incomingValidation = useMemo(() => incomingContacts.map(validateCard), [incomingContacts]);

  async function loadExisting(file: File) {
    setExistingLoading(true); setExistingError("");
    try {
      const result = await importVCardFile(file);
      setExisting({ fileName: file.name, contacts: result.contacts, issues: result.issues });
      setExistingPage(1);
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
      setIncomingPage(1);
    } catch (error) { setIncomingError(error instanceof Error ? error.message : "Could not read this incoming file."); }
    finally { setIncomingLoading(false); }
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
  function clearExisting() { setExisting(null); setExistingError(""); setExistingPage(1); }
  function clearIncoming() { setIncoming(null); setIncomingError(""); setIncomingPage(1); }

  const existingContacts = existing?.contacts.map(({ contact }) => contact) ?? [];
  const tableData = incoming?.kind === "table" ? incoming.data : null;
  const tableMapping = incoming?.kind === "table" ? incoming.mapping : null;
  const updateMapping = (update: (mapping: CardMapping) => CardMapping) => {
    if (incoming?.kind === "table") setIncoming({ ...incoming, mapping: update(incoming.mapping) });
  };
  const incomingLabel = incoming?.kind === "vcard" ? incoming.fileName : incoming?.data.fileName;

  return <Container className="grid gap-6 py-8 sm:gap-8 sm:py-12">
    <header className="grid gap-3">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">Clean. Compare. Connect.</p>
      <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Contact Comparison</h1>
      <p className="max-w-2xl leading-relaxed text-secondary">Load an existing VCF contact book and a separate incoming contact list. Files are read and processed locally in this browser; comparison tools will be added in a later milestone.</p>
    </header>

    <div className="grid min-w-0 gap-6 xl:grid-cols-2">
      <Card className="grid min-w-0 content-start gap-5">
        <div><h2 className="text-xl font-semibold text-primary">Existing contacts</h2><p className="mt-1 text-sm text-secondary">Upload a VCF contact book to use as the existing collection.</p></div>
        {existingError && <Alert variant="error">{existingError}</Alert>}
        <label htmlFor="existing-vcf" className="grid max-w-xl gap-1.5 text-sm font-medium text-primary">Choose VCF contact book
          <input id="existing-vcf" type="file" accept=".vcf,text/vcard" disabled={existingLoading} onChange={existingFileChange} className="min-h-10 rounded-lg border border-border bg-surface p-2 text-primary" />
          <span className="font-normal text-secondary">VCF, up to 10 MiB and 50,000 contacts. Processing stays in this browser.</span>
        </label>
        {existingLoading && <Alert variant="info" aria-live="polite">Reading existing contacts locally…</Alert>}
        {existing && <div className="grid gap-4 border-t border-border pt-4">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold text-primary">{existing.fileName}</h3><p className="text-sm text-secondary">{existing.contacts.length.toLocaleString()} contacts · {existingValidation.filter((result) => result.valid).length.toLocaleString()} valid · {existingValidation.filter((result) => !result.valid).length.toLocaleString()} with validation errors</p></div><Button type="button" variant="outline" onClick={clearExisting}>Clear existing contacts</Button></div>
          <IssueList issues={existing.issues} />
          {existingValidation.some((result) => !result.valid) && <Alert variant="warning"><p className="font-semibold">Contact validation errors</p><p>{existingValidation.filter((result) => !result.valid).length.toLocaleString()} contacts contain invalid email or phone values. Details appear in each preview.</p></Alert>}
          <ContactList contacts={existingContacts} page={existingPage} onPageChange={setExistingPage} label="Existing contacts" />
        </div>}
      </Card>

      <Card className="grid min-w-0 content-start gap-5">
        <div><h2 className="text-xl font-semibold text-primary">Incoming contacts</h2><p className="mt-1 text-sm text-secondary">Upload a separate CSV, XLSX, or VCF file of contacts to review.</p></div>
        {incomingError && <Alert variant="error">{incomingError}</Alert>}
        <label htmlFor="incoming-file" className="grid max-w-xl gap-1.5 text-sm font-medium text-primary">Choose incoming file
          <input id="incoming-file" type="file" accept=".csv,.xlsx,.vcf,text/vcard" disabled={incomingLoading} onChange={incomingFileChange} className="min-h-10 rounded-lg border border-border bg-surface p-2 text-primary" />
          <span className="font-normal text-secondary">CSV, XLSX, or VCF. Up to 10 MiB and 50,000 rows or contacts; spreadsheets also allow up to 100 columns.</span>
        </label>
        {incomingLoading && <Alert variant="info" aria-live="polite">Reading incoming contacts locally…</Alert>}
        {incoming && <div className="grid min-w-0 gap-4 border-t border-border pt-4">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="break-all font-semibold text-primary">{incomingLabel}</h3><p className="text-sm text-secondary">{incomingContacts.length.toLocaleString()} contacts · {incomingValidation.filter((result) => result.valid).length.toLocaleString()} valid · {incomingValidation.filter((result) => !result.valid).length.toLocaleString()} with validation errors</p></div><Button type="button" variant="outline" onClick={clearIncoming}>Clear incoming contacts</Button></div>
          {incoming.kind === "vcard" && <IssueList issues={incoming.issues} />}
          {incomingValidation.some((result) => !result.valid) && <Alert variant="warning"><p className="font-semibold">Contact validation errors</p><p>{incomingValidation.filter((result) => !result.valid).length.toLocaleString()} contacts contain invalid email or phone values. Details appear in each preview.</p></Alert>}

          {tableData && tableMapping && incoming.kind === "table" && <div className="grid min-w-0 gap-4 rounded-lg border border-border p-4">
            <p className="text-sm text-secondary">{tableData.rows.length.toLocaleString()} data rows · {tableData.headers.length} columns · source values remain unchanged</p>
            {tableData.worksheetNames.length > 1 && <label htmlFor="incoming-worksheet" className="grid max-w-sm gap-1 text-sm font-medium text-primary">Worksheet
              <select id="incoming-worksheet" value={tableData.selectedWorksheet} disabled={incomingLoading} onChange={(event) => void loadIncoming(incoming.file, event.target.value)} className="min-h-10 rounded-lg border border-border bg-surface px-3">{tableData.worksheetNames.map((name) => <option key={name} value={name}>{name}</option>)}</select>
            </label>}
            <fieldset className="grid gap-2 sm:grid-cols-2"><legend className="mb-2 text-sm font-semibold text-primary">Email columns (select any number)</legend>{tableData.headers.map((header, index) => <label key={`email-${index}`} className="flex min-w-0 items-center gap-2 text-sm text-primary"><input type="checkbox" checked={Boolean(tableMapping.emails?.includes(index) || (!tableMapping.emails?.length && tableMapping.email === index))} onChange={(event) => updateMapping((current) => ({ ...current, emails: event.target.checked ? [...(current.emails ?? []), index] : (current.emails ?? []).filter((column) => column !== index) }))} /> <span className="truncate">{header || `Column ${index + 1}`}</span></label>)}</fieldset>
            <fieldset className="grid gap-2 sm:grid-cols-2"><legend className="mb-2 text-sm font-semibold text-primary">Phone columns (select any number)</legend>{tableData.headers.map((header, index) => <label key={`phone-${index}`} className="flex min-w-0 items-center gap-2 text-sm text-primary"><input type="checkbox" checked={Boolean(tableMapping.phones?.includes(index) || (!tableMapping.phones?.length && tableMapping.phone === index))} onChange={(event) => updateMapping((current) => ({ ...current, phones: event.target.checked ? [...(current.phones ?? []), index] : (current.phones ?? []).filter((column) => column !== index) }))} /> <span className="truncate">{header || `Column ${index + 1}`}</span></label>)}</fieldset>
            <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="mb-2 text-sm font-semibold text-primary">Map other contact fields</legend>{cardFields.filter(({ key }) => key !== "email" && key !== "phone").map(({ key, label }) => <label key={key} htmlFor={`incoming-map-${key}`} className="grid gap-1 text-sm font-medium text-primary">{label}<select id={`incoming-map-${key}`} value={tableMapping[key] ?? ""} onChange={(event) => updateMapping((current) => ({ ...current, [key]: event.target.value === "" ? undefined : Number(event.target.value) }))} className="min-h-10 min-w-0 rounded-lg border border-border bg-surface px-3 font-normal"><option value="">Do not map</option>{tableData.headers.map((header, index) => <option key={index} value={index}>{header || `Column ${index + 1}`}</option>)}</select></label>)}</fieldset>
          </div>}
          <ContactList contacts={incomingContacts} page={incomingPage} onPageChange={setIncomingPage} label="Incoming contacts" />
        </div>}
      </Card>
    </div>
    <Alert variant="info">Both collections are kept separate in memory for this page session. No matching or comparison is performed here.</Alert>
  </Container>;
}
