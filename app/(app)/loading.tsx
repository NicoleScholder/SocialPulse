// Skeleton mit Shimmer statt Spinner, während eine Seite lädt.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Lädt …">
      <div style={{ marginBottom: 32 }}>
        <div className="skel" style={{ width: 140, height: 14, marginBottom: 12 }} />
        <div className="skel" style={{ width: "min(420px, 80%)", height: 38, borderRadius: 12 }} />
      </div>
      <div className="grid kpis">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="glass card kpi">
            <div className="skel" style={{ width: "60%", height: 12 }} />
            <div className="skel" style={{ width: 64, height: 40, marginTop: "auto", borderRadius: 10 }} />
          </div>
        ))}
      </div>
      <div className="grid two">
        <div className="glass card">
          <div className="skel" style={{ width: 180, height: 18, marginBottom: 20 }} />
          <div className="trend-grid">
            {[0, 1, 2].map((i) => <div key={i} className="skel" style={{ height: 180, borderRadius: 16 }} />)}
          </div>
        </div>
        <div className="glass card">
          <div className="skel" style={{ width: 140, height: 18, marginBottom: 20 }} />
          {[90, 70, 55, 40].map((w) => <div key={w} className="skel" style={{ width: `${w}%`, height: 8, marginBottom: 22, borderRadius: 99 }} />)}
        </div>
      </div>
    </div>
  );
}
