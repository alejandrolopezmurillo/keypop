import { currentUser, db, getI18n } from "../../lib/server.ts";
import { KINDS, search, type Kind } from "../../lib/listings.ts";
import { SearchForm } from "../../components/SearchForm.tsx";
import { OfferCard } from "../../components/OfferCard.tsx";
import { Notice } from "../../components/ui.tsx";

export default async function Search({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const [params, { t, lang }, user] = await Promise.all([searchParams, getI18n(), currentUser()]);
  const kind: Kind = KINDS.includes(params.kind as Kind) ? (params.kind as Kind) : "flight";
  const query = { kind, origin: params.origin, destination: params.destination, date: params.date };
  const results = search(db(), query);
  const back = `/search?${new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => !!entry[1]))}`;

  return (
    <>
      <h1 className="sr-only">{t[kind]}</h1>
      <SearchForm query={query} t={t} />
      <Notice msg={params.msg} t={t} />
      {results.length === 0 && <p>{t.noResults}</p>}
      {user?.role !== "user" && <p><a href="/login">{t.loginToBook}</a></p>}
      {results.length > 0 && <p className="count">{results.length} {t.results}</p>}
      <ul className="list">
        {results.map((l) => (
          <OfferCard key={l.id} listing={l} t={t} lang={lang} back={back} bookable={user?.role === "user"}
            cheapest={results.length > 1 && l.price === results[0].price} />
        ))}
      </ul>
      <p><small>{t.noPayment}</small></p>
    </>
  );
}
