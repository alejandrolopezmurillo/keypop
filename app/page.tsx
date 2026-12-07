import { currentUser, db, getI18n } from "../lib/server.ts";
import { CODES, KINDS, search, type Kind } from "../lib/listings.ts";
import { day, money } from "../lib/i18n.ts";
import { cityPhoto } from "../lib/photos.ts";
import { Icon } from "../components/OfferCard.tsx";
import { SearchForm } from "../components/SearchForm.tsx";

/** Cheapest published price per city, so the home page only promises what can be booked. */
const cheapest = (kind: Kind) => {
  const prices = new Map<string, number>();
  for (const offer of search(db(), { kind })) if (!prices.has(offer.destination)) prices.set(offer.destination, offer.price);
  return prices;
};

export default async function Home() {
  const [{ t, lang }, user] = await Promise.all([getI18n(), currentUser()]);
  const flights = search(db(), { kind: "flight" });
  // One card per route: results come sorted by price, so the first of each route is its cheapest.
  const deals = flights.filter((f, i) => flights.findIndex((o) => o.origin === f.origin && o.destination === f.destination) === i).slice(0, 4);
  const lowest = Object.fromEntries(KINDS.map((kind) => [kind, search(db(), { kind })[0]?.price]));
  const stays = cheapest("stay");
  const cars = cheapest("car");
  const cities = [...new Set([...stays.keys(), ...cars.keys()])];
  return (
    <>
      <section className="hero">
        <h1>{t.hero}</h1>
        <p>{t.tagline}</p>
        <div className="panel">
          <SearchForm query={{ kind: "flight" }} t={t} />
        </div>
      </section>
      <section>
        <h2>{t.browse}</h2>
        <ul className="categories">
          {KINDS.map((kind) => (
            <li key={kind}>
              <a href={`/search?kind=${kind}`}>
                <span className="bubble-icon"><Icon kind={kind} /></span>
                <span>
                  <strong>{t[kind]}</strong>
                  {lowest[kind] !== undefined && <small>{t.fromPrice} {money(lowest[kind])}</small>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      {deals.length > 0 && (
        <section>
          <div className="page-head section-head"><h2>{t.deals}</h2><a href="/search?kind=flight">{t.seeAll}</a></div>
          <ul className="deals">
            {deals.map((d) => (
              <li key={d.id}>
                <a href={`/search?kind=flight&origin=${encodeURIComponent(d.origin)}&destination=${encodeURIComponent(d.destination)}`}>
                  <strong className="codes">{CODES[d.origin]} → {CODES[d.destination]}</strong>
                  <span>{d.origin} – {d.destination}</span>
                  <small>{day(d.date, lang)}</small>
                  <b>{money(d.price)}</b>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {cities.length > 0 && (
        <section>
          <h2>{t.destinations}</h2>
          <ul className="cities">
            {cities.map((city) => (
              <li key={city}>
                {cityPhoto(city) && <img src={cityPhoto(city)!.src} alt={city} width={440} height={280} loading="lazy" />}
                <b aria-hidden="true">{CODES[city]}</b>
                <h3>{city}</h3>
                {stays.has(city) && <a href={`/search?kind=stay&destination=${encodeURIComponent(city)}`}>{t.staysFrom} {money(stays.get(city)!)}</a>}
                {cars.has(city) && <a href={`/search?kind=car&destination=${encodeURIComponent(city)}`}>{t.carsFrom} {money(cars.get(city)!)}</a>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="banners">
        <div className="banner dark">
          <h2>{t.askTitle}</h2>
          <p>{t.askText}</p>
        </div>
        {!user && (
          <div className="banner">
            <h2>{t.providerTitle}</h2>
            <p>{t.providerText}</p>
            <a href="/register?role=provider">{t.providerCta}</a>
          </div>
        )}
      </section>
    </>
  );
}
