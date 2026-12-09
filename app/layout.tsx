import type { Metadata, Viewport } from "next";
import { Jost, Libre_Caslon_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { site } from "@/site.config";
import TrackingScripts from "@/components/TrackingScripts";
import "./globals.css";

// Caslon: the face of old Southern broadsheets and land deeds. Jost (a Futura
// cut) for text and labels, like a printed estate brochure.
const display = Libre_Caslon_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const sans = Jost({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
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
    images: [{ url: site.seo.ogImage, width: 1200, height: 630, alt: `${site.property.name}, ${site.property.city}` }],
    siteName: site.brand.wordmark,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: site.seo.title,
    description: site.seo.description,
    images: [site.seo.ogImage],
  },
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
    <html lang="en" className={`${display.variable} ${sans.variable}`} style={themeVars}>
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
