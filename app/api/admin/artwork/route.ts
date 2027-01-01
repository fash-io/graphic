import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { isAdminAuthorization } from "@/lib/admin-auth";
import { getObject } from "@/lib/s3";

const ARTWORK_PATHNAME = /^submissions\/[A-Za-z0-9-]{12,80}\.(png|jpg|jpeg|pdf)$/;

export async function GET(request: Request) {
  if (!isAdminAuthorization(request.headers.get("authorization"))) {
    return new Response("Authentication required.", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="GRAPHIC. admin", charset="UTF-8"',
        "Cache-Control": "no-store",
      },
    });
  }

  const pathname = new URL(request.url).searchParams.get("pathname") ?? "";
  if (!ARTWORK_PATHNAME.test(pathname)) {
    return NextResponse.json({ error: "Bad artwork path." }, { status: 400 });
  }

  let result: Awaited<ReturnType<typeof getObject>>;
  try {
    result = await getObject(pathname);
  } catch {
    return NextResponse.json({ error: "Artwork not found." }, { status: 404 });
  }

  const fileName = pathname.split("/").pop() ?? "artwork";
  const body = result.body;
  const stream =
    body instanceof Readable
      ? Readable.toWeb(body)
      : body && typeof body === "object" && "transformToWebStream" in body
        ? (body.transformToWebStream as () => ReadableStream)()
        : null;
  if (!stream) {
    return NextResponse.json({ error: "Artwork stream unavailable." }, { status: 500 });
  }

  return new Response(stream, {
    headers: {
      "Content-Type": result.contentType,
      "Content-Disposition": `inline; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
