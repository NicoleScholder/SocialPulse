// Jeder Seitenwechsel blendet weich mit Blur und Feder-Kurve ein (siehe .page in globals.css).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page">{children}</div>;
}
