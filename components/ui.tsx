import { CITIES } from "../lib/listings.ts";
import type { Dictionary } from "../lib/i18n.ts";

export const CitySelect = ({ name, label, any, value }: { name: string; label: string; any: string; value?: string }) => (
  <label>
    {label}
    <select name={name} defaultValue={value ?? ""}>
      <option value="">{any}</option>
      {CITIES.map((city) => <option key={city}>{city}</option>)}
    </select>
  </label>
);

export const Notice = ({ msg, t }: { msg?: string; t: Dictionary }) =>
  msg && Object.hasOwn(t, msg) ? <p role="status" className={msg === "ok" ? "notice" : "notice error"}>{t[msg as keyof Dictionary]}</p> : null;

