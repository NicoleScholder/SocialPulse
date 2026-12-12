# SocialPulse – Build-Brief V1 (freigegeben am 12.12.2026)

## 1. Problem und Nutzer
- **Nutzer:** das 10-köpfige Team von LABS MGMT.
  - **Artist Management:** Trends und Influencer, um neue Talente zu finden und eigene Talente strategisch zu beraten.
  - **Partnerships:** welche Marken gerade Influencer buchen, also Budget haben, als Grundlage für die Akquise.
- **Problem:** Die tägliche Social-Media-Flut ist manuell nicht zu bewältigen. Trends werden zu spät erkannt, Recherche versandet, Entscheidungen fallen auf Basis von Halbwissen.
- **Heute:** Jede Person screent für sich am Handy, es gibt keinen gemeinsamen Ort. *(Annahme)*

## 2. Evidenz
Belegt sind bisher nur die Erfahrung aus dem Team und der Steckbrief. Unbestätigte Annahmen: Die Informationsflut wird als Problem empfunden, Wissen geht verloren, und sichtbare Kooperationen liefern verwertbare Akquise-Leads.

## 3. Riskanteste Annahme
**„Das Team trägt freiwillig und regelmäßig Funde ein.“**

- **Test:** ein 2-wöchiger Pilot mit 4–6 Personen aus beiden Teams. Gemessen werden Einträge pro Person und Woche, aktive Tage und die Zeit pro Eintrag, dazu ein Abschluss-Interview.
- ✅ **Weitermachen:** Mindestens 60 % tragen ab Woche 2 ohne Erinnerung 3 oder mehr Funde pro Woche ein, und mindestens die Hälfte nennt einen konkreten Nutzen.
- 🔄 **Ändern:** Der Nutzen wird gesehen, aber es wird kaum eingetragen. Dann muss die Erfassung einfacher werden.
- ❌ **Verwerfen:** Es wird kaum eingetragen, und niemand sieht einen klaren Nutzen.

## 4. Lösung (MVP)
- **Kein Login** (Änderung 12.12.): Beim ersten Besuch wählt man seinen Namen, ohne Passwort. Wer den Link hat, hat Zugriff. KI-Tageslimit zusätzlich fürs ganze Team. Erfassen von **Trend / Influencer / Kooperation** mit Screenshot und KI-Vorausfüllung. Das Formular funktioniert auch ohne KI.
- Plattformen: Instagram, TikTok, YouTube, Snapchat (Mehrfachauswahl, überall filterbar).
- Dashboard Artist Management, Dashboard Partnerships, Suche über alle Funde.
- Leichte Gamification: Punkte, Streak, Tagesziel, Wochen-Rangliste.
- „Unsere Talente“ als Unterkategorie (LABS MGMT und Silk & Butter), Trends zuordenbar.

## 5. Rahmenbedingungen
V1 an einem Tag · **Desktop zuerst**, Handy funktioniert · Hosting kostenlos bzw. günstig auf Railway · KI höchstens 20 € pro Monat · Einsteiger-Level: Claude baut, das Team testet.

## 6. Technik
Next.js + Postgres auf Railway, automatisch aus GitHub ausgerollt. Claude API für die Screenshot-Auswertung.

## 7. Daten und Sicherheit
- Gespeichert werden Team-Logins, Einträge mit öffentlichen Creator-Handles, Marken, Notizen und Screenshots, sowie die Talente-Liste.
- Keine Schlüssel und keine echten Personendaten im Repo. Entwicklung und Tests nur mit erfundenen Daten.
- KI: Tageslimit pro Person in der App plus Monatslimit im Anthropic-Konto. Fallback ist das manuelle Formular.
- Nutzertest: Einwilligung einholen, nur Nötiges erfassen, Daten nach dem Kurs löschen. Freigabe für echte Daten im Pilot liegt vor.

## 8. Nicht in V1
Automatisches Social-Media-Screening oder Scraping · echte Statistiken über Plattform-Schnittstellen · eigene Rollen für Influencer und C-Level · native Apps, Push, Slack/CRM · starke Gamification (Levels, Abzeichen) · mehrere Sprachen.

## 10. Definition of Done
- [x] Profilwahl ohne Passwort (Login bewusst weggelassen)
- [x] Erfassen aller drei Typen in unter 1 Minute, mit Screenshot (Drag & Drop, ⌘V)
- [x] KI-Vorausfüllung vorbereitet, manuell geht es immer (live erst mit API-Schlüssel testbar)
- [x] Beide Dashboards mit Plattform-Filter
- [x] Punkte, Streak, Tagesziel, Wochen-Rangliste
- [ ] Online unter fester Adresse (Railway-Einrichtung durch das Team)
- [x] Haupt-Ablauf und Fehlerfälle getestet
- [x] Erfundene Demo-Daten, keine Schlüssel im Repo
- [x] Kurzanleitung (README) und Nutzertest-Skript
