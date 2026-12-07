"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import * as auth from "../lib/auth.ts";
import * as listings from "../lib/listings.ts";
import { db, requireUser } from "../lib/server.ts";

const text = (form: FormData, key: string) => String(form.get(key) ?? "");

const attempt = <T>(path: string, work: () => T) => {
  try {
    return work();
  } catch (error) {
    const code = error instanceof Error && ["badPhoto", "invalid", "emailTaken", "unavailable", "forbidden"].includes(error.message) ? error.message : null;
    if (!code) throw error;
    redirect(`${path}${path.includes("?") ? "&" : "?"}msg=${code}`);
  }
};

const startSession = async (userId: number) =>
  (await cookies()).set("session", auth.createSession(db(), userId), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: auth.SESSION_SECONDS,
  });

// ponytail: in-memory limiter, one process only; move to the database when running several instances.
const failures = new Map<string, { count: number; until: number }>();

export async function loginAction(form: FormData) {
  const email = text(form, "email").trim().toLowerCase();
  const entry = failures.get(email);
  if (entry && entry.count >= 5 && entry.until > Date.now()) redirect("/login?msg=tooMany");
  const user = auth.login(db(), email, text(form, "password"));
  if (!user) {
    const count = entry && entry.until > Date.now() ? entry.count + 1 : 1;
    failures.set(email, { count, until: Date.now() + 10 * 60_000 });
    redirect("/login?msg=badLogin");
  }
  failures.delete(email);
  await startSession(user.id);
  redirect({ admin: "/admin", provider: "/provider", user: "/" }[user.role]);
}

export async function registerAction(form: FormData) {
  const role = text(form, "role") === "provider" ? "provider" : "user";
  const user = attempt("/register", () => auth.register(db(), text(form, "name"), text(form, "email"), text(form, "password"), role));
  await startSession(user.id);
  redirect(role === "provider" ? "/provider" : "/");
}

export async function logoutAction() {
  const jar = await cookies();
  const token = jar.get("session")?.value;
  if (token) auth.endSession(db(), token);
  jar.delete("session");
  redirect("/");
}

export async function languageAction(form: FormData) {
  (await cookies()).set("lang", text(form, "lang") === "en" ? "en" : "es", { path: "/", maxAge: 31_536_000, sameSite: "lax" });
  revalidatePath("/", "layout");
}

export async function bookAction(form: FormData) {
  const user = await requireUser("user");
  const back = text(form, "back").startsWith("/search?") ? text(form, "back") : "/search";
  attempt(back, () =>
    listings.book(db(), user, { listingId: Number(form.get("listingId")), start: text(form, "start"), end: text(form, "end"), quantity: Number(form.get("quantity")) }));
  redirect("/bookings?msg=ok");
}

export async function cancelAction(form: FormData) {
  const user = await requireUser("user");
  attempt("/bookings", () => listings.cancelBooking(db(), user, Number(form.get("id"))));
  revalidatePath("/bookings");
}

const photoFrom = async (form: FormData) => {
  const file = form.get("photo");
  return file instanceof File && file.size > 0 ? new Uint8Array(await file.arrayBuffer()) : undefined;
};

export async function photoAction(form: FormData) {
  const user = await requireUser("provider");
  const photo = await photoFrom(form);
  attempt("/provider", () => listings.setPhoto(db(), user, Number(form.get("id")), photo ?? new Uint8Array()));
  redirect("/provider?msg=ok");
}

export async function publishAction(form: FormData) {
  const user = await requireUser("provider");
  const photo = await photoFrom(form);
  attempt("/provider", () =>
    listings.createListing(db(), user, {
      kind: text(form, "kind") as listings.Kind, title: text(form, "title"), origin: text(form, "origin"),
      destination: text(form, "destination"), date: text(form, "date"), price: Number(form.get("price")), units: Number(form.get("units")),
    }, photo));
  redirect("/provider?msg=ok");
}

export async function removeAction(form: FormData) {
  const user = await requireUser("provider", "admin");
  attempt("/", () => listings.removeListing(db(), user, Number(form.get("id"))));
  revalidatePath("/", "layout");
}

export async function statusAction(form: FormData) {
  const user = await requireUser("admin");
  attempt("/admin", () => auth.setUserStatus(db(), user, Number(form.get("id")), text(form, "status") === "active" ? "active" : "disabled"));
  revalidatePath("/admin");
}
