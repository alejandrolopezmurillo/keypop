import Anthropic from "@anthropic-ai/sdk";
import { basicIntent, type Intent } from "./intent.ts";
import { CITIES, KINDS, search, today, type Listing } from "./listings.ts";
import { dictionaries, type Lang } from "./i18n.ts";
import type { Db } from "./db.ts";

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type Reply = { text: string; results: Listing[]; basic: boolean };

const city = { type: "string", enum: ["", ...CITIES] };
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "kind", "origin", "destination"],
  properties: {
    reply: { type: "string" },
    kind: { type: "string", enum: ["none", ...KINDS] },
    origin: city,
    destination: city,
  },
};

const system = (lang: Lang) => `You are the travel assistant of Keypop, a Colombian site for flights, stays and rental cars.
Reply in ${lang === "es" ? "Spanish" : "English"}, in at most three sentences. Today is ${today()}.
When the traveller is looking for an offer, set kind, origin (flights only) and destination; use "" for anything they have not said.
The site runs the search and shows the matching offers under your reply, so do not state prices, schedules or availability yourself.
Otherwise set kind to "none". You cannot book, cancel or pay; tell the traveller to use the buttons on the site.`;

const results = (db: Db, intent: Intent | null) => (intent ? search(db, intent).slice(0, 5) : []);

const basicReply = (db: Db, message: string, lang: Lang): Reply => {
  const t = dictionaries[lang];
  const intent = basicIntent(message);
  const found = results(db, intent);
  return { text: !intent ? t.assistantHelp : found.length ? t.found : t.noResults, results: found, basic: true };
};

export const answer = async (db: Db, messages: ChatMessage[], lang: Lang): Promise<Reply> => {
  const last = messages[messages.length - 1].content;
  try {
    const response = await new Anthropic().beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: system(lang),
      messages,
    });
    const block = response.content.find((item) => item.type === "text");
    if (response.stop_reason !== "end_turn" || block?.type !== "text") return basicReply(db, last, lang);
    const { reply, kind, origin, destination } = JSON.parse(block.text);
    const intent = KINDS.includes(kind) ? { kind, origin, destination } : null;
    return { text: reply, results: results(db, intent), basic: false };
  } catch (error) {
    // No credential, network trouble or API error: the site keeps working in keyword mode.
    console.error("assistant fallback:", error instanceof Error ? error.message : error);
    return basicReply(db, last, lang);
  }
};
