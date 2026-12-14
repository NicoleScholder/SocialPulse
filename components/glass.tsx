import Link from "next/link";
import type { LucideIcon } from "lucide-react";

// Wiederverwendbare Bausteine des Liquid-Glass-Systems.
// Alle sind Server-Komponenten-tauglich; Interaktives liegt in GlassModal / ThemeSwitch.

type Tag = "div" | "section" | "article" | "form" | "aside";

type GlassCardProps = {
  as?: Tag;
  compact?: boolean;
  lift?: boolean;
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  action?: React.FormHTMLAttributes<HTMLFormElement>["action"];
};

export function GlassCard({ as: As = "div", className = "", compact, lift, children, ...rest }: GlassCardProps) {
  const cls = ["glass", "card", compact && "compact", lift && "lift", className].filter(Boolean).join(" ");
  const Comp = As as React.ElementType;
  return <Comp className={cls} {...rest}>{children}</Comp>;
}

export function CardHead({ title, icon: Icon, sub, children }: { title: string; icon?: LucideIcon; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="card-head">
      <div>
        <h2>{Icon && <Icon size={18} strokeWidth={1.75} className="icon faint" aria-hidden="true" />}{title}</h2>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {children}
    </div>
  );
}

type Variant = "primary" | "secondary" | "tinted" | "plain" | "danger" | "blue";
type Size = "sm" | "md" | "lg";

function btnClass(variant: Variant, size: Size, block?: boolean, iconOnly?: boolean, extra?: string) {
  return ["btn", variant !== "secondary" && variant, size !== "md" && size, block && "block", iconOnly && "icon-only", extra].filter(Boolean).join(" ");
}

export function GlassButton({
  href, variant = "secondary", size = "md", block, icon: Icon, iconOnly, className, children, ...rest
}: {
  href?: string; variant?: Variant; size?: Size; block?: boolean; icon?: LucideIcon; iconOnly?: boolean; className?: string; children?: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = btnClass(variant, size, block, iconOnly, className);
  const iconEl = Icon ? <Icon size={size === "lg" ? 20 : 17} strokeWidth={2} className="icon" aria-hidden="true" /> : null;
  if (href) {
    return <Link href={href} className={cls} aria-label={rest["aria-label"]}>{iconEl}{children}</Link>;
  }
  return <button className={cls} {...rest}>{iconEl}{children}</button>;
}

export function GlassInput({ label, hint, className, ...rest }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={["field", className].filter(Boolean).join(" ")}>
      <span>{label}{hint && <span className="hint"> · {hint}</span>}</span>
      <input {...rest} />
    </label>
  );
}

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="empty">
      <span className="empty-ico"><Icon size={24} strokeWidth={1.5} aria-hidden="true" /></span>
      <b>{title}</b>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function PageHead({ eyebrow, title, lead, children }: { eyebrow?: React.ReactNode; title: React.ReactNode; lead?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {children}
    </header>
  );
}

// Farbverlauf-Avatar: Farbton leitet sich stabil aus dem Namen ab (warme Palette).
export function Avatar({ name, size }: { name: string; size?: "lg" }) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  const hue = [12, 24, 34, 198, 212, 280, 340][h % 7];
  return (
    <span className={`avatar ${size ?? ""}`} style={{ "--h": hue } as React.CSSProperties} aria-hidden="true">
      {name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
}
