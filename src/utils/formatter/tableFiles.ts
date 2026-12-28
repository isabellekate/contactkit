import Papa from "papaparse";

export const MAX_IMPORT_BYTES = 10 * 1024 * 1024;
export const MAX_IMPORT_ROWS = 50_000;
export const MAX_IMPORT_COLUMNS = 100;
export const PREVIEW_ROW_COUNT = 10;

export type ClipboardSeparator = ", " | "; " | "\n";
export type ColumnMapping = Readonly<Record<string, number | undefined>>;

export interface TabularImport {
  source: "csv" | "xlsx";
  fileName: string;
  worksheetNames: string[];
  selectedWorksheet?: string;
  headers: string[];
  /** Data rows only. Values remain strings, with the header available separately. */
  rows: string[][];
  preview: string[][];
}

export interface MappedRows {
  /** Field-keyed values for selected columns. */
  rows: Record<string, string>[];
  /** Original header and row text are returned unchanged for review/export. */
  originalHeaders: string[];
  originalRows: string[][];
}

export class ImportFileError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "ImportFileError";
  }
}

function checkFileSize(file: File): void {
  if (file.size > MAX_IMPORT_BYTES) {
    throw new ImportFileError(`File exceeds the ${MAX_IMPORT_BYTES / 1024 / 1024} MiB limit.`);
  }
}

function checkDimensions(rows: readonly (readonly unknown[])[], rowOffset = 0): void {
  if (rows.length + rowOffset > MAX_IMPORT_ROWS) {
    throw new ImportFileError(`File exceeds the ${MAX_IMPORT_ROWS.toLocaleString()} row limit.`);
  }
  const widest = rows.reduce((max, row) => Math.max(max, row.length), 0);
  if (widest > MAX_IMPORT_COLUMNS) {
    throw new ImportFileError(`File exceeds the ${MAX_IMPORT_COLUMNS} column limit.`);
  }
}

function makeImport(source: "csv" | "xlsx", fileName: string, rawRows: readonly (readonly unknown[])[], worksheetNames: string[] = [], selectedWorksheet?: string): TabularImport {
  if (rawRows.length === 0) throw new ImportFileError("The selected file contains no rows.");
  checkDimensions(rawRows);
  const headers = rawRows[0].map((cell) => String(cell ?? ""));
  const rows = rawRows.slice(1).map((row, index) => {
    if (row.length > headers.length) throw new ImportFileError(`Row ${index + 2} has more cells than the header row.`);
    if (row.length < headers.length) throw new ImportFileError(`Row ${index + 2} has fewer cells than the header row.`);
    return row.map((cell) => String(cell ?? ""));
  });
  return { source, fileName, worksheetNames, ...(selectedWorksheet ? { selectedWorksheet } : {}), headers, rows, preview: rows.slice(0, PREVIEW_ROW_COUNT).map((row) => [...row]) };
}

/** Parses CSV text with Papa Parse; all values are kept as text and row shape is checked. */
export function parseCsvText(text: string, fileName = "pasted.csv"): TabularImport {
  const parsed = Papa.parse<string[]>(text, { header: false, dynamicTyping: false, skipEmptyLines: "greedy" });
  const fatalErrors = parsed.errors.filter((error) => error.code !== "UndetectableDelimiter");
  if (fatalErrors.length > 0) {
    const firstError = fatalErrors[0];
    throw new ImportFileError(`CSV could not be parsed: ${firstError.message}`, { cause: firstError });
  }
  return makeImport("csv", fileName, parsed.data);
}

/** Reads a local CSV File. The function never fetches the file or sends its contents anywhere. */
export async function importCsvFile(file: File): Promise<TabularImport> {
  checkFileSize(file);
  if (!file.name.toLowerCase().endsWith(".csv")) throw new ImportFileError("Choose a .csv file.");
  try {
    return parseCsvText(await file.text(), file.name);
  } catch (error) {
    if (error instanceof ImportFileError) throw error;
    throw new ImportFileError("The CSV file could not be read.", { cause: error });
  }
}

function checkedWorksheetRows(sheet: import("xlsx").WorkSheet, XLSX: typeof import("xlsx")): unknown[][] {
  const ref = sheet["!fullref"] ?? sheet["!ref"];
  if (!ref) throw new ImportFileError("The selected worksheet is empty.");
  let range: import("xlsx").Range;
  try {
    range = XLSX.utils.decode_range(ref);
  } catch (error) {
    throw new ImportFileError("The selected worksheet has an invalid cell range.", { cause: error });
  }
  const rowCount = range.e.r - range.s.r + 1;
  const columnCount = range.e.c - range.s.c + 1;
  if (rowCount > MAX_IMPORT_ROWS) throw new ImportFileError(`Worksheet exceeds the ${MAX_IMPORT_ROWS.toLocaleString()} row limit.`);
  if (columnCount > MAX_IMPORT_COLUMNS) throw new ImportFileError(`Worksheet exceeds the ${MAX_IMPORT_COLUMNS} column limit.`);
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, defval: "", blankrows: true });
  checkDimensions(matrix);
  return matrix;
}

/** Reads a local XLSX File and one selected worksheet, defaulting to the first worksheet. */
export async function importXlsxFile(file: File, worksheetName?: string): Promise<TabularImport> {
  checkFileSize(file);
  if (!file.name.toLowerCase().endsWith(".xlsx")) throw new ImportFileError("Choose a .xlsx file.");
  try {
    const XLSX = await import("xlsx");
    const bytes = await file.arrayBuffer();
    const signature = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 2));
    if (signature.length !== 2 || signature[0] !== 0x50 || signature[1] !== 0x4b) {
      throw new ImportFileError("The selected file is not a valid XLSX workbook.");
    }
    const workbook = XLSX.read(bytes, { type: "array", cellFormula: false, cellDates: false, sheetRows: MAX_IMPORT_ROWS + 1 });
    if (workbook.SheetNames.length === 0) throw new ImportFileError("Workbook contains no worksheets.");
    const selected = worksheetName ?? workbook.SheetNames[0];
    const sheet = workbook.Sheets[selected];
    if (!sheet) throw new ImportFileError(`Worksheet “${selected}” was not found.`);
    const rows = checkedWorksheetRows(sheet, XLSX);
    return makeImport("xlsx", file.name, rows, [...workbook.SheetNames], selected);
  } catch (error) {
    if (error instanceof ImportFileError) throw error;
    throw new ImportFileError("The XLSX file is damaged or could not be read.", { cause: error });
  }
}

/** Applies explicit source-column choices without changing the imported data. */
export function mapColumns(data: TabularImport, mapping: ColumnMapping): MappedRows {
  const selected = Object.entries(mapping).filter((entry): entry is [string, number] => entry[1] !== undefined);
  for (const [field, index] of selected) {
    if (!Number.isInteger(index) || index < 0 || index >= data.headers.length) {
      throw new RangeError(`Column mapping for “${field}” is outside the imported headers.`);
    }
  }
  return {
    rows: data.rows.map((row) => Object.fromEntries(selected.map(([field, index]) => [field, row[index]]))),
    originalHeaders: [...data.headers],
    originalRows: data.rows.map((row) => [...row]),
  };
}

function assertExportDimensions(headers: readonly string[], rows: readonly (readonly string[])[]): void {
  if (headers.length > MAX_IMPORT_COLUMNS) throw new RangeError(`Export exceeds the ${MAX_IMPORT_COLUMNS} column limit.`);
  if (rows.length + 1 > MAX_IMPORT_ROWS) throw new RangeError(`Export exceeds the ${MAX_IMPORT_ROWS} row limit.`);
  if (rows.some((row) => row.length !== headers.length)) throw new RangeError("Every export row must match the header column count.");
}

function protectFormula(value: string): string {
  return /^[\u0000-\u0020]*[=+\-@]/.test(value) ? `'${value}` : value;
}

/** Serializes CSV and neutralizes formula-like cells while preserving other text. */
export function exportCsv(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  assertExportDimensions(headers, rows);
  return Papa.unparse([headers, ...rows].map((row) => row.map(protectFormula)), { header: false, escapeFormulae: true });
}

/** Creates an XLSX file with explicit string cells and formula-like text neutralized. */
export async function exportXlsx(headers: readonly string[], rows: readonly (readonly string[])[]): Promise<Uint8Array> {
  const XLSX = await import("xlsx");
  assertExportDimensions(headers, rows);
  const safeRows = [headers, ...rows].map((row) => row.map(protectFormula));
  const sheet = XLSX.utils.aoa_to_sheet(safeRows);
  for (const address of Object.keys(sheet)) {
    if (address.startsWith("!")) continue;
    sheet[address] = { t: "s", v: String(sheet[address].v ?? "") };
  }
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Contacts");
  return new Uint8Array(XLSX.write(workbook, { bookType: "xlsx", type: "array" }));
}

/** Formats reviewed rows for clipboard use without reading or mutating the source. */
export function formatClipboardRows(rows: readonly (readonly string[])[], separator: ClipboardSeparator = "\n"): string {
  return rows.map((row) => row.join(separator)).join(separator);
}

export interface ClipboardWriter {
  writeText(text: string): Promise<void>;
}

/** Writes only after an explicit caller action; clipboard failures are returned as useful errors. */
export async function writeClipboard(text: string, writer?: ClipboardWriter): Promise<void> {
  const target = writer ?? (typeof navigator === "undefined" ? undefined : navigator.clipboard);
  if (!target) throw new Error("Clipboard access is unavailable in this browser context.");
  try {
    await target.writeText(text);
  } catch (error) {
    throw new Error("Could not copy the formatted data. Check clipboard permission and try again.", { cause: error });
  }
}
