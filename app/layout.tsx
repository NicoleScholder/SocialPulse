import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Backdrop } from "@/components/Backdrop";
import { Specular } from "@/components/Specular";
import "./globals.css";

// SF Pro kommt über den System-Font-Stack, Inter nur als Rückfall außerhalb von Apple-Geräten.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "SocialPulse · LABS MGMT",
  description: "Trends, Influencer und Kooperationen auf einen Blick – für das Team von LABS MGMT.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0807" },
    { media: "(prefers-color-scheme: light)", color: "#f3eee8" },
  ],
  viewportFit: "cover",
};

// Setzt Hell/Dunkel vor dem ersten Zeichnen – kein Aufblitzen.
// „system“ (Standard) folgt prefers-color-scheme, sonst die Wahl aus dem Umschalter.
const THEME_SCRIPT = `(function(){try{var k='sp-theme',d=document.documentElement,m=window.matchMedia('(prefers-color-scheme: light)');function a(){var c=localStorage.getItem(k)||'system';d.dataset.theme=c==='system'?(m.matches?'light':'dark'):c;}a();m.addEventListener('change',a);window.__spApplyTheme=a;}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={inter.variable} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Backdrop />
        <Specular />
        {children}
      </body>
    </html>
  );
}
