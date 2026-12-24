import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { BlogExplorer } from "@/components/blog/BlogExplorer";
import { SmartImage } from "@/components/media/SmartImage";
import { cdnAsset } from "@/lib/media";
import { getAllBlogPosts } from "@/lib/blog-data";
import { getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Blog & Culinary Journal — Korean Food, Sushi & Bucharest Guides",
  description:
    "Bilingual EN/RO articles from Dami Korean Kitchen & Sushi in Dorobanți, Bucharest: ce este kimchi, Korean BBQ Ssam etiquette, Aburi Oshi sushi craft, tteokbokki, bibimbap, and Piața Victoriei lunch & soju guides.",
  keywords: [
    "Dami blog Bucharest",
    "ce este kimchi",
    "restaurante coreene bucuresti",
    "korean bbq bucuresti",
    "best sushi bucharest",
    "tteokbokki bucuresti",
    "bibimbap bucuresti",
    "soju bucuresti",
  ],
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Dami Blog & Culinary Journal — Dorobanți, Bucharest",
    description:
      "Korean fermentation craft, Ssam BBQ etiquette, flame-torched Aburi Oshi sushi, and Sector 1 dining guides.",
    type: "website",
    url: "/blog",
  },
};

export default async function BlogPage() {
  const settings = await getSiteSettings();
  const posts = getAllBlogPosts();

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Blog & Journal", url: "/blog" },
        ]}
        itemList={posts.map((p) => ({
          name: p.title,
          url: `/blog/${p.slug}`,
        }))}
        includeVideos={false}
      />

      <section className="relative overflow-hidden border-b border-[#E8C476]/14 pt-32 pb-16 sm:pt-36 sm:pb-20 text-[#F5F1E8]">
        <SmartImage
          src={cdnAsset("maps-interior.jpg")}
          alt="Warm interior dining room of Dami Korean Kitchen & Sushi in Dorobanți, Bucharest"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover opacity-38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/84 to-[#070709]/58"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p
            lang="ko"
            className="font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.26em] text-[#E8C476]"
          >
            다미 저널 · BLOG &amp; JOURNAL
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-6xl font-semibold tracking-tight">
            Stories, Craft &amp; Bucharest Dining Guides
          </h1>
          <p className="aeo-speakable mt-4 max-w-2xl text-sm sm:text-base text-[#A1A1AA]">
            Explore bilingual English and Romanian guides written by our kitchen in
            Dorobanți — covering 72-hour kimchi fermentation, Korean BBQ Ssam etiquette,
            flame-torched Aburi Oshi sushi, and Piața Victoriei lunch pairings.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/menu"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
            >
              Browse Full Menu
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/reservations"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] transition-colors"
            >
              Book a Table
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#070709] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlogExplorer posts={posts} />
        </div>
      </section>
    </PublicShell>
  );
}
