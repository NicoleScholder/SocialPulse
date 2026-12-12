import { getUser } from "@/lib/auth";
import { one, toBuffer } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getUser())) return new Response("Bitte zuerst Namen wählen", { status: 401 });
  const { id } = await ctx.params;
  const row = await one<{ screenshot: unknown; screenshot_mime: string }>(
    "select screenshot, screenshot_mime from entries where id = $1",
    [Number(id) || 0],
  );
  const buf = toBuffer(row?.screenshot);
  if (!buf) return new Response("Nicht gefunden", { status: 404 });
  return new Response(new Uint8Array(buf), {
    headers: { "Content-Type": row!.screenshot_mime || "image/jpeg", "Cache-Control": "private, max-age=86400" },
  });
}
