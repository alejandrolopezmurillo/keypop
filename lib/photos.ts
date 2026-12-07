const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`;
const photo = (name: string, file: string, author: string, license: string) => ({ src: `/photos/${name}.jpg`, file, author, license, source: commons(file) });

/** Link to the licence text, which Creative Commons attribution asks for. */
export const licenseUrl = (license: string) => {
  const match = license.match(/^CC (BY(?:-SA)?) (\d\.\d)$/);
  return match ? `https://creativecommons.org/licenses/${match[1].toLowerCase()}/${match[2]}/` : null;
};

export const CITY_PHOTOS = {
  "Medellín": photo("medellin", "Valley of Medellín- skyline.jpg", "CONOCER (Wikivoyage)", "Public domain"),
  "Bogotá": photo("bogota", "View of Bogota from the church of Monserrate.jpg", "nmarritz", "CC BY 2.0"),
  "Santa Marta": photo("santa-marta", "111 Tayrona National Park Colombia.JPG", "David Shankbone", "CC BY-SA 3.0"),
  Cartagena: photo("cartagena", "City walls of Cartagena 02.jpg", "Bernard Gagnon", "CC BY-SA 4.0"),
};

const hotel = photo("hotel", "2025.07.13 Interior bedroom Hotel Hlybokae 02.jpg", "Tess Mattew", "CC BY-SA 4.0");

/** Reference pictures for the fictitious demo stays only; real providers' offers get none. */
export const STAY_PHOTOS = {
  "Hotel Muralla Demo": hotel,
  "Suites Chapinero Demo": hotel,
  "Hostal El Poblado Demo": photo("hostel", "Hostel 6-bed dorm room, Kuching, Malaysia.jpg", "Sgroey", "CC BY 4.0"),
  "Cabañas Tayrona Demo": photo("cabin", "CABAÑAS TURISTICAS - PASO NUEVO , SAN BERNARDO DEL VIENTO - CORDOBA , COLOMBIA - panoramio.jpg", "Jorge Correa", "CC BY-SA 3.0"),
};

export const ALL_PHOTOS = [...new Set([...Object.values(CITY_PHOTOS), ...Object.values(STAY_PHOTOS)])];

export const cityPhoto = (city: string) => (Object.hasOwn(CITY_PHOTOS, city) ? CITY_PHOTOS[city as keyof typeof CITY_PHOTOS] : null);
export const stayPhoto = (title: string) => (Object.hasOwn(STAY_PHOTOS, title) ? STAY_PHOTOS[title as keyof typeof STAY_PHOTOS] : null);
