import Link from "next/link";
import { Flame, LogOut, Plus } from "lucide-react";
import { requireUser, type User } from "@/lib/auth";
import { myStats, weeklyLeaderboard } from "@/lib/game";
import { switchProfile } from "@/app/actions";
import { TEAMS, label } from "@/lib/constants";
import { Logo } from "@/components/Logo";
import { Avatar } from "@/components/glass";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { NavLinks, TabBar } from "./NavLinks";
import { MobileSheet } from "./MobileSheet";

const DAILY_GOAL = 3;

type Stats = Awaited<ReturnType<typeof myStats>>;
type Leaders = Awaited<ReturnType<typeof weeklyLeaderboard>>;

// Tagesziel als Ring im Stil der Aktivitätsringe.
function GoalRing({ today, gid }: { today: number; gid: string }) {
  const r = 30;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, today / DAILY_GOAL);
  return (
    <div className="ring" role="img" aria-label={`Tagesziel: ${today} von ${DAILY_GOAL} Funden`}>
      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
        <defs>
          <linearGradient id={`ring-${gid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent-2)" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <circle className="ring-track" cx="36" cy="36" r={r} fill="none" strokeWidth="8" />
        {pct > 0 && (
          <circle className="ring-val" stroke={`url(#ring-${gid})`} cx="36" cy="36" r={r} fill="none" strokeWidth="8"
            strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)} style={{ "--circ": circ } as React.CSSProperties} />
        )}
      </svg>
      <div className="ring-label"><div><b>{Math.min(today, 99)}</b><span>von {DAILY_GOAL}</span></div></div>
    </div>
  );
}

function PulsePanel({ user, stats, leaders, gid }: { user: User; stats: Stats; leaders: Leaders; gid: string }) {
  return (
    <div className="pulse">
      <div>
        <div className="section-label">Deine Woche</div>
        <div className="tile pulse-week">
          <GoalRing today={stats.today} gid={gid} />
          <div className="pulse-score">
            <span className="big">{stats.week}</span>
            <span className="small muted">Punkte</span>
            <span className="streak" title="Tage in Folge mit mindestens einem Fund">
              <Flame size={13} strokeWidth={2.25} aria-hidden="true" /> {stats.streak} {stats.streak === 1 ? "Tag" : "Tage"}
            </span>
          </div>
        </div>
        <p className="goal-text" style={{ marginTop: 8 }}>
          {stats.today >= DAILY_GOAL ? "Tagesziel geschafft. Stark!" : `Noch ${DAILY_GOAL - stats.today} ${DAILY_GOAL - stats.today === 1 ? "Fund" : "Funde"} bis zum Tagesziel.`}
        </p>
      </div>

      <div>
        <div className="section-label">Rangliste dieser Woche</div>
        <ol className="leader">
          {leaders.map((l, i) => (
            <li key={l.id} className={l.id === user.id ? "me" : ""}>
              <span className={`rank ${l.points > 0 && i < 3 ? `r${i + 1}` : ""}`}>{l.points > 0 ? i + 1 : "·"}</span>
              <span>{l.name.split(" ")[0]}</span>
              <span className="pts">{l.points}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function MeRow({ user }: { user: User }) {
  return (
    <div className="me-row tile">
      <Avatar name={user.name} />
      <div className="who">
        <b>{user.name}</b>
        <span className="micro muted">{label(TEAMS, user.team)}</span>
      </div>
      <form action={switchProfile}>
        <button className="btn sm icon-only plain" aria-label="Nicht du? Profil wechseln" title="Nicht du? Profil wechseln">
          <LogOut size={16} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [stats, leaders] = await Promise.all([myStats(user.id), weeklyLeaderboard(5)]);

  return (
    <>
      {/* Mobil: Kopfzeile */}
      <header className="topbar glass glass-strong">
        <Link href="/" aria-label="Zur Übersicht"><Logo size={26} /></Link>
        <MobileSheet
          trigger={
            <>
              <span className="pill-stat accent"><Flame size={14} strokeWidth={2.25} aria-hidden="true" />{stats.streak}</span>
              <span className="pill-stat">{stats.week} P</span>
              <Avatar name={user.name} />
            </>
          }
        >
          <div className="stack">
            <PulsePanel user={user} stats={stats} leaders={leaders} gid="sheet" />
            <div>
              <div className="section-label">Darstellung</div>
              <ThemeSwitch />
            </div>
            <MeRow user={user} />
          </div>
        </MobileSheet>
      </header>

      <div className="shell">
        <aside className="sidebar glass">
          <Link href="/" aria-label="Zur Übersicht"><Logo size={30} /></Link>
          <Link href="/erfassen" className="btn primary lg block">
            <Plus size={20} strokeWidth={2.25} aria-hidden="true" /> Fund erfassen
          </Link>
          <NavLinks />
          <PulsePanel user={user} stats={stats} leaders={leaders} gid="side" />
          <div className="stack" style={{ marginTop: "auto", gap: 12 }}>
            <ThemeSwitch />
            <MeRow user={user} />
          </div>
        </aside>
        <main className="main" id="inhalt">{children}</main>
      </div>

      <TabBar />
    </>
  );
}
