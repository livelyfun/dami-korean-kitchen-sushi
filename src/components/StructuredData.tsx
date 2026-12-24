import { cdnAsset } from "@/lib/media";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/site-url";
import type {
  FaqItem,
  MenuCategory,
  MenuItem,
  SiteSettings,
  Testimonial,
} from "@/lib/types";

interface StructuredDataProps {
  settings: SiteSettings;
  categories?: MenuCategory[];
  items?: MenuItem[];
  faqs?: FaqItem[];
  testimonials?: Testimonial[];
  breadcrumbs?: Array<{ name: string; url: string }>;
  itemList?: Array<{ name: string; url: string }>;
  howTo?: {
    name: string;
    description: string;
    steps: Array<{ name: string; text: string }>;
  };
  article?: {
    headline: string;
    description: string;
    url: string;
    datePublished: string;
    dateModified: string;
    image?: string;
    keywords?: string[];
    wordCount?: number;
  };
  includeVideos?: boolean;
}

export function StructuredData({
  settings,
  categories = [],
  items = [],
  faqs = [],
  testimonials = [],
  breadcrumbs = [],
  itemList = [],
  howTo,
  article,
  includeVideos = true,
}: StructuredDataProps) {
  const siteUrl = getSiteUrl();

  const restaurantNode = {
    "@type": "Restaurant",
    "@id": `${siteUrl}/#restaurant`,
    name: "Dami | Korean Kitchen & Sushi",
    alternateName: [
      "Restaurant Dami Bucharest",
      "Dami Restaurant Coreean București",
      "다미 한식 & 스시",
    ],
    description:
      "Authentic Korean Kitchen, Korean B.B.Q, and Artisan Sushi Bar on Strada Grigore Alexandrescu 106A in Dorobanți / Piața Victoriei, Bucharest. Serving Beef Bulgogi, Kimchi Jjigae, Dolsot Bibimbap, Salmon Sashimi, Aburi Oshi, and Weekday Dosirak Lunch Specials.",
    url: siteUrl,
    logo: cdnAsset("dami-logo.png"),
    image: [
      cdnAsset("hero-bibimbap.jpg"),
      cdnAsset("hero-kbbq.jpg"),
      cdnAsset("hero-sushi.jpg"),
    ],
    telephone: settings.phone,
    email: settings.email,
    servesCuisine: ["Korean", "Japanese", "Sushi", "Korean BBQ"],
    knowsAbout: [
      "Korean BBQ Bucharest",
      "Dolsot Bibimbap",
      "Kimchi Jjigae",
      "Beef Bulgogi",
      "Aburi Oshi Sushi",
      "Norwegian Salmon Sashimi",
      "Weekday Korean Lunch Specials Dorobanți",
      "Restaurant coreean București",
    ],
    areaServed: [
      { "@type": "Neighborhood", name: "Dorobanți" },
      { "@type": "Neighborhood", name: "Piața Victoriei" },
      { "@type": "Neighborhood", name: "Piața Romană" },
      { "@type": "Neighborhood", name: "Floreasca" },
      { "@type": "AdministrativeArea", name: "Sector 1, Bucharest" },
      { "@type": "City", name: "Bucharest" },
    ],
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "Korean BBQ Tables", value: true },
      { "@type": "LocationFeatureSpecification", name: "Sushi Bar Counter", value: true },
      { "@type": "LocationFeatureSpecification", name: "Online Table Reservations", value: true },
      { "@type": "LocationFeatureSpecification", name: "Weekday Lunch Specials", value: true },
      { "@type": "LocationFeatureSpecification", name: "Vegetarian & Vegan Options", value: true },
      { "@type": "LocationFeatureSpecification", name: "Takeaway by Phone", value: true },
    ],
    paymentAccepted: "Cash, Credit Card, Debit Card",
    priceRange: settings.priceRange,
    currenciesAccepted: "RON",
    acceptsReservations: true,
    smokingAllowed: false,
    publicAccess: true,
    openingHours: ["Mo-Sa 12:00-22:00", "Su 12:00-21:00"],
    menu: `${siteUrl}/menu`,
    hasMenu: `${siteUrl}/menu`,
    hasMap: settings.mapsUrl,
    sameAs: [
      settings.mapsUrl,
      settings.socialLinks?.facebook?.trim(),
      settings.socialLinks?.instagram?.trim() &&
      !/instagram\.com\/(?:explore\/|$)/i.test(settings.socialLinks.instagram.trim())
        ? settings.socialLinks.instagram.trim()
        : null,
    ].filter((u): u is string => Boolean(u)),
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: settings.city,
      addressRegion: "Sector 1, București",
      postalCode: settings.postalCode,
      addressCountry: "RO",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: settings.coordinates.lat,
      longitude: settings.coordinates.lng,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "12:00",
        closes: "22:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Sunday"],
        opens: "12:00",
        closes: "21:00",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: settings.rating,
      reviewCount: settings.reviewCount,
      bestRating: 5,
    },
    ...(testimonials.length > 0
      ? {
          review: testimonials.slice(0, 6).map((t) => ({
            "@type": "Review",
            author: { "@type": "Person", name: t.authorName },
            reviewBody: t.quote,
            reviewRating: {
              "@type": "Rating",
              ratingValue: t.rating,
              bestRating: 5,
            },
          })),
        }
      : {}),
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: [".aeo-speakable"],
    },
    potentialAction: {
      "@type": "ReserveAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/reservations`,
        actionPlatform: [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform",
        ],
      },
      result: {
        "@type": "FoodEstablishmentReservation",
        name: "Reserve a Table at Dami Bucharest",
      },
    },
  };

  const websiteNode = {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: "Dami | Korean Kitchen & Sushi",
    inLanguage: ["en", "ro", "ko"],
    publisher: { "@id": `${siteUrl}/#restaurant` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/menu?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const graph: Array<Record<string, unknown>> = [restaurantNode, websiteNode];

  if (categories.length > 0 && items.length > 0) {
    graph.push({
      "@type": "Menu",
      "@id": `${siteUrl}/menu#menu`,
      name: "Dami Korean Kitchen & Sushi Menu",
      url: `${siteUrl}/menu`,
      inLanguage: ["en", "ko", "ro"],
      hasMenuSection: categories.map((cat) => ({
        "@type": "MenuSection",
        name: cat.name,
        description: cat.description ?? undefined,
        hasMenuItem: items
          .filter((item) => item.categorySlug === cat.slug)
          .map((item) => {
            const suitableForDiet: string[] = [];
            if (item.dietaryTags.some((t) => /vegan/i.test(t))) {
              suitableForDiet.push("https://schema.org/VeganDiet");
            }
            if (item.dietaryTags.some((t) => /vegetarian/i.test(t))) {
              suitableForDiet.push("https://schema.org/VegetarianDiet");
            }
            if (item.dietaryTags.some((t) => /gluten-free/i.test(t))) {
              suitableForDiet.push("https://schema.org/GlutenFreeDiet");
            }
            return {
              "@type": "MenuItem",
              name: `${item.name} (${item.nameKo})`,
              description: item.description,
              ...(item.weightGrams
                ? {
                    nutrition: {
                      "@type": "NutritionInformation",
                      servingSize: `${item.weightGrams} g`,
                    },
                  }
                : {}),
              ...(suitableForDiet.length > 0 ? { suitableForDiet } : {}),
              offers: {
                "@type": "Offer",
                price: item.priceRon.toFixed(2),
                priceCurrency: "RON",
                availability: "https://schema.org/InStock",
              },
            };
          }),
      })),
    });
  }

  if (faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    });
  }

  if (breadcrumbs.length > 0) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((b, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: b.name,
        item: toAbsoluteUrl(b.url),
      })),
    });
  }

  if (itemList.length > 0) {
    graph.push({
      "@type": "ItemList",
      name: "Dami Bucharest Signature Dishes",
      itemListElement: itemList.map((entry, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: entry.name,
        url: toAbsoluteUrl(entry.url),
      })),
    });
  }

  if (howTo) {
    graph.push({
      "@type": "HowTo",
      name: howTo.name,
      description: howTo.description,
      step: howTo.steps.map((s, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: s.name,
        text: s.text,
      })),
    });
  }

  if (article) {
    graph.push({
      "@type": "Article",
      headline: article.headline,
      description: article.description,
      url: toAbsoluteUrl(article.url),
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": toAbsoluteUrl(article.url),
      },
      ...(article.image ? { image: toAbsoluteUrl(article.image) } : {}),
      ...(article.keywords && article.keywords.length > 0
        ? { keywords: article.keywords.join(", ") }
        : {}),
      ...(article.wordCount ? { wordCount: article.wordCount } : {}),
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      author: { "@id": `${siteUrl}/#restaurant` },
      publisher: { "@id": `${siteUrl}/#restaurant` },
      inLanguage: ["en", "ro"],
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: [".aeo-speakable"],
      },
    });
  }

  if (includeVideos) {
    const videos = settings.videoUrls ?? {
      heroCinematic: "/videos/dami-hero-cinematic.mp4",
      locationMapTour: "/videos/dami-location-map-tour.mp4",
      signatureCraft: "/videos/dami-signature-craft.mp4",
    };

    graph.push(
      {
        "@type": "VideoObject",
        name: "Dami Korean Kitchen & Sushi — Cinematic Dining Showcase",
        description:
          "Experience sizzling Dolsot Bibimbap, 24-hour pear-marinated Beef Bulgogi, our Dorobanți dining room, and freshly sliced Salmon Sashimi at Dami Bucharest.",
        thumbnailUrl: cdnAsset("poster-hero.jpg"),
        contentUrl: toAbsoluteUrl(videos.heroCinematic),
        uploadDate: "2026-12-21T12:00:00+02:00",
        duration: "PT14S",
        publisher: { "@id": `${siteUrl}/#restaurant` },
      },
      {
        "@type": "VideoObject",
        name: "Find Dami in Dorobanți — Google Maps Location & Arrival Tour",
        description:
          "Directions and neighborhood walkthrough to Strada Grigore Alexandrescu 106A, Sector 1, Bucharest (6 minutes from Piața Victoriei Metro).",
        thumbnailUrl: cdnAsset("poster-location.jpg"),
        contentUrl: toAbsoluteUrl(videos.locationMapTour),
        uploadDate: "2026-12-21T12:00:00+02:00",
        duration: "PT18S",
        publisher: { "@id": `${siteUrl}/#restaurant` },
      },
      {
        "@type": "VideoObject",
        name: "Dami Signature Craft — Kimchi Jjigae, Bulgogi, Sushi Platter & Tteokbokki",
        description:
          "Close-up culinary showcase of Dami Bucharest's four signature plates with RON pricing and Hangul dish provenance.",
        thumbnailUrl: cdnAsset("poster-signature.jpg"),
        contentUrl: toAbsoluteUrl(videos.signatureCraft),
        uploadDate: "2026-12-21T12:00:00+02:00",
        duration: "PT16S",
        publisher: { "@id": `${siteUrl}/#restaurant` },
      }
    );
  }

  const payload = {
    "@context": "https://schema.org",
    "@graph": graph,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
