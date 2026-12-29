import { timingSafeEqual } from "node:crypto";

function matches(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isAdminAuthorization(authorization: string | null): boolean {
  if (!authorization?.startsWith("Basic ")) return false;

  let decoded = "";
  try {
    decoded = Buffer.from(authorization.slice(6), "base64").toString("utf8");
  } catch {
    return false;
  }

  const separator = decoded.indexOf(":");
  if (separator < 0) return false;

  const username = decoded.slice(0, separator);
  const password = decoded.slice(separator + 1);
  return (
    matches(username, process.env.GRAPHIC_ADMIN_EMAIL ?? "") &&
    matches(password, process.env.ADMIN_DASHBOARD_PASSWORD ?? "")
  );
}
