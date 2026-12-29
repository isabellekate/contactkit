import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Container } from "../components/ui/Container";
import { FileUpload } from "../components/ui/FileUpload";
import { EmailImportPanel } from "../components/formatter/EmailImportPanel";
import { EmailResultsTable } from "../components/formatter/EmailResultsTable";
import { EmailStats } from "../components/formatter/EmailStats";
import { EmailToolOptions } from "../components/formatter/EmailToolOptions";
import { processEmailList, type EmailFormatterResult, type EmailListEntry } from "../utils/formatter/emailFormatter";
import {
  exportCsv,
  exportXlsx,
  importCsvFile,
  importXlsxFile,
  mapColumns,
  writeClipboard,
  type ClipboardSeparator,
  type ColumnMapping,
  type TabularImport,
} from "../utils/formatter/tableFiles";
import type { Contact, ContactValue } from "../types/contact";
import { sanitizeFilename } from "../utils/safeFilename";
import { emailSampleEntries, downloadSampleFile, sampleXlsx } from "../utils/sampleData";

type SourceMode = "paste" | "file";
type MappingField = "email" | "firstName" | "lastName" | "organization" | "phone";
const mappingFields: { key: MappingField; label: string; guesses: RegExp }[] = [
  { key: "email", label: "Email address", guesses: /e.?mail/i },
  { key: "firstName", label: "First name", guesses: /first.?name|given.?name/i },
  { key: "lastName", label: "Last name", guesses: /last.?name|surname|family.?name/i },
  { key: "organization", label: "Organization", guesses: /organization|company|employer/i },
  { key: "phone", label: "Phone", guesses: /phone|mobile|telephone/i },
];

function suggestedMapping(data: TabularImport): ColumnMapping {
  const result: Record<string, number | undefined> = {};
  for (const { key, guesses } of mappingFields) {
    const index = data.headers.findIndex((header) => guesses.test(header));
    result[key] = index < 0 ? undefined : index;
  }
  return result;
}

function contactValue(value: string | undefined): ContactValue | undefined {
  return value === undefined || value === "" ? undefined : { original: value };
}

function downloadFile(name: string, content: BlobPart, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = sanitizeFilename(name, "email-list-formatted");
  link.click();
  URL.revokeObjectURL(url);
}

export function EmailFormatterPage() {
  const [pasteText, setPasteText] = useState("");
  const [sourceMode, setSourceMode] = useState<SourceMode>("paste");
  const [imported, setImported] = useState<TabularImport | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [deduplicate, setDeduplicate] = useState(false);
  const [sortAlphabetically, setSortAlphabetically] = useState(false);
  const [separator, setSeparator] = useState<ClipboardSeparator>("\n");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const processed: EmailFormatterResult = useMemo(() => {
    if (sourceMode === "file" && imported) {
      const mapped = mapColumns(imported, mapping);
      const emailIndex = mapping.email;
      const entries: EmailListEntry[] = imported.rows.map((row, index) => {
        const values = mapped.rows[index];
        const email = emailIndex === undefined ? "" : row[emailIndex] ?? "";
        const emailValue = contactValue(email);
        const phoneValue = contactValue(values.phone);
        const contact: Contact = {
          id: `source-${index}`,
          firstName: contactValue(values.firstName),
          lastName: contactValue(values.lastName),
          organization: contactValue(values.organization),
          emails: emailValue ? [emailValue] : [],
          phones: phoneValue ? [phoneValue] : [],
        };
        return { original: email, contact };
      });
      return processEmailList(entries, { deduplicate, sortAlphabetically, separator });
    }
    return processEmailList(pasteText === "" ? [] : pasteText, { deduplicate, sortAlphabetically, separator });
  }, [deduplicate, imported, mapping, pasteText, separator, sortAlphabetically, sourceMode]);

  async function loadFile(file: File, worksheetName?: string) {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const data = file.name.toLowerCase().endsWith(".xlsx")
        ? await importXlsxFile(file, worksheetName)
        : await importCsvFile(file);
      setSelectedFile(file);
      setImported(data);
      setMapping(suggestedMapping(data));
      setSourceMode("file");
      setNotice(`Loaded ${data.rows.length.toLocaleString()} data rows from ${file.name}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The selected file could not be read.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) await loadFile(file);
    event.target.value = "";
  }

  async function handleWorksheetChange(event: ChangeEvent<HTMLSelectElement>) {
    const worksheet = event.target.value;
    if (selectedFile && worksheet) await loadFile(selectedFile, worksheet);
  }

  function clearAll() {
    setPasteText("");
    setSourceMode("paste");
    setImported(null);
    setSelectedFile(null);
    setMapping({});
    setError("");
    setNotice("");
    setDeduplicate(false);
    setSortAlphabetically(false);
    setSeparator("\n");
  }

  function clearFile() { setImported(null); setSelectedFile(null); setMapping({}); setSourceMode("paste"); setError(""); setNotice(""); }

  function trySampleData() {
    if ((pasteText !== "" || imported) && !window.confirm("Replace the current email list with the fictional sample data?")) return;
    setPasteText(emailSampleEntries.join("\n")); setSourceMode("paste"); setImported(null); setSelectedFile(null); setMapping({}); setError(""); setNotice("Loaded 15 fictional sample entries. Review the validation and duplicate results below.");
  }

  async function downloadSample(format: "csv" | "xlsx") {
    if (format === "csv") downloadSampleFile("contactkit-email-sample.csv", exportCsv(["Email"], emailSampleEntries.map((entry) => [entry])), "text/csv;charset=utf-8");
    else { const bytes = await sampleXlsx(["Email"], emailSampleEntries.map((entry) => [entry])); const buffer = new ArrayBuffer(bytes.byteLength); new Uint8Array(buffer).set(bytes); downloadSampleFile("contactkit-email-sample.xlsx", buffer, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"); }
  }

  function getExportRows(): { headers: string[]; rows: string[][] } {
    if (sourceMode === "file" && imported) {
      const rows = processed.outputEntries.map((entry) => {
        const index = Number(entry.contact?.id.slice("source-".length));
        return imported.rows[index] ?? [];
      });
      return { headers: imported.headers, rows };
    }
    return { headers: ["Email"], rows: processed.outputEntries.map((entry) => [entry.original.trim()]) };
  }

  async function copyOutput() {
    setError("");
    setNotice("");
    try {
      await writeClipboard(processed.formatted);
      setNotice("Formatted email list copied to the clipboard.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Clipboard access failed. Select and copy the output manually.");
    }
  }

  async function download(format: "csv" | "xlsx") {
    try {
      const { headers, rows } = getExportRows();
      const stem = imported?.fileName.replace(/\.[^.]+$/, "") || "email-list";
      if (format === "csv") {
        downloadFile(`${stem}-formatted.csv`, exportCsv(headers, rows), "text/csv;charset=utf-8");
      } else {
        const bytes = await exportXlsx(headers, rows);
        const buffer = new ArrayBuffer(bytes.byteLength);
        new Uint8Array(buffer).set(bytes);
        downloadFile(`${stem}-formatted.xlsx`, buffer, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      }
      setError("");
      setNotice(`Formatted ${format.toUpperCase()} download started.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The export could not be created.");
    }
  }

  return (
    <Container className="grid gap-6 py-8 sm:gap-8 sm:py-12">
      <header className="grid gap-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">Clean. Compare. Connect.</p>
        <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Email Formatter</h1>
        <p className="max-w-2xl leading-relaxed text-secondary">Clean up an email list, review every entry, then copy or download the result. Your contact data stays in this browser session.</p>
      </header>

      <Card className="grid gap-5">
        <h2 className="text-lg font-semibold text-primary">Add your contact list</h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium text-primary" htmlFor="email-list-paste">
            Paste email addresses
            <textarea
              id="email-list-paste"
              name="emailList"
              value={pasteText}
              onChange={(event) => { setPasteText(event.target.value); setSourceMode("paste"); setImported(null); setSelectedFile(null); setError(""); setNotice(""); }}
              placeholder={'ada@example.test\nlee@example.test'}
              aria-describedby="email-list-hint"
              className="min-h-40 w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-base font-normal text-primary placeholder:text-secondary outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus"
            />
            <span id="email-list-hint" className="font-normal text-secondary">Separate addresses with commas, semicolons, tabs, or new lines.</span>
          </label>
          <div className="grid content-start gap-3">
            <FileUpload id="email-list-file" label="Or import a contact file" accept=".csv,.xlsx" formats="CSV or XLSX" limit="10 MiB, 50,000 rows, and 100 columns" loading={loading} fileName={imported?.fileName} status={`${imported?.rows.length.toLocaleString()} records imported successfully`} onFile={handleFileChange} onClear={clearFile} />
            {loading && <Alert variant="info" aria-live="polite">Loading and checking your file…</Alert>}
            {error && <Alert variant="error">{error}</Alert>}
            {notice && !error && <Alert variant="success">{notice}</Alert>}
          </div>
        </div>
        <div className="grid gap-2 border-t border-border pt-4 sm:flex sm:flex-wrap sm:items-center">
          <Button type="button" variant="secondary" onClick={trySampleData}>Try sample data</Button>
          <Button type="button" variant="outline" onClick={() => void downloadSample("csv")}>Download sample CSV</Button>
          <Button type="button" variant="outline" onClick={() => void downloadSample("xlsx")}>Download sample XLSX</Button>
        </div>
      </Card>

      {imported && <EmailImportPanel
        data={imported}
        mapping={mapping}
        loading={loading}
        onMappingChange={(field, index) => setMapping((current) => ({ ...current, [field]: index }))}
        onWorksheetChange={handleWorksheetChange}
      />}

      <Card className="grid gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h2 className="text-lg font-semibold text-primary">Review and format</h2>
            <p className="text-sm text-secondary">Original values stay available in the results; formatting affects the output list.</p>
          </div>
          <Button type="button" variant="secondary" onClick={clearAll}>Clear and reset</Button>
        </div>
        <EmailToolOptions
          deduplicate={deduplicate}
          sortAlphabetically={sortAlphabetically}
          separator={separator}
          onDeduplicateChange={setDeduplicate}
          onSortChange={setSortAlphabetically}
          onSeparatorChange={setSeparator}
        />
        <EmailStats statistics={processed.statistics} />
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => void copyOutput()} disabled={processed.statistics.output === 0}>Copy email list</Button>
          <Button type="button" variant="secondary" onClick={() => void download("csv")} disabled={processed.statistics.output === 0}>Download CSV</Button>
          <Button type="button" variant="secondary" onClick={() => void download("xlsx")} disabled={processed.statistics.output === 0}>Download XLSX</Button>
        </div>
        <p className="text-xs text-secondary">Copy and downloads include valid addresses only. File downloads keep the original columns for included rows.</p>
        <div aria-live="polite" aria-atomic="true" className="sr-only">{notice}</div>
      </Card>

      <EmailResultsTable result={processed} contacts={sourceMode === "file"} />
      <p className="text-sm text-secondary">Email checks identify common syntax issues only. They do not verify whether an address can receive mail.</p>
    </Container>
  );
}
