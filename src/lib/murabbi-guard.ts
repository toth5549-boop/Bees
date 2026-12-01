import { createMiddleware } from "@tanstack/react-start";

/**
 * Session gate for منحل server functions.
 * Murabbi Cloud uses its own server-side HMAC/Argon2id authentication in
 * murabbi-sync-core.ts, so a disabled Better Auth flag (VITE_AUTH_ENABLED=false)
 * with DATABASE_URL configured must NOT reject requests with HTTP 500.
 */
export const murabbiSession = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const { getBearerToken } = await import("@/lib/auth/client");
    return next({ sendContext: { bearerToken: getBearerToken() ?? undefined } });
  })
  .server(async ({ next, context }) => {
    const { assertSameSiteRequest, CrossSiteRequestError } = await import("@/lib/auth/isolation.server");
    const { requireUserId } = await import("@/lib/auth/verify.server");
    try {
      assertSameSiteRequest();
    } catch (error) {
      if (error instanceof CrossSiteRequestError) return next({ context: { userId: "" } });
      throw error;
    }
    try {
      const userId = await requireUserId(context.bearerToken);
      return next({ context: { userId } });
    } catch {
      return next({ context: { userId: "" } });
    }
  });
