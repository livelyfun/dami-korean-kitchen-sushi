import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { StructuredData } from "@/components/StructuredData";
import { SmartImage } from "@/components/media/SmartImage";
import {
  getAllBlogPosts,
  getBlogPostBySlug,
  getRelatedBlogPosts,
} from "@/lib/blog-data";
import { getSiteSettings } from "@/lib/queries";

export const revalidate = 300;

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Article Not Found" };
  }

  return {
    title: post.title,
    description: post.excerpt,
    keywords: [post.primaryKeyword, ...post.tags],
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      url: `/blog/${post.slug}`,
      images: [
        {
          url: post.coverImage,
          alt: post.coverAlt,
        },
      ],
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const settings = await getSiteSettings();
  const related = getRelatedBlogPosts(post.slug, 3);

  const wordCount = post.sections
    .map((s) => `${s.heading} ${s.paragraphs.join(" ")} ${s.callout ?? ""}`)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <PublicShell settings={settings}>
      <StructuredData
        settings={settings}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Blog & Journal", url: "/blog" },
          { name: post.title, url: `/blog/${post.slug}` },
        ]}
        article={{
          headline: post.title,
          description: post.excerpt,
          url: `/blog/${post.slug}`,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          image: post.coverImage,
          keywords: [post.primaryKeyword, ...post.tags],
          wordCount,
        }}
        includeVideos={false}
      />

      <article className="bg-[#070709] text-[#F5F1E8]">
        {/* Editorial Hero Header */}
        <header className="cinema-stage border-b border-[#E8C476]/14 pt-32 pb-12 sm:pt-36 sm:pb-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]"
            >
              <Link href="/" className="hover:text-[#F5D993] transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/blog" className="hover:text-[#F5D993] transition-colors">
                Blog &amp; Journal
              </Link>
              <span>/</span>
              <span className="text-[#E8C476] truncate">{post.category}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#E8C476]">
              <span className="rounded-full border border-[#E8C476]/40 bg-[#E8C476]/10 px-3 py-1 font-semibold uppercase tracking-wider text-[#F5D993]">
                {post.category}
              </span>
              <span className="rounded-full border border-white/15 px-3 py-1 text-[#D4D4D8]">
                {post.language}
              </span>
              <span className="inline-flex items-center gap-1 text-[#A1A1AA] tabular-nums">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {post.readingTimeMinutes} min read
              </span>
              <span className="text-[#8E8E93] tabular-nums">
                Updated {post.updatedAt}
              </span>
            </div>

            <p
              lang="ko"
              className="mt-5 font-[family-name:var(--font-noto-serif-kr)] text-xs tracking-[0.24em] text-[#E8C476]"
            >
              {post.eyebrowKo}
            </p>

            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-[#F5F1E8]">
              {post.title}
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#D4D4D8]">
              {post.excerpt}
            </p>

            <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-sm border border-[#E8C476]/22 bg-[#0A0A0E]">
              <SmartImage
                src={post.coverImage}
                alt={post.coverAlt}
                fill
                priority
                quality={75}
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover brightness-[0.94]"
              />
            </div>
          </div>
        </header>

        {/* Body */}
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
          {/* AEO Key Takeaways */}
          <aside
            aria-label="Key takeaways"
            className="aeo-speakable rounded-sm border border-[#E8C476]/30 bg-[#101016] p-6 sm:p-7"
          >
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5D993]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Key Takeaways
            </p>
            <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#D4D4D8] list-disc pl-5">
              {post.keyTakeaways.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </aside>

          {/* Table of Contents */}
          <nav
            aria-label="On this page"
            className="rounded-sm border border-white/10 bg-[#0B0B10] px-5 py-4"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8C476]">
              In This Guide
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#D4D4D8]">
              {post.sections.map((sec, idx) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className="hover:text-[#F5D993] transition-colors"
                  >
                    0{idx + 1}. {sec.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Article Sections */}
          <div className="space-y-10">
            {post.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-28 space-y-4">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F1E8]">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-base leading-[1.8] text-[#D4D4D8]"
                  >
                    {p}
                  </p>
                ))}
                {sec.callout && (
                  <blockquote className="rounded-sm border-l-2 border-[#E8C476] bg-[#101016] px-5 py-4 text-sm leading-relaxed text-[#F5D993]">
                    {sec.callout}
                  </blockquote>
                )}
              </section>
            ))}
          </div>

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-6">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs text-[#A1A1AA]"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Internal Conversion CTAs */}
          <div className="rounded-sm border border-[#E8C476]/25 bg-[#101016] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F1E8]">
              Taste It in Dorobanți
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {post.relatedLinks.map((lnk) => (
                <Link
                  key={lnk.href}
                  href={lnk.href}
                  className="group rounded-sm border border-white/10 bg-[#09090D] p-4 hover:border-[#E8C476]/55 transition-colors"
                >
                  <p className="flex items-center justify-between gap-2 text-sm font-semibold text-[#F5D993]">
                    <span>{lnk.label}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    {lnk.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Back to Blog */}
          <div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E8C476] hover:text-[#F5D993] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to All Articles
            </Link>
          </div>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="border-t border-[#E8C476]/14 bg-[#0B0B10] py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#F5F1E8]">
                Continue Reading
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/blog/${r.slug}`}
                    className="group overflow-hidden rounded-sm border border-white/10 bg-[#101016] hover:border-[#E8C476]/50 transition-colors"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#09090D]">
                      <SmartImage
                        src={r.coverImage}
                        alt={r.coverAlt}
                        fill
                        quality={75}
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105 brightness-[0.9]"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E8C476]">
                        {r.category} · {r.readingTimeMinutes} min
                      </p>
                      <h3 className="font-serif text-xl font-semibold leading-snug text-[#F5F1E8] group-hover:text-[#F5D993] transition-colors">
                        {r.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </article>
    </PublicShell>
  );
}
