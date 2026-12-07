import { today, type Booking } from "../lib/listings.ts";
import { day, money, type Dictionary, type Lang } from "../lib/i18n.ts";
import { cityPhoto } from "../lib/photos.ts";
import { cancelAction } from "../app/actions.ts";
import { Icon } from "./OfferCard.tsx";
import { Submit } from "./Submit.tsx";

export const isUpcoming = (booking: Booking) => booking.status === "confirmed" && booking.end >= today();

export const TripCard = ({ booking: b, t, lang }: { booking: Booking; t: Dictionary; lang: Lang }) => {
  const flight = b.kind === "flight";
  // The city, not the property: a reference room shown here could be mistaken for the booked one.
  const photo = cityPhoto(b.destination);
  const dates = flight ? [[t.date, b.start]] : [[t.from, b.start], [t.to, b.end]];
  return (
    <li className={isUpcoming(b) ? "trip" : "trip past"}>
      {photo ? <img src={photo.src} alt="" width={360} height={320} loading="lazy" /> : <div className="mark"><Icon kind={b.kind} /></div>}
      <div className="trip-main">
        <p><span className={`badge ${b.status}`}>{t[b.status as "confirmed" | "cancelled"]}</span><small>{t[b.kind]}, {b.destination}</small></p>
        <h3>{flight ? `${b.origin} → ${b.destination}` : b.title}</h3>
        <dl className="dates">
          {dates.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd><time dateTime={value}>{day(value, lang)}</time></dd></div>
          ))}
          <div><dt>{t.quantity}</dt><dd>{b.quantity}</dd></div>
        </dl>
      </div>
      <div className="trip-total">
        <small>{t.booking} #{b.id}</small>
        <p className="price"><small>{t.total}</small> {money(b.total)}</p>
        {isUpcoming(b) && (
          <form action={cancelAction}><input type="hidden" name="id" value={b.id} /><Submit className="ghost" confirm={t.sure}>{t.cancel}</Submit></form>
        )}
      </div>
    </li>
  );
};
