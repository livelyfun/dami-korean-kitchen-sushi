import type { FaqItem, MenuCategory, MenuItem, SiteSettings } from "@/lib/types";

interface StructuredDataProps {
  settings: SiteSettings;
  categories?: MenuCategory[];
  items?: MenuItem[];
  faqs?: FaqItem[];
  breadcrumbs?: Array<{ name: string; url: string }>;
}

export function StructuredData({
  settings,
  categories = [],
  items = [],
  faqs = [],
  breadcrumbs = [],
}: StructuredDataProps) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dami-bucharest.ro";

  const restaurantSchema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${siteUrl}/#restaurant`,
    name: "Dami | Korean Kitchen & Sushi",
    alternateName: "Restaurant Dami Bucharest",
    url: siteUrl,
    telephone: settings.phone,
    email: settings.email,
    servesCuisine: ["Korean", "Japanese", "Sushi", "Korean BBQ"],
    priceRange: settings.priceRange,
    acceptsReservations: true,
    hasMap: settings.mapsUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: settings.city,
      addressRegion: "București",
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
    potentialAction: {
      "@type": "ReserveAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/reservations`,
      },
      result: {
        "@type": "FoodEstablishmentReservation",
        name: "Reserve a Table at Dami Bucharest",
      },
    },
  };

  const menuSchema =
    categories.length > 0 && items.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "Menu",
          name: "Dami Korean Kitchen & Sushi Menu",
          url: `${siteUrl}/menu`,
          hasMenuSection: categories.map((cat) => ({
            "@type": "MenuSection",
            name: cat.name,
            description: cat.description ?? undefined,
            hasMenuItem: items
              .filter((item) => item.categorySlug === cat.slug)
              .map((item) => ({
                "@type": "MenuItem",
                name: item.name,
                description: item.description,
                offers: {
                  "@type": "Offer",
                  price: item.priceRon.toFixed(2),
                  priceCurrency: "RON",
                },
              })),
          })),
        }
      : null;

  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  const breadcrumbSchema =
    breadcrumbs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: breadcrumbs.map((b, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: b.name,
            item: b.url.startsWith("http") ? b.url : `${siteUrl}${b.url}`,
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }}
      />
      {menuSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(menuSchema) }}
        />
      )}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      {breadcrumbSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
      )}
    </>
  );
}
