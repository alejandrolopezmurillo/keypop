import { mkdirSync } from "node:fs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { openDb, type Db } from "./db.ts";
import { userForSession, type Role } from "./auth.ts";
import { seed } from "./seed.ts";
import { dictionaries, type Lang } from "./i18n.ts";

const globals = globalThis as { keypopDb?: Db };

export const db = () => {
  if (!globals.keypopDb) {
    mkdirSync("data", { recursive: true });
    globals.keypopDb = openDb("data/keypop.db");
    seed(globals.keypopDb);
  }
  return globals.keypopDb;
};

export const currentUser = async () => {
  const token = (await cookies()).get("session")?.value;
  return token ? userForSession(db(), token) : null;
};

export const requireUser = async (...roles: Role[]) => {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (roles.length && !roles.includes(user.role)) redirect("/");
  return user;
};

export const getI18n = async () => {
  const lang: Lang = (await cookies()).get("lang")?.value === "en" ? "en" : "es";
  return { lang, t: dictionaries[lang] };
};
