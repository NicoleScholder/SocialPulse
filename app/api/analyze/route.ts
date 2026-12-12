import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { AiUnavailableError, aiEnabled, analyzeScreenshot } from "@/lib/ai";
import { ENTRY_TYPE_IDS, IMAGE_TYPES, MAX_IMAGE_BYTES, type EntryType } from "@/lib/constants";

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail(401, "Bitte wähle zuerst deinen Namen.");
  if (!aiEnabled()) return fail(503, "Die KI ist noch nicht eingerichtet – bitte die Felder manuell ausfüllen.");

  const form = await req.formData().catch(() => null);
  const type = String(form?.get("type") ?? "") as EntryType;
  const file = form?.get("image");
  if (!ENTRY_TYPE_IDS.includes(type)) return fail(400, "Unbekannter Typ.");
  if (!(file instanceof File) || file.size === 0) return fail(400, "Bitte zuerst einen Screenshot hinzufügen.");
  if (!IMAGE_TYPES.includes(file.type)) return fail(400, "Nur PNG, JPG, WebP oder GIF.");
  if (file.size > MAX_IMAGE_BYTES) return fail(400, "Der Screenshot ist zu groß (max. 3 MB).");

  // Kostenbremse: Limit pro Person UND fürs ganze Team pro Tag.
  const limit = Number(process.env.AI_DAILY_LIMIT || 15);
  const teamLimit = Number(process.env.AI_TEAM_DAILY_LIMIT || 40);
  const today = await one<{ n: number }>(
    "select coalesce(sum(count), 0)::int as n from ai_usage where day = (now() at time zone 'Europe/Berlin')::date",
  );
  if ((today?.n ?? 0) >= teamLimit) {
    return fail(429, `Das Team hat das KI-Tageslimit (${teamLimit}) erreicht. Bitte manuell ausfüllen – morgen geht's wieder.`);
  }
  const usage = await one<{ count: number }>(
    `insert into ai_usage (user_id, day, count) values ($1, (now() at time zone 'Europe/Berlin')::date, 1)
     on conflict (user_id, day) do update set count = ai_usage.count + 1 returning count`,
    [user.id],
  );
  if ((usage?.count ?? 0) > limit) {
    return fail(429, `Dein KI-Tageslimit ist erreicht (${limit}). Bitte manuell ausfüllen – morgen geht's wieder.`);
  }

  try {
    const fields = await analyzeScreenshot(type, Buffer.from(await file.arrayBuffer()), file.type);
    return NextResponse.json({ fields, remaining: Math.max(0, limit - (usage?.count ?? 0)) });
  } catch (err) {
    if (err instanceof AiUnavailableError) return fail(503, "Die KI ist gerade nicht verfügbar – bitte manuell ausfüllen.");
    if (err instanceof Anthropic.RateLimitError) return fail(503, "Die KI ist gerade ausgelastet – bitte gleich nochmal oder manuell ausfüllen.");
    if (err instanceof Anthropic.APIError) {
      console.error("Claude API error", err.status, err.message);
      return fail(502, "Die KI hat gerade ein Problem (evtl. Budget-Limit erreicht) – bitte manuell ausfüllen.");
    }
    console.error("AI analyze failed", err);
    return fail(502, "Die KI konnte den Screenshot nicht auswerten – bitte manuell ausfüllen.");
  }
}
