import { CITIES, type Kind } from "./listings.ts";

export type Intent = { kind: Kind; origin: string; destination: string };

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const WORDS: [Kind, RegExp][] = [
  ["flight", /\b(vuelos?|volar|flights?|fly)\b/],
  ["stay", /\b(hotel(es|s)?|hostal|alojamientos?|hospedaje|stays?|rooms?|habitacion)\b/],
  ["car", /\b(carros?|autos?|vehiculos?|cars?)\b/],
];

/** Keyword fallback used when no Claude credential is configured. */
export const basicIntent = (message: string): Intent | null => {
  const text = plain(message);
  const kind = WORDS.find(([, pattern]) => pattern.test(text))?.[0];
  if (!kind) return null;
  const cities = CITIES.filter((city) => text.includes(plain(city))).sort((a, b) => text.indexOf(plain(a)) - text.indexOf(plain(b)));
  const route = kind === "flight" && cities.length > 1;
  return { kind, origin: route ? cities[0] : "", destination: (route ? cities[1] : cities[0]) ?? "" };
};
