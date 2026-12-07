import { db, getI18n, requireUser } from "../../lib/server.ts";
import { listUsers } from "../../lib/auth.ts";
import { activeListings, bookingsFor } from "../../lib/listings.ts";
import { day, money } from "../../lib/i18n.ts";
import { Stats } from "../../components/Stats.tsx";
import { Submit } from "../../components/Submit.tsx";
import { Table } from "../../components/Table.tsx";
import { removeAction, statusAction } from "../actions.ts";

export default async function Admin({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const admin = await requireUser("admin");
  const [{ view }, { t, lang }] = await Promise.all([searchParams, getI18n()]);
  const users = listUsers(db());
  const offers = activeListings(db(), admin);
  const bookings = bookingsFor(db(), admin);
  const pending = users.filter((u) => u.status === "pending");
  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const tabs = { users: t.users, offers: t.offers, bookings: t.bookings };
  const current = view === "offers" || view === "bookings" ? view : "users";

  const statusButton = (id: number, status: "active" | "disabled", label: string, className?: string) => (
    <form action={statusAction}>
      <input type="hidden" name="id" value={id} />
      <Submit className={className} name="status" value={status} confirm={status === "disabled" ? t.sure : undefined}>{label}</Submit>
    </form>
  );

  return (
    <>
      <h1>{t.adminPanel}</h1>
      <Stats items={[[t.users, users.length], [t.pendingProviders, pending.length], [t.offers, offers.length], [t.sales, money(confirmed.reduce((sum, b) => sum + b.total, 0))]]} />

      {pending.length > 0 && (
        <section className="pending-box">
          <h2>{t.pendingProviders}</h2>
          <ul>
            {pending.map((u) => (
              <li key={u.id}>
                <div><strong>{u.name}</strong><p><small>{u.email}</small></p></div>
                <div className="row">
                  {statusButton(u.id, "active", t.approve)}
                  {statusButton(u.id, "disabled", t.reject, "ghost")}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="tabs admin-tabs">
        {Object.entries(tabs).map(([key, label]) => <a key={key} href={`/admin?view=${key}`} aria-current={current === key ? "page" : undefined}>{label}</a>)}
      </nav>

      {current === "users" && (
        <Table headers={[t.name, t.email, t.role, t.status, t.actions]}>
          {users.map((u) => (
            <tr key={u.id}>
              <td><strong>{u.name}</strong></td>
              <td>{u.email}</td>
              <td>{t[u.role]}</td>
              <td><span className={`badge ${u.status}`}>{t[u.status]}</span></td>
              <td>
                {u.id !== admin.id && (u.status === "active"
                  ? statusButton(u.id, "disabled", t.disable, "ghost")
                  : statusButton(u.id, "active", t.enable, "ghost"))}
              </td>
            </tr>
          ))}
        </Table>
      )}

      {current === "offers" && (offers.length === 0 ? <p>{t.noResults}</p> : (
        <Table headers={[t.offer, t.type, t.destination, t.date, t.price, t.units, t.provide, t.actions]}>
          {offers.map((l) => (
            <tr key={l.id}>
              <td><strong>{l.title}</strong></td>
              <td>{t[l.kind]}</td>
              <td>{l.destination}</td>
              <td>{l.date ? day(l.date, lang) : "—"}</td>
              <td>{money(l.price)}</td>
              <td>{l.units}</td>
              <td>{l.provider}</td>
              <td>
                <form action={removeAction}><input type="hidden" name="id" value={l.id} /><Submit className="ghost" confirm={t.sure}>{t.remove}</Submit></form>
              </td>
            </tr>
          ))}
        </Table>
      ))}

      {current === "bookings" && (bookings.length === 0 ? <p>{t.noBookings}</p> : (
        <Table headers={[t.offer, t.customer, t.dates, t.quantity, t.total, t.status]}>
          {bookings.map((b) => (
            <tr key={b.id}>
              <td><strong>{b.title}</strong></td>
              <td>{b.customer}</td>
              <td>{day(b.start, lang)}{b.end !== b.start && ` – ${day(b.end, lang)}`}</td>
              <td>{b.quantity}</td>
              <td>{money(b.total)}</td>
              <td><span className={`badge ${b.status}`}>{t[b.status as "confirmed" | "cancelled"]}</span></td>
            </tr>
          ))}
        </Table>
      ))}
    </>
  );
}
