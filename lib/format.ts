const rtf = new Intl.RelativeTimeFormat("de", { numeric: "auto" });

export function ago(d: Date | string) {
  const diff = (new Date(d).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 60) return "gerade eben";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
  return new Date(d).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" });
}

export function dateTime(d: Date | string) {
  return new Date(d).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "medium", timeStyle: "short" });
}
