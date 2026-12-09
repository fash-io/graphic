import { boolean, integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  priceUsd: integer('price_usd').notNull(),
  priceNgn: integer('price_ngn').notNull(),
  note: text('note').notNull(),
  image: text('image').notNull(),
  imageAlt: text('image_alt').notNull(),
  edition: text('edition').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const submissions = pgTable('submissions', {
  id: serial('id').primaryKey(),
  creatorName: text('creator_name').notNull(),
  handle: text('handle').notNull(),
  email: text('email').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  image: text('image'),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  name: text('name').notNull(),
  address: text('address').notNull(),
  phone: text('phone').notNull().default(''),
  deliveryZone: text('delivery_zone').notNull().default(''),
  items: jsonb('items').notNull(),
  totalUsd: integer('total_usd').notNull(),
  totalNgn: integer('total_ngn').notNull(),
  status: text('status').notNull().default('received'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const productImages = pgTable('product_images', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  alt: text('alt').notNull(),
  label: text('label').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  rating: integer('rating').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  verified: integer('verified').notNull().default(0),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const collections = pgTable('collections', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  releaseYear: integer('release_year').notNull(),
  status: text('status').notNull().default('active'),
  campaignLine: text('campaign_line').notNull(),
  description: text('description').notNull(),
  coverImage: text('cover_image').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const creators = pgTable('creators', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  handle: text('handle').notNull(),
  medium: text('medium').notNull(),
  portraitImage: text('portrait_image').notNull(),
  introduction: text('introduction').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  consented: boolean('consented').notNull().default(true),
  source: text('source').notNull().default('homepage'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
