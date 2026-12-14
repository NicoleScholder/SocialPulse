// Lebendiger Hintergrund: weiche Licht-Orbs in den Markenfarben, die langsam driften.
// Reine CSS-Verläufe ohne filter: blur – schont die Grafikkarte.
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <span className="orb orb-1" />
      <span className="orb orb-2" />
      <span className="orb orb-3" />
      <span className="orb orb-4" />
    </div>
  );
}
