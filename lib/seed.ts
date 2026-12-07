import type { Db } from "./db.ts";
import { register, setUserStatus } from "./auth.ts";
import { createListing, today, type NewListing } from "./listings.ts";

export const DEMO_PASSWORD = "keypop-demo-123";

/** Demo accounts and offers for local development only; never runs in production. */
export const seed = (db: Db) => {
  if (process.env.NODE_ENV === "production" || db.prepare("SELECT 1 FROM users").get()) return;
  const account = (name: string, email: string, role: "user" | "provider") => register(db, name, email, DEMO_PASSWORD, role);
  const admin = account("Admin Keypop", "admin@keypop.test", "user");
  db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(admin.id);
  account("Viajera Demo", "usuario@keypop.test", "user");
  const provider = account("Andes Viajes (demo)", "proveedor@keypop.test", "provider");
  setUserStatus(db, { ...admin, role: "admin" }, provider.id, "active");

  const day = (offset: number) => new Date(Date.parse(today()) + offset * 86_400_000).toISOString().slice(0, 10);
  const add = (listing: Partial<NewListing> & Pick<NewListing, "kind" | "title" | "destination" | "price" | "units">) =>
    createListing(db, { ...provider, status: "active" }, { origin: "", date: "", ...listing });
  const routes = [["Bogotá", "Medellín", 189000], ["Bogotá", "Cartagena", 245000], ["Medellín", "Santa Marta", 218000], ["Cali", "San Andrés", 412000], ["Medellín", "Bogotá", 175000]] as const;
  for (const [origin, destination, price] of routes)
    for (const offset of [7, 14])
      add({ kind: "flight", title: `${origin} – ${destination}`, origin, destination, date: day(offset), price: price + offset * 1000, units: 40 });
  add({ kind: "stay", title: "Hotel Muralla Demo", destination: "Cartagena", price: 320000, units: 8 });
  add({ kind: "stay", title: "Hostal El Poblado Demo", destination: "Medellín", price: 95000, units: 12 });
  add({ kind: "stay", title: "Cabañas Tayrona Demo", destination: "Santa Marta", price: 210000, units: 5 });
  add({ kind: "stay", title: "Suites Chapinero Demo", destination: "Bogotá", price: 180000, units: 10 });
  add({ kind: "car", title: "Compacto automático", destination: "Medellín", price: 140000, units: 4 });
  add({ kind: "car", title: "SUV 4x4", destination: "Santa Marta", price: 290000, units: 2 });
  add({ kind: "car", title: "Sedán", destination: "Bogotá", price: 160000, units: 6 });
  add({ kind: "car", title: "Económico", destination: "Cartagena", price: 120000, units: 5 });
};
