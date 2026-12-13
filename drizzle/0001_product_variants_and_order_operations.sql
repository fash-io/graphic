CREATE TABLE IF NOT EXISTS "product_variants" (
  "id" serial PRIMARY KEY NOT NULL,
  "product_id" integer NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
  "size" text NOT NULL,
  "colour" text NOT NULL,
  "sku" text NOT NULL DEFAULT '',
  "preorder_quantity" integer NOT NULL DEFAULT 0,
  "active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "product_variants_product_size_colour_idx"
ON "product_variants" ("product_id", "size", "colour");
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "refund_status" text NOT NULL DEFAULT 'none';
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "refund_reference" text;
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "refunded_amount_ngn" integer NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "cancellation_reason" text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "pending_refund_amount_ngn" integer NOT NULL DEFAULT 0;
