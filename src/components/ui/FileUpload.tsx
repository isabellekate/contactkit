import type { ChangeEvent } from "react";

export function FileUpload({ id, label, accept, formats, limit, loading = false, fileName, status, onFile, onClear }: {
  id: string; label: string; accept: string; formats: string; limit: string; loading?: boolean;
  fileName?: string; status?: string; onFile: (event: ChangeEvent<HTMLInputElement>) => void; onClear?: () => void;
}) {
  return <div className="grid max-w-xl gap-2">
    <span className="text-sm font-medium text-primary">{label}</span>
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-4">
      <span aria-hidden="true" className="text-2xl text-accent">⇧</span>
      <div className="min-w-0 flex-1"><p className="break-all font-medium text-primary">{fileName ?? "Choose a file to import"}</p><p className="text-sm text-secondary">{fileName ? status : `${formats} · ${limit}`}</p></div>
      <label htmlFor={id} className={`inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-border bg-background px-4 font-medium text-primary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ${loading ? "pointer-events-none opacity-60" : "hover:bg-surface"}`}>{fileName ? "Replace File" : "Browse Files"}<input id={id} type="file" accept={accept} disabled={loading} onChange={onFile} className="sr-only" /></label>
      {fileName && onClear && <button type="button" disabled={loading} onClick={onClear} className="min-h-10 rounded-lg px-3 text-sm font-medium text-accent underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60">Clear File</button>}
    </div>
    {!fileName && <p className="text-sm text-secondary">Supported formats {formats}. Maximum size {limit}.</p>}
  </div>;
}
