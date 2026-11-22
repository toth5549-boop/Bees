import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/language-lookup-DL51-Rhr.js
var RTL = /* @__PURE__ */ new Set([
	"ar",
	"fa",
	"ur",
	"ps",
	"he",
	"yi",
	"dv",
	"sd",
	"ug",
	"ku",
	"ckb"
]);
var LANGUAGE_TYPES = /* @__PURE__ */ new Set([
	"Q34770",
	"Q1288568",
	"Q33742"
]);
function cleanQuery(input) {
	const raw = input && typeof input === "object" ? input.query : "";
	return String(raw || "").trim().slice(0, 60);
}
async function wiki(params) {
	const url = new URL("https://www.wikidata.org/w/api.php");
	Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
	url.searchParams.set("format", "json");
	const response = await fetch(url, {
		headers: {
			Accept: "application/json",
			"User-Agent": "MurabbiApiary/1.0 (beekeeper field app)"
		},
		signal: AbortSignal.timeout(9e3)
	});
	if (!response.ok) return null;
	return await response.json();
}
function claimIds(entity, prop) {
	return (entity.claims?.[prop] || []).map((claim) => {
		const value = claim?.mainsnak?.datavalue?.value;
		return value && typeof value.id === "string" ? value.id : "";
	}).filter(Boolean);
}
function claimText(entity, prop) {
	const claims = entity.claims?.[prop] || [];
	for (const claim of claims) {
		const value = claim?.mainsnak?.datavalue?.value;
		if (typeof value === "string" && /^[a-z]{2,3}$/.test(value)) return value;
	}
	return "";
}
function labelOf(entity, lang) {
	return entity.labels?.[lang]?.value || "";
}
var murabbiLookupLanguage_createServerFn_handler = createServerRpc({
	id: "6dcd2af20995048dbed7f602ff9b3252510153d09276c7b23f017238edb9d671",
	name: "murabbiLookupLanguage",
	filename: "src/lib/language-lookup.ts"
}, (opts) => murabbiLookupLanguage.__executeServer(opts));
var murabbiLookupLanguage = createServerFn({ method: "POST" }).validator((input) => ({ query: cleanQuery(input) })).handler(murabbiLookupLanguage_createServerFn_handler, async ({ data }) => {
	const query = data.query;
	if (query.length < 2) return {
		ok: true,
		items: []
	};
	try {
		const arabic = /[\u0600-\u06FF]/.test(query);
		const searches = await Promise.all([wiki({
			action: "wbsearchentities",
			type: "item",
			limit: "6",
			language: arabic ? "ar" : "en",
			uselang: arabic ? "ar" : "en",
			search: query
		}), wiki({
			action: "wbsearchentities",
			type: "item",
			limit: "6",
			language: arabic ? "en" : "ar",
			uselang: "en",
			search: query
		})]);
		const ids = [];
		searches.forEach((payload) => {
			(Array.isArray(payload?.search) ? payload?.search : []).forEach((row) => {
				if (row.id && !ids.includes(row.id)) ids.push(row.id);
			});
		});
		if (!ids.length) return {
			ok: true,
			items: []
		};
		const entities = (await wiki({
			action: "wbgetentities",
			ids: ids.slice(0, 8).join("|"),
			props: "claims|labels|descriptions",
			languages: "ar|en"
		}))?.entities || {};
		const items = [];
		ids.forEach((id) => {
			const entity = entities[id];
			if (!entity || items.length >= 6) return;
			const code = claimText(entity, "P218");
			if (!code || items.some((item) => item.code === code)) return;
			const types = claimIds(entity, "P31");
			const description = labelOf(entity, "ar") ? entity.descriptions?.ar?.value || "" : entity.descriptions?.en?.value || "";
			if (!(types.some((type) => LANGUAGE_TYPES.has(type)) || /لغة|language|langue/i.test(description))) return;
			const name = labelOf(entity, "ar") || labelOf(entity, "en") || code;
			items.push({
				code,
				name: name.slice(0, 40),
				native: labelOf(entity, "en").slice(0, 40) || name.slice(0, 40),
				dir: RTL.has(code) ? "rtl" : "ltr",
				description: description.slice(0, 80)
			});
		});
		return {
			ok: true,
			items
		};
	} catch {
		return {
			ok: false,
			items: []
		};
	}
});
//#endregion
export { murabbiLookupLanguage_createServerFn_handler };
