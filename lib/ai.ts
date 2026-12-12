import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { COLLAB_KINDS, PLATFORM_IDS, TREND_FORMATS, type EntryType } from "./constants";

const platforms = z.array(z.enum(PLATFORM_IDS as [string, ...string[]])).describe("Plattform(en), die im Screenshot erkennbar sind");
const notes = z.string().nullable().describe("1–2 Sätze auf Deutsch: Was ist zu sehen und warum ist es relevant? null, wenn unklar.");

const SCHEMAS = {
  trend: z.object({
    title: z.string().describe("Kurzer, prägnanter Name des Trends auf Deutsch (max. 60 Zeichen)"),
    format: z.enum(TREND_FORMATS).nullable(),
    platforms,
    notes,
  }),
  influencer: z.object({
    handle: z.string().nullable().describe("Handle des Creators inkl. @, falls sichtbar"),
    nische: z.string().nullable().describe("Content-Nische, z. B. Beauty, Food, Gaming"),
    follower: z.string().nullable().describe("Follower-Zahl wie angezeigt, z. B. 120K oder 1,2 Mio."),
    platforms,
    notes,
  }),
  collab: z.object({
    brand: z.string().nullable().describe("Name der Marke, die kooperiert"),
    creator: z.string().nullable().describe("Handle des Creators inkl. @, falls sichtbar"),
    art: z.enum(COLLAB_KINDS).nullable().describe("Art der Kooperation, z. B. Paid bei #ad / Anzeige / bezahlte Partnerschaft"),
    branche: z.string().nullable().describe("Branche der Marke, z. B. Beauty, Food, Tech"),
    platforms,
    notes,
  }),
} as const;

const HINTS: Record<EntryType, string> = {
  trend: "Es geht um einen Social-Media-TREND (Sound, Format, Challenge, Thema oder Ästhetik).",
  influencer: "Es geht um einen INFLUENCER / Creator, den das Artist-Management-Team als mögliches neues Talent beobachtet.",
  collab: "Es geht um eine KOOPERATION zwischen einer Marke und einem Creator (Werbung, Gifting, Event usw.).",
};

export class AiUnavailableError extends Error {}

export function aiEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export async function analyzeScreenshot(type: EntryType, image: Buffer, mime: string) {
  if (!aiEnabled()) throw new AiUnavailableError("KI ist nicht eingerichtet.");
  const client = new Anthropic({ timeout: 60_000, maxRetries: 1 });
  const response = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: zodOutputFormat(SCHEMAS[type]) },
    system:
      "Du hilfst dem Team einer Influencer-Management-Agentur, Social-Media-Funde zu erfassen. " +
      "Lies den Screenshot und fülle nur Felder aus, die du wirklich erkennst – sonst null. Erfinde nichts. Antworte auf Deutsch.",
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mime as "image/png", data: image.toString("base64") } },
          { type: "text", text: HINTS[type] },
        ],
      },
    ],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new Error("Die KI konnte den Screenshot nicht auswerten.");
  }
  return response.parsed_output as Record<string, unknown>;
}
