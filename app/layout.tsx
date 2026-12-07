import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import type { ReactNode } from "react";
import { currentUser, getI18n } from "../lib/server.ts";
import { languageAction, logoutAction } from "./actions.ts";
import { Assistant } from "../components/Assistant.tsx";

export const metadata = { title: "Keypop", description: "Vuelos, alojamientos y carros en Colombia" };

export const viewport = { themeColor: "#ffffff" };

export default async function Layout({ children }: { children: ReactNode }) {
  const [{ lang, t }, user] = await Promise.all([getI18n(), currentUser()]);
  return (
    <html lang={lang}>
      <body>
        <a href="#content" className="skip">{t.skip}</a>
        <header className="top">
          <a href="/" className="brand" translate="no">keypop</a>
          <nav>
            {user?.role === "user" && <a href="/bookings">{t.myBookings}</a>}
            {user?.role === "provider" && <a href="/provider">{t.panel}</a>}
            {user?.role === "admin" && <a href="/admin">{t.adminPanel}</a>}
            <form action={languageAction}><button className="ghost" name="lang" value={lang === "es" ? "en" : "es"}>{lang === "es" ? "English" : "Español"}</button></form>
            {user ? (
              <form action={logoutAction}><button className="ghost">{t.logout} <span className="who">({user.name})</span></button></form>
            ) : (
              <><a href="/login">{t.login}</a><a href="/register" className="cta">{t.register}</a></>
            )}
          </nav>
        </header>
        <main id="content">{children}</main>
        <footer><a href="/credits">{t.credits}</a></footer>
        <Assistant t={t} lang={lang} />
      </body>
    </html>
  );
}
