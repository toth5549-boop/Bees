import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import { a as withDbTransaction, i as getSql, t as dbSource } from "./db-B7rXVdnz.mjs";
import { createHash, createHmac } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/murabbi-cloud.server-sCJ2HnDR.js
var murabbi_cloud_server_exports = /* @__PURE__ */ __exportAll({ runCloud: () => runCloud });
function syncCore() {
	return import("./murabbi-sync-core-BFpv5fOd.mjs");
}
function env(name) {
	return (process.env[name] || "").trim();
}
function configured() {
	return Boolean(env("R2_ACCESS_KEY_ID") && env("R2_SECRET_ACCESS_KEY") && env("R2_BUCKET_NAME") && (env("R2_ENDPOINT") || env("R2_ACCOUNT_ID")));
}
function sha256(value) {
	return createHash("sha256").update(value).digest("hex");
}
function hmac(key, value) {
	return createHmac("sha256", key).update(value).digest();
}
var MEDIA_LIMIT = 12e6;
async function r2(method, key, body, match) {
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
	const signed = {
		host,
		"x-amz-content-sha256": payloadHash,
		"x-amz-date": amzdate
	};
	if (match?.ifMatch) signed["if-match"] = match.ifMatch.trim();
	if (match?.ifNoneMatch) signed["if-none-match"] = match.ifNoneMatch.trim();
	const names = Object.keys(signed).sort();
	const canonicalHeaders = names.map((name) => `${name}:${signed[name]}\n`).join("");
	const signedHeaders = names.join(";");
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
	const headers = {
		authorization: `AWS4-HMAC-SHA256 Credential=${access}/${scope}, SignedHeaders=${signedHeaders}, Signature=${createHmac("sha256", signing).update(stringToSign).digest("hex")}`,
		"x-amz-date": amzdate,
		"x-amz-content-sha256": payloadHash,
		"content-type": "application/json"
	};
	if (match?.ifMatch) headers["if-match"] = match.ifMatch.trim();
	if (match?.ifNoneMatch) headers["if-none-match"] = match.ifNoneMatch.trim();
	const response = await fetch(endpoint + canonicalUri, {
		method,
		headers,
		body: method === "PUT" ? payload : void 0
	});
	return {
		status: response.status,
		text: await response.text(),
		etag: response.headers.get("etag") || ""
	};
}
function mediaAllowed(state, actor, mediaId) {
	if (actor.role === "admin" || actor.scopeType === "all") return true;
	const inScopeHive = (hive) => {
		if (actor.scopeType === "hives") return (actor.scopeValues || []).includes(String(hive.id || ""));
		if (actor.scopeType === "site") return (actor.scopeValues || []).includes(String(hive.site || ""));
		if (actor.scopeType === "apiary") return (actor.scopeValues || []).includes(String(hive.apiary || ""));
		if (actor.scopeType === "stand") return (actor.scopeValues || []).includes(String(hive.stand || ""));
		return false;
	};
	const hives = Array.isArray(state.hives) ? state.hives : [];
	for (const hive of hives) {
		if (!inScopeHive(hive)) continue;
		if ((Array.isArray(hive.photos) ? hive.photos : []).some((photo) => String(photo.mediaId || photo.id || "") === mediaId || String(photo.mediaId || "") === mediaId)) return true;
		if ((Array.isArray(hive.inspections) ? hive.inspections : []).some((item) => String(item.audioId || "") === mediaId || "aud_" + String(item.id || "") === mediaId)) return true;
	}
	return (Array.isArray(state.messages) ? state.messages : []).some((message) => String(message.audioId || "") === mediaId && (String(message.byId || "") === actor.id || actor.role === "admin"));
}
function mediaId(value) {
	const id = String(value || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
	return id.length >= 4 ? id : "";
}
function proofOf(value) {
	if (!value || typeof value !== "object") return void 0;
	const row = value;
	const login = String(row.login || "").trim().slice(0, 80);
	const hash = String(row.hash || "").trim().slice(0, 128);
	if (!login || hash.length < 4 || /\s/.test(hash)) return void 0;
	return {
		login,
		hash
	};
}
function adminLock(state) {
	const admin = (state && Array.isArray(state.users) ? state.users : []).find((user) => user && user.role === "admin" && user.passwordHash);
	if (!admin) return null;
	return {
		login: String(admin.loginName || "admin").toLowerCase(),
		hash: String(admin.passwordHash)
	};
}
function proofMatches(lock, proof) {
	if (!lock || !proof) return false;
	return proof.login.trim().toLowerCase() === lock.login && proof.hash.toLowerCase() === lock.hash.toLowerCase();
}
async function putMediaDb(id, dataUrl, serverNow) {
	await (await getSql()).query("insert into murabbi_media (id, data, updated_at) values ($1, $2, now()) on conflict (id) do update set data = excluded.data, updated_at = now()", [id, dataUrl]);
	return {
		ok: true,
		configured: true,
		serverNow
	};
}
async function getMediaDb(id, serverNow) {
	const rows = await (await getSql()).query("select data from murabbi_media where id = $1", [id]);
	const dataUrl = rows[0] ? rows[0].data : "";
	if (!dataUrl) return {
		ok: false,
		configured: true,
		error: "missing",
		serverNow
	};
	if (!(dataUrl.startsWith("data:image/") || dataUrl.startsWith("data:audio/"))) return {
		ok: false,
		configured: true,
		error: "bad_media",
		serverNow
	};
	return {
		ok: true,
		configured: true,
		dataUrl,
		serverNow
	};
}
async function putMediaCloud(id, dataUrl, serverNow) {
	if (!configured()) return putMediaDb(id, dataUrl, serverNow);
	const result = await r2("PUT", "media/" + id, dataUrl);
	if (result.status >= 300) throw new Error("r2_media_" + result.status);
	await (await getSql()).query("delete from murabbi_media where id = $1", [id]);
	return {
		ok: true,
		configured: true,
		serverNow
	};
}
async function getMediaCloud(id, serverNow) {
	if (!configured()) return getMediaDb(id, serverNow);
	const result = await r2("GET", "media/" + id);
	if (result.status === 404) return {
		ok: false,
		configured: true,
		error: "missing",
		serverNow
	};
	if (result.status >= 300) throw new Error("r2_media_" + result.status);
	const dataUrl = result.text;
	if (!(dataUrl.startsWith("data:image/") || dataUrl.startsWith("data:audio/"))) return {
		ok: false,
		configured: true,
		error: "bad_media",
		serverNow
	};
	return {
		ok: true,
		configured: true,
		dataUrl,
		serverNow
	};
}
async function deleteMediaCloud(id, serverNow) {
	if (configured()) {
		const result = await r2("DELETE", "media/" + id);
		if (result.status >= 300 && result.status !== 404) throw new Error("r2_media_" + result.status);
	}
	await (await getSql()).query("delete from murabbi_media where id = $1", [id]);
	return {
		ok: true,
		configured: true,
		serverNow
	};
}
function asManifest(value) {
	if (!value || typeof value !== "object") return void 0;
	const row = value;
	const take = (key) => (Array.isArray(row[key]) ? row[key] : []).slice(0, 2e4).map((id) => String(id || "").slice(0, 80)).filter(Boolean);
	const hiveIds = take("hiveIds");
	const redIds = take("redIds");
	if (!hiveIds.length && !redIds.length) return void 0;
	return {
		hiveIds,
		redIds
	};
}
function asOp(input) {
	const raw = input && typeof input === "object" ? input : {};
	const times = {};
	if (raw.times && typeof raw.times === "object") Object.entries(raw.times).slice(0, 8e3).forEach(([key, value]) => {
		if (typeof value === "number" && Number.isFinite(value)) times[key.slice(0, 160)] = value;
	});
	const action = raw.action === "push" || raw.action === "putMedia" || raw.action === "getMedia" || raw.action === "login" || raw.action === "refresh" || raw.action === "setPassword" || raw.action === "createUser" ? raw.action : "pull";
	let dataUrl = "";
	let error = "";
	if (typeof raw.dataUrl === "string" && raw.dataUrl) {
		if (!(raw.dataUrl.startsWith("data:image/") || raw.dataUrl.startsWith("data:audio/"))) error = "bad_media";
		else if (raw.dataUrl.length > MEDIA_LIMIT) error = "media_too_large";
		else dataUrl = raw.dataUrl;
	}
	return {
		action,
		state: raw.state && typeof raw.state === "object" ? raw.state : void 0,
		times,
		id: mediaId(typeof raw.id === "string" ? raw.id : ""),
		dataUrl,
		error,
		proof: proofOf(raw.proof),
		ack: raw.ack === true,
		page: typeof raw.page === "number" && Number.isFinite(raw.page) && raw.page >= 0 && raw.page < 1e4 ? Math.floor(raw.page) : void 0,
		since: typeof raw.since === "number" && Number.isFinite(raw.since) && raw.since >= 0 && raw.since < 0x38d7ea4c68000 ? Math.floor(raw.since) : void 0,
		want: Array.isArray(raw.want) ? raw.want.map((id) => String(id || "")).filter(Boolean).slice(0, 80) : void 0,
		session: typeof raw.session === "string" ? raw.session.slice(0, 4e3) : "",
		refresh: typeof raw.refresh === "string" ? raw.refresh.slice(0, 4e3) : "",
		loginName: typeof raw.loginName === "string" ? raw.loginName.trim().slice(0, 80) : typeof raw.login === "string" ? raw.login.trim().slice(0, 80) : "",
		password: typeof raw.password === "string" ? raw.password.slice(0, 200) : "",
		userId: typeof raw.userId === "string" ? raw.userId.slice(0, 80) : "",
		profile: raw.profile && typeof raw.profile === "object" ? raw.profile : void 0,
		ops: Array.isArray(raw.ops) ? raw.ops.slice(0, 80).filter((item) => item && typeof item === "object").map((item) => item) : void 0,
		manifest: asManifest(raw.manifest)
	};
}
var murabbiTablesReady = false;
async function ensureMurabbiTables(sql) {
	if (murabbiTablesReady) return;
	await sql.query("create table if not exists murabbi_apiary (id text primary key, body text not null, rev bigint not null default 1, updated_at timestamptz not null default now())");
	await sql.query("create table if not exists murabbi_media (id text primary key, data text not null, updated_at timestamptz not null default now())");
	murabbiTablesReady = true;
}
async function loadMain(sql, lock) {
	const row = (await sql.query(lock ? "select body, rev from murabbi_apiary where id = $1 for update" : "select body, rev from murabbi_apiary where id = $1", ["main"]))[0];
	if (!row) return {
		state: {},
		rev: 0
	};
	try {
		return {
			state: JSON.parse(row.body || "{}").state || {},
			rev: Number(row.rev) || 0
		};
	} catch {
		return {
			state: {},
			rev: Number(row.rev) || 0
		};
	}
}
async function saveMain(sql, state, rev, serverNow) {
	const body = JSON.stringify({
		state,
		savedAt: new Date(serverNow).toISOString()
	});
	if (!rev) {
		const inserted = await sql.query("insert into murabbi_apiary (id, body, rev) values ($1, $2, 1) on conflict (id) do nothing returning rev", ["main", body]);
		if (!inserted.length) throw new Error("conflict");
		return Number(inserted[0].rev) || 1;
	}
	const updated = await sql.query("update murabbi_apiary set body = $1, rev = rev + 1, updated_at = now() where id = $2 and rev = $3 returning rev", [
		body,
		"main",
		rev
	]);
	if (!updated.length) throw new Error("conflict");
	return Number(updated[0].rev) || rev + 1;
}
function publicActor(actor) {
	return {
		id: actor.id,
		role: actor.role,
		scopeType: actor.scopeType,
		scopeValues: actor.scopeValues
	};
}
function asIncoming(raw) {
	const kind = raw.kind === "del" || raw.kind === "restore" ? raw.kind : "put";
	return {
		id: String(raw.id || "").slice(0, 80),
		actorId: String(raw.actorId || "").slice(0, 80),
		deviceId: String(raw.deviceId || "").slice(0, 80),
		kind,
		entity: String(raw.entity || "").slice(0, 40),
		entityId: String(raw.entityId || "").slice(0, 80),
		hiveId: String(raw.hiveId || "").slice(0, 80),
		body: raw.body && typeof raw.body === "object" ? raw.body : {},
		purpose: typeof raw.purpose === "string" ? raw.purpose.slice(0, 40) : ""
	};
}
async function loginAccount(op, serverNow) {
	const { findUser, verifyPassword, passwordIsArgon2, hashPassword, actorFromUser, issueTokens, claimEmptyRealm } = await syncCore();
	if (!op.loginName || !op.password) return {
		ok: false,
		configured: true,
		error: "sync_auth",
		serverNow
	};
	return withDbTransaction(async (sql) => {
		const current = await loadMain(sql, true);
		let user = findUser(current.state, op.loginName || "", "login");
		if (!user && String(op.loginName || "").trim().toLowerCase() === "admin") {
			const fallbackAdmin = (Array.isArray(current.state.users) ? current.state.users : []).find((u) => u && u.role === "admin" && !u.loginName);
			if (fallbackAdmin) {
				fallbackAdmin.loginName = "admin";
				user = fallbackAdmin;
			}
		}
		const settings = current.state.settings && typeof current.state.settings === "object" ? current.state.settings : {};
		const deleted = Array.isArray(settings.deletedUserIds) ? settings.deletedUserIds.map(String) : [];
		if (user && (user.disabled === true || deleted.includes(String(user.id || "")))) return {
			ok: false,
			configured: true,
			error: "sync_auth",
			serverNow
		};
		if (!user) {
			const users = Array.isArray(current.state.users) ? current.state.users : [];
			const profile = op.profile || {};
			const id = String(profile.id || "").slice(0, 80);
			if (users.length || !id) return {
				ok: false,
				configured: true,
				error: "sync_auth",
				serverNow
			};
			const hashed = await hashPassword(op.password || "");
			const claimed = claimEmptyRealm(current.state, {
				id,
				loginName: op.loginName || "",
				name: String(profile.name || op.loginName || "").slice(0, 80),
				role: String(profile.role || "admin"),
				scopeType: String(profile.scopeType || "all"),
				scopeValues: Array.isArray(profile.scopeValues) ? profile.scopeValues.map((item) => String(item)) : []
			}, hashed);
			if (!claimed.ok) return {
				ok: false,
				configured: true,
				error: "sync_auth",
				serverNow
			};
			const created = findUser(claimed.state, op.loginName || "", "login");
			if (!created) return {
				ok: false,
				configured: true,
				error: "sync_auth",
				serverNow
			};
			const rev = await saveMain(sql, claimed.state, current.rev, serverNow);
			const actor = actorFromUser(created);
			const tokens = issueTokens(actor, serverNow);
			return {
				ok: true,
				configured: true,
				serverNow,
				rev,
				access: tokens.access,
				refresh: tokens.refresh,
				accessExp: tokens.accessExp,
				refreshExp: tokens.refreshExp,
				actor: publicActor(actor)
			};
		}
		const stored = String(user.passwordHash || "");
		if (!(!stored && String(user.id || "") === "u_admin" && (op.password || "") === "1234" || await verifyPassword(op.password || "", stored))) return {
			ok: false,
			configured: true,
			error: "sync_auth",
			serverNow
		};
		let changed = false;
		if (!passwordIsArgon2(stored)) {
			user.passwordHash = await hashPassword(op.password || "");
			user.credentialEpoch = (Number(user.credentialEpoch) || 0) + 1;
			changed = true;
		}
		const actor = actorFromUser(user);
		if (changed) await saveMain(sql, current.state, current.rev, serverNow);
		const tokens = issueTokens(actor, serverNow);
		return {
			ok: true,
			configured: true,
			serverNow,
			access: tokens.access,
			refresh: tokens.refresh,
			accessExp: tokens.accessExp,
			refreshExp: tokens.refreshExp,
			actor: publicActor(actor)
		};
	});
}
async function refreshAccount(op, serverNow) {
	const { readToken, resolveActor, issueTokens } = await syncCore();
	const payload = readToken(op.refresh || "", "refresh", serverNow);
	if (!payload) return {
		ok: false,
		configured: true,
		error: "sync_auth",
		serverNow
	};
	const actor = resolveActor((await loadMain(await getSql(), false)).state, payload);
	if (!actor) return {
		ok: false,
		configured: true,
		error: "sync_auth",
		serverNow
	};
	const tokens = issueTokens(actor, serverNow, payload.origin);
	return {
		ok: true,
		configured: true,
		serverNow,
		access: tokens.access,
		refresh: tokens.refresh,
		accessExp: tokens.accessExp,
		refreshExp: tokens.refreshExp,
		actor: publicActor(actor)
	};
}
async function actorOf(op, serverNow) {
	const { readToken, resolveActor, findUser, actorFromUser } = await syncCore();
	const payload = readToken(op.session || "", "access", serverNow);
	const current = await loadMain(await getSql(), false);
	if (payload) {
		const actor = resolveActor(current.state, payload);
		if (actor) return {
			actor,
			state: current.state,
			rev: current.rev
		};
	}
	if (op.proof) {
		const lock = adminLock(current.state);
		if (lock && proofMatches(lock, op.proof)) {
			const admin = findUser(current.state, op.proof.login, "login");
			if (admin) {
				const actor = actorFromUser(admin);
				if (!actor.disabled) return {
					actor,
					state: current.state,
					rev: current.rev
				};
			}
		}
	}
	return {
		ok: false,
		configured: true,
		error: "sync_auth",
		serverNow
	};
}
async function setPassword(op, serverNow) {
	const { hashPassword, resolveActor, readToken, findUser, commitOps } = await syncCore();
	const gate = await actorOf(op, serverNow);
	if ("ok" in gate) return gate;
	if (!op.password || op.password.length < 4 || !op.userId) return {
		ok: false,
		configured: true,
		error: "bad_op",
		serverNow
	};
	if (gate.actor.id !== op.userId && gate.actor.role !== "admin") return {
		ok: false,
		configured: true,
		error: "forbidden",
		serverNow
	};
	const hashed = await hashPassword(op.password);
	return withDbTransaction(async (sql) => {
		const current = await loadMain(sql, true);
		const actor = resolveActor(current.state, readToken(op.session || "", "access", serverNow));
		if (!actor || actor.id !== op.userId && actor.role !== "admin") return {
			ok: false,
			configured: true,
			error: "forbidden",
			serverNow
		};
		const user = findUser(current.state, op.userId || "", "id");
		if (!user) return {
			ok: false,
			configured: true,
			error: "forbidden",
			serverNow
		};
		const epoch = (Number(user.credentialEpoch) || 0) + 1;
		user.passwordHash = hashed;
		user.credentialEpoch = epoch;
		if (op.loginName && actor.role === "admin") user.loginName = op.loginName;
		const committed = commitOps(current.state, [{
			id: `pw:${op.userId}:${epoch}`,
			actorId: actor.id,
			deviceId: "server",
			kind: "put",
			entity: "user",
			entityId: String(op.userId),
			body: {}
		}], actor, serverNow);
		if (committed.error) return {
			ok: false,
			configured: true,
			error: committed.error,
			serverNow
		};
		committed.state.users = current.state.users;
		return {
			ok: true,
			configured: true,
			serverNow,
			rev: await saveMain(sql, committed.state, current.rev, serverNow),
			acks: committed.acks
		};
	});
}
async function createAccount(op, serverNow) {
	const { hashPassword, readToken, resolveActor, findUser, commitOps } = await syncCore();
	const gate = await actorOf(op, serverNow);
	if ("ok" in gate) return gate;
	if (gate.actor.role !== "admin") return {
		ok: false,
		configured: true,
		error: "forbidden",
		serverNow
	};
	const profile = op.profile || {};
	const loginName = String(profile.loginName || op.loginName || "").trim();
	const password = String(profile.password || op.password || "");
	const name = String(profile.name || "").trim();
	if (!loginName || password.length < 4 || !name) return {
		ok: false,
		configured: true,
		error: "bad_op",
		serverNow
	};
	const hashed = await hashPassword(password);
	return withDbTransaction(async (sql) => {
		const current = await loadMain(sql, true);
		const token = readToken(op.session || "", "access", serverNow);
		const actor = token ? resolveActor(current.state, token) : null;
		if (!actor || actor.role !== "admin") return {
			ok: false,
			configured: true,
			error: "forbidden",
			serverNow
		};
		if (findUser(current.state, loginName, "login")) return {
			ok: false,
			configured: true,
			error: "conflict",
			serverNow
		};
		const userId = String(profile.id || "").slice(0, 80) || `u_${serverNow}`;
		const committed = commitOps({ ...current.state }, [{
			id: `user:${userId}`,
			actorId: actor.id,
			deviceId: "server",
			kind: "put",
			entity: "user",
			entityId: userId,
			body: {
				id: userId,
				name,
				loginName,
				role: profile.role === "regional" ? "regional" : "worker",
				scopeType: String(profile.scopeType || "all"),
				scopeValues: Array.isArray(profile.scopeValues) ? profile.scopeValues : []
			}
		}], actor, serverNow);
		if (committed.error) return {
			ok: false,
			configured: true,
			error: committed.error,
			serverNow
		};
		const created = (Array.isArray(committed.state.users) ? committed.state.users : []).find((user) => user && String(user.id || "") === userId);
		if (created) {
			created.passwordHash = hashed;
			created.credentialEpoch = 1;
		}
		return {
			ok: true,
			configured: true,
			serverNow,
			rev: await saveMain(sql, committed.state, current.rev, serverNow),
			actor: { id: userId }
		};
	});
}
async function pullAccount(op, serverNow) {
	const { resolveActor, readToken, snapshotView, wantedHives } = await syncCore();
	const gate = await actorOf(op, serverNow);
	if ("ok" in gate) return gate;
	const current = await loadMain(await getSql(), false);
	const actor = resolveActor(current.state, readToken(op.session || "", "access", serverNow));
	if (!actor) return {
		ok: false,
		configured: true,
		error: "sync_auth",
		serverNow
	};
	if (op.want && op.want.length) {
		const view = snapshotView(current.state, 0, actor, current.rev);
		return {
			ok: true,
			configured: true,
			serverNow,
			incremental: true,
			hives: wantedHives(current.state, op.want, actor),
			rev: current.rev,
			head: view.head,
			hiveIds: view.hiveIds,
			redIds: view.redIds,
			hiveCount: view.hiveCount
		};
	}
	const since = typeof op.since === "number" ? op.since : 0;
	const view = snapshotView(current.state, since, actor, current.rev);
	return {
		ok: true,
		configured: true,
		serverNow,
		incremental: true,
		gap: view.gap,
		ops: view.ops,
		head: view.head,
		oldest: view.oldest,
		cursor: view.cursor,
		rev: view.rev,
		hiveIds: view.hiveIds,
		redIds: view.redIds,
		hiveCount: view.hiveCount
	};
}
async function pushAccount(op, serverNow) {
	const { readToken, resolveActor, commitOps, snapshotView } = await syncCore();
	const gate = await actorOf(op, serverNow);
	if ("ok" in gate) return gate;
	const incoming = (op.ops || []).map((item) => asIncoming(item));
	if (!incoming.length) return {
		ok: true,
		configured: true,
		serverNow,
		acks: [],
		head: gate.rev
	};
	for (let attempt = 0; attempt < 6; attempt += 1) try {
		return await withDbTransaction(async (sql) => {
			const current = await loadMain(sql, true);
			const token = readToken(op.session || "", "access", serverNow);
			const actor = token ? resolveActor(current.state, token) : null;
			if (!actor) return {
				ok: false,
				configured: true,
				error: "sync_auth",
				serverNow
			};
			const committed = commitOps(current.state, incoming, actor, serverNow);
			if (committed.error) return {
				ok: false,
				configured: true,
				error: committed.error,
				rejectedId: committed.rejectedId,
				serverNow
			};
			const rev = committed.acks.some((ack) => !ack.replay) ? await saveMain(sql, committed.state, current.rev, serverNow) : current.rev;
			const view = snapshotView(committed.state, 0, actor, rev);
			return {
				ok: true,
				configured: true,
				serverNow,
				rev,
				head: view.head,
				hiveCount: view.hiveCount,
				hiveIds: view.hiveIds,
				redIds: view.redIds,
				acks: committed.acks
			};
		});
	} catch (error) {
		if (error instanceof Error && error.message === "conflict") continue;
		throw error;
	}
	return {
		ok: false,
		configured: true,
		error: "conflict",
		serverNow
	};
}
async function run(op, _trusted) {
	const serverNow = Date.now();
	if (dbSource === "pglite") return {
		ok: false,
		configured: false,
		error: "shared_database_missing",
		serverNow
	};
	if (op.error) return {
		ok: false,
		configured: true,
		error: op.error,
		serverNow
	};
	try {
		await ensureMurabbiTables(await getSql());
		if (op.action === "login") return loginAccount(op, serverNow);
		if (op.action === "refresh") return refreshAccount(op, serverNow);
		if (op.action === "setPassword") return setPassword(op, serverNow);
		if (op.action === "createUser") return createAccount(op, serverNow);
		if (op.action === "putMedia" || op.action === "getMedia" || op.action === "deleteMedia") {
			const gate = await actorOf(op, serverNow);
			if ("ok" in gate) return gate;
			if (!op.id) return {
				ok: false,
				configured: true,
				error: "bad_media",
				serverNow
			};
			if (!mediaAllowed(gate.state, gate.actor, op.id)) return {
				ok: false,
				configured: true,
				error: "forbidden",
				serverNow
			};
			if (op.action === "putMedia") {
				if (!op.dataUrl) return {
					ok: false,
					configured: true,
					error: "bad_media",
					serverNow
				};
				return putMediaCloud(op.id, op.dataUrl, serverNow);
			}
			if (op.action === "deleteMedia") return deleteMediaCloud(op.id, serverNow);
			return getMediaCloud(op.id, serverNow);
		}
		if (op.action === "push") return pushAccount(op, serverNow);
		return pullAccount(op, serverNow);
	} catch (error) {
		console.error("[murabbi-cloud]", error);
		return {
			ok: false,
			configured: true,
			error: error instanceof Error ? error.message.slice(0, 80) : "cloud_failed",
			serverNow
		};
	}
}
function runCloud(input) {
	return run(asOp(input), false);
}
//#endregion
export { runCloud as n, murabbi_cloud_server_exports as t };
