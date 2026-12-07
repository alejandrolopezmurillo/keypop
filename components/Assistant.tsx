"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { day, money, type Dictionary, type Lang } from "../lib/i18n.ts";
import type { Reply } from "../lib/assistant.ts";

type Message = { role: "user" | "assistant"; content: string; reply?: Reply; needsLogin?: boolean };

export const Assistant = ({ t, lang }: { t: Dictionary; lang: Lang }) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, busy, open]);

  const ask = async (content: string) => {
    if (!content || busy) return;
    const history: Message[] = [...messages, { role: "user", content }];
    setMessages(history);
    setBusy(true);
    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
    }).catch(() => null);
    const reply: Reply | null = response?.ok ? await response.json() : null;
    const needsLogin = response?.status === 401;
    const failure = needsLogin ? t.login : response?.status === 429 ? t.tooMany : t.invalid;
    setMessages([...history, { role: "assistant", content: reply?.text ?? failure, reply: reply ?? undefined, needsLogin }]);
    setBusy(false);
  };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const content = String(new FormData(form).get("message")).trim();
    form.reset();
    ask(content);
  };

  if (!open) return <button className="chat-toggle" onClick={() => setOpen(true)}><span aria-hidden="true">✦</span> {t.assistant}</button>;
  return (
    <section className="chat" aria-label={t.assistant} onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <header>
        <span className="avatar" aria-hidden="true">✦</span>
        <div>
          <strong>{t.assistant}</strong>
          {messages.some((m) => m.reply?.basic) && <small>{t.basicMode}</small>}
        </div>
        <button className="close" onClick={() => setOpen(false)} aria-label={t.close}>×</button>
      </header>
      <div className="log" ref={log} aria-live="polite">
        <p className="bubble">{t.hello} {t.assistantHelp}</p>
        {messages.length === 0 && (
          <div className="chips">
            {t.examples.split("|").map((example) => <button key={example} onClick={() => ask(example)}>{example}</button>)}
          </div>
        )}
        {messages.map((message, index) => (
          <div key={index} className={`turn ${message.role}`}>
            <p className="bubble">{message.needsLogin ? <a href="/login">{message.content}</a> : message.content}</p>
            {message.reply?.results.map((r) => (
              <a key={r.id} className="offer" href={`/search?kind=${r.kind}&origin=${encodeURIComponent(r.origin)}&destination=${encodeURIComponent(r.destination)}`}>
                <span><b>{r.title}</b><small>{r.date ? day(r.date, lang) : r.destination}</small></span>
                <strong>{money(r.price)}</strong>
              </a>
            ))}
          </div>
        ))}
        {busy && <p className="bubble typing" aria-label={t.thinking}><i /><i /><i /></p>}
      </div>
      <form onSubmit={send}>
        <input name="message" maxLength={500} placeholder={`${t.ask}…`} aria-label={t.assistant} autoComplete="off" />
        <button disabled={busy} aria-label={t.send}>↑</button>
      </form>
    </section>
  );
};
