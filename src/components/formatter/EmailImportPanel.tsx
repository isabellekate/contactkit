import { Card } from "../ui/Card";
import type { ColumnMapping, TabularImport } from "../../utils/formatter/tableFiles";

type MappingKey = "email" | "firstName" | "lastName" | "organization" | "phone";
const fields: { key: MappingKey; label: string }[] = [
  { key: "email", label: "Email address" },
  { key: "firstName", label: "First name" },
  { key: "lastName", label: "Last name" },
  { key: "organization", label: "Organization" },
  { key: "phone", label: "Phone" },
];

export function EmailImportPanel({
  data,
  mapping,
  loading,
  onMappingChange,
  onWorksheetChange,
}: {
  data: TabularImport;
  mapping: ColumnMapping;
  loading: boolean;
  onMappingChange: (field: MappingKey, index: number | undefined) => void;
  onWorksheetChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}) {
  return <Card className="grid min-w-0 gap-5" aria-busy={loading}>
    <div className="grid gap-1">
      <h2 className="text-lg font-semibold text-primary">Preview and map columns</h2>
      <p className="min-w-0 break-words text-sm text-secondary [overflow-wrap:anywhere]">{data.fileName} · {data.rows.length.toLocaleString()} data rows · Source values are kept as imported.</p>
    </div>
    {data.worksheetNames.length > 1 && <label className="grid max-w-sm gap-1.5 text-sm font-medium text-primary" htmlFor="email-worksheet">
      Worksheet
      <select id="email-worksheet" name="worksheet" value={data.selectedWorksheet} disabled={loading} onChange={onWorksheetChange} className="min-h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-base outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus">
        {data.worksheetNames.map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
    </label>}
    <fieldset className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <legend className="mb-3 text-sm font-semibold text-primary">Match file columns to contact fields</legend>
      {fields.map(({ key, label }) => <label key={key} className="grid gap-1.5 text-sm font-medium text-primary" htmlFor={`map-${key}`}>
        {label}{key === "email" && <span className="text-accent"> (required)</span>}
        <select id={`map-${key}`} name={`mapping-${key}`} value={mapping[key] ?? ""} onChange={(event) => onMappingChange(key, event.target.value === "" ? undefined : Number(event.target.value))} className="min-h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-base font-normal outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus">
          <option value="">Do not map</option>
          {data.headers.map((header, index) => <option key={`${index}-${header}`} value={index}>{header || `Column ${index + 1}`}</option>)}
        </select>
      </label>)}
    </fieldset>
    {mapping.email === undefined && <p className="text-sm font-medium text-accent" role="status">Choose the column that contains email addresses to process this file.</p>}
    <div className="grid gap-2">
      <h3 className="text-sm font-semibold text-primary">First {Math.min(data.preview.length, 10)} data rows</h3>
      {data.preview.length === 0 ? <p className="text-sm text-secondary">This worksheet has a header row but no data rows.</p> : <div className="max-h-72 overflow-auto rounded-lg border border-border">
        <table className="w-full min-w-max border-collapse text-left text-sm">
          <caption className="sr-only">Imported data preview. Up to ten rows.</caption>
          <thead className="sticky top-0 bg-background text-primary"><tr>
            {data.headers.map((header, index) => <th key={`${index}-${header}`} scope="col" className="border-b border-border px-3 py-2 font-semibold">{header || `Column ${index + 1}`}</th>)}
          </tr></thead>
          <tbody>{data.preview.map((row, rowIndex) => <tr key={rowIndex} className="odd:bg-surface even:bg-background/60">
            {row.map((value, columnIndex) => <td key={columnIndex} className="max-w-64 truncate border-b border-border px-3 py-2 text-primary" title={value}>{value || <span className="text-secondary">—</span>}</td>)}
          </tr>)}</tbody>
        </table>
      </div>}
      <p className="text-xs text-secondary">Preview shows the original cell text. {data.rows.length.toLocaleString()} rows are available for processing.</p>
    </div>
  </Card>;
}
