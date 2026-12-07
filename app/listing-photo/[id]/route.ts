import { getPhoto } from "../../../lib/listings.ts";
import { db } from "../../../lib/server.ts";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const photo = getPhoto(db(), Number((await params).id));
  if (!photo) return new Response(null, { status: 404 });
  return new Response(photo.data, {
    headers: { "Content-Type": photo.type, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache" },
  });
}
