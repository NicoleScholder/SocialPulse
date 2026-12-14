// SocialPulse-Logo: greift die Linien von LABS MGMT auf – dazwischen schlägt der Puls.
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={(size * 40) / 56} viewBox="0 0 56 40" className={className} aria-hidden="true">
      <rect x="0" y="0" width="56" height="4.5" rx="2.25" fill="var(--logo-lines, #85582F)" />
      <rect x="0" y="35.5" width="56" height="4.5" rx="2.25" fill="var(--logo-lines, #85582F)" />
      <polyline
        points="0,20 17,20 22,8 28,32 33,13 37,20 56,20"
        fill="none"
        stroke="var(--pulse, #E8833A)"
        strokeWidth="4.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="logo" aria-label="SocialPulse">
      <LogoMark size={size} />
      <span className="logo-word" aria-hidden="true">
        SOCIAL<b>PULSE</b>
      </span>
    </span>
  );
}
