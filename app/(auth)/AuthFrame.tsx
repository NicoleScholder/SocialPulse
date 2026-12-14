import { Lock } from "lucide-react";
import { Logo } from "@/components/Logo";

export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth">
      <section className="auth-hero">
        <Logo size={40} />
        <h1>
          Der Puls von Social Media. <span className="grad">Für das ganze Team.</span>
        </h1>
        <p>Trends, Influencer und Marken-Kooperationen gemeinsam erfassen und auf einen Blick sehen.</p>
        <p className="foot"><Lock size={13} strokeWidth={2} aria-hidden="true" /> LABS MGMT · intern</p>
      </section>
      <section className="glass glass-strong auth-panel">{children}</section>
    </main>
  );
}
