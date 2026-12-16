import type { Metadata, Viewport } from "next";
import {
  Caveat,
  IBM_Plex_Mono,
  Open_Sans,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { HeaderPromoBar } from "@/components/home/header-promo-bar";
import { DraftModeControls } from "@/components/layout/draft-mode-controls";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSiteSettings } from "@/lib/cms/site-settings";
import { isDraftModeEnabled } from "@/lib/sanity/client";
import { getSiteUrl } from "@/lib/site-url";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// The hero headline uses light (300) and italic display (800 italic) cuts on
// top of the platform's 500–800 set.
const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// Handwritten captions on polaroids and sticky notes.
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#772583",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "IEEE EMBS Cairo University",
    template: "%s | IEEE EMBS Cairo University",
  },
  description:
    "IEEE Engineering in Medicine and Biology Society, Cairo University Student Branch Chapter: building biomedical systems and research.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "IEEE EMBS Cairo University",
    title: "IEEE EMBS Cairo University",
    description:
      "IEEE Engineering in Medicine and Biology Society, Cairo University Student Branch Chapter: building biomedical systems and research.",
    images: [
      {
        url: "/ieee-embs-logo.png",
        width: 3961,
        height: 1551,
        alt: "IEEE EMBS Cairo University Student Branch Chapter",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "IEEE EMBS Cairo University",
    description:
      "IEEE Engineering in Medicine and Biology Society, Cairo University Student Branch Chapter: building biomedical systems and research.",
    images: ["/ieee-embs-logo.png"],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [settings, isDraftMode] = await Promise.all([
    getSiteSettings(),
    isDraftModeEnabled(),
  ]);
  const sitewidePromo =
    settings.headerPromo?.enabled && settings.headerPromo.scope === "sitewide"
      ? settings.headerPromo
      : null;

  return (
    <html
      lang="en"
      className={`${openSans.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable} ${caveat.variable} h-full scroll-smooth antialiased motion-reduce:scroll-auto`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3.5 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-ieee-navy focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <SiteHeader settings={settings} />
        {sitewidePromo && <HeaderPromoBar promo={sitewidePromo} />}
        {children}
        <SiteFooter settings={settings} />
        {isDraftMode && <DraftModeControls />}
      </body>
    </html>
  );
}
