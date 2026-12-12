"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { one, query } from "@/lib/db";
import {
  BRAND_STATUS,
  COLLAB_KINDS,
  ENTRY_TYPE_IDS,
  IMAGE_TYPES,
  INFLUENCER_STATUS,
  MAX_IMAGE_BYTES,
  PLATFORM_IDS,
  TEAMS,
  TREND_FORMATS,
  type EntryType,
} from "@/lib/constants";

export type FormState = { error?: string; ok?: string; values?: Record<string, string> } | undefined;

const str = (fd: FormData, key: string, max = 300) => String(fd.get(key) ?? "").trim().slice(0, max);
const handle = (v: string) => (v && !v.startsWith("@") ? `@${v}` : v);
// Muss zu BRAND_KEY_SQL in lib/queries.ts passen.
const brandKey =(name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");

// ---------- Login / Registrierung ----------

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd, "name", 80);
  const email = str(fd, "email", 200).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const team = str(fd, "team");
  const invite = str(fd, "invite");

  const values = { name, email, team, invite };
  const err = (error: string): FormState => ({ error, values });
  const expected = process.env.INVITE_CODE;
  if (!expected) return err("Registrierung ist noch nicht freigeschaltet (INVITE_CODE fehlt).");
  if (invite !== expected) return err("Der Einladungscode stimmt nicht.");
  if (!name || !email.includes("@")) return err("Bitte Name und gültige E-Mail angeben.");
  if (password.length < 8) return err("Das Passwort braucht mindestens 8 Zeichen.");
  if (!TEAMS.some((t) => t.id === team)) return err("Bitte ein Team auswählen.");

  const exists = await one("select id from users where email = $1", [email]);
  if (exists) return err("Für diese E-Mail gibt es schon ein Konto – bitte einloggen.");

  const user = await one<{ id: number }>(
    "insert into users (name, email, password_hash, team) values ($1,$2,$3,$4) returning id",
    [name, email, await bcrypt.hash(password, 10), team],
  );
  await createSession(user!.id);
  redirect("/");
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email", 200).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const user = await one<{ id: number; password_hash: string }>("select id, password_hash from users where email = $1", [email]);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return { error: "E-Mail oder Passwort ist falsch.", values: { email } };
  }
  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

// ---------- Funde ----------

export async function createEntry(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const type = str(fd, "type") as EntryType;
  if (!ENTRY_TYPE_IDS.includes(type)) return { error: "Bitte einen Typ wählen." };

  const platforms = fd.getAll("platforms").map(String).filter((p) => PLATFORM_IDS.includes(p as never));
  if (platforms.length === 0) return { error: "Bitte mindestens eine Plattform auswählen." };

  const link = str(fd, "link", 500);
  if (link && !/^https?:\/\//i.test(link)) return { error: "Der Link muss mit http:// oder https:// beginnen." };
  const notes = str(fd, "notes", 2000) || null;
  const aiFilled = fd.get("ai_filled") === "1";

  let title = "";
  let data: Record<string, string> = {};
  let status: string | null = null;
  let heat: number | null = null;

  if (type === "trend") {
    title = str(fd, "title", 120);
    const format = str(fd, "format");
    if (!title) return { error: "Bitte gib dem Trend einen Namen." };
    data = { format: TREND_FORMATS.includes(format as never) ? format : "Sonstiges" };
    heat = Math.min(5, Math.max(1, Number(fd.get("heat")) || 3));
  } else if (type === "influencer") {
    const h = handle(str(fd, "handle", 80));
    if (!h) return { error: "Bitte das Handle des Creators angeben." };
    title = h;
    data = { handle: h, nische: str(fd, "nische", 80), follower: str(fd, "follower", 30) };
    status = "beobachten";
  } else {
    const brand = str(fd, "brand", 80);
    const creator = handle(str(fd, "creator", 80));
    if (!brand) return { error: "Bitte die Marke angeben." };
    const art = str(fd, "art");
    title = creator ? `${brand} × ${creator}` : brand;
    data = { brand, creator, art: COLLAB_KINDS.includes(art as never) ? art : "Unklar", branche: str(fd, "branche", 60) };
  }

  let shot: Buffer | null = null;
  let mime: string | null = null;
  const file = fd.get("screenshot");
  if (file instanceof File && file.size > 0) {
    if (!IMAGE_TYPES.includes(file.type)) return { error: "Der Screenshot muss PNG, JPG, WebP oder GIF sein." };
    if (file.size > MAX_IMAGE_BYTES) return { error: "Der Screenshot ist zu groß (max. 3 MB)." };
    shot = Buffer.from(await file.arrayBuffer());
    mime = file.type;
  }

  const row = await one<{ id: number }>(
    `insert into entries (type, title, platforms, data, link, notes, status, heat, ai_filled, screenshot, screenshot_mime, created_by)
     values ($1,$2,$3::jsonb,$4::jsonb,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
    [type, title, JSON.stringify(platforms), JSON.stringify(data), link || null, notes, status, heat, aiFilled, shot, mime, user.id],
  );
  const id = row!.id;

  if (type === "trend") {
    const talentIds = fd.getAll("talents").map(Number).filter(Boolean);
    for (const t of talentIds) {
      await query("insert into entry_talents (entry_id, talent_id) values ($1,$2) on conflict do nothing", [id, t]);
    }
  }
  if (type === "collab") {
    await query("insert into brands (key) values ($1) on conflict do nothing", [brandKey(data.brand)]);
  }

  revalidatePath("/", "layout");
  redirect(`/eintraege/${id}?neu=1`);
}

export async function setInfluencerStatus(fd: FormData) {
  await requireUser();
  const id = Number(fd.get("id"));
  const status = str(fd, "status");
  if (!id || !INFLUENCER_STATUS.some((s) => s.id === status)) return;
  await query("update entries set status = $1 where id = $2 and type = 'influencer'", [status, id]);
  revalidatePath("/", "layout");
}

export async function setBrandStatus(fd: FormData) {
  await requireUser();
  const key = brandKey(str(fd, "brand", 80));
  const status = str(fd, "status");
  if (!key || !BRAND_STATUS.some((s) => s.id === status)) return;
  await query(
    `insert into brands (key, status, updated_at) values ($1,$2, now())
     on conflict (key) do update set status = excluded.status, updated_at = now()`,
    [key, status],
  );
  revalidatePath("/", "layout");
}

export async function deleteEntry(fd: FormData) {
  const user = await requireUser();
  const id = Number(fd.get("id"));
  await query("delete from entries where id = $1 and created_by = $2", [id, user.id]);
  revalidatePath("/", "layout");
  redirect("/eintraege");
}

// ---------- Talente ----------

const PLATFORM_COLUMNS: Record<string, [string, string]> = {
  tiktok_follower: ["tiktok", "follower"],
  tiktok_views: ["tiktok", "views"],
  instagram_follower: ["instagram", "follower"],
  instagram_reel_views: ["instagram", "reel_views"],
  youtube_follower: ["youtube", "follower"],
  youtube_shorts_views: ["youtube", "shorts_views"],
  snapchat_follower: ["snapchat", "follower"],
};

function parseCsv(text: string): string[][] {
  const delim = (text.split("\n")[0].match(/;/g)?.length ?? 0) > (text.split("\n")[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === delim) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

export async function importTalents(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const file = fd.get("csv");
  if (!(file instanceof File) || file.size === 0) return { error: "Bitte eine CSV-Datei auswählen." };
  if (file.size > 1024 * 1024) return { error: "Die Datei ist zu groß (max. 1 MB)." };
  const rows = parseCsv((await file.text()).replace(/^﻿/, ""));
  const header = (rows.shift() ?? []).map((h) => h.trim().toLowerCase());
  const iRoster = header.indexOf("roster");
  const iHandle = header.indexOf("handle");
  if (iRoster < 0 || iHandle < 0) return { error: "Die CSV braucht mindestens die Spalten „roster“ und „handle“." };

  let count = 0;
  for (const r of rows) {
    const roster = (r[iRoster] ?? "").trim().slice(0, 60);
    const h = handle((r[iHandle] ?? "").trim().slice(0, 80));
    if (!roster || !h) continue;
    const stats: Record<string, Record<string, string>> = {};
    header.forEach((col, i) => {
      const map = PLATFORM_COLUMNS[col];
      const v = (r[i] ?? "").trim();
      if (map && v && v !== "/") (stats[map[0]] ??= {})[map[1]] = v.slice(0, 20);
    });
    await query(
      `insert into talents (roster, handle, stats) values ($1,$2,$3::jsonb)
       on conflict (roster, handle) do update set stats = excluded.stats`,
      [roster, h, JSON.stringify(stats)],
    );
    count++;
  }
  revalidatePath("/talente");
  return count ? { ok: `${count} Talente importiert bzw. aktualisiert.` } : { error: "Keine gültigen Zeilen gefunden." };
}

export async function addTalent(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const roster = str(fd, "roster", 60);
  const h = handle(str(fd, "handle", 80));
  if (!roster || !h) return { error: "Bitte Roster und Handle angeben." };
  await query("insert into talents (roster, handle) values ($1,$2) on conflict do nothing", [roster, h]);
  revalidatePath("/talente");
  return { ok: `${h} hinzugefügt.` };
}
