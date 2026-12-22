import { readFile } from "node:fs/promises";
import { Pool } from "pg";
import { DEFAULT_STANDARD_TEE_PRICE_NGN } from "../lib/pricing-config.mjs";

function readEnvFile(contents) {
  const values = {};
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^([^#][^=]*)=(.*)$/);
    if (match)
      values[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, "");
  }
  return values;
}

const fileEnv = readEnvFile(
  await readFile(".env.local", "utf8").catch(() => ""),
);
const connectionString = process.env.DATABASE_URL || fileEnv.DATABASE_URL;
const seedDemoData =
  (process.env.SEED_DEMO_DATA || fileEnv.SEED_DEMO_DATA) === "true";
if (seedDemoData && process.env.NODE_ENV !== "development") {
  throw new Error("Demo seed data may only be enabled in development");
}
const configuredPrice = Number(
  process.env.STANDARD_TEE_PRICE_NGN ||
    fileEnv.STANDARD_TEE_PRICE_NGN ||
    DEFAULT_STANDARD_TEE_PRICE_NGN,
);
if (!Number.isSafeInteger(configuredPrice) || configuredPrice <= 0) {
  throw new Error("STANDARD_TEE_PRICE_NGN must be a positive whole number");
}

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured");
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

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
  availability TEXT NOT NULL DEFAULT 'preorder_open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS submissions (
  id SERIAL PRIMARY KEY,
  submission_key TEXT NOT NULL UNIQUE,
  creator_name TEXT NOT NULL,
  handle TEXT NOT NULL,
  email TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  preferred_garment_colour TEXT NOT NULL DEFAULT '',
  image TEXT,
  artwork_object_key TEXT,
  original_filename TEXT,
  artwork_mime_type TEXT,
  artwork_size INTEGER,
  status TEXT NOT NULL DEFAULT 'new',
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE submissions ADD COLUMN IF NOT EXISTS submission_key TEXT;
UPDATE submissions SET submission_key = 'legacy-' || id::text WHERE submission_key IS NULL OR submission_key = '';
ALTER TABLE submissions ALTER COLUMN submission_key SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS submissions_submission_key_idx ON submissions(submission_key);
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS preferred_garment_colour TEXT NOT NULL DEFAULT '';
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS artwork_object_key TEXT;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS original_filename TEXT;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS artwork_mime_type TEXT;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS artwork_size INTEGER;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS admin_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE submissions ALTER COLUMN status SET DEFAULT 'new';

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  items JSONB NOT NULL,
  total_usd INTEGER NOT NULL,
  total_ngn INTEGER NOT NULL,
  delivery_fee_ngn INTEGER NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  fulfilment_status TEXT NOT NULL DEFAULT 'order_confirmed',
  paystack_reference TEXT,
  paid_at TIMESTAMPTZ,
  tracking_reference TEXT,
  tracking_carrier TEXT,
  fulfilment_notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'received',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_zone TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS state TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_instructions TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS reference TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_fee_ngn INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS fulfilment_status TEXT NOT NULL DEFAULT 'order_confirmed';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS paystack_reference TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_reference TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_carrier TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS fulfilment_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS refund_status TEXT NOT NULL DEFAULT 'none';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS refund_reference TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS refunded_amount_ngn INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS pending_refund_amount_ngn INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS cancellation_reason TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
UPDATE orders SET reference = 'GRP-' || LPAD(id::text, 6, '0') WHERE reference = '';
CREATE UNIQUE INDEX IF NOT EXISTS orders_reference_idx ON orders(reference);

ALTER TABLE products ADD COLUMN IF NOT EXISTS availability TEXT NOT NULL DEFAULT 'preorder_open';

CREATE TABLE IF NOT EXISTS payment_events (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  reference TEXT NOT NULL,
  event TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS payment_events_reference_event_idx
ON payment_events(reference, event);

CREATE TABLE IF NOT EXISTS shipping_zones (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  fee_ngn INTEGER NOT NULL,
  estimated_delivery TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS preorders (
  id SERIAL PRIMARY KEY,
  collection_slug TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'closed',
  opens_at TIMESTAMPTZ,
  closes_at TIMESTAMPTZ,
  minimum_threshold INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS content_settings (
  id SERIAL PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_notifications (
  id SERIAL PRIMARY KEY,
  event TEXT NOT NULL,
  recipient TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  detail TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS preorder_audit (
  id SERIAL PRIMARY KEY,
  collection_slug TEXT NOT NULL,
  action TEXT NOT NULL,
  before_value JSONB,
  after_value JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
  consented BOOLEAN NOT NULL DEFAULT FALSE,
  consented_at TIMESTAMPTZ,
  unsubscribed_at TIMESTAMPTZ,
  source TEXT NOT NULL DEFAULT 'homepage',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE newsletter_subscribers ALTER COLUMN consented SET DEFAULT FALSE;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS consented_at TIMESTAMPTZ;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS unsubscribed_at TIMESTAMPTZ;
UPDATE newsletter_subscribers
SET consented = FALSE
WHERE consented = TRUE AND consented_at IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS product_images_product_sort_idx
ON product_images(product_id, sort_order);

CREATE TABLE IF NOT EXISTS product_variants (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  colour TEXT NOT NULL,
  sku TEXT NOT NULL DEFAULT '',
  preorder_quantity INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS product_variants_product_size_colour_idx
ON product_variants(product_id, size, colour);

${
  seedDemoData
    ? `
INSERT INTO products (slug, name, category, price_usd, price_ngn, note, image, image_alt, edition, availability)
VALUES
  ('copy-machine-romance', 'Copy Machine Romance', 'RAW', 0, ${configuredPrice}, 'A love letter with bad registration.', '/products/copy-machine-romance.webp', 'Ivory T-shirt with a rough red and black heart print.', '001-A', 'preorder_open'),
  ('flower-with-teeth', 'Flower With Teeth', 'POP', 0, ${configuredPrice}, 'Cute until you get too close.', '/products/flower-with-teeth.webp', 'Black T-shirt with a bright yellow grinning flower print.', '001-B', 'preorder_open'),
  ('something-is-wrong', 'Something Is Wrong', 'ODD', 0, ${configuredPrice}, 'No further explanation.', '/products/something-is-wrong.webp', 'Black T-shirt with a strange red and cream face print.', '001-C', 'preorder_open'),
  ('too-much-feeling', 'Too Much Feeling', 'TYPE', 0, ${configuredPrice}, 'For wearing on the outside.', '/products/too-much-feeling.webp', 'Dusty pink T-shirt with an expressive red heart print.', '001-D', 'preorder_open')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO collections (slug, name, release_year, status, campaign_line, description, cover_image)
VALUES (
  'vol-001',
  'GRAPHIC. VOL. 001',
  2026,
  'active',
  'The world is the designer.',
  'The first collection brings together four original graphic T-shirts from selected artists and perspectives.',
  '/graphic-campaign.webp'
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO preorders (collection_slug, status)
VALUES ('vol-001', 'closed')
ON CONFLICT (collection_slug) DO NOTHING;

INSERT INTO creators (slug, name, handle, medium, portrait_image, introduction)
VALUES
  ('tapeworm-press', 'Tapeworm Press', '@demo.tapeworm', 'Print / collage (fictional)', '/creators/tapeworm-press.webp', 'Fictional demo creator profile. Collage, print, and torn-paper graphics made for the wall.'),
  ('sunny-side-down', 'Sunny Side Down', '@demo.sunny', 'Illustration (fictional)', '/creators/sunny-side-down.webp', 'Fictional demo creator profile. Bright, oddball illustration with a cheerful point of view.'),
  ('mono-mother', 'Mono Mother', '@demo.monomother', 'Linework (fictional)', '/creators/mono-mother.webp', 'Fictional demo creator profile. Line-led work, sharp portraits, and hand-drawn detail.'),
  ('bad-weather-club', 'Bad Weather Club', '@demo.badweather', 'Graphic design (fictional)', '/creators/bad-weather-club.webp', 'Fictional demo creator profile. Weather reports from the loud end of the visual spectrum.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_images (product_id, url, alt, label, sort_order)
SELECT p.id, '/products/copy-machine-romance.webp', 'Ivory T-shirt with a rough red and black heart print.', '01 / Front', 1
FROM products p WHERE p.slug = 'copy-machine-romance'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, alt, label, sort_order)
SELECT p.id, '/products/copy-machine-romance.webp', 'Photography pending: print detail view.', '02 / Print detail', 2
FROM products p WHERE p.slug = 'copy-machine-romance'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, alt, label, sort_order)
SELECT p.id, '/products/copy-machine-romance.webp', 'Photography pending: back view.', '03 / Back', 3
FROM products p WHERE p.slug = 'copy-machine-romance'
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, url, alt, label, sort_order)
SELECT p.id, '/products/copy-machine-romance.webp', 'Photography pending: model view.', '04 / Worn', 4
FROM products p WHERE p.slug = 'copy-machine-romance'
ON CONFLICT DO NOTHING;
`
    : ""
}
`;

try {
  await pool.query(schemaSql);
  await pool.query(
    `INSERT INTO content_settings (key, value)
     VALUES ('standard_tee_price_ngn', $1::jsonb)
     ON CONFLICT (key) DO NOTHING`,
    [JSON.stringify(configuredPrice)],
  );
  const [priceSetting] = (
    await pool.query(
      `SELECT value FROM content_settings WHERE key = 'standard_tee_price_ngn'`,
    )
  ).rows;
  const standardPriceNgn = Number(priceSetting?.value);
  if (!Number.isSafeInteger(standardPriceNgn) || standardPriceNgn <= 0) {
    throw new Error(
      "Stored standard_tee_price_ngn must be a positive whole number",
    );
  }
  const shippingLagos = Number(
    process.env.SHIPPING_LAGOS_NGN || fileEnv.SHIPPING_LAGOS_NGN || 10858,
  );
  const shippingOther = Number(
    process.env.SHIPPING_OTHER_NIGERIA_NGN ||
      fileEnv.SHIPPING_OTHER_NIGERIA_NGN ||
      14835,
  );
  const shippingPickup = Number(
    process.env.SHIPPING_PICKUP_NGN || fileEnv.SHIPPING_PICKUP_NGN || 0,
  );
  await pool.query(
    `INSERT INTO shipping_zones (slug, name, fee_ngn, estimated_delivery, active)
     VALUES
       ('lagos', 'Lagos', $1, 'Estimated 1–3 working days', TRUE),
       ('other-nigeria', 'Other Nigeria', $2, 'Estimated 3–7 working days', TRUE),
       ('pickup', 'Pickup', $3, 'Confirmed separately', TRUE)
     ON CONFLICT (slug) DO NOTHING`,
    [shippingLagos, shippingOther, shippingPickup],
  );
  console.log(
    seedDemoData
      ? "Neon schema is ready; requested demo seed records were inserted only when absent."
      : "Neon schema is ready; existing product and creator records were preserved.",
  );
} finally {
  await pool.end();
}
