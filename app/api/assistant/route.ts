import { answer, type ChatMessage } from "../../../lib/assistant.ts";
import { currentUser, db, getI18n } from "../../../lib/server.ts";

// ponytail: per-process limit to cap API spend; use a shared store when running several instances.
const usage = new Map<number, { count: number; until: number }>();

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const entry = usage.get(user.id);
  const window = entry && entry.until > Date.now() ? entry : { count: 0, until: Date.now() + 10 * 60_000 };
  if (window.count >= 20) return new Response(null, { status: 429 });
  usage.set(user.id, { ...window, count: window.count + 1 });

  const body = await request.json().catch(() => null);
  const messages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages.slice(-9) : [];
  while (messages[0]?.role === "assistant") messages.shift();
  const valid =
    messages.at(-1)?.role === "user" &&
    messages.every((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.length > 0 && m.content.length <= 2000);
  if (!valid) return new Response(null, { status: 400 });

  const { lang } = await getI18n();
  return Response.json(await answer(db(), messages.map(({ role, content }) => ({ role, content })), lang));
}
