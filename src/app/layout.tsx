import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { Header, Footer } from "@/components/chrome";
import { GlassFx } from "@/components/fx";
import { LiquidTransition } from "@/components/liquid-transition";
import { LiquidMotion } from "@/components/liquid-motion";
import { Particles } from "@/components/particles";
import { TapBack } from "@/components/tap-back";
import { Intro } from "@/components/intro";
import { OmSound } from "@/components/om-sound";
import { AgenticBuild } from "@/components/agentic-build";
import { PlainPageBackdrop } from "@/components/page-backdrop";
import { siteUrl, indexingOn } from "@/lib/site";

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  authors: [{ name: "Sarve Sukhinah BeHappy Private Limited" }],
  creator: "Sarve Sukhinah BeHappy Private Limited",
  other: { copyright: `© $2026 Sarve Sukhinah BeHappy Private Limited. All rights reserved.`, robots: "noai, noimageai" },
  title: { default: "SarveSukhinah — Traditional Rituals with Shri Janak Pandya", template: "%s | SarveSukhinah" },
  description: "Explore pujas and ceremonies and book them with Shri Janak Pandya.",
  robots: indexingOn() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", siteName: "SarveSukhinah", locale: "en_IN", images: [{ url: "/og", width: 1200, height: 630, alt: "SarveSukhinah" }] },
  twitter: { card: "summary_large_image", images: ["/og"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Intro />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-ivory focus:p-3">Skip to content</a>
        <Suspense fallback={null}><PlainPageBackdrop /></Suspense>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Suspense fallback={null}><Footer /></Suspense>
        <Suspense fallback={null}><OmSound /></Suspense>
        <Suspense fallback={null}><AgenticBuild /></Suspense>
        <GlassFx />
        <Suspense fallback={null}><TapBack /></Suspense>
        <LiquidTransition />
        <LiquidMotion />
        <Particles />
      </body>
    </html>
  );
}
