import { cdnAsset } from "./media";

export type BlogCategory =
  | "Korean Craft"
  | "Bucharest Guides"
  | "Korean BBQ"
  | "Sushi Bar"
  | "Dish Deep-Dives";

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  callout?: string;
}

export interface BlogRelatedLink {
  label: string;
  href: string;
  description: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  eyebrowKo: string;
  excerpt: string;
  category: BlogCategory;
  language: "EN & RO" | "EN";
  tags: string[];
  readingTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
  featured: boolean;
  coverImage: string;
  coverAlt: string;
  primaryKeyword: string;
  keyTakeaways: string[];
  sections: BlogSection[];
  relatedLinks: BlogRelatedLink[];
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  "Korean Craft",
  "Bucharest Guides",
  "Korean BBQ",
  "Sushi Bar",
  "Dish Deep-Dives",
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "ce-este-kimchi-fermentare-72-ore-bucuresti",
    title:
      "Ce Este Kimchi? Inside Our 72-Hour Seoul Fermentation Craft in Bucharest",
    eyebrowKo: "72시간 김치 숙성 · FERMENTATION",
    excerpt:
      "A bilingual EN/RO guide explaining what kimchi really is, why live lactic fermentation builds deep umami, and how Dami ages every batch for 72 hours in Dorobanți before it reaches your Kimchi Jjigae.",
    category: "Korean Craft",
    language: "EN & RO",
    tags: ["kimchi", "fermentation", "gut health", "korean stew", "bucuresti"],
    readingTimeMinutes: 6,
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-23",
    featured: true,
    coverImage: cdnAsset("dish-kimchi-jjigae.jpg"),
    coverAlt:
      "Steaming Kimchi Jjigae crafted with 72-hour fermented napa cabbage at Dami Bucharest",
    primaryKeyword: "ce este kimchi",
    keyTakeaways: [
      "Kimchi (김치) is traditional Korean napa cabbage salted and fermented with gochugaru chili flakes, garlic, ginger, and spring onion.",
      "Fresh kimchi is crisp and bright as a banchan side dish, while 72-hour aged kimchi delivers the savory acidity essential for bubbling Kimchi Jjigae.",
      "Ce este kimchi (RO): Varză chinezească fermentată natural cu fulgi de ardei iute gochugaru, usturoi și ghimbir — servită zilnic la Dami în Dorobanți.",
    ],
    sections: [
      {
        id: "what-is-kimchi",
        heading: "Ce Este Kimchi? More Than Spicy Cabbage",
        paragraphs: [
          "If you have searched 'ce este kimchi' in Romania, you already know kimchi is the heartbeat of every Korean table. In Korean, kimchi (김치) refers to vegetables preserved through natural lactic-acid fermentation—most famously crisp napa cabbage (baechu) coated in sun-dried Korean gochugaru chili flakes, crushed garlic, fresh ginger, and scallions.",
          "Unlike vinegar-based pickles, authentic kimchi evolves hour by hour. During the first day it stays crunchy, lightly sweet, and cooling alongside grilled Beef Bulgogi. As natural fermentation builds over 72 hours, beneficial lactic acid replaces sharp heat with layered, savory tang.",
        ],
        callout:
          "RO Summary: Kimchi nu este doar murătură picantă. Fermentația naturală de 72 de ore dezvoltă probiotice, aciditate echilibrată și gust umami intens — exact baza perfectă pentru ciorba coreeană Kimchi Jjigae.",
      },
      {
        id: "why-72-hours",
        heading: "Why Dami Uses Two Stages of Fermentation",
        paragraphs: [
          "At Dami Korean Kitchen & Sushi on Strada Grigore Alexandrescu 106A, our kitchen treats kimchi as two distinct ingredients depending on the dish. Younger, brighter kimchi balances rich caramelized Samgyeopsal pork belly and crisp mandu as a chilled banchan side.",
          "For our signature Kimchi Jjigae (김치찌개), fresh cabbage would taste flat and watery. We age dedicated batches for 72 hours before sautéing them slowly with pork belly, soft tofu, and kelp-anchovy broth until the stew turns velvety crimson and deeply aromatic.",
        ],
      },
      {
        id: "how-to-order",
        heading: "How to Experience House Kimchi in Dorobanți",
        paragraphs: [
          "First-time guests near Piața Victoriei who prefer milder spice can start by pairing a small side of kimchi with Beef Bulgogi or Dolsot Bibimbap so you control the bite. Heat lovers should go straight for Kimchi Jjigae or Kimchi Bokkeumbap (kimchi fried rice), both balanced by steamed short-grain rice.",
          "Vegetarian and vegan diners can ask our team about plant-forward side options when booking online or ordering at the table.",
        ],
      },
    ],
    relatedLinks: [
      {
        label: "Explore Full Menu (RON Pricing)",
        href: "/menu",
        description: "Filter Kimchi Jjigae, banchan, spice levels, and dietary tags.",
      },
      {
        label: "Bilingual Korean Dining Guide",
        href: "/korean-dining-guide",
        description: "Read our Hangul glossary, allergen matrix, and fermentation primer.",
      },
      {
        label: "Reserve a Table",
        href: "/reservations",
        description: "Instant online confirmation in Dorobanți with zero booking fee.",
      },
    ],
  },
  {
    slug: "best-korean-restaurant-bucharest-dorobanti-guide",
    title:
      "Best Korean Restaurant in Bucharest: A Complete Dorobanți & Piața Victoriei Dining Guide",
    eyebrowKo: "부쿠레슈티 한식 가이드 · LOCAL GUIDE",
    excerpt:
      "Comparing Sector 1 dining neighborhoods, metro walking times, what separates a true dual-kitchen Korean & Sushi sanctuary from generic Asian chains, and exact dishes to order on your first visit.",
    category: "Bucharest Guides",
    language: "EN & RO",
    tags: ["bucharest", "dorobanti", "piata victoriei", "restaurante coreene", "guide"],
    readingTimeMinutes: 7,
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-23",
    featured: true,
    coverImage: cdnAsset("hero-bibimbap.jpg"),
    coverAlt:
      "Sizzling Dolsot Bibimbap served in a matte black stone bowl at Dami in Dorobanți, Bucharest",
    primaryKeyword: "restaurante coreene bucuresti",
    keyTakeaways: [
      "Bucharest's strongest Korean dining corridor spans Dorobanți, Piața Victoriei, and Sector 1 — just 6 minutes on foot from Piața Victoriei Metro (M1/M2).",
      "Look for three signs of authenticity: in-house fermented kimchi, stone-pot Dolsot Bibimbap served sizzling, and clear Hangul dish provenance with transparent RON pricing.",
      "Dami pairs a traditional Korean kitchen with a precision Sushi Bar under one roof (4.7★ Google Maps across 373 live reviews), making it ideal for mixed-preference groups.",
    ],
    sections: [
      {
        id: "bucharest-korean-scene",
        heading: "Why Dorobanți & Piața Victoriei Lead Bucharest's Korean Scene",
        paragraphs: [
          "Searches for 'restaurante coreene bucuresti' and 'korean restaurant bucharest' have surged as locals, expats, and corporate teams look beyond delivery fusion chains for authentic Seoul flavor. Sector 1 concentrates international offices around Victoria Tower, embassies along Aviatorilor, and university energy near Piața Romană.",
          "Dami sits right inside this pocket at Strada Grigore Alexandrescu 106A—a calm 6-minute walk from Piața Victoriei Metro (M1/M2) and 9 minutes from Piața Romană Metro (M2).",
        ],
      },
      {
        id: "dual-kitchen-advantage",
        heading: "The Dual-Kitchen Difference: Korean Hearth + Artisan Sushi Bar",
        paragraphs: [
          "Most Bucharest spots force groups to choose between a dedicated BBQ room with zero raw fish or an upscale sushi lounge with no hot fermented stews. Dami eliminates that compromise.",
          "At one table, one guest can order 24-hour pear-marinated Beef Bulgogi or bubbling Kimchi Jjigae, while another enjoys Norwegian Salmon Sashimi, flame-torched Aburi Ebi Oshi, or Vegan Avocado & Shiitake Rolls—at approachable $$ pricing (weekday lunch boxes 54–59 lei, mains 54–79 lei).",
        ],
        callout:
          "Pentru oaspeții din București: Dami combină bucătăria coreeană autentică (Bulgogi, Bibimbap, Kimchi Jjigae) cu un Sushi Bar artizanal proaspăt, la doar 6 minute de metroul Piața Victoriei.",
      },
      {
        id: "first-visit-blueprint",
        heading: "What to Order on Your First Visit",
        paragraphs: [
          "For two diners: share Crispy Mandu or Spicy Tteokbokki to open, pair one sizzling Dolsot Bibimbap or Beef Bulgogi with a Dami Sushi & Oshi Platter, and finish with chilled yuzu tea or Korean soju.",
          "Weekday office visitors (Mon–Fri, 12:00–16:00) can opt for the Korean Dosirak Box (54 lei) or Sushi Bar Bento (59 lei) for a balanced meal that arrives swiftly without cutting corners on flavor.",
        ],
      },
    ],
    relatedLinks: [
      {
        label: "Weekday Lunch Specials (54–59 lei)",
        href: "/lunch-special",
        description: "See the Sector 1 walking-time matrix and lunch box lineup.",
      },
      {
        label: "Sushi Bar Dorobanți",
        href: "/sushi-bar-dorobanti",
        description: "Salmon sashimi, Aburi Oshi, and signature maki rolls.",
      },
      {
        label: "Reserve Online (Zero Fee)",
        href: "/reservations",
        description: "Choose Indoor Dining, Korean BBQ Table, or Sushi Counter.",
      },
    ],
  },
  {
    slug: "korean-bbq-bucharest-ssam-bulgogi-etiquette",
    title:
      "Korean BBQ in Bucharest: How to Master Ssam Wraps, Pear-Marinated Bulgogi & Samgyeopsal",
    eyebrowKo: "코리안 바비큐 · BBQ ETIQUETTE",
    excerpt:
      "Everything you need for an unforgettable Korean BBQ night in Bucharest—from why Asian pear tenderizes Beef Bulgogi to building the perfect bite-sized ssam lettuce wrap with ssamjang and garlic.",
    category: "Korean BBQ",
    language: "EN",
    tags: ["korean bbq", "bulgogi", "samgyeopsal", "ssam", "sector 1"],
    readingTimeMinutes: 5,
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-23",
    featured: false,
    coverImage: cdnAsset("hero-kbbq.jpg"),
    coverAlt:
      "Korean BBQ Beef Bulgogi and Samgyeopsal platter with kimchi and ssamjang on dark slate at Dami",
    primaryKeyword: "korean bbq bucuresti",
    keyTakeaways: [
      "Asian pear contains natural proteolytic enzymes (actinidin/calpain-like tenderness) that gently soften Beef Bulgogi over 24 hours without turning the meat mushy.",
      "Build a classic Ssam wrap in 4 steps: crisp lettuce leaf, spoonful of short-grain rice, hot grilled meat, a dab of ssamjang, plus kimchi or sliced garlic.",
      "Pair smoky Samgyeopsal pork belly with crisp banchan and chilled soju or roasted barley tea to cleanse the palate between bites.",
    ],
    sections: [
      {
        id: "pear-marinade-secret",
        heading: "Why Authentic Beef Bulgogi Starts With Asian Pear",
        paragraphs: [
          "Great Korean BBQ in Bucharest is won long before the cast iron heats up. Unlike sugar-heavy fast-food marinades that burn easily, traditional Beef Bulgogi (소불고기) relies on freshly grated Asian pear blended with soy sauce, toasted sesame oil, garlic, and cracked black pepper.",
          "Over 24 hours, the pear enzymes relax beef fibers so thin slices caramelize in seconds with a delicate sweetness and melt-in-your-mouth texture.",
        ],
      },
      {
        id: "samgyeopsal-vs-bulgogi",
        heading: "Samgyeopsal vs. Bulgogi vs. Moksal: Picking Your Cut",
        paragraphs: [
          "Choose Beef Bulgogi for sweet-savory harmony and tender ribbons of beef—ideal for first-timers and mixed tables. Choose Samgyeopsal (thick-cut unmarinated pork belly) when you love crisp golden edges paired with smoky salt, sesame oil, and tangy aged kimchi.",
          "Moksal (marinated pork neck) sits right in between: leaner than belly, juicy, and deeply savory with garlic and chili paste.",
        ],
      },
      {
        id: "perfect-ssam-wrap",
        heading: "The 4-Step Ssam Wrap Rule",
        paragraphs: [
          "Hold one fresh lettuce leaf flat in your palm, add a modest pinch of warm sticky rice, layer on a hot piece of Bulgogi or Samgyeopsal, and top with a tiny dot of savory ssamjang paste, garlic, and house kimchi.",
          "Fold it into a neat parcel and eat it in a single bite—Korean BBQ etiquette celebrates experiencing crunchy, hot, fermented, and nutty textures all at once.",
        ],
        callout:
          "Dining tip: Book the Korean BBQ Table zone on our Reservations page so our team sets your table with extra ssam lettuce, garlic, and ssamjang right on arrival.",
      },
    ],
    relatedLinks: [
      {
        label: "Korean BBQ Bucharest Hub",
        href: "/korean-bbq-bucharest",
        description: "Full BBQ menu lineup, RON prices, and 4-step Ssam guide.",
      },
      {
        label: "Book a Korean BBQ Table",
        href: "/reservations",
        description: "Select the Korean BBQ seating zone with instant confirmation.",
      },
    ],
  },
  {
    slug: "best-sushi-dorobanti-bucharest-aburi-oshi",
    title:
      "Best Sushi in Dorobanți & Bucharest: Why Flame-Torched Aburi Oshi Is Redefining the Sushi Bar",
    eyebrowKo: "아부리 오시 & 사시미 · SUSHI BAR",
    excerpt:
      "What separates pressed Aburi Oshi sushi from everyday maki rolls, how flash-searing unlocks smoky yuzu-miso aromatics, and where to sit at Dami's Dorobanți Sushi Bar.",
    category: "Sushi Bar",
    language: "EN",
    tags: ["sushi dorobanti", "best sushi bucharest", "aburi oshi", "sashimi", "salmon"],
    readingTimeMinutes: 5,
    publishedAt: "2026-12-12",
    updatedAt: "2026-12-23",
    featured: false,
    coverImage: cdnAsset("hero-sushi.jpg"),
    coverAlt:
      "Artisan Norwegian Salmon Sashimi, Aburi Ebi Oshi, and Dragon Roll on dark charcoal slate",
    primaryKeyword: "best sushi bucharest",
    keyTakeaways: [
      "Oshi (box-pressed) sushi originated in Osaka and creates a denser, silky ratio of seasoned rice to fish that holds its clean shape effortlessly.",
      "Aburi (flame-torched) searing briefly kisses the surface with direct heat—caramelizing yuzu-miso glaze and releasing natural oils while keeping the interior cool and tender.",
      "Dami's Sushi Bar in Dorobanți serves fresh sashimi, Aburi Oshi, Dragon Rolls, and vegan Avocado & Shiitake options from 44 lei.",
    ],
    sections: [
      {
        id: "what-is-aburi-oshi",
        heading: "What Makes Aburi Oshi Different From Regular Rolls?",
        paragraphs: [
          "Diners searching for the best sushi in Bucharest or Dorobanți often know nigiri and maki well, yet pressed Aburi Oshi delivers a noticeably richer bite. Seasoned sushi rice and fresh fish or shrimp are pressed cleanly inside a traditional wooden mold (oshibako) to create crisp rectangular blocks.",
          "Right before hitting your matte-black slate plate, our sushi chef passes a culinary flame across the top for just a few seconds. Natural oils bloom, sauces gently caramelize, and smoky warmth meets cool sashimi tenderness.",
        ],
      },
      {
        id: "freshness-and-pairing",
        heading: "Pairing Sushi Bar Classics With Korean Flavors",
        paragraphs: [
          "Because Dami houses both traditions under one roof, your Dorobanți table can turn a classic sushi dinner into a playful tasting progression. Start with cool Norwegian Salmon Sashimi and edamame, step up to warm Aburi Ebi Oshi, and finish with sizzling Tteokbokki or savory miso soup.",
          "Chilled dry soju or crisp house roasted barley tea cleanses the palate cleanly between rich torched bites and delicate raw salmon.",
        ],
      },
    ],
    relatedLinks: [
      {
        label: "Sushi Bar Dorobanți Hub",
        href: "/sushi-bar-dorobanti",
        description: "Explore sashimi cuts, Aburi Oshi, and signature dragon maki.",
      },
      {
        label: "Reserve the Sushi Counter",
        href: "/reservations",
        description: "Front-row seats at our Dorobanți Sushi Bar.",
      },
    ],
  },
  {
    slug: "tteokbokki-dolsot-bibimbap-bucuresti-street-food",
    title:
      "Tteokbokki & Dolsot Bibimbap in Bucharest: Seoul's Most Iconic Comfort Dishes Explained",
    eyebrowKo: "떡볶이 & 돌솥 비빔밥 · CLASSICS",
    excerpt:
      "Why chewy gochujang rice cakes (떡볶이) and crackling stone-pot Bibimbap (돌솥 비빔밥) became Romania's favorite Korean comfort foods—and the golden nurungji crust secret.",
    category: "Dish Deep-Dives",
    language: "EN & RO",
    tags: ["tteokbokki", "bibimbap", "street food", "comfort food", "gochujang"],
    readingTimeMinutes: 5,
    publishedAt: "2026-12-08",
    updatedAt: "2026-12-23",
    featured: false,
    coverImage: cdnAsset("dish-tteokbokki.jpg"),
    coverAlt:
      "Spicy Gochujang Tteokbokki rice cakes with soft egg and sesame seeds at Dami Bucharest",
    primaryKeyword: "tteokbokki bucuresti",
    keyTakeaways: [
      "Tteokbokki (떡볶이) uses bouncy cylindrical garaetteok rice cakes simmered in a glossy sweet-spicy gochujang reduction.",
      "Dolsot Bibimbap arrives in a blistering stone bowl that crisps the bottom layer of rice into nutty golden nurungji (누룽지).",
      "Both dishes adapt effortlessly for vegetarian or milder spice preferences when you ask our team for lighter gochujang.",
    ],
    sections: [
      {
        id: "tteokbokki-texture",
        heading: "Why Tteokbokki Is All About Texture (Garaetteok)",
        paragraphs: [
          "True Seoul street-food Tteokbokki (떡볶이) is beloved for its unmistakable chewy bounce. Made from pounded short-grain rice flour, garaetteok cylinders soak up savory anchovy-kelp broth and fermented gochujang chili paste without turning soft.",
          "At Dami in Bucharest, we finish each matte-black ceramic bowl with toasted sesame seeds, scallions, and a silky soft-boiled egg that cools the rich red glaze.",
        ],
      },
      {
        id: "dolsot-nurungji",
        heading: "Wait 60 Seconds Before Stirring Your Dolsot Bibimbap",
        paragraphs: [
          "When your sizzling Dolsot Bibimbap (돌솥 비빔밥) lands on the table, resist stirring immediately. Listen for the quiet crackle for about 60 seconds so the bottom layer of rice toasts directly against the oiled stone bowl.",
          "That golden, nutty crust—known in Korea as nurungji—adds crunchy aroma to every spoonful once you fold the seasoned spinach, julienned carrots, mushrooms, egg yolk, and gochujang together.",
        ],
        callout:
          "Sfat pentru începători (RO): Adaugă sosul gochujang treptat peste Bibimbap dacă preferi o picantă blândă — oul și legumele dulci echilibrează perfect aromele.",
      },
    ],
    relatedLinks: [
      {
        label: "Filter Spicy & Mild Dishes",
        href: "/menu",
        description: "Browse Dami's full menu with 0–3 spice badges and weights.",
      },
      {
        label: "Korean Dining Guide & Glossary",
        href: "/korean-dining-guide",
        description: "Decode 24 Hangul dish names in English and Romanian.",
      },
    ],
  },
  {
    slug: "weekday-korean-lunch-soju-pairing-piata-victoriei",
    title:
      "Weekday Korean Lunch Near Piața Victoriei & Evening Soju Pairings in Sector 1",
    eyebrowKo: "런치 & 소주 페어링 · DOROBANȚI",
    excerpt:
      "A practical guide for Sector 1 office teams looking for fast 54–59 lei Dosirak & Sushi Bento lunches (12:00–16:00)—plus how to pair chilled Korean soju with dinner after work.",
    category: "Bucharest Guides",
    language: "EN & RO",
    tags: ["lunch special", "soju bucuresti", "piata victoriei", "office lunch", "drinks"],
    readingTimeMinutes: 4,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-23",
    featured: false,
    coverImage: cdnAsset("dish-bulgogi.jpg"),
    coverAlt:
      "Caramelized Korean Beef Bulgogi with sesame seeds and scallions for lunch or dinner at Dami",
    primaryKeyword: "soju bucuresti",
    keyTakeaways: [
      "Mon–Fri 12:00–16:00 Lunch Specials: Korean Dosirak Box (54 lei) and Sushi Bar Bento (59 lei), ready swiftly for Piața Victoriei and Dorobanți teams.",
      "Exact walk times: 4 min from Calea Dorobanți, 6 min from Piața Victoriei Metro (M1/M2), and 9 min from Piața Romană Metro (M2).",
      "For after-work dinner, pair crisp classic or fruit-forward soju chilled neat with Beef Bulgogi, Samgyeopsal, or crunchy tempura rolls.",
    ],
    sections: [
      {
        id: "sector-1-lunch",
        heading: "A Smarter Weekday Lunch Near Piața Victoriei",
        paragraphs: [
          "Between back-to-back meetings around Victoria Tower, Bulevardul Aviatorilor, and Calea Dorobanți, most quick lunches feel repetitive. Dami's weekday Dosirak Box (54 lei) packs a warm Korean main, steamed rice, crispy mandu, and seasonal banchan sides in one balanced tray.",
          "Prefer lighter plates? Our Sushi Bar Bento (59 lei) pairs freshly cut salmon rolls, nigiri, edamame, and warm soup—keeping you energized through the afternoon without a heavy food coma.",
        ],
      },
      {
        id: "soju-pairings",
        heading: "After-Work Korean Soju Pairing Guide",
        paragraphs: [
          "In Seoul, dinner begins to feel complete when chilled green-bottle soju hits the table. Served cold in small glasses, classic clean soju cuts effortlessly through rich pork belly (Samgyeopsal) and garlicky Beef Bulgogi.",
          "If you are trying soju in Bucharest for the first time, fruit-forward profiles complement spicy Tteokbokki and glazed Yangnyeom Chicken—or sip caffeine-free house Yuzu Roasted Barley Tea for a refreshing zero-alcohol pairing.",
        ],
      },
    ],
    relatedLinks: [
      {
        label: "See Weekday Lunch Specials",
        href: "/lunch-special",
        description: "Full Dosirak & Bento contents plus Sector 1 walking distances.",
      },
      {
        label: "Book an After-Work Table",
        href: "/reservations",
        description: "Instant online confirmation for groups of 1–20 guests.",
      },
    ],
  },
];

export function getAllBlogPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getRelatedBlogPosts(slug: string, limit = 3): BlogPost[] {
  const current = getBlogPostBySlug(slug);
  const others = getAllBlogPosts().filter((p) => p.slug !== slug);
  if (!current) return others.slice(0, limit);

  return others
    .sort((a, b) => {
      const aCat = a.category === current.category ? 2 : 0;
      const bCat = b.category === current.category ? 2 : 0;
      const aShared = a.tags.filter((t) => current.tags.includes(t)).length;
      const bShared = b.tags.filter((t) => current.tags.includes(t)).length;
      return bCat + bShared - (aCat + aShared);
    })
    .slice(0, limit);
}
