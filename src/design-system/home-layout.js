export const homeBlocks = Object.freeze({
  inicio: "Capa",
  lugar: "O lugar",
  estadias: "Estadias",
  parceiros: "Experiências",
  mapa: "Mapa",
});

export const initialHomeLayout = Object.freeze(Object.keys(homeBlocks));

export const homeLayoutMessage = "costa:home-layout";

export function isHomeLayout(layout) {
  return Array.isArray(layout) && layout.length === initialHomeLayout.length &&
    new Set(layout).size === layout.length && layout.every((id) => typeof id === "string" && Object.hasOwn(homeBlocks, id));
}

export function sameHomeLayout(first, second) {
  return first.every((id, index) => id === second[index]);
}
