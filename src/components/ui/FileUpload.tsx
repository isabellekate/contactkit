import type { ChangeEvent } from "react";

export function FileUpload({ id, label, accept, formats, limit, loading = false, fileName, status, onFile, onClear }: {
  id: string; label: string; accept: string; formats: string; limit: string; loading?: boolean;
  fileName?: string; status?: string; onFile: (event: ChangeEvent<HTMLInputElement>) => void; onClear?: () => void;
}) {
  const guidanceId = `${id}-guidance`;
  const statusId = `${id}-status`;
  return <div className="grid w-full min-w-0 max-w-xl gap-2">
    <p className="text-sm font-medium text-primary">{label}</p>
    <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-xl border border-border bg-surface p-3 sm:flex sm:items-center sm:p-4">
      <span aria-hidden="true" className="pt-1 text-2xl text-accent">⇧</span>
      <div className="min-w-0 sm:flex-1"><p className="break-words font-medium text-primary [overflow-wrap:anywhere]">{fileName ?? "Choose a file to import"}</p><p id={fileName ? statusId : guidanceId} className="break-words text-sm text-secondary [overflow-wrap:anywhere]" aria-live={fileName ? "polite" : undefined}>{fileName ? status : `${formats} · ${limit}`}</p></div>
      <div className="col-span-2 grid min-w-0 gap-2 sm:ml-auto sm:flex sm:flex-none sm:items-center">
        <label htmlFor={id} className={`inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background px-4 text-center font-medium text-primary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus sm:w-auto ${loading ? "pointer-events-none bg-disabled text-disabled-foreground" : "hover:bg-surface"}`}>{fileName ? "Replace File" : "Browse Files"}<input id={id} name={id} type="file" accept={accept} aria-label={label} aria-describedby={fileName ? statusId : guidanceId} disabled={loading} onChange={onFile} className="sr-only" /></label>
        {fileName && onClear && <button type="button" disabled={loading} onClick={onClear} className="min-h-10 w-full rounded-lg border border-border px-4 text-sm font-medium text-accent underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-disabled-foreground sm:w-auto">Clear File</button>}
      </div>
    </div>
  </div>;
}
