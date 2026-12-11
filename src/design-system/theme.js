export const colors = [
  ["paper", "Fundo da página", "#faf6ed"],
  ["ink", "Texto e botões", "#172e2e"],
  ["accent", "Destaques", "#87472d"],
  ["muted", "Texto de apoio", "#465855"],
  ["sand", "Fundo dos blocos", "#efe7d9"],
  ["line", "Bordas e divisórias", "#c9c1b2"],
  ["ocean", "Fundo do mapa", "#c7d9d4"],
];

export const titleFonts = {
  instrument: ["Instrument Serif", '"Instrument Serif", Georgia, serif'],
  georgia: ["Georgia", "Georgia, serif"],
  sans: ["DM Sans", '"DM Sans", system-ui, sans-serif'],
  system: ["Sistema", "system-ui, sans-serif"],
};

export const bodyFonts = {
  sans: titleFonts.sans,
  system: titleFonts.system,
  georgia: titleFonts.georgia,
};

export const initialTheme = Object.freeze({
  ...Object.fromEntries(colors.map(([key, , value]) => [key, value])),
  titleFont: "instrument",
  bodyFont: "sans",
  titleScale: 100,
  bodyScale: 100,
  buttonRadius: 0,
  cardRadius: 0,
  cardGap: 100,
  sectionSpace: 100,
  pageMargin: 100,
  heroHeight: 100,
  contentWidth: 81,
  listingColumns: 3,
});

export function applyTheme(root, theme) {
  for (const [key] of colors) root.style.setProperty(`--${key}`, theme[key]);
  const values = {
    serif: titleFonts[theme.titleFont][1],
    sans: bodyFonts[theme.bodyFont][1],
    "title-scale": theme.titleScale / 100,
    "body-scale": theme.bodyScale / 100,
    "button-radius": `${theme.buttonRadius}px`,
    "card-radius": `${theme.cardRadius}px`,
    "card-gap": theme.cardGap / 100,
    "section-space": theme.sectionSpace / 100,
    "page-margin": theme.pageMargin / 100,
    "hero-height": `${theme.heroHeight}svh`,
    "content-width": `${theme.contentWidth}rem`,
    "listing-columns": theme.listingColumns,
  };
  for (const [key, value] of Object.entries(values)) root.style.setProperty(`--${key}`, value);
}
