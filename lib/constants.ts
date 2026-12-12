export const PLATFORMS = [
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "youtube", label: "YouTube" },
  { id: "snapchat", label: "Snapchat" },
] as const;
export type PlatformId = (typeof PLATFORMS)[number]["id"];
export const PLATFORM_IDS = PLATFORMS.map((p) => p.id) as PlatformId[];

export const ENTRY_TYPES = [
  { id: "trend", label: "Trend", plural: "Trends", hint: "Sound, Format, Challenge oder Thema, das gerade läuft" },
  { id: "influencer", label: "Influencer", plural: "Influencer", hint: "Creator, der für unser Management spannend ist" },
  { id: "collab", label: "Kooperation", plural: "Kooperationen", hint: "Marke × Creator – wer bucht gerade?" },
] as const;
export type EntryType = (typeof ENTRY_TYPES)[number]["id"];
export const ENTRY_TYPE_IDS = ENTRY_TYPES.map((t) => t.id) as EntryType[];

export const TREND_FORMATS = ["Sound", "Format / Template", "Challenge", "Thema", "Ästhetik", "Sonstiges"] as const;
export const COLLAB_KINDS = ["Paid / #ad", "Gifting / PR-Paket", "Event", "Affiliate / Code", "Langzeit-Partnerschaft", "Unklar"] as const;

export const INFLUENCER_STATUS = [
  { id: "beobachten", label: "Beobachten" },
  { id: "ansprechen", label: "Ansprechen" },
  { id: "im_gespraech", label: "Im Gespräch" },
  { id: "kein_fit", label: "Kein Fit" },
] as const;
export type InfluencerStatus = (typeof INFLUENCER_STATUS)[number]["id"];

export const BRAND_STATUS = [
  { id: "neu", label: "Neu entdeckt" },
  { id: "kontaktiert", label: "Kontaktiert" },
  { id: "im_gespraech", label: "Im Gespräch" },
  { id: "kunde", label: "Kunde" },
  { id: "kein_fit", label: "Kein Fit" },
] as const;
export type BrandStatus = (typeof BRAND_STATUS)[number]["id"];

export const TEAMS = [
  { id: "artist", label: "Artist Management" },
  { id: "partnerships", label: "Partnerships" },
] as const;
export type Team = (typeof TEAMS)[number]["id"];

export const POINTS_PER_ENTRY = 10;
export const POINTS_SCREENSHOT_BONUS = 5;
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export function label<T extends { id: string; label: string }>(list: readonly T[], id: string | null | undefined) {
  return list.find((x) => x.id === id)?.label ?? id ?? "";
}
