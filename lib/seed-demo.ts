import bcrypt from "bcryptjs";

// ERFUNDENE Demo-Daten – nur für die lokale Entwicklung (SEED_DEMO=1, ohne DATABASE_URL).
// Alle Personen, Creator und Marken hier sind ausgedacht.
// Demo-Login: lena@socialpulse.test / demo-passwort
type Q = (text: string, params: unknown[]) => Promise<Record<string, any>[]>;

export async function seedDemo(query: Q) {
  const [{ n }] = await query("select count(*)::int as n from users", []);
  if (n > 0) return;

  const hash = await bcrypt.hash("demo-passwort", 10);
  const people = [
    ["Lena Demo", "lena@socialpulse.test", "artist"],
    ["Tom Beispiel", "tom@socialpulse.test", "partnerships"],
    ["Mia Muster", "mia@socialpulse.test", "artist"],
    ["Jonas Test", "jonas@socialpulse.test", "partnerships"],
  ];
  const ids: number[] = [];
  for (const [name, email, team] of people) {
    const [u] = await query("insert into users (name, email, password_hash, team) values ($1,$2,$3,$4) returning id", [name, email, hash, team]);
    ids.push(u.id);
  }

  const talents = [
    ["LABS MGMT", "@sunny.styles", { instagram: { follower: "412K" }, tiktok: { follower: "1.1M" } }],
    ["LABS MGMT", "@kochmitkai", { tiktok: { follower: "860K" }, youtube: { follower: "120K" } }],
    ["LABS MGMT", "@fitwithfee", { instagram: { follower: "230K" } }],
    ["Silk & Butter", "@glowbyjuna", { instagram: { follower: "95K" }, tiktok: { follower: "310K" } }],
    ["Silk & Butter", "@urbanmo", { snapchat: { follower: "70K" }, tiktok: { follower: "540K" } }],
  ] as const;
  const talentIds: number[] = [];
  for (const [roster, handle, stats] of talents) {
    const [t] = await query("insert into talents (roster, handle, stats) values ($1,$2,$3::jsonb) returning id", [roster, handle, JSON.stringify(stats)]);
    talentIds.push(t.id);
  }

  const daysAgo = (d: number, h = 10) => new Date(Date.now() - d * 86400000 - h * 3600000).toISOString();
  type E = { type: string; title: string; platforms: string[]; data: Record<string, unknown>; status?: string; heat?: number; notes?: string; by: number; at: string; talents?: number[] };
  const entries: E[] = [
    { type: "trend", title: "„Day in my life“ im 0,5x-Speed", platforms: ["tiktok", "instagram"], data: { format: "Format / Template" }, heat: 5, notes: "Extrem viele Lifestyle-Creator springen drauf, funktioniert mit Voiceover.", by: 0, at: daysAgo(0, 2), talents: [0, 2] },
    { type: "trend", title: "Sound: „Golden Hour Remix“", platforms: ["tiktok"], data: { format: "Sound" }, heat: 4, notes: "Wird für Vorher/Nachher-Transitions genutzt.", by: 2, at: daysAgo(1), talents: [3] },
    { type: "trend", title: "Ehrliche Produkt-Rankings (Tier List)", platforms: ["youtube", "tiktok"], data: { format: "Format / Template" }, heat: 3, by: 0, at: daysAgo(2), talents: [1] },
    { type: "trend", title: "Winter-Rezepte unter 10 Minuten", platforms: ["instagram", "youtube"], data: { format: "Thema" }, heat: 4, by: 2, at: daysAgo(3), talents: [1] },
    { type: "trend", title: "Clean-Girl-Ästhetik ist out, „Messy Chic“ ist in", platforms: ["instagram"], data: { format: "Ästhetik" }, heat: 2, by: 0, at: daysAgo(9) },
    { type: "influencer", title: "@nordlicht.nora", platforms: ["instagram", "tiktok"], data: { handle: "@nordlicht.nora", nische: "Travel & Outdoor", follower: "180K" }, status: "ansprechen", notes: "Sehr hohe Engagement-Rate, noch ohne Management.", by: 0, at: daysAgo(0, 4) },
    { type: "influencer", title: "@techtalk.timo", platforms: ["youtube"], data: { handle: "@techtalk.timo", nische: "Tech", follower: "95K" }, status: "beobachten", by: 2, at: daysAgo(1) },
    { type: "influencer", title: "@beautybybea", platforms: ["tiktok"], data: { handle: "@beautybybea", nische: "Beauty", follower: "620K" }, status: "im_gespraech", by: 0, at: daysAgo(4) },
    { type: "influencer", title: "@snapsam", platforms: ["snapchat"], data: { handle: "@snapsam", nische: "Comedy", follower: "40K" }, status: "beobachten", by: 2, at: daysAgo(2) },
    { type: "collab", title: "Glowly Skincare × @beautybybea", platforms: ["tiktok", "instagram"], data: { brand: "Glowly Skincare", creator: "@beautybybea", art: "Paid / #ad", branche: "Beauty" }, by: 1, at: daysAgo(0, 1) },
    { type: "collab", title: "Glowly Skincare × @lisa.looks", platforms: ["instagram"], data: { brand: "Glowly Skincare", creator: "@lisa.looks", art: "Gifting / PR-Paket", branche: "Beauty" }, by: 3, at: daysAgo(2) },
    { type: "collab", title: "Snackwerk × @kochmitkai", platforms: ["youtube"], data: { brand: "Snackwerk", creator: "@kochmitkai", art: "Langzeit-Partnerschaft", branche: "Food" }, by: 1, at: daysAgo(3) },
    { type: "collab", title: "VoltBike × @nordlicht.nora", platforms: ["instagram"], data: { brand: "VoltBike", creator: "@nordlicht.nora", art: "Paid / #ad", branche: "Mobility" }, by: 3, at: daysAgo(1) },
    { type: "collab", title: "Snackwerk × @urbanmo", platforms: ["tiktok", "snapchat"], data: { brand: "Snackwerk", creator: "@urbanmo", art: "Affiliate / Code", branche: "Food" }, by: 1, at: daysAgo(5) },
    { type: "collab", title: "Pixelphone × @techtalk.timo", platforms: ["youtube"], data: { brand: "Pixelphone", creator: "@techtalk.timo", art: "Paid / #ad", branche: "Tech" }, by: 3, at: daysAgo(12) },
  ];
  for (const e of entries) {
    const [row] = await query(
      "insert into entries (type, title, platforms, data, status, heat, notes, created_by, created_at) values ($1,$2,$3::jsonb,$4::jsonb,$5,$6,$7,$8,$9) returning id",
      [e.type, e.title, JSON.stringify(e.platforms), JSON.stringify(e.data), e.status ?? null, e.heat ?? null, e.notes ?? null, ids[e.by], e.at],
    );
    for (const t of e.talents ?? []) {
      await query("insert into entry_talents (entry_id, talent_id) values ($1,$2)", [row.id, talentIds[t]]);
    }
  }
  await query("insert into brands (key, status) values ('glowly skincare','kontaktiert')", []);
}
