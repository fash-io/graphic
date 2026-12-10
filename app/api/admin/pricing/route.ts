import { NextResponse } from "next/server";
import { authorizeAdminApiRequest } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { contentSettings, products } from "@/lib/db/schema";
import { isRecord } from "@/lib/input";
import { STANDARD_TEE_PRICE_SETTING } from "@/lib/pricing";

export async function PATCH(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError

  const body: unknown = await request.json().catch(() => null);
  if (
    !isRecord(body) ||
    typeof body.priceNgn !== "number" ||
    !Number.isSafeInteger(body.priceNgn) ||
    body.priceNgn <= 0
  ) {
    return NextResponse.json(
      { error: "Enter a valid standard price in whole NGN." },
      { status: 400 },
    );
  }

  const priceNgn = body.priceNgn;
  await db.transaction(async (tx) => {
    await tx
      .insert(contentSettings)
      .values({
        key: STANDARD_TEE_PRICE_SETTING,
        value: priceNgn,
      })
      .onConflictDoUpdate({
        target: contentSettings.key,
        set: { value: priceNgn, updatedAt: new Date() },
      });
    await tx.update(products).set({ priceNgn });
  });

  return NextResponse.json({ priceNgn });
}
