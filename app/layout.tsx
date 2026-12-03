import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { siteConfig } from "@/lib/site-config";
import { Nav } from "@/components/ui/Nav";
import { Footer } from "@/components/sections/Footer";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { JsonLd } from "@/components/ui/JsonLd";
import { Analytics } from "@/components/ui/Analytics";
import { ogImage } from "@/lib/seo";
import "./globals.css";

const display = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const title = `HR Consulting Company in ${siteConfig.city} | ${siteConfig.name}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "HR consulting Chennai",
    "HR consultants in Chennai",
    "HR consulting company Chennai",
    "HR outsourcing Chennai",
    "HR services for startups",
    "HR services for SMEs",
    "recruitment consultants Chennai",
    "payroll services Chennai",
    "HR policy and employee handbook",
    "performance management system",
    "HR compliance",
    "ClassOne Consulting",
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "Business consulting",
  formatDetection: { telephone: false, email: false, address: false },
  verification: {
    ...(siteConfig.seo.googleSiteVerification ? { google: siteConfig.seo.googleSiteVerification } : {}),
    ...(siteConfig.seo.bingSiteVerification ? { other: { "msvalidate.01": siteConfig.seo.bingSiteVerification } } : {}),
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: siteConfig.name,
    title,
    description: siteConfig.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteConfig.description,
    images: [ogImage.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#090e10",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${sans.variable}`} style={{ backgroundColor: "#090e10" }}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-red focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <MotionConfig reducedMotion="user">
          <JsonLd />
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <WhatsAppButton />
        </MotionConfig>
        <Analytics />
      </body>
    </html>
  );
}
