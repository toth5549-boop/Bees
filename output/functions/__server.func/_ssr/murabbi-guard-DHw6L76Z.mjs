import { n as createMiddleware } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/murabbi-guard-DHw6L76Z.js
/**
* Session gate for منحل server functions.
* Murabbi Cloud uses its own server-side HMAC/Argon2id authentication in
* murabbi-sync-core.ts, so a disabled Better Auth flag (VITE_AUTH_ENABLED=false)
* with DATABASE_URL configured must NOT reject requests with HTTP 500.
*/
var murabbiSession = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-C1_XtLIR.mjs");
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { assertSameSiteRequest, CrossSiteRequestError } = await import("./isolation.server-_hq0tw-r.mjs");
	const { requireUserId } = await import("./verify.server-DwlOqT3g.mjs");
	try {
		assertSameSiteRequest();
	} catch (error) {
		if (error instanceof CrossSiteRequestError) return next({ context: { userId: "" } });
		throw error;
	}
	try {
		return next({ context: { userId: await requireUserId(context.bearerToken) } });
	} catch {
		return next({ context: { userId: "" } });
	}
});
//#endregion
export { murabbiSession as t };
