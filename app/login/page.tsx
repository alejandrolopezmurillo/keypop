import { getI18n } from "../../lib/server.ts";
import { Notice } from "../../components/ui.tsx";
import { AuthCard } from "../../components/AuthCard.tsx";
import { PasswordField } from "../../components/PasswordField.tsx";
import { Submit } from "../../components/Submit.tsx";
import { loginAction } from "../actions.ts";

export default async function Login({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const [{ msg }, { t }] = await Promise.all([searchParams, getI18n()]);
  return (
    <AuthCard welcome={t.welcome}>
      <form action={loginAction} className="stack">
        <h1>{t.loginTitle}</h1>
        <p className="subtitle">{t.loginText}</p>
        <Notice msg={msg} t={t} />
        <label>{t.email}<input type="email" name="email" autoComplete="email" spellCheck={false} required /></label>
        <PasswordField label={t.plainPassword} show={t.show} hide={t.hide} />
        <Submit>{t.login}</Submit>
        <p className="alt">{t.noAccount} <a href="/register">{t.register}</a></p>
        <p className="provider-link">{t.createProvider} <a href="/register?role=provider">{t.providerCta}</a></p>
      </form>
    </AuthCard>
  );
}
