// Kleine Helfer für den Seitenkopf: Datum und Tageszeit-Gruß (Zeitzone Berlin).
export function todayLabel() {
  return new Date().toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "numeric", month: "long" });
}

export function greeting(name: string) {
  const h = Number(new Date().toLocaleString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", hour12: false }));
  const first = name.split(" ")[0];
  if (h < 11) return `Guten Morgen, ${first}`;
  if (h < 18) return `Hallo ${first}`;
  return `Guten Abend, ${first}`;
}
