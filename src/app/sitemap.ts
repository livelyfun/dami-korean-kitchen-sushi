import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { cdnAsset } from "@/lib/media";
import { getAllBlogPosts } from "@/lib/blog-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date();
  const blogEntries: MetadataRoute.Sitemap = getAllBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "monthly",
    priority: 0.84,
    images: [post.coverImage],
  }));

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [
        cdnAsset("hero-bibimbap.jpg"),
        cdnAsset("hero-kbbq.jpg"),
        cdnAsset("hero-sushi.jpg"),
      ],
    },
    {
      url: `${baseUrl}/menu`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
      images: [
        cdnAsset("hero-bibimbap.jpg"),
        cdnAsset("dish-bulgogi.jpg"),
        cdnAsset("dish-kimchi-jjigae.jpg"),
        cdnAsset("dish-sushi-platter.jpg"),
        cdnAsset("dish-tteokbokki.jpg"),
      ],
    },
    {
      url: `${baseUrl}/korean-bbq-bucharest`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.92,
      images: [cdnAsset("hero-kbbq.jpg"), cdnAsset("dish-bulgogi.jpg")],
    },
    {
      url: `${baseUrl}/sushi-bar-dorobanti`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.92,
      images: [cdnAsset("hero-sushi.jpg"), cdnAsset("dish-sushi-platter.jpg")],
    },
    {
      url: `${baseUrl}/lunch-special`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
      images: [cdnAsset("maps-table-spread.jpg"), cdnAsset("dish-sushi-platter.jpg")],
    },
    {
      url: `${baseUrl}/korean-dining-guide`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.88,
      images: [cdnAsset("dish-kimchi-jjigae.jpg")],
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
      images: [cdnAsset("maps-interior.jpg")],
    },
    {
      url: `${baseUrl}/reservations`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
      images: [cdnAsset("maps-interior.jpg")],
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.78,
      images: [cdnAsset("maps-interior.jpg")],
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      images: [cdnAsset("maps-table-spread.jpg")],
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/docs`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.72,
    },
    ...blogEntries,
  ];
}
