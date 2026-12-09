import { readFile } from 'node:fs/promises'
import { Pool } from 'pg'

function readEnvFile(contents) {
  const values = {}
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^([^#][^=]*)=(.*)$/)
    if (match) values[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, '')
  }
  return values
}

const connectionString = process.env.DATABASE_URL
  || readEnvFile(await readFile('.env.local', 'utf8').catch(() => '')).DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is not configured')
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
})

const schemaSql = `
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price_usd INTEGER NOT NULL,
  price_ngn INTEGER NOT NULL,
  note TEXT NOT NULL,
  image TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  edition TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS submissions (
  id SERIAL PRIMARY KEY,
  creator_name TEXT NOT NULL,
  handle TEXT NOT NULL,
  email TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  items JSONB NOT NULL,
  total_usd INTEGER NOT NULL,
  total_ngn INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'received',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_zone TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS product_images (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt TEXT NOT NULL,
  label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS collections (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  release_year INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  campaign_line TEXT NOT NULL,
  description TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS creators (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  handle TEXT NOT NULL,
  medium TEXT NOT NULL,
  portrait_image TEXT NOT NULL,
  introduction TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  consented BOOLEAN NOT NULL DEFAULT TRUE,
  source TEXT NOT NULL DEFAULT 'homepage',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS product_images_product_sort_idx
ON product_images(product_id, sort_order);

INSERT INTO products (slug, name, category, price_usd, price_ngn, note, image, image_alt, edition)
VALUES
  ('copy-machine-romance', 'Copy Machine Romance', 'RAW', 28, 43500, 'A love letter with bad registration.', '/products/copy-machine-romance.png', 'Ivory T-shirt with a rough red and black heart print.', '001-A'),
  ('flower-with-teeth', 'Flower With Teeth', 'POP', 28, 43500, 'Cute until you get too close.', '/products/flower-with-teeth.png', 'Black T-shirt with a bright yellow grinning flower print.', '001-B'),
  ('something-is-wrong', 'Something Is Wrong', 'ODD', 30, 46500, 'No further explanation.', '/products/something-is-wrong.png', 'Black T-shirt with a strange red and cream face print.', '001-C'),
  ('too-much-feeling', 'Too Much Feeling', 'TYPE', 28, 43500, 'For wearing on the outside.', '/products/too-much-feeling.png', 'Dusty pink T-shirt with an expressive red heart print.', '001-D')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  price_usd = EXCLUDED.price_usd,
  price_ngn = EXCLUDED.price_ngn,
  note = EXCLUDED.note,
  image = EXCLUDED.image,
  image_alt = EXCLUDED.image_alt,
  edition = EXCLUDED.edition;

INSERT INTO collections (slug, name, release_year, status, campaign_line, description, cover_image)
VALUES (
  'vol-001',
  'GRAPHIC. VOL. 001',
  2026,
  'active',
  'The world is the designer.',
  'The first collection brings together four original graphic T-shirts from selected artists and perspectives.',
  '/graphic-campaign.png'
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  release_year = EXCLUDED.release_year,
  status = EXCLUDED.status,
  campaign_line = EXCLUDED.campaign_line,
  description = EXCLUDED.description,
  cover_image = EXCLUDED.cover_image;

INSERT INTO creators (slug, name, handle, medium, portrait_image, introduction)
VALUES
  ('tapeworm-press', 'Tapeworm Press', '@tapeworm.press', 'Print / collage', '/creators/tapeworm-press.png', 'Collage, print, and torn-paper graphics made for the wall.'),
  ('sunny-side-down', 'Sunny Side Down', '@sunnysidedown', 'Illustration', '/creators/sunny-side-down.png', 'Bright, oddball illustration with a cheerful point of view.'),
  ('mono-mother', 'Mono Mother', '@lou.draws', 'Linework', '/creators/mono-mother.png', 'Line-led work, sharp portraits, and hand-drawn detail.'),
  ('bad-weather-club', 'Bad Weather Club', '@badweather.club', 'Graphic design', '/creators/bad-weather-club.png', 'Weather reports from the loud end of the visual spectrum.')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  handle = EXCLUDED.handle,
  medium = EXCLUDED.medium,
  portrait_image = EXCLUDED.portrait_image,
  introduction = EXCLUDED.introduction;

INSERT INTO product_images (product_id, url, alt, label, sort_order)
SELECT p.id, '/products/copy-machine-romance.png', 'Ivory T-shirt with a rough red and black heart print.', '01 / Front', 1
FROM products p WHERE p.slug = 'copy-machine-romance'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, alt, label, sort_order)
SELECT p.id, '/products/copy-machine-romance.png', 'Photography pending: print detail view.', '02 / Print detail', 2
FROM products p WHERE p.slug = 'copy-machine-romance'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, alt, label, sort_order)
SELECT p.id, '/products/copy-machine-romance.png', 'Photography pending: back view.', '03 / Back', 3
FROM products p WHERE p.slug = 'copy-machine-romance'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, alt, label, sort_order)
SELECT p.id, '/products/copy-machine-romance.png', 'Photography pending: model view.', '04 / Worn', 4
FROM products p WHERE p.slug = 'copy-machine-romance'
ON CONFLICT DO NOTHING;
`

try {
  await pool.query(schemaSql)
  console.log('Neon database schema is ready and launch products are seeded.')
} finally {
  await pool.end()
}
