import type { EmailFormatterResult } from "../../utils/formatter/emailFormatter";

export function EmailStats({ statistics }: { statistics: EmailFormatterResult["statistics"] }) {
  const items = [
    ["Input entries", statistics.total],
    ["Valid", statistics.valid],
    ["Invalid", statistics.invalid],
    ["Empty", statistics.empty],
    ["Duplicate entries", statistics.duplicates],
    ["In output", statistics.output],
  ] as const;
  return <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
    {items.map(([label, count]) => <div key={label} className="grid gap-1 rounded-lg border border-border bg-background px-3 py-3">
      <dt className="text-xs font-medium text-secondary">{label}</dt>
      <dd className="text-xl font-bold tabular-nums text-primary">{count.toLocaleString()}</dd>
    </div>)}
  </dl>;
}
