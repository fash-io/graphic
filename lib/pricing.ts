import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { contentSettings } from "@/lib/db/schema";
import { DEFAULT_STANDARD_TEE_PRICE_NGN } from "@/lib/pricing-config.mjs";

export { DEFAULT_STANDARD_TEE_PRICE_NGN };
export const STANDARD_TEE_PRICE_SETTING = "standard_tee_price_ngn";

export async function getStandardTeePriceNgn() {
  const configuredPrice = process.env.STANDARD_TEE_PRICE_NGN
    ? Number(process.env.STANDARD_TEE_PRICE_NGN)
    : DEFAULT_STANDARD_TEE_PRICE_NGN;
  if (!Number.isSafeInteger(configuredPrice) || configuredPrice <= 0) {
    throw new Error("STANDARD_TEE_PRICE_NGN must be a positive whole number.");
  }
  if (!process.env.DATABASE_URL) return configuredPrice;

  const [setting] = await db
    .select({ value: contentSettings.value })
    .from(contentSettings)
    .where(eq(contentSettings.key, STANDARD_TEE_PRICE_SETTING))
    .limit(1);

  if (!setting) return configuredPrice;
  const value = setting.value;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    throw new Error("The standard T-shirt price setting is invalid.");
  }
  return value;
}
