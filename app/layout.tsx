import type { Metadata, Viewport } from "next";
import { DM_Mono, Manrope, Newsreader } from "next/font/google";
import type { CSSProperties } from "react";
import { site } from "@/site.config";
import TrackingScripts from "@/components/TrackingScripts";
import "./globals.css";

const display = Newsreader({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const mono = DM_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: site.seo.title,
  description: site.seo.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: site.seo.title,
    description: site.seo.description,
    images: [{ url: site.seo.ogImage, width: 2000, height: 1333, alt: site.property.name }],
    type: "website",
  },
  twitter: { card: "summary_large_image", title: site.seo.title, description: site.seo.description },
  robots: { index: site.seo.index, follow: site.seo.index },
};

export const viewport: Viewport = {
  themeColor: site.theme.canvas,
  width: "device-width",
  initialScale: 1,
};

/* The config's colour tokens become CSS variables, so re-theming a client is
   a config edit, not a stylesheet edit. */
const themeVars = {
  "--accent": site.theme.accent,
  "--accent-ink": site.theme.accentInk,
  "--on-accent": site.theme.onAccent ?? "#17130b",
  "--ink": site.theme.ink,
  "--canvas": site.theme.canvas,
  "--cream": site.theme.cream,
  "--cream-alt": site.theme.creamAlt,
} as CSSProperties;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} style={themeVars}>
      <body>
        {site.tracking.gtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${site.tracking.gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        ) : null}
        {children}
        <TrackingScripts />
      </body>
    </html>
  );
}
