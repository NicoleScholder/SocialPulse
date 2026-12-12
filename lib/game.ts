import "server-only";
import { query } from "./db";
import { POINTS_PER_ENTRY, POINTS_SCREENSHOT_BONUS } from "./constants";

const TZ = "Europe/Berlin";
const POINTS_SQL = `(${POINTS_PER_ENTRY} + case when e.screenshot is not null then ${POINTS_SCREENSHOT_BONUS} else 0 end)`;
const WEEK_START = `date_trunc('week', now() at time zone '${TZ}')`;

export type LeaderRow = { id: number; name: string; points: number; entries: number };

export async function weeklyLeaderboard(limit = 10): Promise<LeaderRow[]> {
  return query<LeaderRow>(
    `select u.id, u.name, coalesce(sum(${POINTS_SQL}), 0)::int as points, count(e.id)::int as entries
       from users u
       left join entries e on e.created_by = u.id and (e.created_at at time zone '${TZ}') >= ${WEEK_START}
      group by u.id, u.name
      order by points desc, u.name asc
      limit $1`,
    [limit],
  );
}

function berlinDay(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // YYYY-MM-DD
}

export async function myStats(userId: number) {
  const [totals] = await query<{ total: number; week: number; today: number }>(
    `select coalesce(sum(${POINTS_SQL}), 0)::int as total,
            coalesce(sum(case when (e.created_at at time zone '${TZ}') >= ${WEEK_START} then ${POINTS_SQL} else 0 end), 0)::int as week,
            count(*) filter (where (e.created_at at time zone '${TZ}')::date = (now() at time zone '${TZ}')::date)::int as today
       from entries e where e.created_by = $1`,
    [userId],
  );
  const days = await query<{ day: string }>(
    `select distinct to_char(e.created_at at time zone '${TZ}', 'YYYY-MM-DD') as day
       from entries e where e.created_by = $1 and e.created_at > now() - interval '120 days'
      order by day desc`,
    [userId],
  );
  const set = new Set(days.map((d) => d.day));
  let streak = 0;
  const cursor = new Date();
  // Streak zählt, wenn heute ODER gestern etwas erfasst wurde.
  if (!set.has(berlinDay(cursor))) cursor.setTime(cursor.getTime() - 86400000);
  while (set.has(berlinDay(cursor))) {
    streak++;
    cursor.setTime(cursor.getTime() - 86400000);
  }
  return { total: totals?.total ?? 0, week: totals?.week ?? 0, today: totals?.today ?? 0, streak };
}
