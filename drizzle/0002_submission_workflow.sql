ALTER TABLE "submissions" ADD COLUMN IF NOT EXISTS "submission_key" text;
--> statement-breakpoint
UPDATE "submissions"
SET "submission_key" = 'legacy-' || "id"::text
WHERE "submission_key" IS NULL OR "submission_key" = '';
--> statement-breakpoint
ALTER TABLE "submissions" ALTER COLUMN "submission_key" SET NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "submissions_submission_key_idx"
ON "submissions" ("submission_key");
--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN IF NOT EXISTS "preferred_garment_colour" text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN IF NOT EXISTS "artwork_object_key" text;
--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN IF NOT EXISTS "original_filename" text;
--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN IF NOT EXISTS "artwork_mime_type" text;
--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN IF NOT EXISTS "artwork_size" integer;
--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN IF NOT EXISTS "admin_notes" text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN IF NOT EXISTS "updated_at" timestamptz NOT NULL DEFAULT now();
--> statement-breakpoint
ALTER TABLE "submissions" ALTER COLUMN "status" SET DEFAULT 'new';
