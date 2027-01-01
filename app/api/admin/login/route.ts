import { NextResponse } from "next/server";
import { isAdminAuthorization } from "@/lib/admin-auth";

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

  return NextResponse.redirect(new URL("/admin", request.url));
}
