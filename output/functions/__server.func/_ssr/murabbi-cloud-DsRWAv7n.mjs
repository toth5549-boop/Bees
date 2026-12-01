import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as murabbiSession } from "./murabbi-guard-DHw6L76Z.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/murabbi-cloud-DsRWAv7n.js
var murabbiCloud_createServerFn_handler = createServerRpc({
	id: "21dcf7a9d694c6aca2f3003c67e8f268257c433b33812179414be7db2bdf889f",
	name: "murabbiCloud",
	filename: "src/lib/murabbi-cloud.ts"
}, (opts) => murabbiCloud.__executeServer(opts));
var murabbiCloud = createServerFn({ method: "POST" }).middleware([murabbiSession]).validator((input) => input).handler(murabbiCloud_createServerFn_handler, async ({ data }) => {
	const { runCloud } = await import("./murabbi-cloud.server-sCJ2HnDR.mjs").then((n) => n.t);
	return runCloud(data);
});
//#endregion
export { murabbiCloud_createServerFn_handler };
