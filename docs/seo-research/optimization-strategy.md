# 8-Discipline Optimization Strategy & Implementation Matrix (`Dami | Korean Kitchen & Sushi`)

**Property**: `https://dami-bucharest.ro`  
**Location**: Strada Grigore Alexandrescu 106A, Sector 1, Dorobanți / Piața Victoriei, 010627 Bucharest  
**Coordinates**: `44.451934, 26.0982053` | **Maps**: `https://maps.app.goo.gl/2SFVWNafPgPizGD88`

---

## 1. SEO — On-Page & Bilingual Keyword Architecture

| Page / Route | Primary EN Keywords | Primary RO Local Keywords | Implementation in Codebase |
|---|---|---|---|
| `/` (Home) | Korean restaurant Bucharest, Korean BBQ Bucharest, Korean Kitchen & Sushi Dorobanți | restaurant coreean București, mâncare coreeană Dorobanți, sushi Piața Victoriei | `src/app/layout.tsx`, `src/app/page.tsx`, `HeroCarousel.tsx`, `CulinaryPillars.tsx`, `StorySection.tsx` |
| `/menu` (Full Menu) | Beef Bulgogi Bucharest, Kimchi Jjigae price RON, Aburi Oshi Sushi, Dolsot Bibimbap | meniu restaurant coreean, prețuri sushi Dorobanți, meniu prânz Sector 1 | `src/app/menu/page.tsx`, `MenuShowcase.tsx` (category, dietary, spice, search, sort, pagination) |
| `/reservations` | Reserve Korean BBQ table Bucharest, Dami Bucharest booking | rezervare masă restaurant coreean București, program Dami Dorobanți | `src/app/reservations/page.tsx`, `ReservationForm.tsx` |

---

## 2. AEO — Answer Engine Optimization (Featured Snippets & Voice)

- **Direct-Answer Copy Blocks**: Concise, factual 40–60 word answers for location, metro access, hours, weekday lunch specials (54–59 lei), and dietary accommodations (Vegan, Vegetarian, Gluten-Free).
- **Structured Q&A (`FaqSection.tsx` + `FAQPage` JSON-LD)**: Expandable semantic accordion covering Dorobanți/Piața Victoriei parking & metro access, Korean BBQ vs. Sushi Bar seating, lunch box schedule, and reservation policy.
- **Explicit Dining & Transit Facts**: Rendered in `LocationSection.tsx` and `reservations/page.tsx` so zero-click answer engines extract exact numbers without ambiguity.

---

## 3. GEO — Generative Engine Optimization (LLM Retrieval & Citations)

- **`public/llms.txt`**: Crisp executive summary of Dami's identity, NAP, hours, top signature dishes with RON prices, dietary availability, and direct links.
- **`public/llms-full.txt`**: Complete markdown knowledge base containing:
  - Full 7-category menu catalog with Hangul names (`소불고기`, `김치찌개`, `다미 시그니처 스시`), exact RON pricing, weights in grams, spice ratings (`0–3`), and dietary tags.
  - Neighborhood & transit directions from Piața Victoriei Metro (6 min walk), Piața Romană Metro (9 min walk), and Calea Dorobanți.
  - Machine-readable reservation guide (`POST /api/reservations` / `/reservations`) and video assets metadata.
  - **Security Rule**: Hidden CMS paths are strictly excluded from `llms.txt`, `llms-full.txt`, `sitemap.xml`, and `robots.txt`.

---

## 4. Technical SEO & Core Web Vitals (CWV)

- **Caching & Revalidation**: `unstable_cache` with granular cache tags (`site`, `hero`, `menu`, `testimonials`, `faqs`) invalidated immediately via `revalidateTag(tag, { expire: 0 })` upon CMS mutations.
- **Static Media Cache Headers (`next.config.ts`)**: `Cache-Control: public, max-age=31536000, immutable` for `/videos/*` and `/images/*` assets; security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
- **LCP & Video Budget**:
  - Hero primary LCP image uses `fetchPriority="high"` and `loading="eager"`, served via Cloudinary `f_auto,q_auto,w_1280` optimization where configured.
  - Hero video respects `prefers-reduced-motion: reduce` and uses a lightweight poster image.
  - Secondary videos (`dami-location-map-tour.mp4`, `dami-signature-craft.mp4`) use `preload="metadata"` so zero unrequested video bytes compete with initial LCP.
  - All MP4 files are encoded with `libopenh264`, `yuv420p`, `aac`, `30fps`, and `-movflags +faststart` (`moov` atom at byte 0).
- **Crawl Hygiene**: Canonical URLs on every public route; hidden CMS route is never indexed (`X-Robots-Tag: noindex, nofollow` + `robots: { index: false, follow: false }` on `/cms-internal`).

---

## 5. Local SEO — Dorobanți & Piața Victoriei Dominance

- **NAP Consistency**: Identical Name (`Dami | Korean Kitchen & Sushi`), Address (`Strada Grigore Alexandrescu 106A, Sector 1, 010627 Bucharest, Romania`), and Phone (`+40 770 282 015`) across Footer, LocationSection, Reservations, `StructuredData.tsx`, `llms.txt`, and `maps-place-details.json`.
- **Geo Signals**: `<meta name="geo.position" content="44.451934;26.0982053" />`, `RO-B` region tag, `GeoCoordinates` JSON-LD, and `hasMap` linking to `https://maps.app.goo.gl/2SFVWNafPgPizGD88`.
- **Map-Derived Visual Storytelling**: Extracted Google Maps place views (`public/images/maps/*`) and interactive tour video (`dami-location-map-tour.mp4`) reinforce local landmark relevance.

---

## 6. Content SEO — Bilingual EN/RO & Culinary Provenance

- **Authentic Culinary Narrative**: Highlights Korean Hangul dish names alongside English culinary descriptions and Romanian neighborhood context (`Dorobanți`, `Piața Victoriei`, `Sector 1`, `București`), plus bilingual metadata keywords (`restaurant coreean București`, `mâncare coreeană`, `sushi Dorobanți`, `meniu prânz`).
- **Provenance & Dietary Transparency**: Spice levels (0–3), portion weights (`g`), and explicit dietary labels (`Vegetarian`, `Vegan`, `Gluten-Free`, `Fresh Cut`) across all 24+ menu items.

---

## 7. SXO — Search Experience Optimization

- **Intent-to-Action Friction Removal**:
  - Top-level navigation and sticky tap-to-call phone link (`+40 770 282 015`).
  - `/menu` interactive filtering (Category, Dietary, Spice Level, Search, Sort) + responsive pagination (`8 / 12 / 24` items per page, numbered pages, auto-reset on filter change).
  - Zero-fee instant booking form (`ReservationForm.tsx`) returning immediate `DAMI-XXXXXX` confirmation codes.

---

## 8. AIO — AI Crawler & Structured Schema Optimization

- **Expanded JSON-LD (`src/components/StructuredData.tsx`)**:
  - `Restaurant` with `AggregateRating` (`4.6 / 5`, `480` reviews), `ReserveAction`, `OpeningHoursSpecification`, `GeoCoordinates`, `hasMap`, `knowsAbout`, and `sameAs`.
  - `Menu` with `MenuSection` and `MenuItem` (`Offer` in `RON`, dietary suitability).
  - `VideoObject` entries for `dami-hero-cinematic.mp4`, `dami-location-map-tour.mp4`, and `dami-signature-craft.mp4` (`contentUrl`, `thumbnailUrl`, `uploadDate`, `duration`, `description`).
  - `FAQPage` & `BreadcrumbList`.
- **`src/app/robots.ts`**: Explicit allow rules for `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, and `OAI-SearchBot` on `/`, `/menu`, `/reservations`, `/llms.txt`, and `/llms-full.txt`, while disallowing `/api/` and never exposing the runtime CMS path.
