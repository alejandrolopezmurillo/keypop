import { KINDS, type Kind } from "../lib/listings.ts";
import type { Dictionary } from "../lib/i18n.ts";
import { CitySelect } from "./ui.tsx";

type Query = { kind: Kind; origin?: string; destination?: string; date?: string };

export const SearchForm = ({ query, t }: { query: Query; t: Dictionary }) => (
  <>
    <nav className="tabs">
      {KINDS.map((kind) => <a key={kind} href={`/search?kind=${kind}`} aria-current={kind === query.kind ? "page" : undefined}>{t[kind]}</a>)}
    </nav>
    <form action="/search" className="row" key={query.kind}>
      <input type="hidden" name="kind" value={query.kind} />
      {query.kind === "flight" && <CitySelect name="origin" label={t.origin} any={t.any} value={query.origin} />}
      <CitySelect name="destination" label={t.destination} any={t.any} value={query.destination} />
      {query.kind === "flight" && <label>{t.date}<input type="date" name="date" defaultValue={query.date} /></label>}
      <button>{t.search}</button>
    </form>
  </>
);
