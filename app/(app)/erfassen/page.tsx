import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { aiEnabled } from "@/lib/ai";
import { ENTRY_TYPE_IDS, type EntryType } from "@/lib/constants";
import { PageHead } from "@/components/glass";
import { EntryForm } from "./EntryForm";

export default async function CapturePage({ searchParams }: { searchParams: Promise<{ typ?: string }> }) {
  const user = await requireUser();
  const { typ } = await searchParams;
  const initialType: EntryType = ENTRY_TYPE_IDS.includes(typ as EntryType)
    ? (typ as EntryType)
    : user.team === "partnerships" ? "collab" : "trend";
  const talents = await query<{ id: number; handle: string; roster: string }>(
    "select id, handle, roster from talents order by lower(handle)",
  );
  return (
    <>
      <PageHead
        title="Fund erfassen"
        lead="Screenshot rein, KI füllt vor, kurz prüfen, speichern – fertig. Jeder Fund bringt Punkte."
      />
      <EntryForm initialType={initialType} talents={talents} aiOn={aiEnabled()} />
    </>
  );
}
