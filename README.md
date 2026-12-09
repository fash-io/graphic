# GRAPHIC. Storefront

## Neon database setup

1. Create a Neon project and database.
2. Copy the database connection string.
3. Create a local `.env.local` file.
4. Set `DATABASE_URL` to the Neon connection string.
5. Restart the Next.js development server.

Never commit `.env.local` or share a database secret in source files or chat.

## Image storage

Neon stores PostgreSQL data, image URLs, and image metadata. It is not a public object-storage/CDN service. The launch images are currently served from `public/` and their URLs are recorded in Neon through `scripts/setup-neon.mjs`.

For production media, connect a CDN/object-storage provider and replace the `url`/`image` values with public HTTPS URLs. Do not store large image files directly in PostgreSQL unless an approved archival use case requires them.
