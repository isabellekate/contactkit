import type { ClipboardSeparator } from "../../utils/formatter/tableFiles";

export function EmailToolOptions({
  deduplicate,
  sortAlphabetically,
  separator,
  onDeduplicateChange,
  onSortChange,
  onSeparatorChange,
}: {
  deduplicate: boolean;
  sortAlphabetically: boolean;
  separator: ClipboardSeparator;
  onDeduplicateChange: (value: boolean) => void;
  onSortChange: (value: boolean) => void;
  onSeparatorChange: (value: ClipboardSeparator) => void;
}) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <label className="flex min-h-11 items-center gap-3 rounded-lg border border-border bg-background px-3 text-sm font-medium text-primary">
      <input type="checkbox" checked={deduplicate} onChange={(event) => onDeduplicateChange(event.target.checked)} className="size-4 accent-accent focus-visible:outline-focus" />
      Remove duplicate emails from output
    </label>
    <label className="flex min-h-11 items-center gap-3 rounded-lg border border-border bg-background px-3 text-sm font-medium text-primary">
      <input type="checkbox" checked={sortAlphabetically} onChange={(event) => onSortChange(event.target.checked)} className="size-4 accent-accent focus-visible:outline-focus" />
      Sort output alphabetically
    </label>
    <label className="grid gap-1.5 text-sm font-medium text-primary" htmlFor="email-separator">
      Output separator
      <select id="email-separator" value={separator} onChange={(event) => onSeparatorChange(event.target.value as ClipboardSeparator)} className="min-h-11 rounded-lg border border-border bg-surface px-3 text-base font-normal outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus">
        <option value="\n">New line</option>
        <option value=", ">Comma</option>
        <option value="; ">Semicolon</option>
      </select>
    </label>
  </div>;
}
