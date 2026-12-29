const unsafeFilenameCharacters = /[<>:"/\\|?*\u0000-\u001f\u007f]/g;
const windowsReservedBaseName = /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i;

/** Normalizes user derived download names for common desktop filesystems. */
export function sanitizeFilename(value: string, fallback = "download", maxLength = 120): string {
  const cleaned = value.normalize("NFKC")
    .replace(unsafeFilenameCharacters, "_")
    .replace(/\s+/g, " ")
    .slice(0, maxLength)
    .replace(/[. ]+$/g, "")
    .trim();
  const safe = cleaned || fallback;
  return windowsReservedBaseName.test(safe) ? `_${safe}` : safe;
}
