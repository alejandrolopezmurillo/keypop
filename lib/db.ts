import { DatabaseSync } from "node:sqlite";

export const openDb = (path: string) => {
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin','user','provider')),
      status TEXT NOT NULL CHECK (status IN ('active','pending','disabled')));
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY, provider_id INTEGER NOT NULL REFERENCES users(id),
      kind TEXT NOT NULL CHECK (kind IN ('flight','stay','car')), title TEXT NOT NULL,
      origin TEXT NOT NULL, destination TEXT NOT NULL, date TEXT NOT NULL,
      price INTEGER NOT NULL, units INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 1);
    CREATE TABLE IF NOT EXISTS listing_photos (
      listing_id INTEGER PRIMARY KEY REFERENCES listings(id), type TEXT NOT NULL, data BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY, listing_id INTEGER NOT NULL REFERENCES listings(id),
      user_id INTEGER NOT NULL REFERENCES users(id), start TEXT NOT NULL, end TEXT NOT NULL,
      quantity INTEGER NOT NULL, total INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'confirmed');
  `);
  return db;
};

export type Db = ReturnType<typeof openDb>;
