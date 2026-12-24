import { getAllBlogPosts, getBlogPostBySlug } from "./blog-data";

const SITE_NAME = "Dami | Korean Kitchen & Sushi";
const LIVE_URL = "https://main.d2gsthvuqnukzi.amplifyapp.com";
const ADDRESS =
  "Strada Grigore Alexandrescu 106A, Sector 1, Dorobanți / Piața Victoriei, 010627 Bucharest, Romania";
const PHONE = "+40 770 282 015";
const EMAIL = "reservations@dami-bucharest.ro";
const MAPS_URL = "https://maps.app.goo.gl/2SFVWNafPgPizGD88";
const FACEBOOK_URL =
  "https://www.facebook.com/pages/Dami-Korean-restaurant/202458149792893";
const INSTAGRAM_URL = "https://www.instagram.com/explore/tags/damibucharest/";

/**
 * Parses HTTP Accept header quality weights and returns true when the client
 * explicitly requests `text/markdown` at a weight >= `text/html`.
 */
export function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  const lower = acceptHeader.toLowerCase();
  if (!lower.includes("text/markdown")) return false;

  const parts = lower.split(",").map((p) => p.trim());
  let mdQ = 0;
  let htmlQ = 0;

  for (const part of parts) {
    const [media, ...params] = part.split(";").map((s) => s.trim());
    let q = 1;
    for (const param of params) {
      if (param.startsWith("q=")) {
        const parsed = Number(param.slice(2));
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    if (media === "text/markdown") mdQ = Math.max(mdQ, q);
    if (media === "text/html" || media === "application/xhtml+xml") {
      htmlQ = Math.max(htmlQ, q);
    }
  }

  return mdQ > 0 && mdQ >= htmlQ;
}

const COMMON_FOOTER = `
## Agent & Developer Resources
- API Documentation: ${LIVE_URL}/docs
- OpenAPI 3.1.0 Spec: ${LIVE_URL}/openapi.json
- Agent Card (A2A): ${LIVE_URL}/.well-known/agent-card.json
- AI Plugin Manifest: ${LIVE_URL}/.well-known/ai-plugin.json
- Full LLM Reference: ${LIVE_URL}/llms-full.txt
- XML Sitemap: ${LIVE_URL}/sitemap.xml
`;

export function getMarkdown404(pathname: string): string {
  return `# 404 — Page Not Found

The requested resource \`${pathname}\` does not exist on **${SITE_NAME}**.

## Where to Go Next
- Home: ${LIVE_URL}/
- Live Menu (RON pricing & dietary filters): ${LIVE_URL}/menu
- Table Reservations (instant DAMI-XXXXXX code): ${LIVE_URL}/reservations
- API Documentation (Public REST, zero auth): ${LIVE_URL}/docs
- OpenAPI 3.1 Spec: ${LIVE_URL}/openapi.json
- LLM Summary: ${LIVE_URL}/llms.txt
- Full LLM Guide: ${LIVE_URL}/llms-full.txt
- XML Sitemap: ${LIVE_URL}/sitemap.xml
- About: ${LIVE_URL}/about
- Contact: ${LIVE_URL}/contact
- Privacy Policy: ${LIVE_URL}/privacy

For immediate assistance, call ${PHONE} or email ${EMAIL}.
`;
}

export function getMarkdownForPath(pathname: string): string | null {
  if (pathname.startsWith("/blog/")) {
    const slug = pathname.slice("/blog/".length).replace(/\/+$/, "");
    const post = getBlogPostBySlug(slug);
    if (!post) return null;

    const sectionsMd = post.sections
      .map(
        (s) =>
          `## ${s.heading}\n\n${s.paragraphs.join("\n\n")}${
            s.callout ? `\n\n> ${s.callout}` : ""
          }`
      )
      .join("\n\n");

    const takeaways = post.keyTakeaways.map((t) => `- ${t}`).join("\n");
    return `# ${post.title}

> ${post.excerpt}

- Category: ${post.category}
- Language: ${post.language}
- Reading time: ${post.readingTimeMinutes} min
- Updated: ${post.updatedAt}
- URL: ${LIVE_URL}/blog/${post.slug}

## Key Takeaways
${takeaways}

${sectionsMd}
${COMMON_FOOTER}`;
  }

  switch (pathname) {
    case "/":
      return `# ${SITE_NAME} — Dorobanți, Bucharest

> Authentic Korean Kitchen, Korean B.B.Q, Artisan Sushi Bar, and Weekday Lunch Specials on Strada Grigore Alexandrescu 106A, Sector 1, Bucharest (6 minutes from Piața Victoriei Metro).

## Quick Facts
- **Address:** ${ADDRESS}
- **Coordinates:** 44.451934, 26.0982053
- **Phone / WhatsApp:** ${PHONE}
- **Email:** ${EMAIL}
- **Google Maps Rating:** 4.7 / 5.0 (373 verified reviews)
- **Hours:** Mon–Sat 12:00–22:00 · Sun 12:00–21:00
- **Weekday Lunch Specials:** Mon–Fri 12:00–16:00 (Dosirak 54 lei, Sushi Bento 59 lei)
- **Price Tier:** $$ (13–115 RON)
- **Google Maps:** ${MAPS_URL}
- **Facebook:** ${FACEBOOK_URL}
- **Instagram:** ${INSTAGRAM_URL}

## Signature Dishes (RON)
- **Beef Bulgogi (소불고기):** 79 lei (380 g) — 24h Asian pear-marinated prime beef
- **Samgyeopsal BBQ Set (삼겹살 구이):** 70 lei (400 g) — Thick-cut grilled pork belly with lettuce wraps & ssamjang
- **Kimchi Jjigae (김치찌개):** 58 lei (480 g) — 72-hour house-fermented kimchi stew
- **Traditional Dolsot Bibimbap (돌솥 비빔밥):** 58 lei (450 g) — Sizzling stone-pot rice bowl
- **Dami Sushi & Oshi Platter (다미 시그니처 스시):** 115 lei (420 g) — Salmon nigiri, Aburi Oshi & Dragon maki
- **Seoul Tteokbokki (떡볶이):** 56 lei (350 g) — Gochujang rice cakes

## Key Pages
- Full Menu & Filters: ${LIVE_URL}/menu (\`GET /api/menu\`)
- Korean B.B.Q Hub: ${LIVE_URL}/korean-bbq-bucharest
- Sushi Bar Dorobanți: ${LIVE_URL}/sushi-bar-dorobanti
- Weekday Lunch Specials: ${LIVE_URL}/lunch-special
- Korean Dining Guide & Press Kit: ${LIVE_URL}/korean-dining-guide
- Blog & Culinary Journal: ${LIVE_URL}/blog
- Table Reservations: ${LIVE_URL}/reservations (\`POST /api/reservations\`)
- About Dami: ${LIVE_URL}/about
- Contact & Directions: ${LIVE_URL}/contact
- Privacy Policy: ${LIVE_URL}/privacy
- Public API Docs: ${LIVE_URL}/docs
${COMMON_FOOTER}`;

    case "/menu":
      return `# Full Menu — ${SITE_NAME}

All dishes are prepared fresh to order at ${ADDRESS}. Prices are in Romanian Leu (RON / lei), ranging from 13 lei to 115 lei.

Use \`GET ${LIVE_URL}/api/menu\` for live structured JSON filtering by \`category\`, \`dietary\`, \`spice\`, \`q\`, \`sort\`, \`page\`, and \`limit\`.

## Categories
- **Korean B.B.Q (\`korean-bbq\`):** Beef Bulgogi (79 lei), Samgyeopsal BBQ Set (70 lei), Moksal Pork Neck (70 lei), Chuncheon Dak Galbi (64 lei)
- **Bibimbap & Rice (\`bibimbap-rice\`):** Traditional Dolsot Bibimbap (58 lei), Kimchi & Seafood Bokkeumbap (56 lei), Steamed Short-Grain Rice (13 lei, Vegan/GF)
- **Soups & Stews (\`soups-stews\`):** Kimchi Jjigae (58 lei), Spicy Sundubu Jjigae (58 lei), Doenjang Jjigae (54 lei), Spicy Yukgaejang (64 lei)
- **Sushi Bar (\`sushi-bar\`):** Dami Sushi & Oshi Platter (115 lei), Norwegian Salmon Sashimi 8 pcs (68 lei, GF), Aburi Ebi Oshi 6 pcs (62 lei), Dami Dragon Roll 8 pcs (64 lei), Garden Avocado & Shiitake Roll 8 pcs (44 lei, Vegan)
- **Starters & Street (\`starters-street\`):** Seoul Tteokbokki (56 lei), Crisp Pork & Veg Mandu 8 pcs (56 lei), Royal Beef Japchae (62 lei), Crispy Kimchijeon (58 lei, Vegetarian)
- **Lunch Specials (\`lunch-specials\`):** Dami Korean Dosirak Lunch Box (54 lei, Mon–Fri 12:00–16:00), Sushi Bar Bento Special (59 lei, Mon–Fri 12:00–16:00)
- **Drinks & Soju (\`drinks-soju\`):** Korean Soju 360ml (58 lei), House Yuzu & Roasted Barley Tea (24 lei, Vegan/Caffeine-Free)
${COMMON_FOOTER}`;

    case "/korean-bbq-bucharest":
      return `# Korean B.B.Q in Bucharest — ${SITE_NAME}

Authentic Korean B.B.Q in Sector 1 (Dorobanți / Piața Victoriei): 24-hour Asian pear-marinated Beef Bulgogi (79 lei), thick-cut Samgyeopsal (70 lei), Moksal Pork Neck (70 lei), and spicy Chuncheon Dak Galbi (64 lei).

## 4-Step Ssam Etiquette
1. Lay a crisp lettuce or perilla leaf flat on your palm.
2. Add grilled meat, warm short-grain rice, and 72-hour house kimchi.
3. Finish with ssamjang paste, roasted garlic, and green chili slice.
4. Pair with chilled Korean Soju (58 lei) or House Yuzu & Roasted Barley Tea (24 lei).

Book a Korean BBQ Table: ${LIVE_URL}/reservations?seating=Korean+BBQ+Table
${COMMON_FOOTER}`;

    case "/sushi-bar-dorobanti":
      return `# Sushi Bar in Dorobanți — ${SITE_NAME}

Freshly sliced daily beside our Korean hearth on Strada Grigore Alexandrescu 106A, Sector 1, Bucharest:
- Dami Sushi & Oshi Platter: 115 lei (420 g)
- Norwegian Salmon Sashimi (8 pcs, GF): 68 lei
- Dami Dragon Roll (8 pcs): 64 lei
- Aburi Ebi Oshi Pressed Sushi (6 pcs): 62 lei
- Garden Avocado & Shiitake Roll (8 pcs, Vegan): 44 lei

Book Sushi Counter seats: ${LIVE_URL}/reservations?seating=Sushi+Counter
${COMMON_FOOTER}`;

    case "/lunch-special":
      return `# Weekday Korean & Sushi Lunch Specials — Sector 1, Bucharest

Served **Monday – Friday, 12:00 – 16:00** at ${ADDRESS} (6 min walk from Piața Victoriei Metro M1/M2).

- **Dami Korean Dosirak Lunch Box:** 54 lei (480 g) — Choice of Beef Bulgogi or Spicy Pork, steamed rice, 3 crispy mandu, kimchi banchan, fresh fruit.
- **Sushi Bar Bento Special:** 59 lei (410 g) — 4 pcs Salmon Nigiri, 4 pcs California Roll, miso soup, edamame, sesame seaweed salad.

Call for takeaway: ${PHONE} · Reserve online: ${LIVE_URL}/reservations
${COMMON_FOOTER}`;

    case "/korean-dining-guide":
      return `# Complete Korean Dining, Hangul Glossary & Sushi Guide — Bucharest

Curated bilingual EN/RO culinary guide from ${SITE_NAME} covering 72-hour kimchi fermentation, 24-hour Asian pear bulgogi marinades, all 24 dishes with Hangul script & spice levels (0–3), dietary/allergen suitability (Vegetarian, Vegan, Gluten-Free), Sector 1 transit directions, and verified press facts.

Live guide: ${LIVE_URL}/korean-dining-guide
${COMMON_FOOTER}`;

    case "/blog": {
      const posts = getAllBlogPosts();
      const lines = posts
        .map(
          (p) =>
            `- **${p.title}** (${p.language}, ${p.readingTimeMinutes} min) — ${LIVE_URL}/blog/${p.slug}`
        )
        .join("\n");
      return `# Blog & Culinary Journal — ${SITE_NAME}

Bilingual English and Romanian guides written by our kitchen in Dorobanți, Bucharest:

${lines}
${COMMON_FOOTER}`;
    }

    case "/reservations":
      return `# Table Reservations — ${SITE_NAME}

Book online with zero booking fees and receive an instant confirmation code (\`DAMI-XXXXXX\`).

- **Zones:** \`Indoor Dining\`, \`Korean BBQ Table\`, \`Sushi Counter\`, \`Quiet Corner\`
- **Party Size:** 1–20 guests online (call ${PHONE} for larger groups)
- **Hours:** Mon–Sat 12:00–22:00 · Sun 12:00–21:00
- **API Booking:** \`POST ${LIVE_URL}/api/reservations\`
- **API Lookup:** \`GET ${LIVE_URL}/api/reservations?code=DAMI-XXXXXX\`
${COMMON_FOOTER}`;

    case "/about":
      return `# About ${SITE_NAME}

Named after the Korean word **Dami (다미)** — meaning "abundant beauty and flavor" — our kitchen at ${ADDRESS} brings together two culinary traditions under one calm, obsidian-lit roof in Dorobanți / Piața Victoriei:

- **Authentic Korean Kitchen & B.B.Q:** 72-hour in-house fermented napa kimchi, 24-hour Asian pear-marinated Beef Bulgogi, sizzling stone-pot Dolsot Bibimbap, and slow-simmered Seoul stews.
- **Artisan Sushi Bar:** Daily-sliced Norwegian salmon sashimi, flame-torched Aburi Ebi Oshi pressed sushi, signature Dragon Rolls, and vegan rolls crafted to order.
- **Verified Reputation:** 4.7 / 5.0 stars across 373 Google Maps reviews, serving Bucharest locals, corporate Sector 1 lunch guests, expats, and families.

- Hours: Mon–Sat 12:00–22:00 · Sun 12:00–21:00
- Google Maps: ${MAPS_URL}
${COMMON_FOOTER}`;

    case "/contact":
      return `# Contact & Directions — ${SITE_NAME}

- **Address:** ${ADDRESS}
- **Coordinates:** 44.451934, 26.0982053
- **Phone / WhatsApp:** ${PHONE}
- **Email:** ${EMAIL}
- **Opening Hours:** Monday – Saturday: 12:00 – 22:00 · Sunday: 12:00 – 21:00
- **Weekday Lunch Specials:** Monday – Friday: 12:00 – 16:00
- **Nearest Metro:** Piața Victoriei (M1/M2, 6 min walk / 480 m) · Piața Romană (M2, 9 min walk / 720 m)
- **Google Maps:** ${MAPS_URL}
- **Facebook:** ${FACEBOOK_URL}
- **Instagram:** ${INSTAGRAM_URL}
- **Online Reservations:** ${LIVE_URL}/reservations
${COMMON_FOOTER}`;

    case "/privacy":
      return `# Privacy Policy — ${SITE_NAME}

${SITE_NAME} ("Dami", Strada Grigore Alexandrescu 106A, Sector 1, Bucharest, Romania) respects guest privacy under the EU General Data Protection Regulation (GDPR).

## Data We Collect
- **Table Reservations:** Name, email, phone number, party size, date/time, seating preference, and optional dietary/occasion notes — stored strictly to confirm and manage your booking.
- **No Third-Party Ad Trackers:** This public website does not use advertising cookies or sell personal information.
- **Cookies:** Only an essential \`HttpOnly\`, \`SameSite=Strict\`, \`Secure\` session cookie is issued to authenticated restaurant staff inside the CMS.

## Security & Retention
All traffic is encrypted over HTTPS (HSTS enforced). Database and media assets run on encrypted AWS Aurora PostgreSQL and private AWS S3 storage in \`ap-south-1\`.

## Your GDPR Rights
Request access, correction, or deletion of your reservation data anytime at **${EMAIL}** or **${PHONE}**.
${COMMON_FOOTER}`;

    case "/docs":
      return `# Dami Korean Kitchen & Sushi API Documentation

Public, zero-authentication REST API enabling AI agents, assistants, and web clients to discover live menu pricing in RON, read verified restaurant facts, and create or look up table reservations.

## Base URLs
- **Production (AWS Amplify):** \`${LIVE_URL}\`
- **Local Development:** \`http://localhost:3000\`

## Authentication, Versioning & Rate Limits
- **Authentication:** None required for public endpoints.
- **Versioning Policy:** Current API version is \`1.2\`, advertised on every API response via \`X-API-Version: 1.2\`. Breaking changes are introduced under a new versioned path (\`/api/v2/...\`) with at least 90 days of \`Deprecation\` and \`Sunset\` headers.
- **Rate Limits:** Every \`/api/*\` response includes RFC rate-limit headers (\`RateLimit-Limit: 120\`, \`RateLimit-Remaining\`, \`RateLimit-Reset: 60\`, \`RateLimit-Policy: 120;w=60\`). Exceeding limits returns HTTP \`429\` with \`Retry-After\`.
- **Markdown Negotiation:** Public HTML pages return clean Markdown with \`Content-Type: text/markdown; charset=utf-8\` and \`Vary: Accept\` when requested with \`Accept: text/markdown\`.

## Endpoints
1. \`GET /api/menu?category=&dietary=&spice=&q=&sort=&page=&limit=\` — Filter live dishes priced in RON
2. \`GET /api/site\` — Restaurant NAP, coordinates, hours, hero slides, testimonials, and FAQs
3. \`POST /api/reservations\` — Book a table (instant \`DAMI-XXXXXX\` code, zero fees)
4. \`GET /api/reservations?code=DAMI-XXXXXX\` — Look up reservation status
5. \`GET /api/health\` — API, Aurora PostgreSQL, and S3/CloudFront readiness probe

## Specifications
- OpenAPI 3.1.0 Spec: \`${LIVE_URL}/openapi.json\`
- A2A Agent Card: \`${LIVE_URL}/.well-known/agent-card.json\`
- AI Plugin Manifest: \`${LIVE_URL}/.well-known/ai-plugin.json\`
- LLM Quick Reference: \`${LIVE_URL}/llms.txt\`
- LLM Full Reference: \`${LIVE_URL}/llms-full.txt\`
`;

    default:
      return null;
  }
}
