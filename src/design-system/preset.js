import { coverFields, maxMediaBytes, validCoverCopy, validCoverMedia } from "./cover.js";
import { isHomeLayout } from "./home-layout.js";
import { bodyFonts, colors, titleFonts } from "./theme.js";

const format = "costa-ingleses-visual";
export const maxPresetBytes = Math.ceil(maxMediaBytes / 3) * 4 + 32 * 1024;

export const themeRanges = {
  titleScale: [75, 120],
  bodyScale: [85, 120],
  buttonRadius: [0, 24],
  cardRadius: [0, 24],
  cardGap: [50, 150],
  sectionSpace: [60, 140],
  pageMargin: [70, 145],
  heroHeight: [70, 110],
  contentWidth: [60, 91],
  listingColumns: [2, 4],
};

function readTheme(theme) {
  if (!theme || !Object.hasOwn(titleFonts, theme.titleFont) || !Object.hasOwn(bodyFonts, theme.bodyFont)) return null;
  const result = { titleFont: theme.titleFont, bodyFont: theme.bodyFont };
  for (const [key] of colors) {
    if (typeof theme[key] !== "string" || !/^#[0-9a-f]{6}$/i.test(theme[key])) return null;
    result[key] = theme[key];
  }
  for (const [key, [min, max]] of Object.entries(themeRanges)) {
    if (!Number.isInteger(theme[key]) || theme[key] < min || theme[key] > max) return null;
    result[key] = theme[key];
  }
  return result;
}

export function readPreset(contents) {
  const data = JSON.parse(contents);
  if (data?.format !== format || data.version !== 1) return null;
  const theme = readTheme(data.theme);
  const { layout, cover } = data.home ?? {};
  if (!theme || !isHomeLayout(layout) || !validCoverCopy(cover) || !validCoverMedia(cover.media)) return null;
  const copy = Object.fromEntries(coverFields.map(([key]) => [key, cover[key]]));
  return {
    theme,
    layout: layout.map(({ id, enabled }) => ({ id, enabled })),
    cover: { ...copy, media: { kind: cover.media.kind, src: cover.media.src } },
  };
}

export function downloadPreset(theme, layout, cover) {
  const json = JSON.stringify({ format, version: 1, theme, home: { layout, cover } }, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "costa-dos-ingleses-tema.json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
