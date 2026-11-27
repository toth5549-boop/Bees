import { timingSafeEqual } from "node:crypto";

/**
 * حارس هوية بسيط لدوال الخادم (v45).
 * - يقرأ MURABBI_API_TOKEN من بيئة الخادم، ويقارن بالرمز القادم من الجهاز.
 * - إذا لم يُضبط الرمز يُرفض الطلب (server_not_configured)، إلا إن ضُبط MURABBI_ALLOW_OPEN=1 صراحةً (للتجربة المحلية فقط).
 * هذا حاجز مؤقت قبل بناء دخول حقيقي على الخادم في 2.0؛ ليس بديلاً عنه.
 */
export type GuardResult = "ok" | "unauthorized" | "server_not_configured";

export function cleanToken(value: unknown): string {
  return String(value || "").trim().slice(0, 200);
}

export function checkToken(supplied: unknown, expectedEnv: string | undefined = process.env.MURABBI_API_TOKEN, allowOpenEnv: string | undefined = process.env.MURABBI_ALLOW_OPEN): GuardResult {
  const expected = String(expectedEnv || "").trim();
  if (!expected) return String(allowOpenEnv || "") === "1" ? "ok" : "server_not_configured";
  const given = cleanToken(supplied);
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return "unauthorized";
  return timingSafeEqual(a, b) ? "ok" : "unauthorized";
}
