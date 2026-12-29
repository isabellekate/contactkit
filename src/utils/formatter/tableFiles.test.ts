import { describe, expect, it, vi } from "vitest";
import * as XLSX from "xlsx";
import {
  formatClipboardRows,
  importCsvFile,
  importXlsxFile,
  mapColumns,
  parseCsvText,
  writeClipboard,
  exportCsv,
  exportXlsx,
  ImportFileError,
  MAX_IMPORT_BYTES,
} from "./tableFiles";

const file = (name: string, bytes: Uint8Array | string): File => new File([bytes as BlobPart], name);

describe("tabular import, mapping, export, and clipboard utilities", () => {
  it("parses CSV text with quoted commas and preserves displayed text and previews", () => {
    const result = parseCsvText('Email,Member ID,Name\nada@example.test,00123,"Ada, Example"\n');
    expect(result.headers).toEqual(["Email", "Member ID", "Name"]);
    expect(result.rows).toEqual([["ada@example.test", "00123", "Ada, Example"]]);
    expect(result.preview).toEqual(result.rows);
  });

  it("rejects malformed or irregular CSV rows and excessive columns", () => {
    expect(() => parseCsvText('Email,Name\n"unfinished,Ada')).toThrow(ImportFileError);
    expect(() => parseCsvText("A,B\n1,2,3")).toThrow(/more cells/);
    expect(() => parseCsvText(Array.from({ length: 101 }, (_, index) => `C${index}`).join(","))).toThrow(/column limit/);
  });

  it("checks local file size and extension before reading", async () => {
    const tooLarge = { name: "contacts.csv", size: MAX_IMPORT_BYTES + 1, text: vi.fn() } as unknown as File;
    await expect(importCsvFile(tooLarge)).rejects.toThrow(/10 MiB/);
    await expect(importCsvFile(file("contacts.txt", "A\n1"))).rejects.toThrow(/\.csv/);
    const imported = await importCsvFile(file("contacts.csv", "Email\nada@example.test"));
    expect(imported.rows).toEqual([["ada@example.test"]]);
  });

  it("offers worksheet selection and enforces dimensions on XLSX import", async () => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["Email"], ["ada@example.test"]]), "People");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["Member ID"], ["00123"]]), "IDs");
    const bytes = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const input = file("contacts.xlsx", new Uint8Array(bytes));
    const selected = await importXlsxFile(input, "IDs");
    expect(selected.worksheetNames).toEqual(["People", "IDs"]);
    expect(selected.selectedWorksheet).toBe("IDs");
    expect(selected.rows).toEqual([["00123"]]);
    await expect(importXlsxFile(input, "Missing")).rejects.toThrow(/not found/);

    const wide = XLSX.utils.aoa_to_sheet([["Email"]]);
    wide["!ref"] = "A1:CW1";
    const unsafe = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(unsafe, wide, "Wide");
    const wideBytes = XLSX.write(unsafe, { bookType: "xlsx", type: "array" });
    await expect(importXlsxFile(file("wide.xlsx", new Uint8Array(wideBytes)))).rejects.toThrow(/column limit/);

    const tall = XLSX.utils.aoa_to_sheet([["Email"]]);
    tall["!ref"] = "A1:A50001";
    const tallWorkbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(tallWorkbook, tall, "Tall");
    const tallBytes = XLSX.write(tallWorkbook, { bookType: "xlsx", type: "array" });
    await expect(importXlsxFile(file("tall.xlsx", new Uint8Array(tallBytes)))).rejects.toThrow(/row limit/);
  });

  it("maps chosen columns without changing source headers or rows", () => {
    const data = parseCsvText("Email,Member ID\nada@example.test,00123");
    const before = structuredClone(data);
    expect(mapColumns(data, { email: 0, memberId: 1, unused: undefined })).toEqual({
      rows: [{ email: "ada@example.test", memberId: "00123" }],
      originalHeaders: ["Email", "Member ID"],
      originalRows: [["ada@example.test", "00123"]],
    });
    expect(data).toEqual(before);
    expect(() => mapColumns(data, { email: 4 })).toThrow(RangeError);
  });

  it("protects formula-like values in CSV and XLSX exports", async () => {
    const headers = ["Email", "Note"];
    const rows = [["ada@example.test", "=HYPERLINK(\"https://bad.test\")"], ["+start@example.test", "safe"], ["fictional@example.test", "\u00a0=1+1"], ["sample@example.test", "\ufeff@SUM(A1)"]];
    const csv = exportCsv(headers, rows);
    expect(csv).toContain("'=HYPERLINK(");
    expect(csv).toContain("'+start@example.test");
    expect(csv).toContain("'\u00a0=1+1");
    expect(csv).toContain("'\ufeff@SUM(A1)");

    const bytes = await exportXlsx(headers, rows);
    const imported = await importXlsxFile(file("export.xlsx", bytes));
    expect(imported.rows).toEqual([["ada@example.test", "'=HYPERLINK(\"https://bad.test\")"], ["'+start@example.test", "safe"], ["fictional@example.test", "'\u00a0=1+1"], ["sample@example.test", "'\ufeff@SUM(A1)"]]);
  });

  it("rejects damaged workbooks and invalid export dimensions", async () => {
    await expect(importXlsxFile(file("broken.xlsx", "not a workbook"))).rejects.toThrow(/valid XLSX/);
    expect(() => exportCsv(["A"], [["one", "two"]])).toThrow(/header column/);
  });

  it("formats clipboard rows with configurable separators and reports permission errors", async () => {
    expect(formatClipboardRows([["a@example.test", "b@example.test"], ["c@example.test"]], "; "))
      .toBe("a@example.test; b@example.test; c@example.test");
    const writeText = vi.fn().mockResolvedValue(undefined);
    await writeClipboard("a@example.test\nb@example.test", { writeText });
    expect(writeText).toHaveBeenCalledWith("a@example.test\nb@example.test");
    await expect(writeClipboard("private", { writeText: vi.fn().mockRejectedValue(new Error("denied")) }))
      .rejects.toThrow(/clipboard permission/);
  });
});
