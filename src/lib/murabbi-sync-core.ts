import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { argon2id, argon2Verify } from "hash-wasm";

export const REALM_ID = "main";
export const ACCESS_MS = 15 * 60 * 1000;
export const REFRESH_MS = 12 * 60 * 60 * 1000;
export const SESSION_MAX_MS = 7 * 24 * 60 * 60 * 1000;
const ARGON_MEMORY = 19456;
const ARGON_ITERATIONS = 2;
const ARGON_PARALLEL = 1;
const LOG_LIMIT = 5000;
const CONFIRMED_OPS_LIMIT = 8000;
const CONFIRMED_OPS_KEEP = 6000;

export type Actor = {
  id: string;
  role: string;
  scopeType: string;
  scopeValues: string[];
  credentialEpoch: number;
  disabled: boolean;
};

export type IncomingOp = {
  id: string;
  actorId: string;
  deviceId: string;
  kind: "put" | "del" | "restore";
  entity: string;
  entityId: string;
  hiveId?: string;
  body?: Record<string, unknown>;
  purpose?: string;
};

export type Tomb = {
  opId: string;
  seq: number;
  actorId: string;
  confirmedAt: number;
  site: string;
  apiary: string;
  stand: string;
  scoped: boolean;
};

export type ConfirmedOp = {
  actorId: string;
  deviceId: string;
  seq: number;
  confirmedAt: number;
  opType: string;
};

export type Ack = {
  id: string;
  seq: number;
  confirmedAt: number;
  replay?: boolean;
  superseded?: boolean;
};

type TokenUse = "access" | "refresh";

type TokenPayload = {
  rid: string;
  aid: string;
  ep: number;
  iat: number;
  exp: number;
  use: TokenUse;
  origin: number;
};

function secret(): string {
  const bag = globalThis as { __murabbiTokenSecret?: string };
  const fromEnv = (process.env.MURABBI_TOKEN_SECRET || "").trim();
  if (fromEnv) return fromEnv;
  const dbUrl = (process.env.DATABASE_URL || "").trim();
  if (dbUrl) {
    return createHmac("sha256", "murabbi-token-fallback-v1").update(dbUrl).digest("hex");
  }
  if (!bag.__murabbiTokenSecret) bag.__murabbiTokenSecret = randomBytes(32).toString("hex");
  return bag.__murabbiTokenSecret;
}

function sign(payload: TokenPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${mac}`;
}

export function issueTokens(actor: Actor, now: number, origin = now): { access: string; refresh: string; accessExp: number; refreshExp: number; origin: number } {
  const accessExp = now + ACCESS_MS;
  const refreshExp = Math.min(origin + SESSION_MAX_MS, now + REFRESH_MS);
  const base = { rid: REALM_ID, aid: actor.id, ep: actor.credentialEpoch, iat: now, origin };
  return {
    access: sign({ ...base, exp: accessExp, use: "access" }),
    refresh: sign({ ...base, exp: refreshExp, use: "refresh" }),
    accessExp,
    refreshExp,
    origin,
  };
}

export function readToken(token: string, use: TokenUse, now: number): TokenPayload | null {
  const split = token.indexOf(".");
  if (split < 1) return null;
  const body = token.slice(0, split);
  const mac = token.slice(split + 1);
  const expected = createHmac("sha256", secret()).update(body).digest("base64url");
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  let payload: TokenPayload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as TokenPayload;
  } catch {
    return null;
  }
  if (payload.use !== use || payload.rid !== REALM_ID || !payload.aid) return null;
  if (!Number.isFinite(payload.exp) || payload.exp < now) return null;
  if (!Number.isFinite(payload.origin) || now > payload.origin + SESSION_MAX_MS) return null;
  return payload;
}

export function legacyPasswordHash(password: string): string {
  let hash = 2166136261;
  const text = `murabbi-device:pw:${password}`;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return argon2id({
    password,
    salt,
    parallelism: ARGON_PARALLEL,
    iterations: ARGON_ITERATIONS,
    memorySize: ARGON_MEMORY,
    hashLength: 32,
    outputType: "encoded",
  });
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  if (stored.startsWith("$argon2id$")) {
    try {
      return await argon2Verify({ password, hash: stored });
    } catch {
      return false;
    }
  }
  const legacy = legacyPasswordHash(password);
  const left = Buffer.from(legacy);
  const right = Buffer.from(stored);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function passwordIsArgon2(stored: string): boolean {
  return stored.startsWith("$argon2id$");
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function readTombs(state: Record<string, unknown>): Record<string, Tomb> {
  const raw = asRecord(state.confirmedHiveDels);
  const out: Record<string, Tomb> = {};
  Object.entries(raw).forEach(([id, value]) => {
    if (!id) return;
    if (typeof value === "number") {
      out[id] = { opId: "", seq: value, actorId: "", confirmedAt: 0, site: "", apiary: "", stand: "", scoped: false };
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
      scoped: row.scoped === true,
    };
  });
  return out;
}

export function readConfirmedOps(state: Record<string, unknown>): Record<string, ConfirmedOp> {
  const raw = asRecord(state.confirmedOps);
  const out: Record<string, ConfirmedOp> = {};
  Object.entries(raw).forEach(([id, value]) => {
    const row = asRecord(value);
    if (!id || !row.actorId) return;
    out[id] = {
      actorId: String(row.actorId),
      deviceId: String(row.deviceId || ""),
      seq: Number(row.seq) || 0,
      confirmedAt: Number(row.confirmedAt) || 0,
      opType: String(row.opType || ""),
    };
  });
  return out;
}

export function actorFromUser(user: Record<string, unknown>): Actor {
  return {
    id: String(user.id || ""),
    role: String(user.role || ""),
    scopeType: String(user.scopeType || ""),
    scopeValues: Array.isArray(user.scopeValues) ? user.scopeValues.map((item) => String(item)) : [],
    credentialEpoch: Number(user.credentialEpoch) || 0,
    disabled: user.disabled === true,
  };
}

export function findUser(state: Record<string, unknown>, loginOrId: string, by: "login" | "id"): Record<string, unknown> | null {
  const users = Array.isArray(state.users) ? (state.users as Record<string, unknown>[]) : [];
  const needle = loginOrId.trim().toLowerCase();
  return (
    users.find((user) => {
      if (!user) return false;
      if (by === "id") return String(user.id || "") === loginOrId;
      return String(user.loginName || "").trim().toLowerCase() === needle;
    }) || null
  );
}

function deletedIds(state: Record<string, unknown>): Set<string> {
  const settings = asRecord(state.settings);
  const ids = Array.isArray(settings.deletedUserIds) ? settings.deletedUserIds.map((id) => String(id)) : [];
  return new Set(ids);
}

export function resolveActor(state: Record<string, unknown>, token: TokenPayload): Actor | null {
  const user = findUser(state, token.aid, "id");
  if (!user) return null;
  const actor = actorFromUser(user);
  if (!actor.id || actor.disabled || deletedIds(state).has(actor.id)) return null;
  if (actor.credentialEpoch !== token.ep) return null;
  return actor;
}

function inScope(actor: Actor, hive: { id?: string; site?: string; apiary?: string; stand?: string }): boolean {
  if (actor.role === "admin" || actor.scopeType === "all") return true;
  const values = new Set(actor.scopeValues);
  if (actor.scopeType === "site") return values.has(String(hive.site || ""));
  if (actor.scopeType === "apiary") return values.has(String(hive.apiary || ""));
  if (actor.scopeType === "stand") return values.has(String(hive.stand || ""));
  if (actor.scopeType === "hives") return values.has(String(hive.id || ""));
  return false;
}

export function tombVisible(actor: Actor, tomb: Tomb, hiveId: string): boolean {
  if (actor.role === "admin" || actor.scopeType === "all") return true;
  if (!tomb.scoped) return false;
  return inScope(actor, { id: hiveId, site: tomb.site, apiary: tomb.apiary, stand: tomb.stand });
}

function hiveById(state: Record<string, unknown>, id: string): Record<string, unknown> | null {
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  return hives.find((hive) => hive && String(hive.id || "") === id) || null;
}

function listName(entity: string): string {
  const names: Record<string, string> = {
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
    taskTemplate: "taskTemplates",
  };
  return names[entity] || entity;
}

function nestBucket(entity: string): "inspections" | "photos" | "transfers" | "" {
  if (entity === "inspection") return "inspections";
  if (entity === "photo") return "photos";
  if (entity === "transfer") return "transfers";
  return "";
}

function stripSecretFields(body: Record<string, unknown>, actor: Actor, entity: string): Record<string, unknown> {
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

function parentHiveId(op: IncomingOp): string {
  if (op.entity === "hive") return op.entityId;
  return String(op.hiveId || (op.body && op.body.hiveId) || "");
}

const WORKER_PUT_ENTITIES = new Set([
  "task", "tasks",
  "message", "messages",
  "careLog", "careLogs",
  "notice", "notices",
  "activity",
]);

function authorize(state: Record<string, unknown>, op: IncomingOp, actor: Actor): string {
  if (op.actorId !== actor.id) return "forbidden";
  if (op.kind === "restore") {
    if (actor.role !== "admin" || op.entity !== "hive") return "forbidden";
    if (!readTombs(state)[op.entityId]) return "forbidden";
    return "";
  }
  if (op.entity === "hive" && op.kind === "del") {
    if (actor.role !== "admin") return "forbidden";
    const hive = hiveById(state, op.entityId);
    if (hive && !inScope(actor, hive as { id?: string; site?: string; apiary?: string; stand?: string })) return "forbidden";
    return "";
  }
  if (op.entity === "hive" && op.kind === "put") {
    const tomb = readTombs(state)[op.entityId];
    if (tomb && !tombVisible(actor, tomb, op.entityId)) return "forbidden";
    if (op.purpose === "backup-accept" && tomb) return "tombstone";
    const existing = hiveById(state, op.entityId);
    const body = op.body || {};
    if (existing && !inScope(actor, existing as { id?: string; site?: string; apiary?: string; stand?: string })) return "forbidden";
    if (!tomb && !inScope(actor, { id: op.entityId, site: String(body.site || (existing && existing.site) || ""), apiary: String(body.apiary || (existing && existing.apiary) || ""), stand: String(body.stand || (existing && existing.stand) || "") })) {
      return "forbidden";
    }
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
    if (actor.role === "admin" || tombVisible(actor, parentTomb, hiveId)) return "";
    return "forbidden";
  }
  const hive = hiveById(state, hiveId);
  if (!hive) {
    if (actor.role === "admin") return "";
    if (op.kind === "put" && inScope(actor, { id: hiveId })) return "";
    return "forbidden";
  }
  if (!inScope(actor, hive as { id?: string; site?: string; apiary?: string; stand?: string })) return "forbidden";
  return "";
}

function applyHivePut(state: Record<string, unknown>, op: IncomingOp): { superseded: boolean; body: Record<string, unknown> } {
  if (readTombs(state)[op.entityId]) return { superseded: true, body: { superseded: true } };
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  const body = stripSecretFields(op.body || {}, { role: "admin" } as Actor, "hive");
  let hive = hives.find((item) => item && String(item.id || "") === op.entityId);
  if (!hive) {
    hive = { ...body, id: op.entityId, inspections: [], photos: [], transfers: [] };
    hives.push(hive);
    state.hives = hives;
  } else {
    Object.keys(body).forEach((key) => {
      if (key === "inspections" || key === "photos" || key === "transfers") return;
      hive![key] = body[key];
    });
  }
  return { superseded: false, body };
}

function applyHiveDelete(state: Record<string, unknown>, op: IncomingOp, seq: number, now: number, actor: Actor): Record<string, unknown> {
  const hive = hiveById(state, op.entityId);
  const tombs = readTombs(state);
  tombs[op.entityId] = {
    opId: op.id,
    seq,
    actorId: actor.id,
    confirmedAt: now,
    site: String((hive && hive.site) || ""),
    apiary: String((hive && hive.apiary) || ""),
    stand: String((hive && hive.stand) || ""),
    scoped: Boolean(hive),
  };
  state.confirmedHiveDels = tombs;
  state.hives = (Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : []).filter((item) => !item || String(item.id || "") !== op.entityId);
  return { red: true };
}

function applyRestore(state: Record<string, unknown>, op: IncomingOp): Record<string, unknown> {
  const tombs = readTombs(state);
  delete tombs[op.entityId];
  state.confirmedHiveDels = tombs;
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  const body = { ...(op.body || {}), id: op.entityId };
  const index = hives.findIndex((item) => item && String(item.id || "") === op.entityId);
  if (index < 0) hives.push({ inspections: [], photos: [], transfers: [], ...body });
  else hives[index] = { ...hives[index], ...body };
  state.hives = hives;
  return body;
}

function applyNested(state: Record<string, unknown>, op: IncomingOp, actor: Actor): Record<string, unknown> | null {
  const bucket = nestBucket(op.entity);
  if (!bucket) return null;
  const hiveId = parentHiveId(op);
  if (!hiveId) return { skipped: true };
  if (readTombs(state)[hiveId]) return { superseded: true };
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  let hive = hives.find((item) => item && String(item.id || "") === hiveId);
  if (!hive) {
    if (op.kind === "del") return { skipped: true };
    if (!inScope(actor, { id: hiveId })) return { skipped: true };
    hive = { id: hiveId, inspections: [], photos: [], transfers: [] };
    hives.push(hive);
    state.hives = hives;
  }
  const rows = Array.isArray(hive[bucket]) ? (hive[bucket] as Record<string, unknown>[]) : [];
  const body = stripSecretFields(op.body || {}, actor, op.entity);
  if (op.kind === "del") {
    hive[bucket] = rows.filter((item) => !item || String(item.id || "") !== op.entityId);
    return {};
  }
  const index = rows.findIndex((item) => item && String(item.id || "") === op.entityId);
  if (index < 0) rows.unshift({ ...body, id: op.entityId });
  else rows[index] = { ...rows[index], ...body, id: op.entityId };
  hive[bucket] = rows;
  return body;
}

export function claimEmptyRealm(
  state: Record<string, unknown>,
  profile: { id: string; loginName: string; name: string; role: string; scopeType?: string; scopeValues?: string[] },
  passwordHash: string,
): { ok: true; state: Record<string, unknown> } | { ok: false; error: "not_empty" | "bad_profile" } {
  const users = Array.isArray(state.users) ? state.users : [];
  if (users.length) return { ok: false, error: "not_empty" };
  if (!profile.id || !profile.loginName || !passwordHash) return { ok: false, error: "bad_profile" };
  const role = profile.role === "worker" || profile.role === "regional" ? profile.role : "admin";
  const next: Record<string, unknown> = { ...state };
  next.users = [
    {
      id: profile.id,
      loginName: profile.loginName,
      name: profile.name || profile.loginName,
      role,
      scopeType: profile.scopeType || "all",
      scopeValues: Array.isArray(profile.scopeValues) ? profile.scopeValues.map((item) => String(item)).slice(0, 40) : [],
      passwordHash,
      credentialEpoch: 1,
    },
  ];
  next.changeLog = Array.isArray(next.changeLog) ? next.changeLog : [];
  next.changeSeq = Number(next.changeSeq) || 0;
  next.confirmedOps = asRecord(next.confirmedOps);
  next.confirmedHiveDels = asRecord(next.confirmedHiveDels);
  return { ok: true, state: next };
}

function applyList(state: Record<string, unknown>, op: IncomingOp, actor: Actor): Record<string, unknown> {
  const name = listName(op.entity);
  const rows = Array.isArray(state[name]) ? (state[name] as Record<string, unknown>[]) : [];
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
  if (index < 0) rows.push({ ...body, id: op.entityId });
  else rows[index] = { ...rows[index], ...body, id: op.entityId };
  state[name] = rows;
  return body;
}

export function commitOps(state: Record<string, unknown>, ops: IncomingOp[], actor: Actor, now: number): { state: Record<string, unknown>; acks: Ack[]; error?: string; rejectedId?: string } {
  const next = structuredClone(state) as Record<string, unknown>;
  const confirmed = readConfirmedOps(next);
  const log = Array.isArray(next.changeLog) ? (next.changeLog as Record<string, unknown>[]).slice() : [];
  let seq = Number(next.changeSeq) || 0;
  const acks: Ack[] = [];
  for (const op of ops) {
    if (!op.id || !op.actorId || !op.deviceId || !op.kind || !op.entity || !op.entityId) {
      return { state, acks, error: "bad_op", rejectedId: op.id || "" };
    }
    const prev = confirmed[op.id];
    if (prev) {
      if (prev.actorId !== op.actorId || prev.deviceId !== op.deviceId || prev.opType !== op.kind) {
        return { state, acks, error: "op_identity_mismatch", rejectedId: op.id };
      }
      acks.push({ id: op.id, seq: prev.seq, confirmedAt: prev.confirmedAt, replay: true });
      continue;
    }
    const denied = authorize(next, op, actor);
    if (denied) return { state, acks, error: denied, rejectedId: op.id };
    seq += 1;
    let storedBody: Record<string, unknown> = {};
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
    confirmed[op.id] = { actorId: op.actorId, deviceId: op.deviceId, seq, confirmedAt: now, opType: op.kind };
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
      body: storedBody,
    });
    acks.push({ id: op.id, seq, confirmedAt: now, superseded });
  }
  const confirmedKeys = Object.keys(confirmed);
  if (confirmedKeys.length > CONFIRMED_OPS_LIMIT) {
    const trimmed: Record<string, ConfirmedOp> = {};
    confirmedKeys
      .sort((a, b) => (confirmed[a]?.seq || 0) - (confirmed[b]?.seq || 0))
      .slice(confirmedKeys.length - CONFIRMED_OPS_KEEP)
      .forEach((key) => {
        trimmed[key] = confirmed[key];
      });
    next.confirmedOps = trimmed;
  } else {
    next.confirmedOps = confirmed;
  }
  next.changeLog = log.length > LOG_LIMIT ? log.slice(log.length - LOG_LIMIT) : log;
  next.changeSeq = seq;
  return { state: next, acks };
}

function logOf(state: Record<string, unknown>): Record<string, unknown>[] {
  return Array.isArray(state.changeLog) ? (state.changeLog as Record<string, unknown>[]) : [];
}

function opVisible(state: Record<string, unknown>, op: Record<string, unknown>, actor: Actor): boolean {
  if (actor.role === "admin" || actor.scopeType === "all") return true;
  const entity = String(op.entity || "");
  const entityId = String(op.entityId || "");
  if (entity === "hive") {
    const hive = hiveById(state, entityId);
    if (hive) return inScope(actor, hive as { id?: string; site?: string; apiary?: string; stand?: string });
    const tomb = readTombs(state)[entityId];
    return Boolean(tomb && tombVisible(actor, tomb, entityId));
  }
  const hiveId = String(op.hiveId || "");
  if (!hiveId) return false;
  const hive = hiveById(state, hiveId);
  if (hive) return inScope(actor, hive as { id?: string; site?: string; apiary?: string; stand?: string });
  const tomb = readTombs(state)[hiveId];
  return Boolean(tomb && tombVisible(actor, tomb, hiveId));
}

function publicOp(op: Record<string, unknown>, visible: boolean): Record<string, unknown> {
  if (!visible) return { seq: Number(op.seq) || 0, id: String(op.id || ""), redacted: true };
  const body = asRecord(op.body);
  delete body.passwordHash;
  delete body.credentialEpoch;
  return { ...op, body };
}

export function snapshotView(state: Record<string, unknown>, since: number, actor: Actor, rev: number) {
  const log = logOf(state);
  const head = Number(state.changeSeq) || (log.length ? Number(log[log.length - 1]?.seq) || 0 : 0);
  const oldest = log.length ? Number(log[0]?.seq) || 0 : 0;
  const tombs = readTombs(state);
  const hiveIds: string[] = [];
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  hives.forEach((hive) => {
    const id = String((hive && hive.id) || "");
    if (!id || tombs[id]) return;
    if (!inScope(actor, hive as { id?: string; site?: string; apiary?: string; stand?: string })) return;
    hiveIds.push(id);
  });
  const redIds = Object.entries(tombs)
    .filter(([id, tomb]) => tombVisible(actor, tomb, id))
    .map(([id]) => id);
  const base = { rev, head, oldest, hiveIds, redIds, hiveCount: hiveIds.length };
  if (since > head) {
    return { ...base, gap: true, ops: [] as Record<string, unknown>[], cursor: head };
  }
  if (since > 0 && log.length > 0 && oldest > since + 1) {
    return { ...base, gap: true, ops: [] as Record<string, unknown>[], cursor: since };
  }
  const batch = log.filter((op) => Number(op.seq) > since).slice(0, 80);
  if (batch.length && (Number(batch[0]?.seq) || 0) > since + 1) {
    return { ...base, gap: true, ops: [] as Record<string, unknown>[], cursor: since };
  }
  const ops = batch.map((op) => publicOp(op, opVisible(state, op, actor)));
  const cursor = batch.length ? Number(batch[batch.length - 1]?.seq) || since : since;
  return { ...base, gap: false, ops, cursor };
}

function stripInlineMediaRow(item: unknown): unknown {
  if (!item || typeof item !== "object") return item;
  const copy: Record<string, unknown> = { ...(item as Record<string, unknown>) };
  delete copy.dataUrl;
  delete copy.audioDataUrl;
  delete copy.recordedAudioUrl;
  return copy;
}

function phoneShell(hive: Record<string, unknown>): Record<string, unknown> {
  const next: Record<string, unknown> = { ...hive };
  const inspections = Array.isArray(hive.inspections)
    ? (hive.inspections as Record<string, unknown>[]).map((item) => stripInlineMediaRow(item) as Record<string, unknown>)
    : [];
  const photos = Array.isArray(hive.photos)
    ? (hive.photos as Record<string, unknown>[]).map((item) => stripInlineMediaRow(item) as Record<string, unknown>)
    : [];
  const transfers = Array.isArray(hive.transfers)
    ? (hive.transfers as Record<string, unknown>[]).map((item) => stripInlineMediaRow(item) as Record<string, unknown>)
    : [];
  const latest = inspections[0] || null;
  const visual = latest && typeof latest.visual === "object" && latest.visual ? (latest.visual as Record<string, unknown>) : {};
  if (visual.strength) {
    const evaluation = asRecord(next.evaluation);
    next.evaluation = { ...evaluation, strength: String(visual.strength) };
  } else if ((next.score == null || next.score === "") && latest && latest.score != null && latest.score !== "") {
    next.score = latest.score;
  }
  next.inspections = inspections;
  next.photos = photos;
  next.transfers = transfers;
  return next;
}

export function wantedHives(state: Record<string, unknown>, ids: string[], actor: Actor): Record<string, unknown>[] {
  const tombs = readTombs(state);
  const want = new Set(ids);
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  return hives
    .filter((hive) => {
      const id = String((hive && hive.id) || "");
      if (!want.has(id) || tombs[id]) return false;
      return inScope(actor, hive as { id?: string; site?: string; apiary?: string; stand?: string });
    })
    .map(phoneShell);
}

export function confirmedOpsBytes(count: number): number {
  const confirmed: Record<string, ConfirmedOp> = {};
  for (let i = 0; i < count; i += 1) {
    confirmed[`op-${i}`] = { actorId: "u_admin", deviceId: "dev_preview", seq: i + 1, confirmedAt: 1_700_000_000_000 + i, opType: "put" };
  }
  return JSON.stringify(confirmed).length;
}
