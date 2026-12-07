import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { Db } from "./db.ts";

export type Role = "admin" | "user" | "provider";
export type Status = "active" | "pending" | "disabled";
export type User = { id: number; name: string; email: string; role: Role; status: Status };

export const SESSION_SECONDS = 7 * 24 * 3600;
const COLUMNS = "id, name, email, role, status";
const sha = (value: string) => createHash("sha256").update(value).digest("hex");

const hashPassword = (password: string, salt = randomBytes(16).toString("hex")) =>
  `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;

const matches = (password: string, stored: string) =>
  timingSafeEqual(Buffer.from(hashPassword(password, stored.split(":")[0])), Buffer.from(stored));

export const userById = (db: Db, id: number) =>
  (db.prepare(`SELECT ${COLUMNS} FROM users WHERE id = ?`).get(id) as User | undefined) ?? null;

export const register = (db: Db, name: string, email: string, password: string, role: "user" | "provider") => {
  const mail = email.trim().toLowerCase();
  if (role !== "user" && role !== "provider") throw new Error("invalid");
  if (!name.trim() || !/^\S+@\S+\.\S+$/.test(mail) || password.length < 8 || password.length > 200) throw new Error("invalid");
  if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(mail)) throw new Error("emailTaken");
  const status = role === "provider" ? "pending" : "active";
  const { lastInsertRowid } = db
    .prepare("INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)")
    .run(name.trim(), mail, hashPassword(password), role, status);
  return userById(db, Number(lastInsertRowid))!;
};

export const login = (db: Db, email: string, password: string) => {
  const row = db.prepare("SELECT id, password, status FROM users WHERE email = ?").get(email.trim().toLowerCase()) as
    | { id: number; password: string; status: Status }
    | undefined;
  if (!row || row.status === "disabled" || password.length > 200 || !matches(password, row.password)) return null;
  return userById(db, row.id);
};

export const createSession = (db: Db, userId: number) => {
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(sha(token), userId, Date.now() + SESSION_SECONDS * 1000);
  return token;
};

export const userForSession = (db: Db, token: string) => {
  const row = db.prepare("SELECT user_id FROM sessions WHERE token = ? AND expires > ?").get(sha(token), Date.now()) as
    | { user_id: number }
    | undefined;
  return row ? userById(db, row.user_id) : null;
};

export const endSession = (db: Db, token: string) => db.prepare("DELETE FROM sessions WHERE token = ?").run(sha(token));

export const listUsers = (db: Db) => db.prepare(`SELECT ${COLUMNS} FROM users ORDER BY id`).all() as User[];

export const setUserStatus = (db: Db, actor: User, userId: number, status: Status) => {
  if (actor.role !== "admin" || actor.id === userId) throw new Error("forbidden");
  db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, userId);
  if (status === "disabled") db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
};
