"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

const OPTIONS = [
  { id: "system", label: "Automatisch", Icon: Monitor },
  { id: "light", label: "Hell", Icon: Sun },
  { id: "dark", label: "Dunkel", Icon: Moon },
] as const;
type Choice = (typeof OPTIONS)[number]["id"];

declare global {
  interface Window { __spApplyTheme?: () => void }
}

// Segmented Control für Hell / Dunkel / Automatisch (folgt dem System).
export function ThemeSwitch() {
  const [choice, setChoice] = useState<Choice>("system");

  useEffect(() => {
    const saved = localStorage.getItem("sp-theme") as Choice | null;
    if (saved) setChoice(saved);
  }, []);

  const pick = (c: Choice) => {
    setChoice(c);
    localStorage.setItem("sp-theme", c);
    window.__spApplyTheme?.();
  };

  const i = OPTIONS.findIndex((o) => o.id === choice);
  return (
    <div className="segmented" role="radiogroup" aria-label="Darstellung" style={{ "--n": 3, "--i": i } as React.CSSProperties}>
      <span className="seg-thumb" aria-hidden="true" />
      {OPTIONS.map(({ id, label, Icon }) => (
        <button key={id} type="button" role="radio" aria-checked={choice === id} aria-label={label} title={label}
          className={choice === id ? "on" : ""} onClick={() => pick(id)}>
          <Icon size={15} strokeWidth={1.75} className="icon" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
