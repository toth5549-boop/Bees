import { n as argon2id, t as argon2Verify } from "../_libs/hash-wasm.mjs";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/murabbi-sync-core-BFpv5fOd.js
var REALM_ID = "main";
var ACCESS_MS = 9e5;
var REFRESH_MS = 432e5;
var SESSION_MAX_MS = 6048e5;
var ARGON_MEMORY = 19456;
var ARGON_ITERATIONS = 2;
var ARGON_PARALLEL = 1;
var LOG_LIMIT = 5e3;
function secret() {
	const bag = globalThis;
	const fromEnv = (process.env.MURABBI_TOKEN_SECRET || "").trim();
	if (fromEnv) return fromEnv;
	const dbUrl = (process.env.DATABASE_URL || "").trim();
	if (dbUrl) return createHmac("sha256", "murabbi-token-fallback-v1").update(dbUrl).digest("hex");
	if (!bag.__murabbiTokenSecret) bag.__murabbiTokenSecret = randomBytes(32).toString("hex");
	return bag.__murabbiTokenSecret;
}
function sign(payload) {
	const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
	return `${body}.${createHmac("sha256", secret()).update(body).digest("base64url")}`;
}
function issueTokens(actor, now, origin = now) {
	const accessExp = now + ACCESS_MS;
	const refreshExp = Math.min(origin + SESSION_MAX_MS, now + REFRESH_MS);
	const base = {
		rid: REALM_ID,
		aid: actor.id,
		ep: actor.credentialEpoch,
		iat: now,
		origin
	};
	return {
		access: sign({
			...base,
			exp: accessExp,
			use: "access"
		}),
		refresh: sign({
			...base,
			exp: refreshExp,
			use: "refresh"
		}),
		accessExp,
		refreshExp,
		origin
	};
}
function readToken(token, use, now) {
	const split = token.indexOf(".");
	if (split < 1) return null;
	const body = token.slice(0, split);
	const mac = token.slice(split + 1);
	const expected = createHmac("sha256", secret()).update(body).digest("base64url");
	const left = Buffer.from(mac);
	const right = Buffer.from(expected);
	if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
	let payload;
	try {
		payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
	} catch {
		return null;
	}
	if (payload.use !== use || payload.rid !== "main" || !payload.aid) return null;
	if (!Number.isFinite(payload.exp) || payload.exp < now) return null;
	if (!Number.isFinite(payload.origin) || now > payload.origin + 6048e5) return null;
	return payload;
}
function legacyPasswordHash(password) {
	let hash = 2166136261;
	const text = `murabbi-device:pw:${password}`;
	for (let i = 0; i < text.length; i += 1) {
		hash ^= text.charCodeAt(i);
		hash = Math.imul(hash, 16777619);
	}
	return (hash >>> 0).toString(16);
}
async function hashPassword(password) {
	const salt = randomBytes(16);
	return argon2id({
		password,
		salt,
		parallelism: ARGON_PARALLEL,
		iterations: ARGON_ITERATIONS,
		memorySize: ARGON_MEMORY,
		hashLength: 32,
		outputType: "encoded"
	});
}
async function verifyPassword(password, stored) {
	if (!stored) return false;
	if (stored.startsWith("$argon2id$")) try {
		return await argon2Verify({
			password,
			hash: stored
		});
	} catch {
		return false;
	}
	const legacy = legacyPasswordHash(password);
	const left = Buffer.from(legacy);
	const right = Buffer.from(stored);
	if (left.length !== right.length) return false;
	return timingSafeEqual(left, right);
}
function passwordIsArgon2(stored) {
	return stored.startsWith("$argon2id$");
}
function asRecord(value) {
	return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function readTombs(state) {
	const raw = asRecord(state.confirmedHiveDels);
	const out = {};
	Object.entries(raw).forEach(([id, value]) => {
		if (!id) return;
		if (typeof value === "number") {
			out[id] = {
				opId: "",
				seq: value,
				actorId: "",
				confirmedAt: 0,
				site: "",
				apiary: "",
				stand: "",
				scoped: false
			};
			return;
		}
		const row = asRecord(value);
		out[id] = {
			opId: String(row.opId || ""),
			seq: Number(row.seq) || 0,
			actorId: String(row.actorId || ""),
			confirmedAt: Number(row.confirmedAt) || 0,
			site: String(row.site || ""),
			apiary: String(row.apiary || ""),
			stand: String(row.stand || ""),
			scoped: row.scoped === true
		};
	});
	return out;
}
function readConfirmedOps(state) {
	const raw = asRecord(state.confirmedOps);
	const out = {};
	Object.entries(raw).forEach(([id, value]) => {
		const row = asRecord(value);
		if (!id || !row.actorId) return;
		out[id] = {
			actorId: String(row.actorId),
			deviceId: String(row.deviceId || ""),
			seq: Number(row.seq) || 0,
			confirmedAt: Number(row.confirmedAt) || 0,
			opType: String(row.opType || "")
		};
	});
	return out;
}
function actorFromUser(user) {
	return {
		id: String(user.id || ""),
		role: String(user.role || ""),
		scopeType: String(user.scopeType || ""),
		scopeValues: Array.isArray(user.scopeValues) ? user.scopeValues.map((item) => String(item)) : [],
		credentialEpoch: Number(user.credentialEpoch) || 0,
		disabled: user.disabled === true
	};
}
function findUser(state, loginOrId, by) {
	const users = Array.isArray(state.users) ? state.users : [];
	const needle = loginOrId.trim().toLowerCase();
	return users.find((user) => {
		if (!user) return false;
		if (by === "id") return String(user.id || "") === loginOrId;
		return String(user.loginName || "").trim().toLowerCase() === needle;
	}) || null;
}
function deletedIds(state) {
	const settings = asRecord(state.settings);
	const ids = Array.isArray(settings.deletedUserIds) ? settings.deletedUserIds.map((id) => String(id)) : [];
	return new Set(ids);
}
function resolveActor(state, token) {
	const user = findUser(state, token.aid, "id");
	if (!user) return null;
	const actor = actorFromUser(user);
	if (!actor.id || actor.disabled || deletedIds(state).has(actor.id)) return null;
	if (actor.credentialEpoch !== token.ep) return null;
	return actor;
}
function inScope(actor, hive) {
	if (actor.role === "admin" || actor.scopeType === "all") return true;
	const values = new Set(actor.scopeValues);
	if (actor.scopeType === "site") return values.has(String(hive.site || ""));
	if (actor.scopeType === "apiary") return values.has(String(hive.apiary || ""));
	if (actor.scopeType === "stand") return values.has(String(hive.stand || ""));
	if (actor.scopeType === "hives") return values.has(String(hive.id || ""));
	return false;
}
function tombVisible(actor, tomb, hiveId) {
	if (actor.role === "admin" || actor.scopeType === "all") return true;
	if (!tomb.scoped) return false;
	return inScope(actor, {
		id: hiveId,
		site: tomb.site,
		apiary: tomb.apiary,
		stand: tomb.stand
	});
}
function hiveById(state, id) {
	return (Array.isArray(state.hives) ? state.hives : []).find((hive) => hive && String(hive.id || "") === id) || null;
}
function listName(entity) {
	return {
		user: "users",
		task: "tasks",
		message: "messages",
		expense: "expenses",
		payment: "payments",
		queen: "queens",
		harvest: "harvests",
		extraction: "extractions",
		inventoryMove: "inventoryMoves",
		sale: "sales",
		relocationEvent: "relocationEvents",
		notice: "notices",
		careLog: "careLogs",
		season: "seasons",
		partner: "partners",
		messageTemplate: "messageTemplates",
		taskTemplate: "taskTemplates"
	}[entity] || entity;
}
function nestBucket(entity) {
	if (entity === "inspection") return "inspections";
	if (entity === "photo") return "photos";
	if (entity === "transfer") return "transfers";
	return "";
}
function stripSecretFields(body, actor, entity) {
	const next = { ...body };
	if (entity === "user" || entity === "users") {
		delete next.passwordHash;
		delete next.credentialEpoch;
		if (actor.role !== "admin") {
			delete next.role;
			delete next.scopeType;
			delete next.scopeValues;
			delete next.access;
			delete next.disabled;
		}
	}
	return next;
}
function parentHiveId(op) {
	if (op.entity === "hive") return op.entityId;
	return String(op.hiveId || op.body && op.body.hiveId || "");
}
var WORKER_PUT_ENTITIES = /* @__PURE__ */ new Set([
	"task",
	"tasks",
	"message",
	"messages",
	"careLog",
	"careLogs",
	"notice",
	"notices",
	"activity"
]);
function authorize(state, op, actor) {
	if (op.actorId !== actor.id) return "forbidden";
	if (op.kind === "restore") {
		if (actor.role !== "admin" || op.entity !== "hive") return "forbidden";
		if (!readTombs(state)[op.entityId]) return "forbidden";
		return "";
	}
	if (op.entity === "hive" && op.kind === "del") {
		if (actor.role !== "admin") return "forbidden";
		const hive = hiveById(state, op.entityId);
		if (hive && !inScope(actor, hive)) return "forbidden";
		return "";
	}
	if (op.entity === "hive" && op.kind === "put") {
		const tomb = readTombs(state)[op.entityId];
		if (tomb && !tombVisible(actor, tomb, op.entityId)) return "forbidden";
		if (op.purpose === "backup-accept" && tomb) return "tombstone";
		const existing = hiveById(state, op.entityId);
		const body = op.body || {};
		if (existing && !inScope(actor, existing)) return "forbidden";
		if (!tomb && !inScope(actor, {
			id: op.entityId,
			site: String(body.site || existing && existing.site || ""),
			apiary: String(body.apiary || existing && existing.apiary || ""),
			stand: String(body.stand || existing && existing.stand || "")
		})) return "forbidden";
		return "";
	}
	if (op.entity === "user" || op.entity === "users") {
		if (actor.role !== "admin" && op.entityId !== actor.id) return "forbidden";
		if (op.kind === "del" && actor.role !== "admin") return "forbidden";
		return "";
	}
	const hiveId = parentHiveId(op);
	if (!hiveId) {
		if (actor.role === "admin") return "";
		if (op.kind === "put" && WORKER_PUT_ENTITIES.has(op.entity)) return "";
		return "forbidden";
	}
	const parentTomb = readTombs(state)[hiveId];
	if (parentTomb) {
		if (op.kind === "put" && op.entity !== "hive") return "hive_deleted";
		if (actor.role === "admin" || tombVisible(actor, parentTomb, hiveId)) return "";
		return "forbidden";
	}
	const hive = hiveById(state, hiveId);
	if (!hive) {
		if (actor.role === "admin") return "";
		if (op.kind === "put" && inScope(actor, { id: hiveId })) return "";
		return "forbidden";
	}
	if (!inScope(actor, hive)) return "forbidden";
	return "";
}
function applyHivePut(state, op) {
	if (readTombs(state)[op.entityId]) return {
		superseded: true,
		body: { superseded: true }
	};
	const hives = Array.isArray(state.hives) ? state.hives : [];
	const body = stripSecretFields(op.body || {}, { role: "admin" }, "hive");
	let hive = hives.find((item) => item && String(item.id || "") === op.entityId);
	if (!hive) {
		hive = {
			...body,
			id: op.entityId,
			inspections: [],
			photos: [],
			transfers: []
		};
		hives.push(hive);
		state.hives = hives;
	} else Object.keys(body).forEach((key) => {
		if (key === "inspections" || key === "photos" || key === "transfers") return;
		hive[key] = body[key];
	});
	return {
		superseded: false,
		body
	};
}
function applyHiveDelete(state, op, seq, now, actor) {
	const hive = hiveById(state, op.entityId);
	const tombs = readTombs(state);
	tombs[op.entityId] = {
		opId: op.id,
		seq,
		actorId: actor.id,
		confirmedAt: now,
		site: String(hive && hive.site || ""),
		apiary: String(hive && hive.apiary || ""),
		stand: String(hive && hive.stand || ""),
		scoped: Boolean(hive)
	};
	state.confirmedHiveDels = tombs;
	state.hives = (Array.isArray(state.hives) ? state.hives : []).filter((item) => !item || String(item.id || "") !== op.entityId);
	return { red: true };
}
function applyRestore(state, op) {
	const tombs = readTombs(state);
	delete tombs[op.entityId];
	state.confirmedHiveDels = tombs;
	const hives = Array.isArray(state.hives) ? state.hives : [];
	const body = {
		...op.body || {},
		id: op.entityId
	};
	const index = hives.findIndex((item) => item && String(item.id || "") === op.entityId);
	if (index < 0) hives.push({
		inspections: [],
		photos: [],
		transfers: [],
		...body
	});
	else hives[index] = {
		...hives[index],
		...body
	};
	state.hives = hives;
	return body;
}
function applyNested(state, op, actor) {
	const bucket = nestBucket(op.entity);
	if (!bucket) return null;
	const hiveId = parentHiveId(op);
	if (!hiveId) return { skipped: true };
	if (readTombs(state)[hiveId]) return { superseded: true };
	const hives = Array.isArray(state.hives) ? state.hives : [];
	let hive = hives.find((item) => item && String(item.id || "") === hiveId);
	if (!hive) {
		if (op.kind === "del") return { skipped: true };
		if (!inScope(actor, { id: hiveId })) return { skipped: true };
		hive = {
			id: hiveId,
			inspections: [],
			photos: [],
			transfers: []
		};
		hives.push(hive);
		state.hives = hives;
	}
	const rows = Array.isArray(hive[bucket]) ? hive[bucket] : [];
	const body = stripSecretFields(op.body || {}, actor, op.entity);
	if (op.kind === "del") {
		hive[bucket] = rows.filter((item) => !item || String(item.id || "") !== op.entityId);
		return {};
	}
	const index = rows.findIndex((item) => item && String(item.id || "") === op.entityId);
	if (index < 0) rows.unshift({
		...body,
		id: op.entityId
	});
	else rows[index] = {
		...rows[index],
		...body,
		id: op.entityId
	};
	hive[bucket] = rows;
	return body;
}
function claimEmptyRealm(state, profile, passwordHash) {
	if ((Array.isArray(state.users) ? state.users : []).length) return {
		ok: false,
		error: "not_empty"
	};
	if (!profile.id || !profile.loginName || !passwordHash) return {
		ok: false,
		error: "bad_profile"
	};
	const role = profile.role === "worker" || profile.role === "regional" ? profile.role : "admin";
	const next = { ...state };
	next.users = [{
		id: profile.id,
		loginName: profile.loginName,
		name: profile.name || profile.loginName,
		role,
		scopeType: profile.scopeType || "all",
		scopeValues: Array.isArray(profile.scopeValues) ? profile.scopeValues.map((item) => String(item)).slice(0, 40) : [],
		passwordHash,
		credentialEpoch: 1
	}];
	next.changeLog = Array.isArray(next.changeLog) ? next.changeLog : [];
	next.changeSeq = Number(next.changeSeq) || 0;
	next.confirmedOps = asRecord(next.confirmedOps);
	next.confirmedHiveDels = asRecord(next.confirmedHiveDels);
	return {
		ok: true,
		state: next
	};
}
function applyList(state, op, actor) {
	const name = listName(op.entity);
	const rows = Array.isArray(state[name]) ? state[name] : [];
	const body = stripSecretFields(op.body || {}, actor, op.entity);
	if (op.kind === "del") {
		state[name] = rows.filter((item) => !item || String(item.id || "") !== op.entityId);
		if (op.entity === "user" || op.entity === "users") {
			const settings = asRecord(state.settings);
			const ids = Array.isArray(settings.deletedUserIds) ? settings.deletedUserIds.map(String) : [];
			if (!ids.includes(op.entityId)) ids.push(op.entityId);
			settings.deletedUserIds = ids;
			state.settings = settings;
			const user = rows.find((item) => item && String(item.id || "") === op.entityId);
			if (user) user.credentialEpoch = (Number(user.credentialEpoch) || 0) + 1;
		}
		return {};
	}
	const index = rows.findIndex((item) => item && String(item.id || "") === op.entityId);
	if (index < 0) rows.push({
		...body,
		id: op.entityId
	});
	else rows[index] = {
		...rows[index],
		...body,
		id: op.entityId
	};
	state[name] = rows;
	return body;
}
function commitOps(state, ops, actor, now) {
	const next = structuredClone(state);
	const confirmed = readConfirmedOps(next);
	const log = Array.isArray(next.changeLog) ? next.changeLog.slice() : [];
	let seq = Number(next.changeSeq) || 0;
	const acks = [];
	for (const op of ops) {
		if (!op.id || !op.actorId || !op.deviceId || !op.kind || !op.entity || !op.entityId) return {
			state,
			acks,
			error: "bad_op",
			rejectedId: op.id || ""
		};
		const prev = confirmed[op.id];
		if (prev) {
			if (prev.actorId !== op.actorId || prev.deviceId !== op.deviceId || prev.opType !== op.kind) return {
				state,
				acks,
				error: "op_identity_mismatch",
				rejectedId: op.id
			};
			acks.push({
				id: op.id,
				seq: prev.seq,
				confirmedAt: prev.confirmedAt,
				replay: true
			});
			continue;
		}
		const denied = authorize(next, op, actor);
		if (denied) return {
			state,
			acks,
			error: denied,
			rejectedId: op.id
		};
		seq += 1;
		let storedBody = {};
		let superseded = false;
		if (op.entity === "hive" && op.kind === "restore") storedBody = applyRestore(next, op);
		else if (op.entity === "hive" && op.kind === "del") storedBody = applyHiveDelete(next, op, seq, now, actor);
		else if (op.entity === "hive" && op.kind === "put") {
			const applied = applyHivePut(next, op);
			superseded = applied.superseded;
			storedBody = applied.body;
		} else {
			const nested = applyNested(next, op, actor);
			if (nested && nested.superseded === true) {
				superseded = true;
				storedBody = { superseded: true };
			} else if (nested) storedBody = nested;
			else storedBody = applyList(next, op, actor);
		}
		confirmed[op.id] = {
			actorId: op.actorId,
			deviceId: op.deviceId,
			seq,
			confirmedAt: now,
			opType: op.kind
		};
		log.push({
			seq,
			id: op.id,
			at: now,
			kind: op.kind,
			entity: op.entity,
			entityId: op.entityId,
			hiveId: parentHiveId(op),
			actorId: op.actorId,
			deviceId: op.deviceId,
			red: op.kind === "del" && op.entity === "hive",
			body: storedBody
		});
		acks.push({
			id: op.id,
			seq,
			confirmedAt: now,
			superseded
		});
	}
	next.confirmedOps = confirmed;
	next.changeLog = log.length > LOG_LIMIT ? log.slice(log.length - LOG_LIMIT) : log;
	next.changeSeq = seq;
	return {
		state: next,
		acks
	};
}
function logOf(state) {
	return Array.isArray(state.changeLog) ? state.changeLog : [];
}
function opVisible(state, op, actor) {
	if (actor.role === "admin" || actor.scopeType === "all") return true;
	const entity = String(op.entity || "");
	const entityId = String(op.entityId || "");
	if (entity === "hive") {
		const hive = hiveById(state, entityId);
		if (hive) return inScope(actor, hive);
		const tomb = readTombs(state)[entityId];
		return Boolean(tomb && tombVisible(actor, tomb, entityId));
	}
	const hiveId = String(op.hiveId || "");
	if (!hiveId) return false;
	const hive = hiveById(state, hiveId);
	if (hive) return inScope(actor, hive);
	const tomb = readTombs(state)[hiveId];
	return Boolean(tomb && tombVisible(actor, tomb, hiveId));
}
function publicOp(op, visible) {
	if (!visible) return {
		seq: Number(op.seq) || 0,
		id: String(op.id || ""),
		redacted: true
	};
	const body = asRecord(op.body);
	delete body.passwordHash;
	delete body.credentialEpoch;
	return {
		...op,
		body
	};
}
function snapshotView(state, since, actor, rev) {
	const log = logOf(state);
	const head = Number(state.changeSeq) || (log.length ? Number(log[log.length - 1]?.seq) || 0 : 0);
	const oldest = log.length ? Number(log[0]?.seq) || 0 : 0;
	const tombs = readTombs(state);
	const hiveIds = [];
	(Array.isArray(state.hives) ? state.hives : []).forEach((hive) => {
		const id = String(hive && hive.id || "");
		if (!id || tombs[id]) return;
		if (!inScope(actor, hive)) return;
		hiveIds.push(id);
	});
	const base = {
		rev,
		head,
		oldest,
		hiveIds,
		redIds: Object.entries(tombs).filter(([id, tomb]) => tombVisible(actor, tomb, id)).map(([id]) => id),
		hiveCount: hiveIds.length
	};
	if (since > head) return {
		...base,
		gap: true,
		ops: [],
		cursor: head
	};
	if (since > 0 && log.length > 0 && oldest > since + 1) return {
		...base,
		gap: true,
		ops: [],
		cursor: since
	};
	const batch = log.filter((op) => Number(op.seq) > since).slice(0, 80);
	if (batch.length && (Number(batch[0]?.seq) || 0) > since + 1) return {
		...base,
		gap: true,
		ops: [],
		cursor: since
	};
	const ops = batch.map((op) => publicOp(op, opVisible(state, op, actor)));
	const cursor = batch.length ? Number(batch[batch.length - 1]?.seq) || since : since;
	return {
		...base,
		gap: false,
		ops,
		cursor
	};
}
function stripInlineMediaRow(item) {
	if (!item || typeof item !== "object") return item;
	const copy = { ...item };
	delete copy.dataUrl;
	delete copy.audioDataUrl;
	delete copy.recordedAudioUrl;
	return copy;
}
function phoneShell(hive) {
	const next = { ...hive };
	const inspections = Array.isArray(hive.inspections) ? hive.inspections.map((item) => stripInlineMediaRow(item)) : [];
	const photos = Array.isArray(hive.photos) ? hive.photos.map((item) => stripInlineMediaRow(item)) : [];
	const transfers = Array.isArray(hive.transfers) ? hive.transfers.map((item) => stripInlineMediaRow(item)) : [];
	const latest = inspections[0] || null;
	const visual = latest && typeof latest.visual === "object" && latest.visual ? latest.visual : {};
	if (visual.strength) next.evaluation = {
		...asRecord(next.evaluation),
		strength: String(visual.strength)
	};
	else if ((next.score == null || next.score === "") && latest && latest.score != null && latest.score !== "") next.score = latest.score;
	next.inspections = inspections;
	next.photos = photos;
	next.transfers = transfers;
	return next;
}
function wantedHives(state, ids, actor) {
	const tombs = readTombs(state);
	const want = new Set(ids);
	return (Array.isArray(state.hives) ? state.hives : []).filter((hive) => {
		const id = String(hive && hive.id || "");
		if (!want.has(id) || tombs[id]) return false;
		return inScope(actor, hive);
	}).map(phoneShell);
}
function confirmedOpsBytes(count) {
	const confirmed = {};
	for (let i = 0; i < count; i += 1) confirmed[`op-${i}`] = {
		actorId: "u_admin",
		deviceId: "dev_preview",
		seq: i + 1,
		confirmedAt: 17e11 + i,
		opType: "put"
	};
	return JSON.stringify(confirmed).length;
}
//#endregion
export { ACCESS_MS, REALM_ID, REFRESH_MS, SESSION_MAX_MS, actorFromUser, claimEmptyRealm, commitOps, confirmedOpsBytes, findUser, hashPassword, issueTokens, legacyPasswordHash, passwordIsArgon2, readConfirmedOps, readToken, readTombs, resolveActor, snapshotView, tombVisible, verifyPassword, wantedHives };
