import { useState } from "react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import type { EmailFormatterResult, ProcessedEmailEntry } from "../../utils/formatter/emailFormatter";
import { validateEmail } from "../../utils/contact/validate";

const PAGE_SIZE = 50;
const statusStyles = { valid: "bg-alert-success", invalid: "bg-alert-error", empty: "bg-alert-warning" } as const;

function rowLabel(entry: ProcessedEmailEntry): string {
  if (entry.status === "empty") return "Empty entry";
  if (entry.status === "invalid") return validateEmail({ original: entry.original }).message;
  return entry.duplicate ? "Duplicate of an earlier entry" : "";
}

export function EmailResultsTable({ result, contacts }: { result: EmailFormatterResult; contacts: boolean }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(result.entries.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleEntries = result.entries.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const start = result.entries.length === 0 ? 0 : currentPage * PAGE_SIZE + 1;
  const end = Math.min((currentPage + 1) * PAGE_SIZE, result.entries.length);

  return <Card className="grid gap-4">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div className="grid gap-1">
        <h2 className="text-lg font-semibold text-primary">Entry results</h2>
        <p className="text-sm text-secondary">Showing {start.toLocaleString()}–{end.toLocaleString()} of {result.entries.length.toLocaleString()} entries. Original email text is preserved.</p>
      </div>
      {pageCount > 1 && <nav aria-label="Email results pages" className="grid grid-cols-1 gap-2 sm:flex sm:items-center">
        <Button type="button" variant="secondary" className="min-h-9 w-full px-3 sm:w-auto" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Previous</Button>
        <span className="text-sm text-secondary">Page {currentPage + 1} of {pageCount}</span>
        <Button type="button" variant="secondary" className="min-h-9 w-full px-3 sm:w-auto" disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}>Next</Button>
      </nav>}
    </div>
    {result.entries.length === 0 ? <p className="rounded-lg border border-border bg-background p-4 text-sm text-secondary">Paste an email list or import a file to see validation results here.</p> : <div className="max-h-[32rem] overflow-auto rounded-lg border border-border">
      <table className="w-full min-w-[48rem] table-fixed border-collapse text-left text-sm">
        <caption className="sr-only">Email validation and duplicate results</caption>
        <thead className="sticky top-0 z-10 bg-background text-primary"><tr>
          <th scope="col" className="w-12 border-b border-border px-3 py-2 font-semibold">#</th>
          {contacts && <th scope="col" className="w-40 border-b border-border px-3 py-2 font-semibold">Contact</th>}
          <th scope="col" className="w-[30%] border-b border-border px-3 py-2 font-semibold">Original email</th>
          <th scope="col" className="w-48 border-b border-border px-3 py-2 font-semibold">Status</th>
          <th scope="col" className="w-[30%] border-b border-border px-3 py-2 font-semibold">Cleaned email</th>
        </tr></thead>
        <tbody>{visibleEntries.map((entry, offset) => {
          const absoluteIndex = currentPage * PAGE_SIZE + offset;
          const contactName = [entry.contact?.firstName?.original, entry.contact?.lastName?.original].filter(Boolean).join(" ") || entry.contact?.organization?.original || "—";
          const explanation = rowLabel(entry);
          return <tr key={`${absoluteIndex}-${entry.original}`} className="align-middle odd:bg-surface even:bg-background/60">
            <th scope="row" className="border-b border-border px-3 py-2.5 font-normal tabular-nums text-secondary">{absoluteIndex + 1}</th>
            {contacts && <td className="truncate border-b border-border px-3 py-2.5 text-primary" title={contactName}>{contactName}</td>}
            <td className="whitespace-nowrap border-b border-border px-3 py-2.5 font-mono text-primary">{entry.original || <span className="font-sans text-secondary">(blank)</span>}</td>
            <td className="border-b border-border px-3 py-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold leading-5 text-primary ${statusStyles[entry.status]}`}>{entry.status[0].toUpperCase() + entry.status.slice(1)}</span>
                {entry.duplicate && <span className="inline-flex rounded-full border border-border bg-alert-warning px-2 py-0.5 text-xs font-semibold leading-5 text-primary">Duplicate</span>}
              </div>
              {explanation && <span className="mt-1 block text-xs leading-4 text-secondary">{explanation}</span>}
            </td>
            <td className="whitespace-nowrap border-b border-border px-3 py-2.5 font-mono text-secondary">{entry.normalized || "—"}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>}
  </Card>;
}
