import { db, getI18n, requireUser } from "../../lib/server.ts";
import { activeListings, bookingsFor, KINDS, today, type Kind, type Listing } from "../../lib/listings.ts";
import { day, money, type Dictionary, type Lang } from "../../lib/i18n.ts";
import { CitySelect, Notice } from "../../components/ui.tsx";
import { Icon } from "../../components/OfferCard.tsx";
import { PhotoInput } from "../../components/PhotoInput.tsx";
import { Stats } from "../../components/Stats.tsx";
import { Submit } from "../../components/Submit.tsx";
import { photoAction, publishAction, removeAction } from "../actions.ts";

const Item = ({ listing: l, t, lang }: { listing: Listing; t: Dictionary; lang: Lang }) => (
  <li className="item">
    {l.has_photo === 1
      ? <img src={`/listing-photo/${l.id}`} alt={l.title} width={320} height={130} loading="lazy" />
      : <div className="mark"><Icon kind={l.kind} /></div>}
    <div className="item-body">
      <h3>{l.title}</h3>
      <p><small>{t[l.kind]}, {l.destination}{l.date && `, ${day(l.date, lang)}`}</small></p>
      <p className="price">{money(l.price)}</p>
      <p><small>{t.units}: {l.units}</small></p>
    </div>
    <div className="item-actions">
      {l.kind === "stay" && (
        <details>
          <summary>{t.changePhoto}</summary>
          <form action={photoAction} className="row">
            <input type="hidden" name="id" value={l.id} />
            <PhotoInput label={t.photo} error={t.badPhoto} required />
            <Submit className="ghost">{t.savePhoto}</Submit>
          </form>
        </details>
      )}
      <form action={removeAction}><input type="hidden" name="id" value={l.id} /><Submit className="ghost" confirm={t.sure}>{t.remove}</Submit></form>
    </div>
  </li>
);

export default async function Provider({ searchParams }: { searchParams: Promise<{ msg?: string; kind?: string }> }) {
  const user = await requireUser("provider");
  const [{ msg, kind }, { t, lang }] = await Promise.all([searchParams, getI18n()]);
  if (user.status !== "active") return <p className="notice">{t.pendingNotice}</p>;
  const offers = activeListings(db(), user);
  const filter = KINDS.includes(kind as Kind) ? (kind as Kind) : null;
  const shown = filter ? offers.filter((l) => l.kind === filter) : offers;
  const bookings = bookingsFor(db(), user);
  const confirmed = bookings.filter((b) => b.status === "confirmed");

  return (
    <>
      <div className="page-head"><h1>{t.panel}</h1></div>
      <Notice msg={msg} t={t} />
      <Stats items={[[t.offers, offers.length], [t.bookings, confirmed.length], [t.sales, money(confirmed.reduce((sum, b) => sum + b.total, 0))]]} />

      {/* Stays open after an error or when there is nothing published yet. */}
      <details className="drawer" open={offers.length === 0 || (!!msg && msg !== "ok")}>
        <summary>{t.newOffer}</summary>
        <form action={publishAction} className="publish">
          <label>{t.type}<select name="kind">{KINDS.map((k) => <option key={k} value={k}>{t[k]}</option>)}</select></label>
          <label>{t.title}<input name="title" maxLength={120} required /></label>
          <div className="flight-only"><CitySelect name="origin" label={t.origin} any="—" /></div>
          <CitySelect name="destination" label={t.destination} any="—" />
          <label className="flight-only">{t.date}<input type="date" name="date" min={today()} /></label>
          <label>{t.price}<input type="number" name="price" min="1" required /></label>
          <label>{t.units}<input type="number" name="units" min="1" max="1000" required /></label>
          <div className="stay-only"><PhotoInput label={t.photo} error={t.badPhoto} /></div>
          <Submit>{t.publish}</Submit>
        </form>
      </details>

      <h2>{t.offers}</h2>
      <nav className="tabs">
        <a href="/provider" aria-current={filter ? undefined : "page"}>{t.all}</a>
        {KINDS.map((k) => <a key={k} href={`/provider?kind=${k}`} aria-current={filter === k ? "page" : undefined}>{t[k]}</a>)}
      </nav>
      {shown.length === 0
        ? <p>{offers.length === 0 ? t.noOffers : t.noResults}</p>
        : <ul className="inventory">{shown.map((l) => <Item key={l.id} listing={l} t={t} lang={lang} />)}</ul>}

      <h2>{t.bookings}</h2>
      {bookings.length === 0 ? <p>{t.noBookings}</p> : (
        <div className="table">
          <table>
            <thead><tr>{[t.offer, t.customer, t.dates, t.quantity, t.total, t.status].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.title}</td>
                  <td>{b.customer}</td>
                  <td>{day(b.start, lang)}{b.end !== b.start && ` – ${day(b.end, lang)}`}</td>
                  <td>{b.quantity}</td>
                  <td>{money(b.total)}</td>
                  <td><span className={`badge ${b.status}`}>{t[b.status as "confirmed" | "cancelled"]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
