import { NextResponse } from "next/server";
import { ACCEPTED_FILE_TYPES, MAX_FILE_BYTES } from "@/lib/submission";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { putObject } from "@/lib/s3";

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "application/pdf": "pdf",
};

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

export async function POST(request: Request) {
  if (!rateLimit(`upload:${clientKey(request)}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many uploads from this connection. Try again in a few minutes." },
      { status: 429 },
    );
  }

  const sameOrigin = isSameOrigin(request);
  if (!sameOrigin) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("artwork");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Add your artwork file." }, { status: 400 });
  }
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "Use a PNG, JPG or PDF under 10 MB." }, { status: 400 });
  }
  if (!(ACCEPTED_FILE_TYPES as readonly string[]).includes(file.type)) {
    return NextResponse.json({ error: "Use a PNG, JPG or PDF." }, { status: 400 });
  }

  const extension = EXTENSIONS[file.type];
  const pathname = `submissions/${crypto.randomUUID().replaceAll("-", "")}.${extension}`;

  try {
    await putObject(pathname, Buffer.from(await file.arrayBuffer()), file.type);
    return NextResponse.json({ pathname }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[v0] S3 upload error:", error);
    return NextResponse.json({ error: "Upload could not start." }, { status: 500 });
  }
}
