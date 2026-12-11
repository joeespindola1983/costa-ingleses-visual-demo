import stayData from "./data/estadias.json";
import partnerData from "./data/parceiros.json";
import coast from "./assets/costa.webp";
import dunes from "./assets/dunas.webp";
import shore from "./assets/orla.webp";
import yoga from "./assets/yoga.webp";
import oysters from "./assets/ostras.webp";
import table from "./assets/mesa.webp";
import sail from "./assets/vela.webp";
import trail from "./assets/trilha.webp";

const photo = (src, alt) => ({ src, alt });

export const images = {
  coast: photo(coast, "Vista aérea conceitual de uma praia de Florianópolis ao amanhecer"),
  dunes: photo(dunes, "Caminho de areia entre a vegetação de restinga e o mar"),
  shore: photo(shore, "Pessoa caminhando pela orla no início da manhã"),
  yoga: photo(yoga, "Prática de yoga em grupo na areia"),
  oysters: photo(oysters, "Ostras com limão em um prato de cerâmica"),
  table: photo(table, "Mesa de restaurante à beira d’água com peixe grelhado"),
  sail: photo(sail, "Vista de um veleiro para a costa"),
  trail: photo(trail, "Pessoas caminhando por uma trilha litorânea"),
};

const publicPhoto = ({ src, alt }) => ({ src: `${import.meta.env.BASE_URL}${src}`, alt });

export const stays = stayData.map((stay) => {
  const photos = [stay.cover, ...stay.rooms.flatMap((room) => room.photos)];
  const unique = new Map(photos.map((item) => [item.src, item]));
  return { ...stay, photos: [...unique.values()].map(publicPhoto) };
});

export const partnerCategories = partnerData.categories;
export const partners = partnerData.places.map((place) => ({
  ...place, photos: place.photos.map((key) => images[key]),
}));

export function categoryLabel(key) {
  return partnerCategories.find(([category]) => category === key)?.[1];
}

export const mapPlaces = [
  ...stays.filter(({ point }) => point).map((stay) => ({
    ...stay,
    layer: "estadias",
    label: "Estadia",
    url: `/estadias/${stay.slug}`,
    description: `${stay.bedrooms} ${stay.bedrooms === 1 ? "quarto" : "quartos"} · até ${stay.guests} hóspedes`,
  })),
  ...partners.filter(({ point }) => point).map((partner) => ({
    ...partner,
    layer: "parceiros",
    label: categoryLabel(partner.category),
    url: `/parceiros/${partner.slug}`,
    description: `${partner.location} · ${partner.caption}`,
  })),
];

const day = 86_400_000;
const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency", currency: "BRL", maximumFractionDigits: 0,
});

export function money(value) {
  return currency.format(value);
}

export function calendarDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const twoDigits = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

export function initialSearch() {
  return { arrival: calendarDate(2), departure: calendarDate(5), guests: "2", beachfront: false, entire: false, bedrooms: "0", maxRate: "0" };
}

function dayIndex(date) {
  return Date.parse(`${date}T00:00:00Z`) / day;
}

export function nightCount(criteria) {
  return dayIndex(criteria.departure) - dayIndex(criteria.arrival);
}

function sampleAvailability(stay, firstNight, nights) {
  if (!stay.bookingCycle) return true;
  const [period, offset] = stay.bookingCycle;
  const untilUnavailable = ((offset - firstNight) % period + period) % period;
  return untilUnavailable >= nights;
}

export function findStays(criteria, selectedStay) {
  const firstNight = dayIndex(criteria.arrival);
  const nights = nightCount(criteria);
  if (!Number.isFinite(firstNight) || !(nights > 0)) return [];
  return stays.filter((stay) => (
    (!selectedStay || stay.slug === selectedStay) &&
    stay.guests >= Number(criteria.guests) &&
    stay.bedrooms >= Number(criteria.bedrooms) &&
    (!Number(criteria.maxRate) || stay.rate <= Number(criteria.maxRate)) &&
    (!criteria.beachfront || stay.beachfront) &&
    (!criteria.entire || stay.entire) &&
    sampleAvailability(stay, firstNight, nights)
  ));
}
