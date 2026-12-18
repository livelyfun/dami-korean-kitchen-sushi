import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Noto_Serif_KR,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const notoSerifKr = Noto_Serif_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-serif-kr",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dami-bucharest.ro";

export const viewport: Viewport = {
  themeColor: "#141416",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Dami | Korean Kitchen & Sushi — Authentic Korean B.B.Q & Sushi Bar in Bucharest",
    template: "%s | Dami Korean Kitchen & Sushi Bucharest",
  },
  description:
    "Dami Korean Kitchen & Sushi on Strada Grigore Alexandrescu 106A, Bucharest (Dorobanți / Piața Victoriei). Authentic Korean B.B.Q, sizzling Bibimbap, Kimchi Jjigae, Sushi Bar & Weekday Lunch Specials. Reserve online or call +40 770 282 015.",
  keywords: [
    "Dami Korean Kitchen & Sushi",
    "Korean restaurant Bucharest",
    "Korean BBQ Bucharest",
    "Sushi Bar Dorobanti",
    "Bibimbap Bucharest",
    "Kimchi Jjigae Bucharest",
    "Restaurant coreean Bucuresti",
    "Strada Grigore Alexandrescu 106A",
    "Korean lunch special Bucharest",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Dami | Korean Kitchen & Sushi",
    title: "Dami | Korean Kitchen & Sushi — Bucharest",
    description:
      "Authentic Korean B.B.Q, sizzling Dolsot Bibimbap, slow-simmered stews, and artisan Sushi Bar in Dorobanți, Bucharest.",
    images: [
      {
        url: "/images/hero-bibimbap.jpg",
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
      "Authentic Korean B.B.Q, Sushi Bar & Lunch Specials at Strada Grigore Alexandrescu 106A, Bucharest.",
    images: ["/images/hero-bibimbap.jpg"],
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
      className={`${plusJakarta.variable} ${cormorant.variable} ${notoSerifKr.variable}`}
    >
      <body className="min-h-screen bg-white text-[#141416] antialiased selection:bg-[#F2CB78]/35 selection:text-[#141416]">
        {children}
      </body>
    </html>
  );
}
