export const initialCover = Object.freeze({
  title: "A ilha começa\nà beira-mar.",
  subtitle: "Estadias e experiências no norte de Florianópolis.",
  buttonLabel: "Conhecer os Ingleses",
  buttonHref: "#o-lugar",
  media: Object.freeze({ kind: "image", src: "" }),
});

export const coverEditMessage = "costa:edit-cover";
export const maxMediaBytes = 12 * 1024 * 1024;
export const mediaTypes = {
  image: ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"],
  video: ["video/mp4", "video/webm"],
};

export const coverFields = [
  ["title", "Título", 140],
  ["subtitle", "Subtítulo", 300],
  ["buttonLabel", "Texto do botão", 55],
  ["buttonHref", "Link do botão", 2048],
];

export function isHttps(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function coverLink(value) {
  const href = value.trim();
  return /^#[\w/-][^\s]*$/.test(href) || isHttps(href) ? href : "";
}

export function validCoverCopy(value) {
  return value && coverFields.every(([key, , max]) => typeof value[key] === "string" && value[key].length <= max);
}

export function validCoverMedia(media) {
  if (!media || !Object.hasOwn(mediaTypes, media.kind) || typeof media.src !== "string") return false;
  if (!media.src) return media.kind === "image";
  if (media.src.length <= 2048 && isHttps(media.src)) return true;
  if (media.src.length > Math.ceil(maxMediaBytes / 3) * 4 + 80) return false;
  const header = /^data:([^;,]+);base64,/.exec(media.src);
  return Boolean(header && mediaTypes[media.kind].includes(header[1]) &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(media.src.slice(header[0].length)));
}

export function sameMedia(first, second) {
  return first.kind === second.kind && first.src === second.src;
}

export function sameCover(first, second) {
  return sameMedia(first.media, second.media) && coverFields.every(([key]) => first[key] === second[key]);
}
