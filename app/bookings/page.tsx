import { db, getI18n, requireUser } from "../../lib/server.ts";
import { bookingsFor, type Booking } from "../../lib/listings.ts";
import { Notice } from "../../components/ui.tsx";
import { isUpcoming, TripCard } from "../../components/TripCard.tsx";

export default async function Bookings({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const user = await requireUser("user");
  const [{ msg }, { t, lang }] = await Promise.all([searchParams, getI18n()]);
  const bookings = bookingsFor(db(), user);
  const upcoming = bookings.filter(isUpcoming).sort((a, b) => a.start.localeCompare(b.start));
  const history = bookings.filter((b) => !isUpcoming(b));
  const section = (title: string, items: Booking[]) =>
    items.length > 0 && (
      <section>
        <h2>{title}</h2>
        <ul className="list">{items.map((b) => <TripCard key={b.id} booking={b} t={t} lang={lang} />)}</ul>
      </section>
    );

  return (
    <>
      <h1>{t.myBookings}</h1>
      <Notice msg={msg} t={t} />
      {upcoming.length === 0 && (
        <div className="empty">
          <p>{t.noUpcoming}</p>
          <a href="/search">{t.findTrip}</a>
        </div>
      )}
      {section(t.upcoming, upcoming)}
      {section(t.history, history)}
      <p><small>{t.noPayment}</small></p>
    </>
  );
}
