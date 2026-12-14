"use client";

import { useTransition } from "react";

// Pop-up-Button im iOS-Stil, der beim Ändern sofort speichert.
export function StatusSelect({
  action, hidden, value, options, ariaLabel,
}: {
  action: (fd: FormData) => Promise<void>;
  hidden: Record<string, string | number>;
  value: string;
  options: readonly { id: string; label: string }[];
  ariaLabel: string;
}) {
  const [pending, start] = useTransition();
  return (
    <select
      className="pop-select"
      aria-label={ariaLabel}
      defaultValue={value}
      disabled={pending}
      onChange={(e) => {
        const fd = new FormData();
        for (const [k, v] of Object.entries(hidden)) fd.set(k, String(v));
        fd.set("status", e.target.value);
        start(() => action(fd));
      }}
    >
      {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
    </select>
  );
}
