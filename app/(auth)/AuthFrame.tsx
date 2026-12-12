import { Logo } from "@/components/Logo";

export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-art">
        <Logo size={44} />
        <div>
          <h1>
            Der Puls von Social Media – <em>für das ganze Team.</em>
          </h1>
          <p style={{ marginTop: 16, maxWidth: 440, opacity: 0.85 }}>
            Trends, Influencer und Marken-Kooperationen gemeinsam erfassen und auf einen Blick sehen.
          </p>
        </div>
        <p className="small" style={{ opacity: 0.6 }}>LABS MGMT · intern</p>
      </div>
      <div className="auth-form">{children}</div>
    </div>
  );
}
