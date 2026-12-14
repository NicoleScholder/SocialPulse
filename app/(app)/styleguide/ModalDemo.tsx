"use client";

import { useState } from "react";
import { Layers } from "lucide-react";
import { GlassModal } from "@/components/GlassModal";

export function ModalDemo() {
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  return (
    <div className="sg-row">
      <button type="button" className="btn" onClick={() => setOpen(true)}>Modal öffnen</button>
      <button type="button" className="btn" onClick={() => setSheet(true)}>Sheet öffnen</button>
      <GlassModal open={open} onClose={() => setOpen(false)} labelledBy="demo-modal">
        <span className="modal-ico" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}><Layers size={24} strokeWidth={1.75} aria-hidden="true" /></span>
        <h3 id="demo-modal">GlassModal</h3>
        <p>Blendet weich mit Blur ein. Esc oder ein Klick daneben schließt.</p>
        <div className="modal-actions">
          <button type="button" className="btn lg" onClick={() => setOpen(false)}>Abbrechen</button>
          <button type="button" className="btn lg primary" onClick={() => setOpen(false)}>OK</button>
        </div>
      </GlassModal>
      <GlassModal open={sheet} onClose={() => setSheet(false)} variant="sheet" labelledBy="demo-sheet">
        <div className="grabber" aria-hidden="true" />
        <h2 id="demo-sheet" style={{ marginBottom: 8 }}>Sheet</h2>
        <p className="muted">Mobil gleitet es von unten herein – wie unter iOS.</p>
        <button type="button" className="btn primary lg block" style={{ marginTop: 24 }} onClick={() => setSheet(false)}>Fertig</button>
      </GlassModal>
    </div>
  );
}
