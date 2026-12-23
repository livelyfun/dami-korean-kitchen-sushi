-- Dami | Korean Kitchen & Sushi — CMS-Ready PostgreSQL Schema (Neon Lakebase Postgres)

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_admin_config (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  admin_path TEXT NOT NULL,
  username TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  session_version INT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hero_slides (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  eyebrow_ko TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT NOT NULL,
  cta_label TEXT NOT NULL,
  cta_href TEXT NOT NULL,
  cloudinary_public_id TEXT,
  image_url TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  video_url TEXT,
  poster_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE hero_slides ADD COLUMN IF NOT EXISTS poster_url TEXT;

CREATE TABLE IF NOT EXISTS menu_categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_ko TEXT NOT NULL,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS menu_items (
  id SERIAL PRIMARY KEY,
  category_id INT NOT NULL REFERENCES menu_categories(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_ko TEXT NOT NULL,
  description TEXT NOT NULL,
  price_ron NUMERIC(8, 2) NOT NULL,
  weight_grams INT,
  spice_level INT NOT NULL DEFAULT 0 CHECK (spice_level BETWEEN 0 AND 3),
  dietary_tags TEXT[] NOT NULL DEFAULT '{}',
  is_signature BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  cloudinary_public_id TEXT,
  image_url TEXT,
  image_alt TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id SERIAL PRIMARY KEY,
  cloudinary_public_id TEXT UNIQUE NOT NULL,
  secure_url TEXT NOT NULL,
  width INT,
  height INT,
  format TEXT,
  alt_text TEXT NOT NULL,
  folder TEXT NOT NULL DEFAULT 'dami',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY,
  author_name TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Google Maps',
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  quote TEXT NOT NULL,
  visit_type TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faqs (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS reservations (
  id SERIAL PRIMARY KEY,
  confirmation_code TEXT UNIQUE NOT NULL,
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  party_size INT NOT NULL CHECK (party_size BETWEEN 1 AND 20),
  reservation_date DATE NOT NULL,
  reservation_time TEXT NOT NULL,
  seating_preference TEXT NOT NULL DEFAULT 'Indoor Dining',
  special_requests TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hero_slides_active_order
  ON hero_slides (is_active, sort_order);

CREATE INDEX IF NOT EXISTS idx_menu_categories_active_order
  ON menu_categories (is_active, sort_order);

CREATE INDEX IF NOT EXISTS idx_menu_items_category_order
  ON menu_items (category_id, sort_order)
  WHERE is_available = TRUE;

CREATE INDEX IF NOT EXISTS idx_menu_items_signature
  ON menu_items (sort_order)
  WHERE is_signature = TRUE AND is_available = TRUE;

CREATE INDEX IF NOT EXISTS idx_reservations_date_status
  ON reservations (reservation_date, status);
