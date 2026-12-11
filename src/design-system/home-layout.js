export const homeBlocks = Object.freeze({
  inicio: "Capa",
  lugar: "O lugar",
  estadias: "Estadias",
  parceiros: "Experiências",
  mapa: "Mapa",
});

export const initialHomeLayout = Object.freeze(
  Object.keys(homeBlocks).map((id) => Object.freeze({ id, enabled: true })),
);

export const homeLayoutMessage = "costa:home-layout";

export function isHomeLayout(layout) {
  return Array.isArray(layout) && layout.length === initialHomeLayout.length &&
    new Set(layout.map((block) => block?.id)).size === layout.length &&
    layout.every((block) => block && Object.hasOwn(homeBlocks, block.id) && typeof block.enabled === "boolean");
}

export function sameHomeLayout(first, second) {
  return first.every((block, index) => block.id === second[index].id && block.enabled === second[index].enabled);
}
