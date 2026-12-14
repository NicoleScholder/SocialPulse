"use client";

import { useEffect, useRef } from "react";

// Modales Glas-Fenster auf Basis von <dialog>: Fokus-Falle, Esc und Hintergrund-Klick schließen.
export function GlassModal({
  open, onClose, children, labelledBy, variant = "modal",
}: { open: boolean; onClose: () => void; children: React.ReactNode; labelledBy?: string; variant?: "modal" | "sheet" }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={variant}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className={`glass glass-strong ${variant === "sheet" ? "sheet-panel" : "modal-panel"}`}>{children}</div>
    </dialog>
  );
}
