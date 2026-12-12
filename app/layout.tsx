import type { Metadata } from "next";
import { Barlow } from "next/font/google";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow" });

export const metadata: Metadata = {
  title: "SocialPulse · LABS MGMT",
  description: "Trends, Influencer und Kooperationen auf einen Blick – für das Team von LABS MGMT.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={barlow.variable}>
      <body>{children}</body>
    </html>
  );
}
