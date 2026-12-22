# GRAPHIC. Storefront

## Database migrations

`pnpm db:setup` is a one-time bootstrap for the existing Neon schema. It does
not overwrite existing product or creator records. After the initial setup,
apply versioned, additive Drizzle migrations with `pnpm db:migrate`; use that
command for normal deployments. Migration SQL lives in `drizzle/` and is
tracked by Drizzle's migration ledger.

## Admin authentication

The admin area uses Better Auth sessions stored in Neon. Configure
`BETTER_AUTH_SECRET` (at least 32 characters), `BETTER_AUTH_URL`,
`DATABASE_URL`, and `NEXT_PUBLIC_APP_URL`; do not reuse the former
single-password login.

After running the database setup and migrations, provision the first admin
through Better Auth's CLI from the project root:

```powershell
pnpm dlx auth@latest create-admin --email you@example.com --name "GRAPHIC Owner" --role admin
```

The admin form only accepts existing accounts. Public sign-up is disabled.

## Submission email notifications

Submission notifications use EmailJS when `EMAILJS_SERVICE_ID`,
`EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, and `EMAILJS_PRIVATE_KEY` are
configured. Enable server-side API access in the EmailJS account security
settings. Set `GRAPHIC_ADMIN_EMAIL` to the address that should receive
submission alerts.

The EmailJS template should accept `to_email`, `subject`, and `message`
template parameters. If EmailJS is not configured, the existing Resend
variables (`RESEND_API_KEY` and `RESEND_FROM`) remain available as a fallback.

## Neon database setup

1. Create a Neon project and database.
2. Copy the database connection string.
3. Create a local `.env.local` file.
4. Set `DATABASE_URL` to the Neon connection string.
5. Restart the Next.js development server.

Never commit `.env.local` or share a database secret in source files or chat.

All regular VOL. 001 T-shirts use one standard NGN price. Set
`STANDARD_TEE_PRICE_NGN` before the first database setup; the current launch
price is ₦28,000. Administrators can update the collection-wide price in Admin → Products.
Routine database setup does not overwrite existing product or creator
records. Demo records are inserted only when `SEED_DEMO_DATA=true` and
`NODE_ENV=development` are explicitly set.

## Image storage

Neon stores PostgreSQL data, image URLs, and image metadata. It is not a public object-storage/CDN service. The launch images are currently served from `public/` and their URLs are recorded in Neon through `scripts/setup-neon.mjs`.

Neon Object Storage is available through the protected `/api/admin/media` upload endpoint. Uploaded images are stored in the `NEON_S3_BUCKET` bucket and served through `/api/media/[key]`. Configure `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_REGION` before uploading.
