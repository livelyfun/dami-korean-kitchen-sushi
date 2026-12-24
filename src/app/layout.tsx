import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Noto_Serif_KR } from "next/font/google";
import { cdnAsset } from "@/lib/media";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const plusJakarta = localFont({
  src: [
    {
      path: "./fonts/plus-jakarta-sans-latin-ext.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "./fonts/plus-jakarta-sans-latin.woff2",
      weight: "400 700",
      style: "normal",
    },
  ],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const cormorant = localFont({
  src: [
    {
      path: "./fonts/cormorant-garamond-latin-ext.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "./fonts/cormorant-garamond-latin.woff2",
      weight: "400 700",
      style: "normal",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const notoSerifKr = Noto_Serif_KR({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-noto-serif-kr",
  display: "swap",
  preload: false,
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  themeColor: "#070709",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Dami | Korean Kitchen & Sushi — Authentic Korean B.B.Q & Sushi Bar in Bucharest",
    template: "%s | Dami Korean Kitchen & Sushi Bucharest",
  },
  description:
    "Dami Korean Kitchen & Sushi on Strada Grigore Alexandrescu 106A, Bucharest (Dorobanți / Piața Victoriei). Authentic Korean B.B.Q, sizzling Bibimbap, Kimchi Jjigae, Sushi Bar & Weekday Lunch Specials. Restaurant coreean București cu rezervări online (+40 770 282 015).",
  keywords: [
    "Dami Korean Kitchen & Sushi",
    "Korean restaurant Bucharest",
    "Korean BBQ Bucharest",
    "Sushi Bar Dorobanti",
    "Bibimbap Bucharest",
    "Kimchi Jjigae Bucharest",
    "Restaurant coreean Bucuresti",
    "Mancare coreeana Bucuresti",
    "Sushi Dorobanti Piata Victoriei",
    "Meniu pranz coreean Sector 1",
    "Strada Grigore Alexandrescu 106A",
    "Korean lunch special Bucharest",
  ],
  alternates: {
    canonical: "/",
    languages: {
      en: "/",
      ro: "/",
      "x-default": "/",
    },
    types: {
      "text/plain": "/llms.txt",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ro_RO", "ko_KR"],
    url: siteUrl,
    siteName: "Dami | Korean Kitchen & Sushi",
    title: "Dami | Korean Kitchen & Sushi — Dorobanți, Bucharest",
    description:
      "Authentic Korean B.B.Q, sizzling Dolsot Bibimbap, slow-simmered stews, and artisan Sushi Bar at Strada Grigore Alexandrescu 106A, Bucharest.",
    images: [
      {
        url: cdnAsset("hero-bibimbap.jpg"),
        width: 1280,
        height: 720,
        alt: "Sizzling Dolsot Bibimbap at Dami Korean Kitchen & Sushi Bucharest",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dami | Korean Kitchen & Sushi — Bucharest",
    description:
      "Authentic Korean B.B.Q, Sushi Bar & Lunch Specials at Strada Grigore Alexandrescu 106A, Dorobanți, Bucharest.",
    images: [cdnAsset("hero-bibimbap.jpg")],
  },
  other: {
    "geo.region": "RO-B",
    "geo.placename": "Bucharest",
    "geo.position": "44.451934;26.0982053",
    ICBM: "44.451934, 26.0982053",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} ${cormorant.variable} ${notoSerifKr.variable}`}
    >
      <head>
        <link
          rel="preconnect"
          href={
            process.env.NEXT_PUBLIC_AWS_MEDIA_CDN_URL ||
            "https://d2ingrwsiy1sc2.cloudfront.net"
          }
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href={
            process.env.NEXT_PUBLIC_AWS_MEDIA_CDN_URL ||
            "https://d2ingrwsiy1sc2.cloudfront.net"
          }
        />
        <link
          rel="describedby"
          href="/.well-known/ard.json"
          type="application/json"
        />
      </head>
      <body className="min-h-screen bg-[#070709] text-[#F5F1E8] antialiased selection:bg-[#E8C476]/35 selection:text-[#F5F1E8]">
        {children}
      </body>
    </html>
  );
}
