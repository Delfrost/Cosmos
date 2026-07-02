import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Kestro — AI, Gaming & Enterprise Engineering",
  description:
    "We engineer extraordinary digital products — immersive games, intelligent AI systems, mobile applications, and custom ERP platforms that define the future.",
  keywords: [
    "software agency",
    "AI development",
    "game development",
    "fullstack engineering",
    "mobile app development",
    "ERP systems",
    "Kestro",
    "India",
  ],
  openGraph: {
    title: "Kestro — Engineering the Extraordinary",
    description:
      "Immersive games, intelligent AI systems, mobile applications, and enterprise-grade ERP platforms.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-[var(--bg-primary)] text-[var(--text-primary)] relative`}
      >
        {/* Dynamic Drifting Background Glow Orbs for Luxurious Tech Vibe */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-[-15%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-500/[0.04] blur-[130px] animate-[float-orb_25s_infinite_alternate]" />
          <div className="absolute bottom-[-15%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-purple-500/[0.03] blur-[130px] animate-[float-orb_35s_infinite_alternate-reverse]" style={{ animationDelay: '-12s' }} />
          <div className="absolute top-[40%] right-[5%] w-[35vw] h-[35vw] rounded-full bg-blue-600/[0.02] blur-[110px] animate-[float-orb_30s_infinite_alternate]" style={{ animationDelay: '-6s' }} />
          <div className="absolute inset-0 grid-pattern opacity-[0.08]" />
        </div>

        <div className="relative z-10">
          <Navbar />
          <main className="pt-16 min-h-screen">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}