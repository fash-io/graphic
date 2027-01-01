import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { submissions } from "@/lib/db/schema";
import {
  ACCEPTED_FILE_TYPES,
  GARMENT_COLOUR_VALUES,
  MAX_FILE_BYTES,
  MAX_TEXT,
} from "@/lib/submission";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { sendAdminNewUpload, sendSubmitterConfirmation } from "@/lib/notifications";
import { deleteObject, headObject } from "@/lib/s3";

const ARTWORK_PATHNAME = /^submissions\/[A-Za-z0-9-]{12,80}\.(png|jpg|jpeg|pdf)$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REFERENCE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function newReference(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let code = "";
  for (const byte of bytes) code += REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length];
  return `VOL001-${code}`;
}

function text(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max + 1);
}

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function uniqueViolation(error: unknown): { constraint: string } | null {
  const candidates = [error, (error as { cause?: unknown })?.cause];
  for (const candidate of candidates) {
    if (
      candidate &&
      typeof candidate === "object" &&
      (candidate as { code?: string }).code === "23505"
    ) {
      return { constraint: String((candidate as { constraint?: string }).constraint ?? "") };
    }
  }
  return null;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("Forbidden.", 403);
  if (!rateLimit(`submit:${clientKey(request)}`, 8, 10 * 60 * 1000)) {
    return fail("Too many submissions from this connection. Try again in a few minutes.", 429);
  }

  const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!payload) return fail("That submission didn't come through properly. Try again.");

  // Honeypot field that real visitors never see.
  if (text(payload.website, 200)) return fail("That submission didn't come through properly.");

  const name = text(payload.name, MAX_TEXT.name);
  const email = text(payload.email, MAX_TEXT.email).toLowerCase();
  const social = text(payload.social, MAX_TEXT.social);
  const title = text(payload.title, MAX_TEXT.title);
  const description = text(payload.description, MAX_TEXT.description);
  const colour = typeof payload.colour === "string" ? payload.colour : "";

  if (name.length < 2 || name.length > MAX_TEXT.name) {
    return fail("Check the creator name and try again.");
  }
  if (!EMAIL_RE.test(email) || email.length > MAX_TEXT.email) {
    return fail("Check the email address and try again.");
  }
  if (social.length > MAX_TEXT.social) {
    return fail("The social link is too long.");
  }
  if (title.length < 1 || title.length > MAX_TEXT.title) {
    return fail("Check the design title and try again.");
  }
  if (description.length > MAX_TEXT.description) {
    return fail("The note is too long.");
  }
  if (!GARMENT_COLOUR_VALUES.includes(colour)) {
    return fail("Choose a garment colour option and try again.");
  }
  if (payload.consent !== true) {
    return fail("Confirm the artwork is yours to send before filing the ticket.");
  }

  const artwork = (payload.artwork ?? null) as Record<string, unknown> | null;
  const pathname = typeof artwork?.pathname === "string" ? artwork.pathname : "";
  if (!ARTWORK_PATHNAME.test(pathname)) {
    return fail("The artwork upload is missing. Choose your file again and resend.");
  }

  const fileName = text(artwork?.fileName, 160).replace(/[\\/]+/g, "-") || "artwork";

  let blob: Awaited<ReturnType<typeof headObject>> | null = null;
  try {
    blob = await headObject(pathname);
  } catch {
    blob = null;
  }
  if (!blob) {
    return fail("We couldn't find the uploaded artwork. Choose the file again and resend.");
  }
  if (blob.size <= 0 || blob.size > MAX_FILE_BYTES) {
    await deleteObject(pathname).catch(() => null);
    return fail("That file is over 10 MB. Export a smaller one and resend.");
  }
  const contentType = blob.contentType;
  if (!(ACCEPTED_FILE_TYPES as readonly string[]).includes(contentType)) {
    await deleteObject(pathname).catch(() => null);
    return fail("Use a PNG, JPG or PDF for the artwork.");
  }

  try {
    let row: typeof submissions.$inferSelect | undefined;

    for (let attempt = 0; attempt < 4 && !row; attempt += 1) {
      try {
        const [inserted] = await db
          .insert(submissions)
          .values({
            reference: newReference(),
            name,
            email,
            social: social || null,
            title,
            colour,
            description: description || null,
            fileName,
            filePathname: pathname,
            fileSize: blob.size,
            fileType: contentType,
          })
          .returning();
        row = inserted;
      } catch (error) {
        const violation = uniqueViolation(error);
        if (violation && attempt < 3) {
          if (violation.constraint.includes("reference")) continue;
          if (violation.constraint.includes("file_pathname")) {
            return fail("That upload was already filed. Send a fresh ticket.", 409);
          }
        }
        throw error;
      }
    }

    if (!row) return fail("We couldn't file that ticket just now. Try again in a minute.", 500);

    const notice = {
      reference: row.reference,
      name: row.name,
      email: row.email,
      social: row.social,
      title: row.title,
      colour: row.colour,
      description: row.description,
      fileName: row.fileName,
      fileSize: row.fileSize,
      fileType: row.fileType,
      createdAt: row.createdAt,
    };

    const emailResults = await Promise.allSettled([
      sendAdminNewUpload(notice),
      sendSubmitterConfirmation(notice),
    ]);
    emailResults.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(
          index === 0 ? "[v0] admin upload email failed:" : "[v0] submitter email failed:",
          result.reason,
        );
      }
    });

    return NextResponse.json(
      {
        receipt: {
          reference: row.reference,
          name: row.name,
          email: row.email,
          title: row.title,
          colour: row.colour,
          fileName: row.fileName,
          receivedAt: row.createdAt.toISOString(),
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[v0] submission insert error:", error);
    await deleteObject(pathname).catch(() => null);
    return fail("We couldn't file that ticket just now. Try again in a minute.", 500);
  }
}
