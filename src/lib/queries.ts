import { unstable_cache } from "next/cache";
import { getSql } from "./db";
import type {
  FaqItem,
  HeroSlide,
  MenuCategory,
  MenuItem,
  SiteSettings,
  Testimonial,
} from "./types";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: "DAMI",
  tagline: "Korean Kitchen & Sushi",
  subline: "KOREAN B.B.Q • SUSHI BAR • LUNCH SPECIAL",
  address: "Strada Grigore Alexandrescu 106A, Sector 1",
  neighborhood: "Dorobanți / Piața Victoriei",
  city: "Bucharest",
  country: "Romania",
  postalCode: "010627",
  phone: "+40 770 282 015",
  phoneHref: "tel:+40770282015",
  email: "reservations@dami-bucharest.ro",
  hoursWeekday: "Mon – Sat: 12:00 – 22:00",
  hoursSunday: "Sun: 12:00 – 21:00",
  rating: 4.7,
  reviewCount: 373,
  mapsUrl: "https://maps.app.goo.gl/2SFVWNafPgPizGD88",
  coordinates: {
    lat: 44.451934,
    lng: 26.0982053,
  },
  priceRange: "$$",
  socialLinks: {
    facebook: "https://www.facebook.com/pages/Dami-Korean-restaurant/202458149792893",
    instagram: "https://www.instagram.com/explore/tags/damibucharest/",
  },
  videoUrls: {
    heroCinematic: "/videos/dami-hero-cinematic.mp4",
    locationMapTour: "/videos/dami-location-map-tour.mp4",
    signatureCraft: "/videos/dami-signature-craft.mp4",
  },
};

export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    try {
      const sql = getSql();
      const rows = await sql`
        SELECT key, value
        FROM site_settings
        WHERE key = 'restaurant_profile'
        LIMIT 1
      `;
      if (rows.length > 0 && rows[0].value) {
        const val = rows[0].value as Partial<SiteSettings>;
        return {
          ...DEFAULT_SITE_SETTINGS,
          ...val,
          coordinates: {
            ...DEFAULT_SITE_SETTINGS.coordinates,
            ...(val.coordinates ?? {}),
          },
          socialLinks: {
            ...DEFAULT_SITE_SETTINGS.socialLinks,
            ...(val.socialLinks ?? {}),
          },
          videoUrls: {
            ...DEFAULT_SITE_SETTINGS.videoUrls!,
            ...(val.videoUrls ?? {}),
          },
        };
      }
    } catch {
      // Fallback safely when DB has not been migrated yet during initial build checks
    }
    return DEFAULT_SITE_SETTINGS;
  },
  ["site-settings"],
  { revalidate: 300, tags: ["site"] }
);

export const getHeroSlides = unstable_cache(
  async (): Promise<HeroSlide[]> => {
    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        slug,
        eyebrow_ko AS "eyebrowKo",
        title,
        subtitle,
        description,
        cta_label AS "ctaLabel",
        cta_href AS "ctaHref",
        storage_key AS "storageKey",
        image_url AS "imageUrl",
        image_alt AS "imageAlt",
        video_url AS "videoUrl",
        poster_url AS "posterUrl",
        sort_order AS "sortOrder"
      FROM hero_slides
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, id ASC
    `;
    return rows as HeroSlide[];
  },
  ["hero-slides"],
  { revalidate: 300, tags: ["hero", "site"] }
);

export const getMenuCategories = unstable_cache(
  async (): Promise<MenuCategory[]> => {
    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        slug,
        name,
        name_ko AS "nameKo",
        description,
        sort_order AS "sortOrder"
      FROM menu_categories
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, id ASC
    `;
    return rows as MenuCategory[];
  },
  ["menu-categories"],
  { revalidate: 300, tags: ["menu"] }
);

export const getMenuItems = unstable_cache(
  async (): Promise<MenuItem[]> => {
    const sql = getSql();
    const rows = await sql`
      SELECT
        mi.id,
        mi.category_id AS "categoryId",
        mc.slug AS "categorySlug",
        mc.name AS "categoryName",
        mi.slug,
        mi.name,
        mi.name_ko AS "nameKo",
        mi.description,
        mi.price_ron::float8 AS "priceRon",
        mi.weight_grams AS "weightGrams",
        mi.spice_level AS "spiceLevel",
        mi.dietary_tags AS "dietaryTags",
        mi.is_signature AS "isSignature",
        mi.storage_key AS "storageKey",
        mi.image_url AS "imageUrl",
        mi.image_alt AS "imageAlt",
        mi.sort_order AS "sortOrder"
      FROM menu_items mi
      INNER JOIN menu_categories mc ON mc.id = mi.category_id
      WHERE mi.is_available = TRUE AND mc.is_active = TRUE
      ORDER BY mc.sort_order ASC, mi.sort_order ASC, mi.id ASC
    `;
    return rows as MenuItem[];
  },
  ["menu-items"],
  { revalidate: 300, tags: ["menu"] }
);

export const getSignatureDishes = unstable_cache(
  async (): Promise<MenuItem[]> => {
    const sql = getSql();
    const rows = await sql`
      SELECT
        mi.id,
        mi.category_id AS "categoryId",
        mc.slug AS "categorySlug",
        mc.name AS "categoryName",
        mi.slug,
        mi.name,
        mi.name_ko AS "nameKo",
        mi.description,
        mi.price_ron::float8 AS "priceRon",
        mi.weight_grams AS "weightGrams",
        mi.spice_level AS "spiceLevel",
        mi.dietary_tags AS "dietaryTags",
        mi.is_signature AS "isSignature",
        mi.storage_key AS "storageKey",
        mi.image_url AS "imageUrl",
        mi.image_alt AS "imageAlt",
        mi.sort_order AS "sortOrder"
      FROM menu_items mi
      INNER JOIN menu_categories mc ON mc.id = mi.category_id
      WHERE mi.is_signature = TRUE AND mi.is_available = TRUE AND mc.is_active = TRUE
      ORDER BY mi.sort_order ASC, mi.id ASC
      LIMIT 4
    `;
    return rows as MenuItem[];
  },
  ["signature-dishes"],
  { revalidate: 300, tags: ["menu"] }
);

export const getTestimonials = unstable_cache(
  async (): Promise<Testimonial[]> => {
    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        author_name AS "authorName",
        source,
        rating,
        quote,
        visit_type AS "visitType"
      FROM testimonials
      WHERE is_featured = TRUE
      ORDER BY sort_order ASC, id ASC
    `;
    return rows as Testimonial[];
  },
  ["testimonials"],
  { revalidate: 300, tags: ["testimonials", "site"] }
);

export const getFaqs = unstable_cache(
  async (): Promise<FaqItem[]> => {
    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        question,
        answer,
        category
      FROM faqs
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, id ASC
    `;
    return rows as FaqItem[];
  },
  ["faqs"],
  { revalidate: 300, tags: ["faqs", "site"] }
);
