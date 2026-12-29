import { describe, expect, it } from "vitest";
import { sanitizeFilename } from "./safeFilename";

describe("sanitizeFilename", () => {
  it("removes path separators and control characters and trims trailing dots", () => {
    expect(sanitizeFilename("../folder/Contact.  ")).toBe(".._folder_Contact");
    expect(sanitizeFilename("Contact\u0000")).toBe("Contact_");
  });

  it("prefixes reserved Windows device names and uses a fallback for empty names", () => {
    expect(sanitizeFilename("CON.vcf")).toBe("_CON.vcf");
    expect(sanitizeFilename("lpt1")).toBe("_lpt1");
    expect(sanitizeFilename("... ", "contacts")).toBe("contacts");
  });

  it("normalizes Unicode and bounds the filename length", () => {
    expect(sanitizeFilename("é".repeat(150))).toHaveLength(120);
  });
});
