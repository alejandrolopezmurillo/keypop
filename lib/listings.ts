import type { Db } from "./db.ts";
import { userById, type User } from "./auth.ts";
import { MAX_PHOTO_BYTES } from "./limits.ts";

export type Kind = "flight" | "stay" | "car";
export const KINDS: Kind[] = ["flight", "stay", "car"];
export const CITIES = ["Bogotá", "Medellín", "Cali", "Cartagena", "Barranquilla", "Santa Marta", "San Andrés", "Pereira", "Bucaramanga"];

export const CODES: Record<string, string> = {
  "Bogotá": "BOG", "Medellín": "MDE", Cali: "CLO", Cartagena: "CTG", Barranquilla: "BAQ", "Santa Marta": "SMR", "San Andrés": "ADZ", Pereira: "PEI", Bucaramanga: "BGA",
};

export type NewListing = { kind: Kind; title: string; origin: string; destination: string; date: string; price: number; units: number };
export type Listing = NewListing & { id: number; provider_id: number; provider: string; has_photo: number };
export type Booking = {
  id: number; start: string; end: string; quantity: number; total: number; status: string;
  title: string; kind: Kind; origin: string; destination: string; customer: string;
};

export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
const isCount = (value: number, max: number) => Number.isInteger(value) && value >= 1 && value <= max;

const SIGNATURES = [["image/jpeg", 0, "\xff\xd8\xff"], ["image/png", 0, "\x89PNG"], ["image/webp", 8, "WEBP"]] as const;

/** The type comes from the file's own bytes; the name and type the browser sends are not trusted. */
const imageType = (data: Uint8Array) => {
  const match = SIGNATURES.find(([, at, mark]) => [...mark].every((char, i) => data[at + i] === char.charCodeAt(0)));
  if (!match || data.length > MAX_PHOTO_BYTES) throw new Error("badPhoto");
  return match[0];
};

const savePhoto = (db: Db, listingId: number, data: Uint8Array) =>
  db.prepare("INSERT OR REPLACE INTO listing_photos VALUES (?, ?, ?)").run(listingId, imageType(data), data);

export const setPhoto = (db: Db, actor: User, listingId: number, data: Uint8Array) => {
  const own = db
    .prepare(`SELECT 1 FROM listings l JOIN users u ON u.id = l.provider_id
      WHERE l.id = ? AND l.provider_id = ? AND l.active = 1 AND l.kind = 'stay' AND u.status = 'active'`)
    .get(listingId, actor.id);
  if (!own) throw new Error("forbidden");
  savePhoto(db, listingId, data);
};

export const getPhoto = (db: Db, listingId: number) =>
  (db
    .prepare(`SELECT p.type, p.data FROM listing_photos p JOIN listings l ON l.id = p.listing_id JOIN users u ON u.id = l.provider_id
      WHERE p.listing_id = ? AND l.active = 1 AND u.status = 'active'`)
    .get(listingId) as { type: string; data: Uint8Array<ArrayBuffer> } | undefined) ?? null;

const HAS_PHOTO = "EXISTS (SELECT 1 FROM listing_photos p WHERE p.listing_id = l.id) AS has_photo";

export const createListing = (db: Db, actor: User, input: NewListing, photo?: Uint8Array) => {
  const current = userById(db, actor.id);
  if (current?.role !== "provider" || current.status !== "active") throw new Error("forbidden");
  const flight = input.kind === "flight";
  const valid =
    KINDS.includes(input.kind) && input.title.trim() && input.title.length <= 120 &&
    CITIES.includes(input.destination) && (!flight || (CITIES.includes(input.origin) && input.origin !== input.destination && isDate(input.date) && input.date >= today())) &&
    isCount(input.price, 100_000_000) && isCount(input.units, 1000);
  if (!valid) throw new Error("invalid");
  if (photo && input.kind !== "stay") throw new Error("badPhoto");
  if (photo) imageType(photo);
  const { lastInsertRowid } = db
    .prepare("INSERT INTO listings (provider_id, kind, title, origin, destination, date, price, units) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(actor.id, input.kind, input.title.trim(), flight ? input.origin : "", input.destination, flight ? input.date : "", input.price, input.units);
  if (photo) savePhoto(db, Number(lastInsertRowid), photo);
  return Number(lastInsertRowid);
};

// Only offers that are still bookable: active listing, active provider, flight not in the past.
const PUBLIC = `SELECT l.*, u.name AS provider, ${HAS_PHOTO} FROM listings l JOIN users u ON u.id = l.provider_id
  WHERE l.active = 1 AND u.status = 'active' AND (l.kind != 'flight' OR l.date >= ?)`;

export const search = (db: Db, query: { kind: Kind; origin?: string; destination?: string; date?: string }) => {
  const filters = (["origin", "destination", "date"] as const).filter((key) => query[key] && (query.kind === "flight" || key === "destination"));
  const rows = db.prepare(`${PUBLIC} AND l.kind = ? ORDER BY l.price`).all(today(), query.kind) as Listing[];
  return rows.filter((row) => filters.every((key) => row[key].toLowerCase() === query[key]!.toLowerCase()));
};

export const book = (db: Db, actor: User, request: { listingId: number; start: string; end: string; quantity: number }) => {
  if (actor.role !== "user") throw new Error("forbidden");
  const listing = db.prepare(`${PUBLIC} AND l.id = ?`).get(today(), request.listingId) as Listing | undefined;
  if (!listing) throw new Error("unavailable");
  const flight = listing.kind === "flight";
  const start = flight ? listing.date : request.start;
  const end = flight ? listing.date : request.end;
  if (!isCount(request.quantity, 20) || !isDate(start) || !isDate(end) || start < today() || (!flight && end <= start)) throw new Error("invalid");
  // ponytail: sums every overlapping booking, which can under-sell long ranges; count per night if that matters.
  const { taken } = db
    .prepare(`SELECT COALESCE(SUM(quantity), 0) AS taken FROM bookings WHERE listing_id = ? AND status = 'confirmed'
      AND (? = 1 OR (start < ? AND end > ?))`)
    .get(listing.id, flight ? 1 : 0, end, start) as { taken: number };
  if (taken + request.quantity > listing.units) throw new Error("unavailable");
  const periods = flight ? 1 : (Date.parse(end) - Date.parse(start)) / 86_400_000;
  const total = listing.price * request.quantity * periods;
  const { lastInsertRowid } = db
    .prepare("INSERT INTO bookings (listing_id, user_id, start, end, quantity, total) VALUES (?, ?, ?, ?, ?, ?)")
    .run(listing.id, actor.id, start, end, request.quantity, total);
  return { id: Number(lastInsertRowid), total };
};

export const cancelBooking = (db: Db, actor: User, bookingId: number) => {
  const { changes } = db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND user_id = ?").run(bookingId, actor.id);
  if (!changes) throw new Error("forbidden");
};

/** A traveller sees their own bookings; a provider sees bookings on their listings; an admin sees all. */
export const bookingsFor = (db: Db, actor: User) => {
  const where = { user: "b.user_id = ?", provider: "l.provider_id = ?", admin: "? IS NOT NULL" }[actor.role];
  return db
    .prepare(`SELECT b.id, b.start, b.end, b.quantity, b.total, b.status, l.title, l.kind, l.origin, l.destination, u.name AS customer
      FROM bookings b JOIN listings l ON l.id = b.listing_id JOIN users u ON u.id = b.user_id WHERE ${where} ORDER BY b.id DESC`)
    .all(actor.id) as Booking[];
};

export const activeListings = (db: Db, actor: User) => {
  const where = actor.role === "admin" ? "? IS NOT NULL" : "l.provider_id = ?";
  return db
    .prepare(`SELECT l.*, u.name AS provider, ${HAS_PHOTO} FROM listings l JOIN users u ON u.id = l.provider_id WHERE l.active = 1 AND ${where} ORDER BY l.id DESC`)
    .all(actor.id) as Listing[];
};

export const removeListing = (db: Db, actor: User, listingId: number) => {
  const { changes } = db
    .prepare("UPDATE listings SET active = 0 WHERE id = ? AND (? = 'admin' OR provider_id = ?)")
    .run(listingId, actor.role, actor.id);
  if (!changes) throw new Error("forbidden");
};
