import { CODES, today, type Listing } from "../lib/listings.ts";
import { day, money, type Dictionary, type Lang } from "../lib/i18n.ts";
import { stayPhoto } from "../lib/photos.ts";
import { bookAction } from "../app/actions.ts";
import { Submit } from "./Submit.tsx";

const ICONS = {
  flight: "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z",
  stay: "M7 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9a4 4 0 0 0-4-4z",
  car: "M18.9 6a1.5 1.5 0 0 0-1.4-1h-11a1.5 1.5 0 0 0-1.4 1L3 12v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8l-2.1-6zM6.5 16a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm11 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM5 11l1.5-4.5h11L19 11H5z",
};

export const Icon = ({ kind }: { kind: keyof typeof ICONS }) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d={ICONS[kind]} /></svg>
);

/** The provider's own photo wins; demo stays fall back to a labelled reference picture. */
const Media = ({ listing, t }: { listing: Listing; t: Dictionary }) => {
  const reference = listing.kind === "stay" ? stayPhoto(listing.title) : null;
  if (listing.kind === "stay" && listing.has_photo === 1)
    return <figure><img src={`/listing-photo/${listing.id}`} alt={listing.title} width={440} height={320} loading="lazy" /></figure>;
  if (reference)
    return <figure><img src={reference.src} alt="" width={440} height={320} loading="lazy" /><figcaption>{t.illustrative}</figcaption></figure>;
  return <div className={`mark ${listing.kind}`}><Icon kind={listing.kind} /></div>;
};

type Props = { listing: Listing; t: Dictionary; lang: Lang; cheapest: boolean; bookable: boolean; back: string };

export const OfferCard = ({ listing: l, t, lang, cheapest, bookable, back }: Props) => {
  const flight = l.kind === "flight";
  const unit = { flight: t.perSeat, stay: t.perNight, car: t.perDay }[l.kind];
  return (
    <li className={`ticket ${l.kind}`}>
      <Media listing={l} t={t} />
      <div className="ticket-main">
        {cheapest && <span className="tag">{t.cheapest}</span>}
        {flight ? (
          <>
            <h2 className="route">
              <span>{CODES[l.origin]}<small>{l.origin}</small></span>
              <i aria-hidden="true"><Icon kind="flight" /></i>
              <span>{CODES[l.destination]}<small>{l.destination}</small></span>
            </h2>
            <p className="meta"><time dateTime={l.date}>{day(l.date, lang)}</time></p>
          </>
        ) : (
          <>
            <h2>{l.title}</h2>
            <p className="meta">{l.destination}</p>
          </>
        )}
        <p><small>{t.offeredBy} <span translate="no">{l.provider}</span></small></p>
      </div>
      <div className="stub">
        <p className="price">{money(l.price)} <small>{unit}</small></p>
        {bookable && (
          <form action={bookAction} className="booking">
            <input type="hidden" name="listingId" value={l.id} />
            <input type="hidden" name="back" value={back} />
            {!flight && (
              <>
                <label>{t.from}<input type="date" name="start" min={today()} required /></label>
                <label>{t.to}<input type="date" name="end" min={today()} required /></label>
              </>
            )}
            <label>{t.quantity}<input type="number" name="quantity" min="1" max="20" defaultValue="1" required /></label>
            <Submit>{t.book}</Submit>
          </form>
        )}
      </div>
    </li>
  );
};
