import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { randomBytes, scryptSync } from "node:crypto";
import { closePool, getSql } from "../src/lib/db";

const sql = getSql();

interface ManifestAsset {
  storageKey: string;
  secureUrl: string;
  optimizedUrl: string;
  width: number | null;
  height: number | null;
  format: string;
  alt: string;
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function loadManifest(): Record<string, ManifestAsset> {
  const manifestPath = path.resolve(process.cwd(), "scripts/aws-media-manifest.json");
  if (!fs.existsSync(manifestPath)) {
    return {};
  }
  return JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
}

function assetUrl(
  manifest: Record<string, ManifestAsset>,
  key: string,
  fallbackLocal: string
): { storageKey: string | null; url: string; alt: string } {
  const found = manifest[key];
  if (found) {
    return {
      storageKey: found.storageKey,
      url: found.optimizedUrl,
      alt: found.alt,
    };
  }
  return {
    storageKey: null,
    url: fallbackLocal,
    alt: key,
  };
}

async function runMigrations() {
  const schemaPath = path.resolve(process.cwd(), "db/schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf-8");

  const cleanedSql = schemaSql
    .split(/\r?\n/)
    .filter((line) => !line.trimStart().startsWith("--"))
    .join("\n");

  const statements = cleanedSql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    await sql.query(stmt);
  }
  console.log(`Applied ${statements.length} schema statements.`);
}

async function seedAdminConfig() {
  const adminPathRaw = (process.env.ADMIN_PATH || "/admin").trim().toLowerCase();
  const adminPath = adminPathRaw.startsWith("/") ? adminPathRaw.replace(/\/+$/, "") || "/admin" : `/${adminPathRaw}`;
  const username = (process.env.ADMIN_USERNAME || "dami-admin").trim();
  const password = process.env.ADMIN_PASSWORD || "DamiAdmin#2026!";
  const passwordHash = hashPassword(password);

  await sql`
    INSERT INTO cms_admin_config (id, admin_path, username, password_hash, session_version, updated_at)
    VALUES (1, ${adminPath}, ${username}, ${passwordHash}, 1, NOW())
    ON CONFLICT (id) DO NOTHING
  `;
  console.log("Ensured cms_admin_config is initialized (existing runtime config preserved).");
}

async function seedData() {
  const manifest = loadManifest();

  // 1. Seed media_assets
  for (const [key, asset] of Object.entries(manifest)) {
    await sql`
      INSERT INTO media_assets (storage_key, secure_url, width, height, format, alt_text, folder)
      VALUES (${asset.storageKey}, ${asset.secureUrl}, ${asset.width}, ${asset.height}, ${asset.format}, ${asset.alt}, 'dami')
      ON CONFLICT (storage_key) DO UPDATE SET
        secure_url = EXCLUDED.secure_url,
        width = EXCLUDED.width,
        height = EXCLUDED.height,
        format = EXCLUDED.format,
        alt_text = EXCLUDED.alt_text
    `;
    console.log(`Synced media_asset: ${key}`);
  }

  // 2. Seed site_settings (preserve CMS edits if already present, only backfill videoUrls/logoUrl)
  const logoAsset = assetUrl(manifest, "dami-logo", "/images/dami-logo.png");
  const restaurantProfile = {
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
    coordinates: { lat: 44.451934, lng: 26.0982053 },
    priceRange: "$$",
    logoUrl: logoAsset.url,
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

  await sql`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES ('restaurant_profile', ${JSON.stringify(restaurantProfile)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET
      value = ${JSON.stringify(restaurantProfile)}::jsonb || site_settings.value || jsonb_build_object(
        'videoUrls', COALESCE(site_settings.value->'videoUrls', ${JSON.stringify(restaurantProfile.videoUrls)}::jsonb),
        'socialLinks', COALESCE(site_settings.value->'socialLinks', ${JSON.stringify(restaurantProfile.socialLinks)}::jsonb)
      ),
      updated_at = NOW()
  `;

  // 3. Seed hero_slides
  const heroBibimbap = assetUrl(manifest, "hero-bibimbap", "/images/hero-bibimbap.jpg");
  const heroKbbq = assetUrl(manifest, "hero-kbbq", "/images/hero-kbbq.jpg");
  const heroSushi = assetUrl(manifest, "hero-sushi", "/images/hero-sushi.jpg");
  const posterHero = assetUrl(manifest, "poster-hero", "/images/videos/poster-hero.jpg");
  const posterLocation = assetUrl(manifest, "poster-location", "/images/videos/poster-location.jpg");
  const posterSignature = assetUrl(manifest, "poster-signature", "/images/videos/poster-signature.jpg");

  const slides = [
    {
      slug: "signature-korean-kitchen",
      eyebrowKo: "다미 한식 · 정통의 맛",
      title: "Authentic Korean Kitchen & Artisan Sushi",
      subtitle: "Dorobanți, Bucharest",
      description:
        "Sizzling stone-pot bibimbap, slow-simmered Seoul stews, and freshly sliced sashimi crafted daily in Sector 1.",
      ctaLabel: "Explore the Menu",
      ctaHref: "/menu",
      storageKey: heroBibimbap.storageKey,
      imageUrl: heroBibimbap.url,
      imageAlt: heroBibimbap.alt,
      videoUrl: "/videos/dami-hero-cinematic.mp4",
      posterUrl: heroBibimbap.url || posterHero.url,
      sortOrder: 1,
    },
    {
      slug: "korean-bbq-craft",
      eyebrowKo: "숯불 향 가득한 한우·돼지 구이",
      title: "Marinated Bulgogi & Tabletop Korean BBQ",
      subtitle: "Korean B.B.Q Tradition",
      description:
        "Soy-sesame marinated beef bulgogi and thick-cut samgyeopsal served with house-fermented kimchi, crisp lettuce wraps, and ssamjang.",
      ctaLabel: "Reserve a Table",
      ctaHref: "/reservations",
      storageKey: heroKbbq.storageKey,
      imageUrl: heroKbbq.url,
      imageAlt: heroKbbq.alt,
      videoUrl: "/videos/dami-signature-craft.mp4",
      posterUrl: heroKbbq.url || posterSignature.url,
      sortOrder: 2,
    },
    {
      slug: "dami-sushi-bar",
      eyebrowKo: "신선한 사시미 & 오시 스시",
      title: "Precision Sushi Bar & Pressed Oshi",
      subtitle: "Sushi Bar",
      description:
        "Hand-pressed salmon oshi, signature dragon rolls, and daily-cut sashimi balanced with delicate Korean culinary warmth.",
      ctaLabel: "View Sushi Menu",
      ctaHref: "/menu?category=sushi-bar",
      storageKey: heroSushi.storageKey,
      imageUrl: heroSushi.url,
      imageAlt: heroSushi.alt,
      videoUrl: "/videos/dami-location-map-tour.mp4",
      posterUrl: heroSushi.url || posterLocation.url,
      sortOrder: 3,
    },
  ];

  for (const s of slides) {
    await sql`
      INSERT INTO hero_slides (
        slug, eyebrow_ko, title, subtitle, description, cta_label, cta_href,
        storage_key, image_url, image_alt, video_url, poster_url,
        sort_order, is_active, updated_at
      )
      VALUES (
        ${s.slug}, ${s.eyebrowKo}, ${s.title}, ${s.subtitle}, ${s.description},
        ${s.ctaLabel}, ${s.ctaHref}, ${s.storageKey}, ${s.imageUrl},
        ${s.imageAlt}, ${s.videoUrl}, ${s.posterUrl}, ${s.sortOrder}, TRUE, NOW()
      )
      ON CONFLICT (slug) DO UPDATE SET
        video_url = COALESCE(hero_slides.video_url, EXCLUDED.video_url),
        poster_url = COALESCE(hero_slides.poster_url, EXCLUDED.poster_url),
        storage_key = COALESCE(hero_slides.storage_key, EXCLUDED.storage_key),
        updated_at = NOW()
    `;
  }

  // 4. Seed menu_categories (ON CONFLICT DO NOTHING so CMS edits persist)
  const categories = [
    {
      slug: "korean-bbq",
      name: "Korean B.B.Q",
      nameKo: "코리안 바비큐",
      description: "Classic soy-sesame marinated meats and pork cuts served with lettuce wraps, garlic, and banchan.",
      sortOrder: 1,
    },
    {
      slug: "bibimbap-rice",
      name: "Bibimbap & Rice",
      nameKo: "비빔밥 & 볶음밥",
      description: "Warm rice bowls layered with seasonal vegetables, marinated proteins, and house gochujang.",
      sortOrder: 2,
    },
    {
      slug: "soups-stews",
      name: "Soups & Stews",
      nameKo: "찌개 & 국물 요리",
      description: "Deeply comforting fermented kimchi, soft tofu, and slow-simmered Korean broths.",
      sortOrder: 3,
    },
    {
      slug: "sushi-bar",
      name: "Sushi Bar",
      nameKo: "스시 & 사시미",
      description: "Fresh salmon sashimi, seared Ebi & Salmon Oshi, and signature maki rolls prepared to order.",
      sortOrder: 4,
    },
    {
      slug: "starters-street",
      name: "Starters & Street",
      nameKo: "전채 & 분식",
      description: "Crispy dumplings, savory kimchi pancakes, glass noodles, and Seoul street-food classics.",
      sortOrder: 5,
    },
    {
      slug: "lunch-specials",
      name: "Lunch Specials",
      nameKo: "런치 스페셜",
      description: "Balanced weekday lunch boxes combining main dish, rice, mandu starter, banchan, and fruit.",
      sortOrder: 6,
    },
    {
      slug: "drinks-soju",
      name: "Drinks & Soju",
      nameKo: "주류 & 음료",
      description: "Chilled Korean soju varieties, traditional teas, and Japanese-Korean pairings.",
      sortOrder: 7,
    },
  ];

  const categoryMap = new Map<string, number>();
  for (const c of categories) {
    await sql`
      INSERT INTO menu_categories (slug, name, name_ko, description, sort_order, is_active, updated_at)
      VALUES (${c.slug}, ${c.name}, ${c.nameKo}, ${c.description}, ${c.sortOrder}, TRUE, NOW())
      ON CONFLICT (slug) DO NOTHING
    `;
    const rows = await sql`SELECT id FROM menu_categories WHERE slug = ${c.slug} LIMIT 1`;
    if (rows[0]) {
      categoryMap.set(c.slug, rows[0].id as number);
    }
  }

  // 5. Seed menu_items (ON CONFLICT DO NOTHING so CMS edits persist)
  const dishKimchiJjigae = assetUrl(manifest, "dish-kimchi-jjigae", "/images/dish-kimchi-jjigae.jpg");
  const dishBulgogi = assetUrl(manifest, "dish-bulgogi", "/images/dish-bulgogi.jpg");
  const dishSushi = assetUrl(manifest, "dish-sushi-platter", "/images/dish-sushi-platter.jpg");
  const dishTteokbokki = assetUrl(manifest, "dish-tteokbokki", "/images/dish-tteokbokki.jpg");
  const mapsTableSpread = assetUrl(manifest, "maps-table-spread", "/images/maps/maps-photo-2.jpg");

  const items = [
    {
      categorySlug: "soups-stews",
      slug: "kimchi-jjigae",
      name: "Kimchi Jjigae",
      nameKo: "김치찌개",
      description: "Slow-simmered aged kimchi and pork stew with silky tofu, scallions, and steamed rice.",
      priceRon: 58,
      weightGrams: 480,
      spiceLevel: 2,
      dietaryTags: ["Gluten-Free Option"],
      isSignature: true,
      asset: dishKimchiJjigae,
      sortOrder: 1,
    },
    {
      categorySlug: "korean-bbq",
      slug: "beef-bulgogi",
      name: "Beef Bulgogi",
      nameKo: "소불고기",
      description: "Thinly sliced prime beef marinated in pear, soy, garlic, and toasted sesame oil with onions.",
      priceRon: 79,
      weightGrams: 380,
      spiceLevel: 0,
      dietaryTags: ["Chef's Classic"],
      isSignature: true,
      asset: dishBulgogi,
      sortOrder: 2,
    },
    {
      categorySlug: "sushi-bar",
      slug: "dami-signature-sushi-platter",
      name: "Dami Sushi & Oshi Platter",
      nameKo: "다미 시그니처 스시",
      description: "Salmon nigiri, seared salmon oshi pressed sushi, and dragon maki topped with ikura.",
      priceRon: 115,
      weightGrams: 420,
      spiceLevel: 0,
      dietaryTags: ["Fresh Cut"],
      isSignature: true,
      asset: dishSushi,
      sortOrder: 3,
    },
    {
      categorySlug: "starters-street",
      slug: "spicy-tteokbokki",
      name: "Seoul Tteokbokki",
      nameKo: "떡볶이",
      description: "Chewy cylindrical rice cakes simmered in velvety gochujang glaze with soft egg and sesame.",
      priceRon: 56,
      weightGrams: 350,
      spiceLevel: 2,
      dietaryTags: ["Vegetarian Option"],
      isSignature: true,
      asset: dishTteokbokki,
      sortOrder: 4,
    },
    {
      categorySlug: "korean-bbq",
      slug: "samgyeopsal-bbq-set",
      name: "Samgyeopsal BBQ Set",
      nameKo: "삼겹살 구이",
      description: "Grilled thick-cut pork belly served with crisp lettuce wraps, roasted garlic, chili, and ssamjang.",
      priceRon: 70,
      weightGrams: 400,
      spiceLevel: 1,
      dietaryTags: ["Gluten-Free"],
      isSignature: false,
      asset: dishBulgogi,
      sortOrder: 5,
    },
    {
      categorySlug: "korean-bbq",
      slug: "moksal-pork-neck",
      name: "Moksal Charcoal Pork Neck",
      nameKo: "목살 구이",
      description: "Juicy pork shoulder cut seared over high heat, accompanied by house kimchi and dipping sauces.",
      priceRon: 70,
      weightGrams: 390,
      spiceLevel: 0,
      dietaryTags: ["Gluten-Free"],
      isSignature: false,
      asset: null,
      sortOrder: 6,
    },
    {
      categorySlug: "korean-bbq",
      slug: "dak-galbi-spicy-chicken",
      name: "Chuncheon Dak Galbi",
      nameKo: "춘천 닭갈비",
      description: "Stir-fried spicy gochujang chicken thigh with sweet cabbage, rice cakes, and perilla leaves.",
      priceRon: 64,
      weightGrams: 420,
      spiceLevel: 2,
      dietaryTags: ["Spicy"],
      isSignature: false,
      asset: null,
      sortOrder: 7,
    },
    {
      categorySlug: "bibimbap-rice",
      slug: "dolsot-bibimbap",
      name: "Traditional Dolsot Bibimbap",
      nameKo: "돌솥 비빔밥",
      description: "Crisp-bottomed rice bowl with marinated beef, seasonal namul greens, fried egg, and hot gochujang.",
      priceRon: 58,
      weightGrams: 450,
      spiceLevel: 1,
      dietaryTags: ["Vegetarian Option"],
      isSignature: false,
      asset: heroBibimbap,
      sortOrder: 8,
    },
    {
      categorySlug: "bibimbap-rice",
      slug: "kimchi-bokkeumbap-seafood",
      name: "Kimchi & Seafood Bokkeumbap",
      nameKo: "해물 김치볶음밥",
      description: "Wok-seared kimchi fried rice with shrimp, calamari, vegetables, and sunny-side egg.",
      priceRon: 56,
      weightGrams: 400,
      spiceLevel: 2,
      dietaryTags: ["Seafood"],
      isSignature: false,
      asset: null,
      sortOrder: 9,
    },
    {
      categorySlug: "bibimbap-rice",
      slug: "steamed-korean-rice",
      name: "Steamed Short-Grain Rice",
      nameKo: "공기밥",
      description: "Fluffy short-grain Korean rice steamed to perfection for pairing with stews and BBQ.",
      priceRon: 13,
      weightGrams: 220,
      spiceLevel: 0,
      dietaryTags: ["Vegan", "Gluten-Free"],
      isSignature: false,
      asset: null,
      sortOrder: 10,
    },
    {
      categorySlug: "soups-stews",
      slug: "sundubu-jjigae",
      name: "Spicy Sundubu Jjigae",
      nameKo: "순두부찌개",
      description: "Silky uncurdled tofu stew in aromatic chili broth with seafood, zucchini, and poached egg.",
      priceRon: 58,
      weightGrams: 480,
      spiceLevel: 2,
      dietaryTags: ["Vegetarian Option"],
      isSignature: false,
      asset: dishKimchiJjigae,
      sortOrder: 11,
    },
    {
      categorySlug: "soups-stews",
      slug: "doenjang-jjigae",
      name: "Traditional Doenjang Jjigae",
      nameKo: "된장찌개",
      description: "Savory fermented soybean paste stew with tofu, mushrooms, potatoes, and zucchini.",
      priceRon: 54,
      weightGrams: 460,
      spiceLevel: 0,
      dietaryTags: ["Vegetarian Option"],
      isSignature: false,
      asset: null,
      sortOrder: 12,
    },
    {
      categorySlug: "soups-stews",
      slug: "yukgaejang-beef-soup",
      name: "Spicy Yukgaejang",
      nameKo: "육개장",
      description: "Rich shredded beef brisket soup simmered with glass noodles, scallions, and red chili oil.",
      priceRon: 64,
      weightGrams: 500,
      spiceLevel: 3,
      dietaryTags: ["Spicy"],
      isSignature: false,
      asset: null,
      sortOrder: 13,
    },
    {
      categorySlug: "sushi-bar",
      slug: "salmon-sashimi-8pcs",
      name: "Norwegian Salmon Sashimi (8 pcs)",
      nameKo: "연어 사시미",
      description: "Thick-cut fresh Norwegian salmon sashimi served over crushed ice with fresh grated wasabi.",
      priceRon: 68,
      weightGrams: 220,
      spiceLevel: 0,
      dietaryTags: ["Gluten-Free", "Fresh Cut"],
      isSignature: false,
      asset: dishSushi,
      sortOrder: 14,
    },
    {
      categorySlug: "sushi-bar",
      slug: "ebi-oshi-pressed-sushi",
      name: "Aburi Ebi Oshi Sushi (6 pcs)",
      nameKo: "에비 오시 스시",
      description: "Flame-seared sweet prawn pressed sushi finished with yuzu-miso glaze and micro herbs.",
      priceRon: 62,
      weightGrams: 240,
      spiceLevel: 0,
      dietaryTags: ["House Favorite"],
      isSignature: false,
      asset: null,
      sortOrder: 15,
    },
    {
      categorySlug: "sushi-bar",
      slug: "dami-dragon-roll",
      name: "Dami Dragon Roll (8 pcs)",
      nameKo: "다미 드래곤 롤",
      description: "Crispy prawn tempura inside, layered with avocado, unagi glaze, and golden tobiko.",
      priceRon: 64,
      weightGrams: 260,
      spiceLevel: 0,
      dietaryTags: ["House Favorite"],
      isSignature: false,
      asset: null,
      sortOrder: 16,
    },
    {
      categorySlug: "sushi-bar",
      slug: "avocado-cucumber-vegan-maki",
      name: "Garden Avocado & Shiitake Roll (8 pcs)",
      nameKo: "아보카도 롤",
      description: "Creamy avocado, braised shiitake, crisp cucumber, and toasted sesame in seasoned nori.",
      priceRon: 44,
      weightGrams: 210,
      spiceLevel: 0,
      dietaryTags: ["Vegan"],
      isSignature: false,
      asset: null,
      sortOrder: 17,
    },
    {
      categorySlug: "starters-street",
      slug: "mandu-gyoza-8pcs",
      name: "Crisp Pork & Vegetable Mandu (8 pcs)",
      nameKo: "군만두",
      description: "Golden pan-seared Korean dumplings stuffed with seasoned pork, glass noodles, and chives.",
      priceRon: 56,
      weightGrams: 260,
      spiceLevel: 0,
      dietaryTags: ["Shareable"],
      isSignature: false,
      asset: null,
      sortOrder: 18,
    },
    {
      categorySlug: "starters-street",
      slug: "japchae-glass-noodles",
      name: "Royal Beef & Vegetable Japchae",
      nameKo: "잡채",
      description: "Sweet-potato glass noodles wok-tossed in sesame oil with spinach, shiitake, bell pepper, and beef.",
      priceRon: 62,
      weightGrams: 360,
      spiceLevel: 0,
      dietaryTags: ["Gluten-Free Option", "Vegetarian Option"],
      isSignature: false,
      asset: null,
      sortOrder: 19,
    },
    {
      categorySlug: "starters-street",
      slug: "kimchijeon-pancake",
      name: "Crispy Kimchijeon Pancake",
      nameKo: "김치전",
      description: "Savory pan-fried fermented kimchi and scallion pancake served with soy-vinegar dipping sauce.",
      priceRon: 58,
      weightGrams: 300,
      spiceLevel: 1,
      dietaryTags: ["Vegetarian"],
      isSignature: false,
      asset: null,
      sortOrder: 20,
    },
    {
      categorySlug: "lunch-specials",
      slug: "dami-korean-dosirak-lunch",
      name: "Dami Korean Dosirak Lunch Box",
      nameKo: "다미 한식 도시락",
      description: "Choice of Beef Bulgogi or Spicy Pork with steamed rice, 3 crispy mandu, kimchi banchan, and fresh fruit.",
      priceRon: 54,
      weightGrams: 480,
      spiceLevel: 1,
      dietaryTags: ["Mon–Fri 12:00–16:00"],
      isSignature: false,
      asset: mapsTableSpread,
      sortOrder: 21,
    },
    {
      categorySlug: "lunch-specials",
      slug: "tokyo-seoul-sushi-bento",
      name: "Sushi Bar Bento Special",
      nameKo: "스시 런치 벤토",
      description: "4 pcs Salmon Nigiri, 4 pcs California Roll, miso soup, edamame, and sesame seaweed salad.",
      priceRon: 59,
      weightGrams: 410,
      spiceLevel: 0,
      dietaryTags: ["Mon–Fri 12:00–16:00"],
      isSignature: false,
      asset: dishSushi,
      sortOrder: 22,
    },
    {
      categorySlug: "drinks-soju",
      slug: "chum-churum-soju",
      name: "Korean Soju (Original / Grape / Peach / Plum)",
      nameKo: "소주",
      description: "Chilled 360ml Korean spirit bottle — select Original Fresh, Green Grape, Peach, or Plum.",
      priceRon: 58,
      weightGrams: 360,
      spiceLevel: 0,
      dietaryTags: ["Chilled 360ml"],
      isSignature: false,
      asset: null,
      sortOrder: 23,
    },
    {
      categorySlug: "drinks-soju",
      slug: "yuzu-ginger-iced-tea",
      name: "House Yuzu & Roasted Barley Tea",
      nameKo: "유자 보리차",
      description: "Refreshing citrus yuzu honey infusion paired with traditional Korean roasted barley tea.",
      priceRon: 24,
      weightGrams: 350,
      spiceLevel: 0,
      dietaryTags: ["Vegan", "Caffeine-Free"],
      isSignature: false,
      asset: null,
      sortOrder: 24,
    },
  ];

  for (const item of items) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) continue;

    await sql`
      INSERT INTO menu_items (
        category_id, slug, name, name_ko, description, price_ron, weight_grams,
        spice_level, dietary_tags, is_signature, is_available,
        storage_key, image_url, image_alt, sort_order, updated_at
      )
      VALUES (
        ${categoryId}, ${item.slug}, ${item.name}, ${item.nameKo}, ${item.description},
        ${item.priceRon}, ${item.weightGrams}, ${item.spiceLevel}, ${item.dietaryTags},
        ${item.isSignature}, TRUE,
        ${item.asset?.storageKey ?? null}, ${item.asset?.url ?? null}, ${item.asset?.alt ?? null},
        ${item.sortOrder}, NOW()
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  // 6. Seed testimonials
  const existingTestimonials = await sql`SELECT COUNT(*)::int AS cnt FROM testimonials`;
  if ((existingTestimonials[0].cnt as number) === 0) {
    const reviews = [
      {
        authorName: "Andrei M.",
        source: "Google Maps",
        rating: 5,
        quote:
          "Easily the most authentic Kimchi Jjigae and Beef Bulgogi in Bucharest. Having fresh salmon oshi and dragon rolls on the same table makes Dami our favorite spot in Dorobanți.",
        visitType: "Dinner • Dorobanți",
        sortOrder: 1,
      },
      {
        authorName: "Ji-Hoon K.",
        source: "Google Maps",
        rating: 5,
        quote:
          "True Seoul flavors — the house kimchi, mandu, and sizzling dolsot bibimbap taste just like home. Warm, attentive service every time.",
        visitType: "Korean BBQ & Soju",
        sortOrder: 2,
      },
      {
        authorName: "Elena R.",
        source: "Google Maps",
        rating: 5,
        quote:
          "Their weekday Dosirak lunch boxes are unbeatable near Piața Victoriei. Generous portions, crisp tempura, and deeply flavorful broths.",
        visitType: "Lunch Special",
        sortOrder: 3,
      },
      {
        authorName: "Radu & Mara T.",
        source: "Google Maps",
        rating: 5,
        quote:
          "Intimate atmosphere on Grigore Alexandrescu, refined ceramic plating, and ultra-fresh sashimi alongside hearty Korean stews.",
        visitType: "Weekend Date Night",
        sortOrder: 4,
      },
    ];

    for (const r of reviews) {
      await sql`
        INSERT INTO testimonials (author_name, source, rating, quote, visit_type, is_featured, sort_order)
        VALUES (${r.authorName}, ${r.source}, ${r.rating}, ${r.quote}, ${r.visitType}, TRUE, ${r.sortOrder})
      `;
    }
  }

  // 7. Seed AEO / GEO FAQs
  const existingFaqs = await sql`SELECT COUNT(*)::int AS cnt FROM faqs`;
  if ((existingFaqs[0].cnt as number) === 0) {
    const faqList = [
      {
        question: "Where is Dami Korean Kitchen & Sushi located in Bucharest?",
        answer:
          "Dami is located at Strada Grigore Alexandrescu 106A, Sector 1, in the Dorobanți / Piața Victoriei area of central Bucharest, Romania — a 6-minute walk from Piața Victoriei Metro (M1/M2).",
        category: "location",
        sortOrder: 1,
      },
      {
        question: "What are Dami's opening hours?",
        answer:
          "We are open Monday through Saturday from 12:00 to 22:00, and on Sunday from 12:00 to 21:00 for dine-in, reservations, and takeaway.",
        category: "hours",
        sortOrder: 2,
      },
      {
        question: "Do I need a reservation for dinner or Korean BBQ?",
        answer:
          "Walk-ins are always welcome, especially for lunch, though we strongly recommend booking ahead for Friday and weekend evenings or groups of four or more. You can reserve online in seconds or call +40 770 282 015.",
        category: "reservations",
        sortOrder: 3,
      },
      {
        question: "Does Dami serve both authentic Korean dishes and fresh sushi?",
        answer:
          "Yes. Our kitchen prepares traditional Korean dishes — including Beef Bulgogi, Samgyeopsal, Dolsot Bibimbap, Kimchi Jjigae, and Tteokbokki — alongside an artisan Sushi Bar offering salmon sashimi, pressed Aburi Oshi, and signature maki rolls.",
        category: "menu",
        sortOrder: 4,
      },
      {
        question: "Are vegetarian, vegan, or gluten-free options available?",
        answer:
          "Yes. Dishes such as Vegetable Dolsot Bibimbap, Crispy Kimchijeon, Doenjang Jjigae, Japchae, and our Garden Avocado & Shiitake Roll can be prepared vegetarian or vegan, and several grilled meats and sashimi plates are naturally gluten-free.",
        category: "dietary",
        sortOrder: 5,
      },
      {
        question: "Do you offer weekday lunch specials?",
        answer:
          "Yes. Monday to Friday from 12:00 to 16:00, we serve Korean Dosirak Lunch Boxes (54 lei) and Sushi Bar Bento Specials (59 lei), ideal for a complete, freshly prepared midday meal in Sector 1.",
        category: "lunch",
        sortOrder: 6,
      },
    ];

    for (const f of faqList) {
      await sql`
        INSERT INTO faqs (question, answer, category, sort_order, is_active)
        VALUES (${f.question}, ${f.answer}, ${f.category}, ${f.sortOrder}, TRUE)
      `;
    }
  }

  console.log("Database schema & authentic Dami seed completed successfully.");
}

async function main() {
  try {
    await runMigrations();
    await seedAdminConfig();
    await seedData();
  } finally {
    await closePool();
  }
}

main().catch((err) => {
  console.error("Migration/Seed failed:", err);
  process.exit(1);
});
