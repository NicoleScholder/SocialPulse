import "server-only";
import { query, one } from "./db";
import { PLATFORM_IDS, ENTRY_TYPE_IDS } from "./constants";

// Muss zu brandKey() in app/actions.ts passen.
const BRAND_KEY_SQL = `lower(regexp_replace(trim(e.data->>'brand'), '\\s+', ' ', 'g'))`;
const PLATFORM_FILTER = `($1::text is null or e.platforms @> jsonb_build_array($1::text))`;

export function cleanPlatform(p: string | undefined) {
  return p && PLATFORM_IDS.includes(p as never) ? p : null;
}

export type EntryRow = {
  id: number;
  type: string;
  title: string;
  platforms: string[];
  data: Record<string, string>;
  link: string | null;
  notes: string | null;
  status: string | null;
  heat: number | null;
  ai_filled: boolean;
  has_shot: boolean;
  author: string;
  created_by: number;
  created_at: Date;
  talents: string[] | null;
};

const ENTRY_COLS = `e.id, e.type, e.title, e.platforms, e.data, e.link, e.notes, e.status, e.heat, e.ai_filled,
  (e.screenshot is not null) as has_shot, u.name as author, e.created_by, e.created_at,
  (select json_agg(t.handle order by t.handle) from entry_talents et join talents t on t.id = et.talent_id where et.entry_id = e.id) as talents`;

export async function artistData(platform: string | null) {
  const [kpis] = await query<{ trends7: number; influencers7: number; in_talks: number; active_today: number }>(
    `select
       count(*) filter (where e.type = 'trend' and e.created_at > now() - interval '7 days')::int as trends7,
       count(*) filter (where e.type = 'influencer' and e.created_at > now() - interval '7 days')::int as influencers7,
       count(*) filter (where e.type = 'influencer' and e.status = 'im_gespraech')::int as in_talks,
       count(distinct e.created_by) filter (where (e.created_at at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date)::int as active_today
     from entries e where ${PLATFORM_FILTER}`,
    [platform],
  );
  const hotTrends = await query<EntryRow>(
    `select ${ENTRY_COLS} from entries e join users u on u.id = e.created_by
      where e.type = 'trend' and e.created_at > now() - interval '7 days' and ${PLATFORM_FILTER}
      order by e.heat desc nulls last, e.created_at desc limit 9`,
    [platform],
  );
  const formatMix = await query<{ label: string; n: number }>(
    `select coalesce(e.data->>'format', 'Sonstiges') as label, count(*)::int as n from entries e
      where e.type = 'trend' and e.created_at > now() - interval '30 days' and ${PLATFORM_FILTER}
      group by 1 order by n desc`,
    [platform],
  );
  const radar = await query<EntryRow>(
    `select ${ENTRY_COLS} from entries e join users u on u.id = e.created_by
      where e.type = 'influencer' and ${PLATFORM_FILTER}
      order by e.created_at desc limit 80`,
    [platform],
  );
  return { kpis, hotTrends, formatMix, radar };
}

export type BrandRow = {
  key: string;
  brand: string;
  n30: number;
  n7: number;
  platforms: string[];
  creators: string[];
  branche: string | null;
  last_seen: Date;
  first_seen: Date;
  status: string;
};

export async function partnershipsData(platform: string | null) {
  const brands = await query<BrandRow>(
    `with c as (
       select ${BRAND_KEY_SQL} as key, e.* from entries e
        where e.type = 'collab' and coalesce(e.data->>'brand','') <> '' and ${PLATFORM_FILTER}
     )
     select c.key,
            max(c.data->>'brand') as brand,
            count(*) filter (where c.created_at > now() - interval '30 days')::int as n30,
            count(*) filter (where c.created_at > now() - interval '7 days')::int as n7,
            (select json_agg(distinct p) from c c2, jsonb_array_elements_text(c2.platforms) p where c2.key = c.key) as platforms,
            json_agg(distinct c.data->>'creator') filter (where coalesce(c.data->>'creator','') <> '') as creators,
            max(nullif(c.data->>'branche','')) as branche,
            max(c.created_at) as last_seen,
            min(c.created_at) as first_seen,
            coalesce(max(b.status), 'neu') as status
       from c left join brands b on b.key = c.key
      group by c.key
      order by n30 desc, last_seen desc`,
    [platform],
  );
  const active = brands.filter((b) => b.n30 > 0);
  const weekAgo = Date.now() - 7 * 86400000;
  const kpis = {
    brands30: active.length,
    collabs7: brands.reduce((s, b) => s + b.n7, 0),
    newBrands7: brands.filter((b) => new Date(b.first_seen).getTime() > weekAgo).length,
    inTalks: brands.filter((b) => b.status === "im_gespraech").length,
  };
  const latest = await query<EntryRow>(
    `select ${ENTRY_COLS} from entries e join users u on u.id = e.created_by
      where e.type = 'collab' and ${PLATFORM_FILTER} order by e.created_at desc limit 8`,
    [platform],
  );
  const branchen = await query<{ label: string; n: number }>(
    `select coalesce(nullif(e.data->>'branche',''), 'Ohne Angabe') as label, count(*)::int as n from entries e
      where e.type = 'collab' and e.created_at > now() - interval '30 days' and ${PLATFORM_FILTER}
      group by 1 order by n desc limit 8`,
    [platform],
  );
  return { kpis, brands, latest, branchen };
}

export async function listEntries(opts: { q?: string; type?: string; platform: string | null; mine?: number }) {
  const type = opts.type && ENTRY_TYPE_IDS.includes(opts.type as never) ? opts.type : null;
  const q = opts.q?.trim() ? `%${opts.q.trim().toLowerCase()}%` : null;
  return query<EntryRow>(
    `select ${ENTRY_COLS} from entries e join users u on u.id = e.created_by
      where ${PLATFORM_FILTER}
        and ($2::text is null or e.type = $2)
        and ($3::text is null or lower(e.title || ' ' || coalesce(e.notes,'') || ' ' || e.data::text) like $3)
        and ($4::int is null or e.created_by = $4)
      order by e.created_at desc limit 150`,
    [opts.platform, type, q, opts.mine ?? null],
  );
}

export async function getEntry(id: number) {
  return one<EntryRow>(
    `select ${ENTRY_COLS} from entries e join users u on u.id = e.created_by where e.id = $1`,
    [id],
  );
}

export type TalentRow = { id: number; roster: string; handle: string; stats: Record<string, Record<string, string>>; trends: string[] | null };

export async function listTalents() {
  return query<TalentRow>(
    `select t.id, t.roster, t.handle, t.stats,
            (select json_agg(e.title order by e.created_at desc) from entry_talents et join entries e on e.id = et.entry_id
              where et.talent_id = t.id and e.created_at > now() - interval '30 days') as trends
       from talents t order by t.roster, lower(t.handle)`,
  );
}
