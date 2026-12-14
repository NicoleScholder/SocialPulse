"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { GlassModal } from "@/components/GlassModal";

// Mobil: Tippen aufs Profil öffnet ein Sheet mit Punkten, Rangliste, Darstellung und Profilwechsel.
export function MobileSheet({ trigger, children }: { trigger: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn plain" style={{ padding: 0, gap: 6, minHeight: 36 }} onClick={() => setOpen(true)} aria-label="Dein Puls öffnen">
        {trigger}
      </button>
      <GlassModal open={open} onClose={() => setOpen(false)} variant="sheet" labelledBy="pulse-sheet-title">
        <div className="grabber" aria-hidden="true" />
        <div className="sheet-head">
          <h2 id="pulse-sheet-title">Dein Puls</h2>
          <button type="button" className="btn sm icon-only" onClick={() => setOpen(false)} aria-label="Schließen">
            <X size={16} strokeWidth={2.25} aria-hidden="true" />
          </button>
        </div>
        {children}
      </GlassModal>
    </>
  );
}
