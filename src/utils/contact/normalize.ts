/** Trim outer whitespace and lowercase only the domain for comparisons. */
export function normalizeEmail(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.lastIndexOf("@");

  if (atIndex < 0) return trimmed;
  return `${trimmed.slice(0, atIndex)}@${trimmed.slice(atIndex + 1).toLowerCase()}`;
}

/**
 * Spreadsheet exports prefix values that begin with `+` with an apostrophe.
 * Keep that marker in `original`, but omit it for phone syntax and comparison.
 * The narrow pattern avoids treating arbitrary apostrophes as phone syntax.
 */
export function phoneForProcessing(phone: string): string {
  const trimmed = phone.trim();
  return /^'\s*\+/u.test(trimmed) ? trimmed.slice(1).trimStart() : trimmed;
}

/** Removes common visual separators while preserving prefixes and recognized extensions. */
export function normalizePhone(phone: string): string {
  const trimmed = phoneForProcessing(phone);
  const extensionMatch = trimmed.match(/(?:\s*(?:;ext=|ext\.?\s*|x|#)\s*)(\d+)\s*$/i);
  const main = extensionMatch ? trimmed.slice(0, extensionMatch.index).trimEnd() : trimmed;
  const compact = main.replace(/[\s().-]/g, "");
  return extensionMatch ? `${compact};ext=${extensionMatch[1]}` : compact;
}
