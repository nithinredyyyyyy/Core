import { describe, expect, it } from "vitest";
import { posterThemes, resolvePosterTheme } from "./storyPosterThemes";

describe("standings poster themes", () => {
  it.each([
    ["Skyesports Championship 2026", "", "skyesports"],
    ["Battlegrounds Mobile India Series 2026", "", "bgis"],
    ["BGIS 2025", "", "bgis"],
    ["BGMI Masters Series", "", "bgms"],
    ["Battlegrounds Mobile India Masters Series", "", "bgms"],
    ["Battlegrounds Mobile India Pro Series", "", "bmps"],
    ["Battlegrounds Mobile India Showdown", "", "bmsd"],
    ["PUBG Mobile Global Championship 2024", "", "global"],
    ["PUBG Mobile World Cup 2024", "", "global"],
    ["Event title", "pmgc-2023", "global"],
    ["New invitational", "new-invitational-2027", "core"],
  ])("recognises %s (%s) as %s", (title, id, theme) => {
    expect(resolvePosterTheme(title, id)).toBe(theme);
  });

  it("keeps readable white header text and unique accent palettes", () => {
    const values = Object.values(posterThemes);
    expect(new Set(values.map((theme) => theme.motif)).size).toBe(
      values.length,
    );
    expect(new Set(values.map((theme) => theme.accent)).size).toBe(
      values.length,
    );
    const luminance = (hex: string) => {
      const rgb = [1, 3, 5].map((offset) => {
        const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
        return channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
    };
    for (const theme of values) {
      for (const color of [theme.header, theme.totalHeader, theme.meta]) {
        expect(1.05 / (luminance(color) + 0.05)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
