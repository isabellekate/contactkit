import { describe, expect, it } from "vitest";
import { themes } from "./theme";

function relativeLuminance(hex: string): number {
  const channels = hex.slice(1).match(/../g)?.map((channel) => Number.parseInt(channel, 16) / 255);
  if (!channels || channels.length !== 3) throw new Error(`Invalid hex color: ${hex}`);
  const [red, green, blue] = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(first: string, second: string): number {
  const values = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe("theme WCAG contrast", () => {
  it("keeps text, buttons, focus indicators, borders, and statuses readable in every theme", () => {
    for (const [name, theme] of Object.entries(themes)) {
      const textSurfaces = [theme.background, theme.surface];
      for (const [token, foreground] of [["primary", theme.primary], ["secondary", theme.secondary], ["accent", theme.accent]] as const) {
        for (const background of textSurfaces) {
          expect(contrastRatio(foreground, background), `${name} ${token} on ${background}`).toBeGreaterThanOrEqual(4.5);
        }
      }
      expect(contrastRatio(theme.buttonForeground, theme.accent), `${name} button text`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme.buttonForeground, theme.accentHover), `${name} hovered button text`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme.disabledForeground, theme.disabled), `${name} disabled text`).toBeGreaterThanOrEqual(4.5);
      for (const background of textSurfaces) {
        expect(contrastRatio(theme.focus, background), `${name} focus on ${background}`).toBeGreaterThanOrEqual(3);
        expect(contrastRatio(theme.border, background), `${name} border on ${background}`).toBeGreaterThanOrEqual(3);
      }
      for (const background of [theme.alertInfo, theme.alertSuccess, theme.alertWarning, theme.alertError]) {
        expect(contrastRatio(theme.primary, background), `${name} status text on ${background}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
