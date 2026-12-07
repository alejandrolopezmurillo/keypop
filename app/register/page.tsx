import { getI18n } from "../../lib/server.ts";
import { Notice } from "../../components/ui.tsx";
import { AuthCard } from "../../components/AuthCard.tsx";
import { Submit } from "../../components/Submit.tsx";
import { registerAction } from "../actions.ts";

export default async function Register({ searchParams }: { searchParams: Promise<{ msg?: string; role?: string }> }) {
  const [{ msg, role }, { t }] = await Promise.all([searchParams, getI18n()]);
  const selected = role === "provider" ? "provider" : "user";
  const choices = [["user", t.user, t.userHint], ["provider", t.provider, t.providerHint]] as const;
  return (
    <AuthCard welcome={t.welcome}>
      <form action={registerAction} className="stack">
        <h1>{t.register}</h1>
        <Notice msg={msg} t={t} />
        <fieldset className="choices">
          <legend>{t.accountType}</legend>
          {choices.map(([value, title, hint]) => (
            <label key={value}>
              <input type="radio" name="role" value={value} defaultChecked={value === selected} />
              {title}
              <small>{hint}</small>
            </label>
          ))}
        </fieldset>
        <p className="notice provider-note">{t.providerNote}</p>
        <label>{t.name}<input name="name" autoComplete="name" required /></label>
        <label>{t.email}<input type="email" name="email" autoComplete="email" spellCheck={false} required /></label>
        <label>
          {t.plainPassword}
          <input type="password" name="password" minLength={8} autoComplete="new-password" aria-describedby="password-hint" required />
          <small id="password-hint" className="hint">{t.passwordHint}</small>
        </label>
        <Submit>{t.register}</Submit>
        <p className="alt">{t.haveAccount} <a href="/login">{t.login}</a></p>
      </form>
    </AuthCard>
  );
}
