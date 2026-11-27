import { createMiddleware } from "@tanstack/react-start";

/**
 * Session gate for منحل server functions.
 * Uses the app auth (`requireUserId` + same-site check + preview bearer).
 * A missing session does not throw: the handler returns `{ error: "unauthorized" }`.
 */
export const murabbiSession = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const { getBearerToken } = await import("@/lib/auth/client");
    return next({ sendContext: { bearerToken: getBearerToken() ?? undefined } });
  })
  .server(async ({ next, context }) => {
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    const { requireUserId, UnauthorizedError } = await import("@/lib/auth/verify.server");
    assertSameSiteRequest();
    try {
      const userId = await requireUserId(context.bearerToken);
      return next({ context: { userId } });
    } catch (error) {
      if (error instanceof UnauthorizedError || (error instanceof Error && error.message === "Unauthorized")) {
        return next({ context: { userId: "" } });
      }
      throw error;
    }
  });
