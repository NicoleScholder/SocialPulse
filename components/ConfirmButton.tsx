"use client";

import { useId, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { GlassModal } from "./GlassModal";

// Löschen mit Rückfrage im iOS-Alert-Stil statt window.confirm.
// Bestätigt man, wird das umgebende Formular abgeschickt.
export function ConfirmButton({
  children, message, title = "Wirklich löschen?", confirmLabel = "Löschen", className,
}: { children: React.ReactNode; message: string; title?: string; confirmLabel?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const id = useId();
  return (
    <>
      <button ref={btn} type="button" className={className} onClick={() => setOpen(true)}>{children}</button>
      <GlassModal open={open} onClose={() => setOpen(false)} labelledBy={id}>
        <span className="modal-ico"><Trash2 size={24} strokeWidth={1.75} aria-hidden="true" /></span>
        <h3 id={id}>{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn lg" onClick={() => setOpen(false)} autoFocus>Abbrechen</button>
          <button type="button" className="btn lg danger" onClick={() => { setOpen(false); btn.current?.form?.requestSubmit(); }}>{confirmLabel}</button>
        </div>
      </GlassModal>
    </>
  );
}
