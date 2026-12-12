# SocialPulse

Interne Web-App für das Team von LABS MGMT: Trends, Influencer und Marken-Kooperationen gemeinsam erfassen und auf einen Blick sehen.

- **Artist Management:** heißeste Trends der Woche, Trend-Formate, Influencer-Radar (Beobachten → Ansprechen → Im Gespräch)
- **Partnerships:** Marken-Radar (wer kooperiert gerade, wie oft, auf welchen Plattformen), Akquise-Status je Marke
- **Erfassen:** Screenshot reinziehen oder mit ⌘V einfügen, KI füllt die Felder vor, prüfen, speichern
- **Gamification:** Punkte pro Fund, Tages-Streak, Tagesziel, Wochen-Rangliste
- **Unsere Talente:** Liste der eigenen Talente (CSV-Import), Trends lassen sich ihnen zuordnen

Mehr zum Hintergrund: [docs/BRIEF.md](docs/BRIEF.md)

## Online stellen mit Railway

1. Auf [railway.app](https://railway.app) **New Project → Deploy from GitHub repo → SocialPulse** wählen.
2. Im Projekt **+ New → Database → PostgreSQL** hinzufügen.
3. Den App-Service (SocialPulse) öffnen, dann **Variables** und diese Werte eintragen:

   | Variable | Wert |
   |---|---|
   | `DATABASE_URL` | über **Add Reference** die `DATABASE_URL` der Postgres-Datenbank wählen |
   | `SESSION_SECRET` | ein langer Zufallstext (mind. 32 Zeichen) |
   | `INVITE_CODE` | ein Einladungscode, den du ans Team gibst |
   | `ANTHROPIC_API_KEY` | Schlüssel von console.anthropic.com (optional, ohne Schlüssel ist die KI aus) |
   | `AI_DAILY_LIMIT` | `30` (KI-Analysen pro Person und Tag) |

4. Unter **Settings → Networking → Generate Domain** eine Web-Adresse erzeugen.
5. Die Adresse öffnen, mit dem Einladungscode ein Konto anlegen, unter **Unsere Talente** die Talente-Liste als CSV importieren.

Die Datenbank-Tabellen legt die App beim ersten Start selbst an. Jede Änderung im GitHub-Repo wird automatisch neu ausgerollt.

**Kostenbremse KI:** Zusätzlich zum Tageslimit in der App das Monatslimit im Anthropic-Konto setzen (Settings → Limits). Fällt die KI aus oder ist das Limit erreicht, funktioniert das normale Formular weiter.

## Lokal starten (für Entwicklung)

```bash
npm install
cp .env.example .env.local   # INVITE_CODE setzen, SEED_DEMO=1 für erfundene Demo-Daten
npm run dev
```

Ohne `DATABASE_URL` nutzt die App eine eingebaute Test-Datenbank im Ordner `.data/` (wird nicht hochgeladen).
Mit `SEED_DEMO=1` werden erfundene Demo-Daten angelegt. Den Demo-Login findest du in `lib/seed-demo.ts`.

## Datenschutz

- Keine Schlüssel oder `.env`-Dateien im Repo, alles liegt in den Railway-Variablen.
- Keine echten Personendaten im Repo. Die Talente-Liste wird nur in der Live-Datenbank importiert.
- Entwicklung und Tests laufen ausschließlich mit erfundenen Daten.

## Technik

Next.js 16 (App Router, Server Actions) · Postgres (`postgres`, lokal PGlite) · Login mit E-Mail und Passwort (bcrypt, signiertes Cookie) · Claude API für die Screenshot-Auswertung.
