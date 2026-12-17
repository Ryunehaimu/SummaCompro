import type { Metadata } from "next";
import { GoogleTagManager } from "@next/third-parties/google";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import SiteChrome from "@/components/SiteChrome";
import Tracker from "@/components/Tracker";
import { getCmsData } from "@/lib/cms";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCmsData();
  const favicon = cms?.site?.favicon;
  // Favicon accepts an image URL (/uploads/x.png) OR plain text/letter —
  // a letter is rendered into an orange-circle SVG icon on the fly.
  let faviconIcon: string | undefined;
  const letterIcon = (ch: string) =>
    `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#9A7B4F"/><text x="32" y="44" font-family="Arial,sans-serif" font-size="34" font-weight="bold" fill="#ffffff" text-anchor="middle">${ch}</text></svg>`
    )}`;
  try {
    if (typeof favicon === 'string' && favicon) {
      faviconIcon =
        favicon.startsWith('/') || favicon.startsWith('http')
          ? favicon
          : letterIcon([...favicon][0]?.toUpperCase() ?? 'S');
    } else {
      // No favicon.ico file — default to the "S" letter icon.
      faviconIcon = letterIcon('S');
    }
  } catch {
    faviconIcon = undefined;
  }

  return {
  metadataBase: new URL("https://summainvestment.co"),
  alternates: {
    canonical: "./",
  },
  title: "PT Summa Investment Fund - Strategic Capital & Asset Management",
  description: "Delivering disciplined capital allocation, institutional asset management, and long-term value creation across high-conviction Indonesian growth sectors.",
  keywords: [
    "PT Summa Investment Fund",
    "Summa Investment Fund",
    "Investment Management Indonesia",
    "Private Equity Indonesia",
    "Asset Management",
    "Strategic Capital",
    "Institutional Investment"
  ],
  authors: [{ name: "PT Summa Investment Fund" }],
  creator: "PT Summa Investment Fund",
  publisher: "PT Summa Investment Fund",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_ID",
    url: "https://summafund.co.id",
    title: "PT Summa Investment Fund - Strategic Capital & Asset Management",
    description: "Delivering disciplined capital allocation, institutional asset management, and long-term value creation across high-conviction Indonesian growth sectors.",
    siteName: "PT Summa Investment Fund",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "PT Summa Investment Fund",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PT Summa Investment Fund - Strategic Capital & Asset Management",
    description: "Delivering disciplined capital allocation, institutional asset management, and long-term value creation across high-conviction Indonesian growth sectors.",
    images: ["/og-image.jpg"],
  },
  icons: faviconIcon ? { icon: faviconIcon } : undefined,
  };
}

// CMS content lives in the database — always render at request time so
// admin changes are visible immediately.
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cms = await getCmsData();

  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <GoogleTagManager gtmId="GTM-WNSG7VBD" />
      <body className="min-h-full flex flex-col bg-white text-[#1C1917]">
        <Providers>
          <Tracker />
          <SiteChrome cms={cms}>
            {children}
          </SiteChrome>
        </Providers>
      </body>
    </html>
  );
}
