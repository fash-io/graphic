import { boolean, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core'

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
  availability: text('availability').notNull().default('preorder_open'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const productVariants = pgTable('product_variants', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  size: text('size').notNull(),
  colour: text('colour').notNull(),
  sku: text('sku').notNull().default(''),
  preorderQuantity: integer('preorder_quantity').notNull().default(0),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const submissions = pgTable('submissions', {
  id: serial('id').primaryKey(),
  submissionKey: text('submission_key').notNull().unique(),
  creatorName: text('creator_name').notNull(),
  handle: text('handle').notNull(),
  email: text('email').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  preferredGarmentColour: text('preferred_garment_colour').notNull().default(''),
  image: text('image'),
  artworkObjectKey: text('artwork_object_key'),
  originalFilename: text('original_filename'),
  artworkMimeType: text('artwork_mime_type'),
  artworkSize: integer('artwork_size'),
  status: text('status').notNull().default('new'),
  adminNotes: text('admin_notes').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  reference: text('reference').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull(),
  address: text('address').notNull(),
  phone: text('phone').notNull().default(''),
  deliveryZone: text('delivery_zone').notNull().default(''),
  state: text('state').notNull().default(''),
  deliveryInstructions: text('delivery_instructions').notNull().default(''),
  items: jsonb('items').notNull(),
  totalUsd: integer('total_usd').notNull(),
  totalNgn: integer('total_ngn').notNull(),
  deliveryFeeNgn: integer('delivery_fee_ngn').notNull().default(0),
  paymentStatus: text('payment_status').notNull().default('pending'),
  fulfilmentStatus: text('fulfilment_status').notNull().default('order_confirmed'),
  paystackReference: text('paystack_reference'),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  trackingReference: text('tracking_reference'),
  trackingCarrier: text('tracking_carrier'),
  fulfilmentNotes: text('fulfilment_notes').notNull().default(''),
  refundStatus: text('refund_status').notNull().default('none'),
  refundReference: text('refund_reference'),
  refundedAmountNgn: integer('refunded_amount_ngn').notNull().default(0),
  pendingRefundAmountNgn: integer('pending_refund_amount_ngn').notNull().default(0),
  cancellationReason: text('cancellation_reason').notNull().default(''),
  status: text('status').notNull().default('received'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const paymentEvents = pgTable('payment_events', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  reference: text('reference').notNull(),
  event: text('event').notNull(),
  payload: jsonb('payload').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex('payment_events_reference_event_idx').on(table.reference, table.event)])

export const shippingZones = pgTable('shipping_zones', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  feeNgn: integer('fee_ngn').notNull(),
  estimatedDelivery: text('estimated_delivery').notNull().default(''),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const preorders = pgTable('preorders', {
  id: serial('id').primaryKey(),
  collectionSlug: text('collection_slug').notNull().unique(),
  status: text('status').notNull().default('closed'),
  opensAt: timestamp('opens_at', { withTimezone: true }),
  closesAt: timestamp('closes_at', { withTimezone: true }),
  minimumThreshold: integer('minimum_threshold').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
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
  consented: boolean('consented').notNull().default(false),
  consentedAt: timestamp('consented_at', { withTimezone: true }),
  unsubscribedAt: timestamp('unsubscribed_at', { withTimezone: true }),
  source: text('source').notNull().default('homepage'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const contentSettings = pgTable('content_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const adminNotifications = pgTable('admin_notifications', {
  id: serial('id').primaryKey(),
  event: text('event').notNull(),
  recipient: text('recipient').notNull().default(''),
  status: text('status').notNull().default('pending'),
  detail: text('detail').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const preorderAudit = pgTable('preorder_audit', {
  id: serial('id').primaryKey(),
  collectionSlug: text('collection_slug').notNull(),
  action: text('action').notNull(),
  beforeValue: jsonb('before_value'),
  afterValue: jsonb('after_value').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
