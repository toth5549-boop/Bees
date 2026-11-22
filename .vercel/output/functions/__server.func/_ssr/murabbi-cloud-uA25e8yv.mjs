import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
import { createHash, createHmac } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/murabbi-cloud-uA25e8yv.js
var LISTS = [
	"hives",
	"tasks",
	"messages",
	"expenses",
	"payments",
	"queens",
	"harvests",
	"extractions",
	"inventoryMoves",
	"sales",
	"relocationEvents",
	"notices",
	"careLogs",
	"seasons",
	"users",
	"partners",
	"messageTemplates",
	"taskTemplates",
	"activity",
	"conflicts",
	"devices"
];
function env(name) {
	return (process.env[name] || "").trim();
}
function configured() {
	return Boolean(env("R2_ACCESS_KEY_ID") && env("R2_SECRET_ACCESS_KEY") && env("R2_BUCKET_NAME") && (env("R2_ENDPOINT") || env("R2_ACCOUNT_ID")));
}
function recordKey(item, index) {
	if (!item || typeof item !== "object") return "i:" + index;
	const row = item;
	if (row.id) return "id:" + String(row.id);
	if (row.code) return "code:" + String(row.code);
	return "raw:" + JSON.stringify(row).slice(0, 180);
}
function stamp(item, times, key) {
	if (typeof times[key] === "number") return times[key];
	const raw = item.updatedAt || item.createdAt || item.date || "";
	const parsed = Date.parse(String(raw));
	return Number.isNaN(parsed) ? 0 : parsed;
}
function mergeList(left, right, times) {
	const items = [...Array.isArray(left) ? left : [], ...Array.isArray(right) ? right : []];
	const map = /* @__PURE__ */ new Map();
	const score = /* @__PURE__ */ new Map();
	items.forEach((item, index) => {
		if (!item || typeof item !== "object") return;
		const row = item;
		const key = recordKey(row, index);
		const when = stamp(row, times, key);
		const prev = map.get(key);
		if (!prev || when >= (score.get(key) || 0)) {
			const next = {
				...prev || {},
				...row
			};
			if (prev && (Array.isArray(prev.inspections) || Array.isArray(row.inspections))) next.inspections = mergeList(prev.inspections, row.inspections, times);
			if (prev && (Array.isArray(prev.photos) || Array.isArray(row.photos))) next.photos = mergeList(prev.photos, row.photos, times);
			if (prev && (Array.isArray(prev.transfers) || Array.isArray(row.transfers))) next.transfers = mergeList(prev.transfers, row.transfers, times);
			map.set(key, next);
			score.set(key, Math.max(when, score.get(key) || 0));
		} else if (prev) {
			if (Array.isArray(prev.inspections) || Array.isArray(row.inspections)) prev.inspections = mergeList(prev.inspections, row.inspections, times);
			if (Array.isArray(prev.photos) || Array.isArray(row.photos)) prev.photos = mergeList(prev.photos, row.photos, times);
		}
	});
	return [...map.values()];
}
function mergeApiary(local, remote, times) {
	const out = {
		...remote,
		...local
	};
	LISTS.forEach((name) => {
		if (local[name] || remote[name]) out[name] = mergeList(remote[name], local[name], times);
	});
	const localSettings = local.settings && typeof local.settings === "object" ? local.settings : {};
	const safeRemoteSettings = { ...remote.settings && typeof remote.settings === "object" ? remote.settings : {} };
	const safeLocalSettings = { ...localSettings };
	delete safeRemoteSettings.geminiApiKey;
	delete safeRemoteSettings.xaiApiKey;
	delete safeRemoteSettings.openaiApiKey;
	delete safeLocalSettings.geminiApiKey;
	delete safeLocalSettings.xaiApiKey;
	delete safeLocalSettings.openaiApiKey;
	out.settings = {
		...safeRemoteSettings,
		...safeLocalSettings,
		deviceId: safeLocalSettings.deviceId || safeRemoteSettings.deviceId || ""
	};
	return out;
}
function sha256(value) {
	return createHash("sha256").update(value).digest("hex");
}
function hmac(key, value) {
	return createHmac("sha256", key).update(value).digest();
}
async function r2(method, key, body) {
	const access = env("R2_ACCESS_KEY_ID");
	const secret = env("R2_SECRET_ACCESS_KEY");
	const bucket = env("R2_BUCKET_NAME");
	const endpoint = (env("R2_ENDPOINT") || `https://${env("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`).replace(/\/$/, "");
	const host = new URL(endpoint).host;
	const amzdate = (/* @__PURE__ */ new Date()).toISOString().replace(/[:-]|\.\d{3}/g, "");
	const datestamp = amzdate.slice(0, 8);
	const payload = body || "";
	const payloadHash = sha256(payload);
	const canonicalUri = "/" + [bucket, ...key.split("/")].map((part) => encodeURIComponent(part)).join("/");
	const canonicalHeaders = `host:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzdate}\n`;
	const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
	const canonicalRequest = [
		method,
		canonicalUri,
		"",
		canonicalHeaders,
		signedHeaders,
		payloadHash
	].join("\n");
	const scope = `${datestamp}/auto/s3/aws4_request`;
	const stringToSign = [
		"AWS4-HMAC-SHA256",
		amzdate,
		scope,
		sha256(canonicalRequest)
	].join("\n");
	const signing = hmac(hmac(hmac(hmac("AWS4" + secret, datestamp), "auto"), "s3"), "aws4_request");
	const signature = createHmac("sha256", signing).update(stringToSign).digest("hex");
	const response = await fetch(endpoint + canonicalUri, {
		method,
		headers: {
			authorization: `AWS4-HMAC-SHA256 Credential=${access}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
			"x-amz-date": amzdate,
			"x-amz-content-sha256": payloadHash,
			"content-type": "application/json"
		},
		body: method === "PUT" ? payload : void 0
	});
	return {
		status: response.status,
		text: await response.text()
	};
}
async function readCloud() {
	const result = await r2("GET", "sync/apiary.json");
	if (result.status === 404) return {
		state: {},
		times: {}
	};
	if (result.status >= 300) throw new Error("r2_" + result.status);
	const parsed = JSON.parse(result.text || "{}");
	return {
		state: parsed.state || {},
		times: parsed.times || {}
	};
}
async function writeCloud(state, times) {
	const result = await r2("PUT", "sync/apiary.json", JSON.stringify({
		state,
		times,
		savedAt: (/* @__PURE__ */ new Date()).toISOString()
	}));
	if (result.status >= 300) throw new Error("r2_" + result.status);
}
function safeMediaId(value) {
	return typeof value === "string" ? value.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 160) : "";
}
async function readMedia(ids) {
	const media = {};
	for (const id of ids.slice(0, 40)) {
		const safeId = safeMediaId(id);
		if (!safeId) continue;
		const result = await r2("GET", `sync/media/${safeId}.json`);
		if (result.status === 404) continue;
		if (result.status >= 300) throw new Error("r2_media_" + result.status);
		try {
			const parsed = JSON.parse(result.text || "{}");
			if (typeof parsed.dataUrl === "string") media[id] = parsed.dataUrl;
		} catch {}
	}
	return media;
}
async function writeMedia(media) {
	let count = 0;
	for (const [id, dataUrl] of Object.entries(media)) {
		if (count >= 40) break;
		if (typeof dataUrl !== "string" || dataUrl.length > 12582912) continue;
		const safeId = safeMediaId(id);
		if (!safeId) continue;
		const result = await r2("PUT", `sync/media/${safeId}.json`, JSON.stringify({
			dataUrl,
			savedAt: (/* @__PURE__ */ new Date()).toISOString()
		}));
		if (result.status >= 300) throw new Error("r2_media_" + result.status);
		count += 1;
	}
}
function asOp(input) {
	const raw = input && typeof input === "object" ? input : {};
	const times = {};
	if (raw.times && typeof raw.times === "object") Object.entries(raw.times).slice(0, 8e3).forEach(([key, value]) => {
		if (typeof value === "number" && Number.isFinite(value)) times[key.slice(0, 160)] = value;
	});
	const mediaPull = Array.isArray(raw.mediaPull) ? raw.mediaPull.filter((value) => typeof value === "string").slice(0, 40) : [];
	const mediaPush = {};
	if (raw.mediaPush && typeof raw.mediaPush === "object") Object.entries(raw.mediaPush).slice(0, 40).forEach(([id, dataUrl]) => {
		if (typeof dataUrl === "string" && dataUrl.length <= 12582912) mediaPush[id.slice(0, 160)] = dataUrl;
	});
	return {
		action: raw.action === "push" ? "push" : "pull",
		state: raw.state && typeof raw.state === "object" ? raw.state : void 0,
		times,
		mediaPull,
		mediaPush
	};
}
async function run(op) {
	if (!configured()) return {
		ok: false,
		configured: false,
		error: "missing_r2"
	};
	try {
		const current = await readCloud();
		const media = await readMedia(op.mediaPull || []);
		if (op.action === "pull" || !op.state) return {
			ok: true,
			configured: true,
			state: current.state,
			times: current.times,
			media
		};
		if (op.mediaPush) await writeMedia(op.mediaPush);
		const times = {
			...current.times,
			...op.times
		};
		const merged = mergeApiary(op.state, current.state, times);
		await writeCloud(merged, times);
		const again = await readCloud();
		if (JSON.stringify(again.state) !== JSON.stringify(merged)) {
			const second = mergeApiary(merged, again.state, {
				...again.times,
				...times
			});
			await writeCloud(second, {
				...again.times,
				...times
			});
			return {
				ok: true,
				configured: true,
				state: second,
				times: {
					...again.times,
					...times
				}
			};
		}
		return {
			ok: true,
			configured: true,
			state: merged,
			times
		};
	} catch (error) {
		return {
			ok: false,
			configured: true,
			error: error instanceof Error ? error.message.slice(0, 80) : "cloud_failed"
		};
	}
}
var murabbiCloud_createServerFn_handler = createServerRpc({
	id: "21dcf7a9d694c6aca2f3003c67e8f268257c433b33812179414be7db2bdf889f",
	name: "murabbiCloud",
	filename: "src/lib/murabbi-cloud.ts"
}, (opts) => murabbiCloud.__executeServer(opts));
var murabbiCloud = createServerFn({ method: "POST" }).validator((input) => asOp(input)).handler(murabbiCloud_createServerFn_handler, async ({ data }) => run(data));
//#endregion
export { murabbiCloud_createServerFn_handler };
