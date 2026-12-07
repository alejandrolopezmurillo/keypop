import { test } from "node:test";
import assert from "node:assert/strict";
import { openDb } from "../lib/db.ts";
import { register, login, createSession, userForSession, setUserStatus } from "../lib/auth.ts";
import { createListing, search, book, cancelBooking, removeListing, setPhoto, getPhoto } from "../lib/listings.ts";
import { basicIntent } from "../lib/intent.ts";

const setup = () => {
  const db = openDb(":memory:");
  const admin = { ...register(db, "Admin", "a@x.co", "password123", "user"), role: "admin" as const };
  const user = register(db, "Ana", "u@x.co", "password123", "user");
  const provider = register(db, "Prov", "p@x.co", "password123", "provider");
  return { db, admin, user, provider };
};
const stay = { kind: "stay" as const, title: "Hotel", origin: "", destination: "Cartagena", date: "", price: 100, units: 1 };

test("login checks the password and sessions resolve to the user", () => {
  const { db, user } = setup();
  assert.equal(login(db, "u@x.co", "wrong-password"), null);
  assert.equal(login(db, "U@x.co", "password123")?.id, user.id);
  assert.equal(userForSession(db, createSession(db, user.id))?.id, user.id);
  assert.equal(userForSession(db, "nope"), null);
});

test("registration rejects admin role, short passwords and duplicates", () => {
  const { db } = setup();
  assert.throws(() => register(db, "x", "h@x.co", "password123", "admin" as never));
  assert.throws(() => register(db, "x", "s@x.co", "short", "user"));
  assert.throws(() => register(db, "x", "u@x.co", "password123", "user"));
});

test("disabled accounts lose their session and cannot log in", () => {
  const { db, admin, user } = setup();
  const token = createSession(db, user.id);
  setUserStatus(db, admin, user.id, "disabled");
  assert.equal(userForSession(db, token), null);
  assert.equal(login(db, "u@x.co", "password123"), null);
});

test("only approved providers publish, and only admins approve", () => {
  const { db, admin, user, provider } = setup();
  assert.throws(() => createListing(db, provider, stay));
  assert.throws(() => setUserStatus(db, user, provider.id, "active"));
  setUserStatus(db, admin, provider.id, "active");
  createListing(db, { ...provider, status: "active" }, stay);
  assert.equal(search(db, { kind: "stay", destination: "cartagena" }).length, 1);
  assert.throws(() => createListing(db, user, stay));
});

test("booking prevents overlap, frees on cancel, and respects ownership", () => {
  const { db, admin, user, provider } = setup();
  setUserStatus(db, admin, provider.id, "active");
  const id = createListing(db, { ...provider, status: "active" }, stay);
  const req = { listingId: id, start: "2099-01-01", end: "2099-01-03", quantity: 1 };
  const b = book(db, user, req);
  assert.equal(b.total, 200);
  assert.throws(() => book(db, user, req));
  book(db, user, { ...req, start: "2099-01-03", end: "2099-01-04" });
  assert.throws(() => cancelBooking(db, provider, b.id));
  cancelBooking(db, user, b.id);
  book(db, user, req);
  assert.throws(() => book(db, user, { ...req, start: "2000-01-01", end: "2000-01-02" }));
  assert.throws(() => book(db, user, { ...req, quantity: -1 }));
  assert.throws(() => removeListing(db, user, id));
  removeListing(db, admin, id);
  assert.equal(search(db, { kind: "stay" }).length, 0);
});

test("basic assistant mode understands Spanish and English", () => {
  assert.deepEqual(basicIntent("Vuelos de Bogotá a Medellín"), { kind: "flight", origin: "Bogotá", destination: "Medellín" });
  assert.deepEqual(basicIntent("I need a car in cartagena"), { kind: "car", origin: "", destination: "Cartagena" });
  assert.equal(basicIntent("hola"), null);
});

test("only the owning provider attaches a real image to a stay", () => {
  const { db, admin, user, provider } = setup();
  setUserStatus(db, admin, provider.id, "active");
  const owner = { ...provider, status: "active" as const };
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2]);
  const svg = new TextEncoder().encode("<svg onload=alert(1)>");
  const id = createListing(db, owner, stay);
  assert.throws(() => setPhoto(db, user, id, jpeg));
  assert.throws(() => setPhoto(db, owner, id, svg));
  assert.throws(() => setPhoto(db, owner, id, new Uint8Array(3_000_001).fill(0xff)));
  assert.throws(() => createListing(db, owner, stay, svg));
  assert.equal(search(db, { kind: "stay" }).length, 1, "a bad photo must not leave an offer behind");
  assert.equal(search(db, { kind: "stay" })[0].has_photo, 0);
  setPhoto(db, owner, id, jpeg);
  assert.equal(getPhoto(db, id)?.type, "image/jpeg");
  assert.equal(search(db, { kind: "stay" })[0].has_photo, 1);
  const car = createListing(db, owner, { ...stay, kind: "car" });
  assert.throws(() => setPhoto(db, owner, car, jpeg));
  removeListing(db, owner, id);
  assert.equal(getPhoto(db, id), null);
});
