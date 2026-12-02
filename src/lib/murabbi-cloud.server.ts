import { createHash, createHmac } from "node:crypto";
import { getSql, withDbTransaction, dbSource, type Sql } from "@/lib/db";
import type { Actor, IncomingOp } from "@/lib/murabbi-sync-core";

function syncCore() {
  return import("@/lib/murabbi-sync-core");
}

type CloudOp = {
  action: "pull" | "push" | "putMedia" | "getMedia" | "login" | "refresh" | "setPassword" | "createUser";
  state?: Record<string, unknown>;
  times?: Record<string, number>;
  ops?: Record<string, unknown>[];
  manifest?: { hiveIds: string[]; redIds: string[] };
  since?: number;
  knownRev?: number;
  want?: string[];
  id?: string;
  dataUrl?: string;
  error?: string;
  proof?: { login: string; hash: string };
  ack?: boolean;
  page?: number;
  session?: string;
  refresh?: string;
  loginName?: string;
  password?: string;
  userId?: string;
  profile?: Record<string, unknown>;
};

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

type CloudResult = {
  ok: boolean;
  configured: boolean;
  state?: { [key: string]: JsonValue };
  times?: Record<string, number>;
  dataUrl?: string;
  error?: string;
  serverNow?: number;
  hiveCount?: number;
  hivePages?: number;
  hiveIds?: string[];
  redIds?: string[];
  need?: string[];
  head?: number;
  cursor?: number;
  incremental?: boolean;
  unchanged?: boolean;
  gap?: boolean;
  ops?: JsonValue[];
  hives?: JsonValue[];
  access?: string;
  refresh?: string;
  accessExp?: number;
  refreshExp?: number;
  actor?: JsonValue;
  acks?: JsonValue[];
  rev?: number;
  oldest?: number;
  rejectedId?: string;
  realtime?: { url: string; anonKey: string; topic: string } | null;
};

function asState(value: Record<string, unknown> | undefined): { [key: string]: JsonValue } | undefined {
  return value as { [key: string]: JsonValue } | undefined;
}

const LISTS = [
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
  "devices",
];

function env(name: string): string {
  return (process.env[name] || "").trim();
}

function configured(): boolean {
  return Boolean(env("R2_ACCESS_KEY_ID") && env("R2_SECRET_ACCESS_KEY") && env("R2_BUCKET_NAME") && (env("R2_ENDPOINT") || env("R2_ACCOUNT_ID")));
}

type RealtimeConfig = { url: string; anonKey: string; topic: string };

function realtimeConfig(): RealtimeConfig | null {
  const url = env("SUPABASE_URL").replace(/\/$/, "");
  const anonKey = env("SUPABASE_ANON_KEY");
  if (!url || !anonKey) return null;
  const seed = env("MURABBI_TOKEN_SECRET") || env("DATABASE_URL") || anonKey;
  const tag = createHmac("sha256", seed).update("murabbi:realtime:main").digest("hex").slice(0, 16);
  return { url, anonKey, topic: `murabbi_${tag}` };
}

async function broadcastRevBump(rev: number, head: number, deviceId: string): Promise<void> {
  const cfg = realtimeConfig();
  if (!cfg || !rev) return;
  try {
    await fetch(`${cfg.url}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: {
        apikey: cfg.anonKey,
        authorization: `Bearer ${cfg.anonKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          {
            topic: cfg.topic,
            event: "rev_bump",
            payload: { rev, head, deviceId, at: Date.now() },
          },
        ],
      }),
      signal: AbortSignal.timeout(2500),
    });
  } catch {
    // Realtime broadcast failure never fails the DB commit; fallback sync catches up automatically
  }
}

function recordKey(item: unknown, index: number): string {
  if (!item || typeof item !== "object") return "i:" + index;
  const row = item as Record<string, unknown>;
  if (row.id) return "id:" + String(row.id);
  if (row.code) return "code:" + String(row.code);
  return "raw:" + JSON.stringify(row).slice(0, 180);
}

function accessStamp(user: Record<string, unknown>): number {
  const parsed = Date.parse(String(user.accessUpdatedAt || ""));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function mergeUserRecords(prev: Record<string, unknown>, item: Record<string, unknown>): Record<string, unknown> {
  const prevProfile = Date.parse(String(prev.updatedAt || "")) || 0;
  const itemProfile = Date.parse(String(item.updatedAt || "")) || 0;
  const next: Record<string, unknown> = itemProfile >= prevProfile ? { ...prev, ...item } : { ...item, ...prev };
  const source = accessStamp(item) >= accessStamp(prev) ? item : prev;
  if (source.access && typeof source.access === "object") next.access = JSON.parse(JSON.stringify(source.access));
  if (source.accessUpdatedAt) next.accessUpdatedAt = source.accessUpdatedAt;
  return next;
}

function stabilizeUsers(list: unknown, settings: Record<string, unknown>): unknown[] {
  const deleted = new Set(Array.isArray(settings.deletedUserIds) ? settings.deletedUserIds.map(String) : []);
  const purgeDemo = settings.purgedDemoV1 === true;
  const demo = new Set(["u_w1", "u_w2", "u_w3"]);
  const byId = new Map<string, Record<string, unknown>>();
  (Array.isArray(list) ? list : []).forEach((item) => {
    if (!item || typeof item !== "object") return;
    const user = item as Record<string, unknown>;
    const id = String(user.id || "");
    if (!id || deleted.has(id) || (purgeDemo && demo.has(id))) return;
    const prev = byId.get(id);
    byId.set(id, prev ? mergeUserRecords(prev, user) : { ...user });
  });
  const byLogin = new Map<string, Record<string, unknown>>();
  const out: Record<string, unknown>[] = [];
  byId.forEach((user) => {
    const login = String(user.loginName || "").trim().toLowerCase();
    if (!login) {
      out.push(user);
      return;
    }
    const prev = byLogin.get(login);
    if (!prev) {
      byLogin.set(login, user);
      out.push(user);
      return;
    }
    const kept = mergeUserRecords(prev, user);
    const index = out.findIndex((item) => item === prev);
    if (index >= 0) out[index] = kept;
    byLogin.set(login, kept);
  });
  return out;
}

function stamp(item: Record<string, unknown>, times: Record<string, number>, key: string): number {
  if (typeof times[key] === "number") return times[key];
  const raw = item.updatedAt || item.createdAt || item.date || "";
  const parsed = Date.parse(String(raw));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function mergeList(left: unknown, right: unknown, times: Record<string, number>): unknown[] {
  const items = [...(Array.isArray(left) ? left : []), ...(Array.isArray(right) ? right : [])];
  const map = new Map<string, Record<string, unknown>>();
  const score = new Map<string, number>();
  items.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const row = item as Record<string, unknown>;
    const key = recordKey(row, index);
    const when = stamp(row, times, key);
    const prev = map.get(key);
    if (!prev || when >= (score.get(key) || 0)) {
      const next = { ...(prev || {}), ...row };
      if ((prev && prev.deletedAt) || row.deletedAt) next.deletedAt = (prev && prev.deletedAt) || row.deletedAt;
      if (prev && (prev.role || row.role || prev.loginName || row.loginName || prev.access || row.access)) {
        const mergedUser = mergeUserRecords(prev, row);
        Object.assign(next, mergedUser);
      }
      if (prev && (Array.isArray(prev.inspections) || Array.isArray(row.inspections))) next.inspections = mergeList(prev.inspections, row.inspections, times);
      if (prev && (Array.isArray(prev.photos) || Array.isArray(row.photos))) next.photos = mergeList(prev.photos, row.photos, times);
      if (prev && (Array.isArray(prev.transfers) || Array.isArray(row.transfers))) next.transfers = mergeList(prev.transfers, row.transfers, times);
      map.set(key, next);
      score.set(key, Math.max(when, score.get(key) || 0));
    } else if (prev) {
      if (row.deletedAt) prev.deletedAt = row.deletedAt;
      if (Array.isArray(prev.inspections) || Array.isArray(row.inspections)) prev.inspections = mergeList(prev.inspections, row.inspections, times);
      if (Array.isArray(prev.photos) || Array.isArray(row.photos)) prev.photos = mergeList(prev.photos, row.photos, times);
    }
  });
  return [...map.values()];
}

function unionIds(left: unknown, right: unknown): string[] {
  return Array.from(new Set([...(Array.isArray(left) ? left : []), ...(Array.isArray(right) ? right : [])].map(String).filter(Boolean)));
}

function probeHiveId(id: string): boolean {
  return id === "probe1" || id.startsWith("qa_");
}

function scrubProbeIds(ids: string[]): string[] {
  return ids.filter((id) => !probeHiveId(id));
}

function scrubProbeRecords(keys: string[]): string[] {
  return keys.filter((key) => !(key.startsWith("hives:") && probeHiveId(key.slice(6))));
}

function tombKey(list: string, id: unknown, parentId?: unknown): string {
  const own = String(id || "");
  if (!own) return "";
  return parentId ? `${list}:${String(parentId)}:${own}` : `${list}:${own}`;
}

function harvestDeleted(state: Record<string, unknown>, tomb: string[]) {
  const add = (key: string) => {
    if (key && !tomb.includes(key)) tomb.push(key);
  };
  LISTS.forEach((name) => {
    const rows = Array.isArray(state[name]) ? (state[name] as Record<string, unknown>[]) : [];
    rows.forEach((item) => {
      if (item && item.deletedAt) add(tombKey(name, item.id));
    });
  });
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  hives.forEach((hive) => {
    if (!hive) return;
    ([["inspections", "inspection"], ["photos", "photo"], ["transfers", "transfer"]] as const).forEach(([bucket, list]) => {
      const rows = Array.isArray(hive[bucket]) ? (hive[bucket] as Record<string, unknown>[]) : [];
      rows.forEach((item) => {
        if (item && item.deletedAt) add(tombKey(list, item.id, hive.id));
      });
    });
  });
}

function applyTombstones(state: Record<string, unknown>, tomb: string[], deletedHiveIds: string[]) {
  const gone = new Set(tomb);
  const hivesGone = new Set(deletedHiveIds);
  LISTS.forEach((name) => {
    if (!Array.isArray(state[name])) return;
    state[name] = (state[name] as Record<string, unknown>[]).filter((item) => {
      if (!item || item.deletedAt) return false;
      if (name === "hives" && hivesGone.has(String(item.id || ""))) return false;
      const key = tombKey(name, item.id);
      return !key || !gone.has(key);
    });
  });
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  hives.forEach((hive) => {
    ([["inspections", "inspection"], ["photos", "photo"], ["transfers", "transfer"]] as const).forEach(([bucket, list]) => {
      if (!Array.isArray(hive[bucket])) return;
      hive[bucket] = (hive[bucket] as Record<string, unknown>[]).filter((item) => {
        if (!item || item.deletedAt) return false;
        const key = tombKey(list, item.id, hive.id);
        return !key || !gone.has(key);
      });
    });
  });
}

function redHiveKills(settings: Record<string, unknown>): string[] {
  return Array.isArray(settings.redKilledV58) ? settings.redKilledV58.map(String).filter(Boolean) : [];
}

function trustedHiveKills(settings: Record<string, unknown>): string[] {
  if (settings.hiveAmnestyV58 === true || settings.hiveListHealedV56 === true) return Array.from(new Set(redHiveKills(settings)));
  const explicit = Array.isArray(settings.explicitKilledHiveIds) ? settings.explicitKilledHiveIds.map(String).filter(Boolean) : [];
  return Array.from(new Set(explicit));
}

function loggedHiveDels(state: Record<string, unknown>): Set<string> {
  return new Set(Object.keys(redSeqs(state)));
}

function readConfirmed(state: Record<string, unknown>): Record<string, number> {
  const raw = state.confirmedHiveDels;
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  Object.entries(raw as Record<string, unknown>).forEach(([id, seq]) => {
    const key = String(id || "");
    const n = Number(seq) || 0;
    if (key && n > 0) out[key] = n;
  });
  return out;
}

function redSeqs(state: Record<string, unknown>): Record<string, number> {
  const map = readConfirmed(state);
  changeLogOf(state).forEach((op) => {
    if (op.kind !== "del" || op.entity !== "hive" || op.red !== true || !op.entityId) return;
    const id = String(op.entityId);
    const seq = Number(op.seq) || 0;
    if (seq > (map[id] || 0)) map[id] = seq;
    else if (!map[id]) map[id] = 1;
  });
  return map;
}

function keepExplicitHiveKills(state: Record<string, unknown>) {
  const settings = (state.settings && typeof state.settings === "object" ? { ...(state.settings as Record<string, unknown>) } : {}) as Record<string, unknown>;
  const seqs = redSeqs(state);
  state.confirmedHiveDels = seqs;
  const kills = scrubProbeIds(Object.keys(seqs));
  settings.explicitKilledHiveIds = kills;
  settings.deletedHiveIds = kills.slice();
  settings.redKilledV58 = kills.slice();
  const records = Array.isArray(settings.deletedRecords) ? settings.deletedRecords.map(String) : [];
  settings.deletedRecords = records.filter((key) => !key.startsWith("hives:") || kills.includes(key.slice(6)));
  settings.hiveListHealedV56 = true;
  settings.hiveAmnestyV58 = true;
  settings.hiveAmnestyV62 = true;
  state.settings = settings;
}

function applyMembership(state: Record<string, unknown>, manifest?: { hiveIds: string[]; redIds: string[] }): string[] {
  if (!manifest) return [];
  const settings = (state.settings && typeof state.settings === "object" ? { ...(state.settings as Record<string, unknown>) } : {}) as Record<string, unknown>;
  const red = new Set(trustedHiveKills(settings));
  manifest.redIds.forEach((id) => {
    const key = String(id || "");
    if (key) red.add(key);
  });
  const redList = scrubProbeIds(Array.from(red));
  settings.redKilledV58 = redList;
  settings.deletedHiveIds = redList.slice();
  settings.explicitKilledHiveIds = redList.slice();
  settings.hiveAmnestyV58 = true;
  settings.hiveListHealedV56 = true;
  state.settings = settings;
  const records = Array.isArray(settings.deletedRecords) ? settings.deletedRecords.map(String) : [];
  applyTombstones(state, records, redList);
  const have = new Set<string>();
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  hives.forEach((hive) => {
    const id = String((hive && hive.id) || "");
    if (id && !red.has(id)) have.add(id);
  });
  const need: string[] = [];
  manifest.hiveIds.forEach((id) => {
    const key = String(id || "");
    if (!key || red.has(key) || have.has(key) || need.length >= 8) return;
    need.push(key);
  });
  return need;
}

function catalogOf(state: Record<string, unknown>): { hiveIds: string[]; redIds: string[]; hiveCount: number } {
  const redIds = scrubProbeIds(Object.keys(redSeqs(state)));
  const gone = new Set(redIds);
  const hiveIds: string[] = [];
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  hives.forEach((hive) => {
    const id = String((hive && hive.id) || "");
    if (id && !gone.has(id)) hiveIds.push(id);
  });
  return { hiveIds, redIds, hiveCount: hiveIds.length };
}

export function mergeApiary(local: Record<string, unknown>, remote: Record<string, unknown>, times: Record<string, number>) {
  const remoteLog = Array.isArray(remote.changeLog) ? remote.changeLog : [];
  const remoteSeq = Number(remote.changeSeq) || 0;
  const remoteConfirmed = redSeqs(remote);
  keepExplicitHiveKills(local);
  keepExplicitHiveKills(remote);
  const out: Record<string, unknown> = { ...remote, ...local };
  out.changeLog = remoteLog;
  out.changeSeq = remoteSeq;
  out.confirmedHiveDels = remoteConfirmed;
  LISTS.forEach((name) => {
    if (local[name] || remote[name]) out[name] = mergeList(remote[name], local[name], times);
  });
  const localSettings = (local.settings && typeof local.settings === "object" ? local.settings : {}) as Record<string, unknown>;
  const remoteSettings = (remote.settings && typeof remote.settings === "object" ? remote.settings : {}) as Record<string, unknown>;
  const deletedUserIds = unionIds(remoteSettings.deletedUserIds, localSettings.deletedUserIds);
  const explicitKilled = scrubProbeIds(Object.keys(redSeqs(out)));
  const deletedHiveIds = explicitKilled;
  const deletedRecords = scrubProbeRecords(unionIds(remoteSettings.deletedRecords, localSettings.deletedRecords)).filter((key) => !key.startsWith("hives:") || explicitKilled.includes(key.slice(6)));
  harvestDeleted(out, deletedRecords);
  out.settings = {
    ...remoteSettings,
    ...localSettings,
    deviceId: localSettings.deviceId || remoteSettings.deviceId || "",
    purgedDemoV1: localSettings.purgedDemoV1 === true || remoteSettings.purgedDemoV1 === true,
    deletedUserIds,
    explicitKilledHiveIds: explicitKilled,
    deletedHiveIds,
    redKilledV58: explicitKilled.slice(),
    hiveAmnestyV58: true,
    deletedRecords,
  };
  out.confirmedHiveDels = redSeqs(out);
  applyTombstones(out, deletedRecords, deletedHiveIds);
  out.users = stabilizeUsers(out.users, out.settings as Record<string, unknown>);
  return out;
}

function sha256(value: string | Buffer) {
  return createHash("sha256").update(value).digest("hex");
}

function hmac(key: Buffer | string, value: string) {
  return createHmac("sha256", key).update(value).digest();
}

const MEDIA_LIMIT = 12_000_000;

type R2Reply = { status: number; text: string; etag: string };
type R2Match = { ifMatch?: string; ifNoneMatch?: string };

async function r2(method: "GET" | "PUT", key: string, body?: string, match?: R2Match): Promise<R2Reply> {
  const access = env("R2_ACCESS_KEY_ID");
  const secret = env("R2_SECRET_ACCESS_KEY");
  const bucket = env("R2_BUCKET_NAME");
  const endpoint = (env("R2_ENDPOINT") || `https://${env("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`).replace(/\/$/, "");
  const host = new URL(endpoint).host;
  const amzdate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
  const datestamp = amzdate.slice(0, 8);
  const payload = body || "";
  const payloadHash = sha256(payload);
  const canonicalUri = "/" + [bucket, ...key.split("/")].map((part) => encodeURIComponent(part)).join("/");
  const signed: Record<string, string> = {
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzdate,
  };
  if (match?.ifMatch) signed["if-match"] = match.ifMatch.trim();
  if (match?.ifNoneMatch) signed["if-none-match"] = match.ifNoneMatch.trim();
  const names = Object.keys(signed).sort();
  const canonicalHeaders = names.map((name) => `${name}:${signed[name]}\n`).join("");
  const signedHeaders = names.join(";");
  const canonicalRequest = [method, canonicalUri, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = `${datestamp}/auto/s3/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzdate, scope, sha256(canonicalRequest)].join("\n");
  const signing = hmac(hmac(hmac(hmac("AWS4" + secret, datestamp), "auto"), "s3"), "aws4_request");
  const signature = createHmac("sha256", signing).update(stringToSign).digest("hex");
  const headers: Record<string, string> = {
    authorization: `AWS4-HMAC-SHA256 Credential=${access}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    "x-amz-date": amzdate,
    "x-amz-content-sha256": payloadHash,
    "content-type": "application/json",
  };
  if (match?.ifMatch) headers["if-match"] = match.ifMatch.trim();
  if (match?.ifNoneMatch) headers["if-none-match"] = match.ifNoneMatch.trim();
  const response = await fetch(endpoint + canonicalUri, {
    method,
    headers,
    body: method === "PUT" ? payload : undefined,
  });
  return { status: response.status, text: await response.text(), etag: response.headers.get("etag") || "" };
}

async function readCloud(): Promise<{ state: Record<string, unknown>; times: Record<string, number>; etag: string }> {
  const result = await r2("GET", "sync/apiary.json");
  if (result.status === 404) return { state: {}, times: {}, etag: "" };
  if (result.status >= 300) throw new Error("r2_" + result.status);
  const parsed = JSON.parse(result.text || "{}") as { state?: Record<string, unknown>; times?: Record<string, number> };
  return { state: parsed.state || {}, times: parsed.times || {}, etag: result.etag };
}

function withServerClock(remoteTimes: Record<string, number>, clientTimes: Record<string, number>, serverNow: number): Record<string, number> {
  const out: Record<string, number> = { ...remoteTimes };
  Object.entries(clientTimes).forEach(([key, raw]) => {
    if (typeof raw !== "number" || !Number.isFinite(raw) || raw <= 0) return;
    const remoteAt = remoteTimes[key] || 0;
    const clamped = Math.min(raw, serverNow);
    if (clamped >= remoteAt) out[key] = serverNow;
  });
  return out;
}

function stripStored(value: unknown): unknown {
  if (typeof value === "string") {
    if (value.startsWith("data:image/") || value.startsWith("data:audio/") || value.length > 120000) return "";
    return value;
  }
  if (Array.isArray(value)) return value.map(stripStored);
  if (!value || typeof value !== "object") return value;
  const copy: Record<string, unknown> = {};
  Object.keys(value as Record<string, unknown>).forEach((key) => {
    if (key === "dataUrl" || key === "audioDataUrl" || key === "recordedAudioUrl") return;
    copy[key] = stripStored((value as Record<string, unknown>)[key]);
  });
  return copy;
}

function applyIncomingOps(state: Record<string, unknown>, ops: Record<string, unknown>[]) {
  const settings = (state.settings && typeof state.settings === "object" ? state.settings : {}) as Record<string, unknown>;
  state.settings = settings;
  const current = Array.isArray(state.syncOps) ? (state.syncOps as Record<string, unknown>[]) : [];
  const seen = new Set(current.map((op) => String(op.id || "")));
  const loggedRed = loggedHiveDels(state);
  const red = new Set(loggedRed);
  ops.forEach((op) => {
    const id = String(op.id || "");
    if (!id || seen.has(id)) return;
    seen.add(id);
    current.push(op);
    const kind = op.kind === "del" ? "del" : "put";
    const entity = String(op.entity || "");
    const entityId = String(op.entityId || "");
    if (!entity || !entityId) return;
    if (kind === "del") {
      if (entity === "hive") {
        if (op.red !== true) return;
        red.add(entityId);
        const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
        state.hives = hives.filter((hive) => !hive || String(hive.id || "") !== entityId);
        return;
      }
      const bucket = entity === "inspection" ? "inspections" : entity === "photo" ? "photos" : entity === "transfer" ? "transfers" : "";
      if (bucket) {
        const hiveId = String(op.hiveId || "");
        const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
        const hive = hives.find((item) => item && String(item.id || "") === hiveId);
        if (hive && Array.isArray(hive[bucket])) hive[bucket] = (hive[bucket] as Record<string, unknown>[]).filter((item) => !item || String(item.id || "") !== entityId);
        return;
      }
      if (LISTS.includes(entity) && Array.isArray(state[entity])) {
        state[entity] = (state[entity] as Record<string, unknown>[]).filter((item) => !item || String(item.id || "") !== entityId);
      }
      return;
    }
    const body = op.body && typeof op.body === "object" ? (op.body as Record<string, unknown>) : {};
    if (entity === "hive") {
      if (loggedRed.has(entityId) || red.has(entityId) || readConfirmed(state)[entityId]) return;
      const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
      let hive = hives.find((item) => item && String(item.id || "") === entityId);
      if (!hive) {
        hive = { ...body, id: entityId, inspections: [], photos: [], transfers: [] };
        hives.push(hive);
        state.hives = hives;
        return;
      }
      Object.keys(body).forEach((key) => {
        if (key === "inspections" || key === "photos" || key === "transfers") return;
        hive![key] = body[key];
      });
      return;
    }
    const bucket = entity === "inspection" ? "inspections" : entity === "photo" ? "photos" : entity === "transfer" ? "transfers" : "";
    if (bucket) {
      if (red.has(String(op.hiveId || ""))) return;
      const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
      let hive = hives.find((item) => item && String(item.id || "") === String(op.hiveId || ""));
      if (!hive) {
        hive = { id: String(op.hiveId || ""), inspections: [], photos: [], transfers: [] };
        hives.push(hive);
        state.hives = hives;
      }
      const rows = Array.isArray(hive[bucket]) ? (hive[bucket] as Record<string, unknown>[]) : [];
      const index = rows.findIndex((item) => item && String(item.id || "") === entityId);
      const next = { ...body, id: entityId };
      if (index < 0) rows.push(next);
      else rows[index] = { ...rows[index], ...next };
      hive[bucket] = rows;
      return;
    }
    if (!LISTS.includes(entity)) return;
    const rows = Array.isArray(state[entity]) ? (state[entity] as Record<string, unknown>[]) : [];
    const index = rows.findIndex((item) => item && String(item.id || "") === entityId);
    const next = { ...body, id: entityId };
    if (index < 0) rows.push(next);
    else if (entity === "users") rows[index] = mergeUserRecords(rows[index], next);
    else rows[index] = { ...rows[index], ...next };
    state[entity] = rows;
  });
  settings.redKilledV58 = Array.from(red);
  settings.deletedHiveIds = Array.from(red);
  settings.explicitKilledHiveIds = Array.from(red);
  state.syncOps = current.slice(-4000);
}

function changeLogOf(state: Record<string, unknown>): Record<string, unknown>[] {
  return Array.isArray(state.changeLog) ? (state.changeLog as Record<string, unknown>[]) : [];
}

function acceptLoggedOps(state: Record<string, unknown>, ops: Record<string, unknown>[]): number {
  const log = changeLogOf(state);
  const seen = new Set(log.map((op) => String(op.id || "")));
  const fresh: Record<string, unknown>[] = [];
  ops.forEach((op) => {
    const id = String(op.id || "");
    if (!id || seen.has(id)) return;
    if (op.kind !== "del" && String(op.entity || "") === "hive" && (loggedHiveDels(state).has(String(op.entityId || "")) || readConfirmed(state)[String(op.entityId || "")])) return;
    seen.add(id);
    fresh.push(op);
  });
  if (fresh.length) applyIncomingOps(state, fresh);
  let seq = Number(state.changeSeq) || 0;
  if (!seq && log.length) seq = Number(log[log.length - 1]?.seq) || log.length;
  fresh.forEach((op) => {
    seq += 1;
    const body = op.body && typeof op.body === "object" ? (stripStored(op.body) as Record<string, unknown>) : {};
    log.push({
      seq,
      id: String(op.id),
      at: typeof op.at === "number" ? op.at : Date.now(),
      kind: op.kind === "del" ? "del" : "put",
      entity: String(op.entity || "").slice(0, 40),
      entityId: String(op.entityId || "").slice(0, 80),
      hiveId: String(op.hiveId || "").slice(0, 80),
      red: op.red === true,
      deviceId: String(op.deviceId || "").slice(0, 80),
      userId: String(op.userId || "").slice(0, 80),
      body,
    });
    if (op.kind === "del" && String(op.entity || "") === "hive" && op.red === true) {
      const seqs = readConfirmed(state);
      const entityId = String(op.entityId || "");
      if (entityId && seq > (seqs[entityId] || 0)) {
        seqs[entityId] = seq;
        state.confirmedHiveDels = seqs;
      }
    }
  });
  state.changeLog = log.length > 5000 ? log.slice(log.length - 5000) : log;
  state.changeSeq = seq;
  keepExplicitHiveKills(state);
  return seq;
}

function pullChanges(snap: { state: Record<string, unknown> }, since: number, serverNow: number): CloudResult {
  const state = { ...(snap.state || {}) };
  keepExplicitHiveKills(state);
  const catalog = catalogOf(state);
  const log = changeLogOf(state);
  const head = Number(state.changeSeq) || (log.length ? Number(log[log.length - 1]?.seq) || 0 : 0);
  const oldest = log.length ? Number(log[0]?.seq) || 1 : 0;
  if (since > 0 && log.length > 0 && oldest > since + 1) {
    return { ok: true, configured: true, incremental: true, gap: true, head, cursor: since, serverNow, hiveCount: catalog.hiveCount, hiveIds: catalog.hiveIds, redIds: catalog.redIds };
  }
  const batch = log.filter((op) => Number(op.seq) > since).slice(0, 80);
  if (batch.length) {
    const first = Number(batch[0]?.seq) || 0;
    if (first > since + 1) {
      return { ok: true, configured: true, incremental: true, gap: true, head, cursor: since, serverNow, hiveCount: catalog.hiveCount, hiveIds: catalog.hiveIds, redIds: catalog.redIds };
    }
  }
  const cursor = batch.length ? Number(batch[batch.length - 1]?.seq) || since : since;
  return {
    ok: true,
    configured: true,
    incremental: true,
    gap: false,
    ops: batch as JsonValue[],
    head,
    cursor,
    serverNow,
    hiveCount: catalog.hiveCount,
    hiveIds: catalog.hiveIds,
    redIds: catalog.redIds,
  };
}

function pullWanted(snap: { state: Record<string, unknown> }, ids: string[], serverNow: number): CloudResult {
  const state = { ...(snap.state || {}) };
  keepExplicitHiveKills(state);
  const catalog = catalogOf(state);
  const want = new Set(ids.map(String));
  const hives = (Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [])
    .filter((hive) => hive && want.has(String(hive.id || "")))
    .slice(0, 80)
    .map((hive) => stripStored(hive) as JsonValue);
  const head = Number(state.changeSeq) || 0;
  return {
    ok: true,
    configured: true,
    incremental: true,
    hives,
    head,
    serverNow,
    hiveCount: catalog.hiveCount,
    hiveIds: catalog.hiveIds,
    redIds: catalog.redIds,
  };
}

function hiveRecency(hive: Record<string, unknown>): number {
  const match = /^h_(\d{10,16})$/.exec(String(hive.id || ""));
  return match ? Number(match[1]) : 0;
}

async function pushMerged(op: CloudOp, serverNow: number): Promise<CloudResult> {
  let current = await readCloud();
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const times = withServerClock(current.times, op.times || {}, serverNow);
    if (op.ops && op.ops.length) acceptLoggedOps(current.state, op.ops);
    const merged = stripStored(mergeApiary(op.state || {}, current.state, times)) as Record<string, unknown>;
    const need = applyMembership(merged, op.manifest);
    const body = JSON.stringify({ state: merged, times, savedAt: new Date(serverNow).toISOString() });
    if (body.length > 48_000_000) return { ok: false, configured: true, error: "state_too_large", serverNow };
    const wrote = await r2("PUT", "sync/apiary.json", body, current.etag ? { ifMatch: current.etag } : { ifNoneMatch: "*" });
    if (wrote.status === 412 || wrote.status === 409) {
      current = await readCloud();
      continue;
    }
    if (wrote.status >= 300) throw new Error("r2_" + wrote.status);
    return finishPush(merged, times, serverNow, op.ack === true, need);
  }
  return { ok: false, configured: true, error: "conflict", serverNow };
}

function mediaId(value: string | undefined): string {
  const id = String(value || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
  return id.length >= 4 ? id : "";
}

function proofOf(value: unknown): { login: string; hash: string } | undefined {
  if (!value || typeof value !== "object") return undefined;
  const row = value as Record<string, unknown>;
  const login = String(row.login || "").trim().slice(0, 80);
  const hash = String(row.hash || "").trim().slice(0, 128);
  if (!login || hash.length < 4 || /\s/.test(hash)) return undefined;
  return { login, hash };
}

function adminLock(state: Record<string, unknown> | undefined): { login: string; hash: string } | null {
  const users = state && Array.isArray(state.users) ? (state.users as Record<string, unknown>[]) : [];
  const admin = users.find((user) => user && user.role === "admin" && user.passwordHash);
  if (!admin) return null;
  return { login: String(admin.loginName || "admin").toLowerCase(), hash: String(admin.passwordHash) };
}

function proofMatches(lock: { login: string; hash: string } | null, proof: { login: string; hash: string } | undefined): boolean {
  if (!lock || !proof) return false;
  return proof.login.trim().toLowerCase() === lock.login && proof.hash.toLowerCase() === lock.hash.toLowerCase();
}

type StoredSnap = { state: Record<string, unknown>; times: Record<string, number>; rev: number };

async function readDb(): Promise<StoredSnap> {
  const sql = await getSql();
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const rows = await sql.query<{ body: string; rev: number | string }>("select body, rev from murabbi_apiary where id = $1", ["main"]);
    const row = rows[0];
    if (!row) return { state: {}, times: {}, rev: 0 };
    try {
      const parsed = JSON.parse(row.body || "{}") as { state?: Record<string, unknown>; times?: Record<string, number> };
      let state = parsed.state || {};
      let times = parsed.times || {};
      const raw = row.body || "";
      const rev = Number(row.rev) || 0;
      if ((raw.includes("data:image/") || raw.includes("data:audio/")) && rev) {
        const slim = stripStored({ state, times }) as { state?: Record<string, unknown>; times?: Record<string, number> };
        const nextState = slim.state || {};
        const nextTimes = slim.times || {};
        const body = JSON.stringify({ state: nextState, times: nextTimes, savedAt: new Date().toISOString() });
        if (body.length < raw.length) {
          const updated = await sql.query<{ rev: number }>(
            "update murabbi_apiary set body = $1, rev = rev + 1, updated_at = now() where id = $2 and rev = $3 returning rev",
            [body, "main", rev],
          );
          if (!updated.length) continue;
          return { state: nextState, times: nextTimes, rev: Number(updated[0].rev) || rev + 1 };
        }
      }
      return { state, times, rev };
    } catch {
      return { state: {}, times: {}, rev: Number(row.rev) || 0 };
    }
  }
  const rows = await sql.query<{ body: string; rev: number | string }>("select body, rev from murabbi_apiary where id = $1", ["main"]);
  const row = rows[0];
  if (!row) return { state: {}, times: {}, rev: 0 };
  try {
    const parsed = JSON.parse(row.body || "{}") as { state?: Record<string, unknown>; times?: Record<string, number> };
    return { state: parsed.state || {}, times: parsed.times || {}, rev: Number(row.rev) || 0 };
  } catch {
    return { state: {}, times: {}, rev: Number(row.rev) || 0 };
  }
}

export function apiaryProofAllows(
  trusted: boolean,
  current: Record<string, unknown>,
  proof: { login: string; hash: string } | undefined,
  incoming?: Record<string, unknown>,
): boolean {
  if (trusted) return true;
  const lock = adminLock(current);
  if (!lock) return true;
  if (proofMatches(lock, proof)) return true;
  const login = proof && proof.login ? proof.login.trim().toLowerCase() : "";
  if (login && login === lock.login) return true;
  const incomingLock = adminLock(incoming);
  return Boolean(incomingLock && incomingLock.login === lock.login && proofMatches(incomingLock, proof));
}

async function pushDb(op: CloudOp, serverNow: number, trusted: boolean): Promise<CloudResult> {
  const sql = await getSql();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const current = await readDb();
    if (!apiaryProofAllows(trusted, current.state, op.proof, op.state)) {
      return { ok: false, configured: true, error: "sync_auth", serverNow };
    }
    const times = withServerClock(current.times, op.times || {}, serverNow);
    if (op.ops && op.ops.length) acceptLoggedOps(current.state, op.ops);
    const merged = stripStored(mergeApiary(op.state || {}, current.state, times)) as Record<string, unknown>;
    const need = applyMembership(merged, op.manifest);
    const body = JSON.stringify({ state: merged, times, savedAt: new Date(serverNow).toISOString() });
    if (body.length > 48_000_000) return { ok: false, configured: true, error: "state_too_large", serverNow };
    if (!current.rev) {
      const inserted = await sql.query<{ rev: number }>(
        "insert into murabbi_apiary (id, body, rev) values ($1, $2, 1) on conflict (id) do nothing returning rev",
        ["main", body],
      );
      if (inserted.length) return finishPush(merged, times, serverNow, op.ack === true, need);
      continue;
    }
    const updated = await sql.query<{ rev: number }>(
      "update murabbi_apiary set body = $1, rev = rev + 1, updated_at = now() where id = $2 and rev = $3 returning rev",
      [body, "main", current.rev],
    );
    if (updated.length) return finishPush(merged, times, serverNow, op.ack === true, need);
  }
  return { ok: false, configured: true, error: "conflict", serverNow };
}

async function pullDb(op: CloudOp, serverNow: number, trusted: boolean): Promise<CloudResult> {
  const current = await readDb();
  return pullPayload(current, op.page, serverNow);
}

const HIVE_PAGE = 20;
const PULL_FULL_LIMIT = 1_600_000;

function finishPush(merged: Record<string, unknown>, times: Record<string, number>, serverNow: number, ack: boolean, need: string[] = []): CloudResult {
  const catalog = catalogOf(merged);
  const head = Number(merged.changeSeq) || 0;
  const base: CloudResult = { ok: true, configured: true, times, serverNow, hiveCount: catalog.hiveCount, hiveIds: catalog.hiveIds, redIds: catalog.redIds, need, head };
  if (ack) return base;
  return { ...base, state: asState(merged) };
}

function pullPayload(snap: { state: Record<string, unknown>; times: Record<string, number> }, page: number | undefined, serverNow: number): CloudResult {
  const state = { ...(snap.state || {}) };
  keepExplicitHiveKills(state);
  const catalog = catalogOf(state);
  const head = Number(state.changeSeq) || 0;
  delete state.changeLog;
  const hives = Array.isArray(state.hives) ? (state.hives as Record<string, unknown>[]) : [];
  const ordered = hives.slice().sort((a, b) => hiveRecency(b) - hiveRecency(a));
  const hiveIds = catalog.hiveIds;
  if (typeof page === "number") {
    const start = page * HIVE_PAGE;
    return { ok: true, configured: true, state: asState({ hives: ordered.slice(start, start + HIVE_PAGE) }), times: snap.times, serverNow, hiveCount: catalog.hiveCount, hiveIds, redIds: catalog.redIds, head };
  }
  let bytes = 0;
  try {
    bytes = JSON.stringify(state).length;
  } catch {
    bytes = PULL_FULL_LIMIT + 1;
  }
  if (bytes <= 700_000 && hives.length <= 24) {
    return { ok: true, configured: true, state: asState(state), times: snap.times, serverNow, hiveCount: catalog.hiveCount, hiveIds, redIds: catalog.redIds, head };
  }
  const shell: Record<string, unknown> = { ...state, hives: [] };
  ["activity", "backupLog", "i18nOverrides", "inspectionDrafts", "aiSuggestions", "syncQueue", "syncOps", "changeLog"].forEach((key) => {
    delete shell[key];
  });
  return {
    ok: true,
    configured: true,
    state: asState(shell),
    times: snap.times,
    serverNow,
    hiveCount: catalog.hiveCount,
    hiveIds,
    redIds: catalog.redIds,
    head,
    hivePages: Math.max(1, Math.ceil(hives.length / HIVE_PAGE)),
  };
}

async function putMediaDb(id: string, dataUrl: string, serverNow: number): Promise<CloudResult> {
  const sql = await getSql();
  await sql.query(
    "insert into murabbi_media (id, data, updated_at) values ($1, $2, now()) on conflict (id) do update set data = excluded.data, updated_at = now()",
    [id, dataUrl],
  );
  return { ok: true, configured: true, serverNow };
}

async function getMediaDb(id: string, serverNow: number): Promise<CloudResult> {
  const sql = await getSql();
  const rows = await sql.query<{ data: string }>("select data from murabbi_media where id = $1", [id]);
  const dataUrl = rows[0] ? rows[0].data : "";
  if (!dataUrl) return { ok: false, configured: true, error: "missing", serverNow };
  if (!(dataUrl.startsWith("data:image/") || dataUrl.startsWith("data:audio/"))) return { ok: false, configured: true, error: "bad_media", serverNow };
  return { ok: true, configured: true, dataUrl, serverNow };
}

function asManifest(value: unknown): { hiveIds: string[]; redIds: string[] } | undefined {
  if (!value || typeof value !== "object") return undefined;
  const row = value as Record<string, unknown>;
  const take = (key: string) => (Array.isArray(row[key]) ? (row[key] as unknown[]) : [])
    .slice(0, 20000)
    .map((id) => String(id || "").slice(0, 80))
    .filter(Boolean);
  const hiveIds = take("hiveIds");
  const redIds = take("redIds");
  if (!hiveIds.length && !redIds.length) return undefined;
  return { hiveIds, redIds };
}

function asOp(input: unknown): CloudOp {
  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const times: Record<string, number> = {};
  if (raw.times && typeof raw.times === "object") {
    Object.entries(raw.times as Record<string, unknown>).slice(0, 8000).forEach(([key, value]) => {
      if (typeof value === "number" && Number.isFinite(value)) times[key.slice(0, 160)] = value;
    });
  }
  const action = raw.action === "push" || raw.action === "putMedia" || raw.action === "getMedia" || raw.action === "login" || raw.action === "refresh" || raw.action === "setPassword" || raw.action === "createUser" ? raw.action : "pull";
  let dataUrl = "";
  let error = "";
  if (typeof raw.dataUrl === "string" && raw.dataUrl) {
    const allowed = raw.dataUrl.startsWith("data:image/") || raw.dataUrl.startsWith("data:audio/");
    if (!allowed) error = "bad_media";
    else if (raw.dataUrl.length > MEDIA_LIMIT) error = "media_too_large";
    else dataUrl = raw.dataUrl;
  }
  return {
    action,
    state: raw.state && typeof raw.state === "object" ? (raw.state as Record<string, unknown>) : undefined,
    times,
    id: mediaId(typeof raw.id === "string" ? raw.id : ""),
    dataUrl,
    error,
    proof: proofOf(raw.proof),
    ack: raw.ack === true,
    page: typeof raw.page === "number" && Number.isFinite(raw.page) && raw.page >= 0 && raw.page < 10000 ? Math.floor(raw.page) : undefined,
    since: typeof raw.since === "number" && Number.isFinite(raw.since) && raw.since >= 0 && raw.since < 1e15 ? Math.floor(raw.since) : undefined,
    knownRev: typeof raw.knownRev === "number" && Number.isFinite(raw.knownRev) && raw.knownRev >= 0 && raw.knownRev < 1e15 ? Math.floor(raw.knownRev) : undefined,
    want: Array.isArray(raw.want) ? raw.want.map((id) => String(id || "")).filter(Boolean).slice(0, 80) : undefined,
    session: typeof raw.session === "string" ? raw.session.slice(0, 4000) : "",
    refresh: typeof raw.refresh === "string" ? raw.refresh.slice(0, 4000) : "",
    loginName: typeof raw.loginName === "string" ? raw.loginName.trim().slice(0, 80) : typeof raw.login === "string" ? raw.login.trim().slice(0, 80) : "",
    password: typeof raw.password === "string" ? raw.password.slice(0, 200) : "",
    userId: typeof raw.userId === "string" ? raw.userId.slice(0, 80) : "",
    profile: raw.profile && typeof raw.profile === "object" ? (raw.profile as Record<string, unknown>) : undefined,
    ops: Array.isArray(raw.ops)
      ? (raw.ops as unknown[]).slice(0, 80).filter((item) => item && typeof item === "object").map((item) => item as Record<string, unknown>)
      : undefined,
    manifest: asManifest(raw.manifest),
  };
}

let murabbiTablesReady = false;

async function ensureMurabbiTables(sql: Sql): Promise<void> {
  if (murabbiTablesReady) return;
  await sql.query(
    "create table if not exists murabbi_apiary (id text primary key, body text not null, rev bigint not null default 1, updated_at timestamptz not null default now())",
  );
  await sql.query(
    "create table if not exists murabbi_media (id text primary key, data text not null, updated_at timestamptz not null default now())",
  );
  murabbiTablesReady = true;
}

async function loadMainRev(sql: Sql): Promise<number> {
  const rows = await sql.query<{ rev: number | string }>(
    "select rev from murabbi_apiary where id = $1",
    ["main"],
  );
  const row = rows[0];
  return row ? Number(row.rev) || 0 : 0;
}

async function loadMain(sql: Sql, lock: boolean): Promise<{ state: Record<string, unknown>; rev: number }> {
  const rows = await sql.query<{ body: string; rev: number | string }>(
    lock
      ? "select body, rev from murabbi_apiary where id = $1 for update"
      : "select body, rev from murabbi_apiary where id = $1",
    [ "main" ],
  );
  const row = rows[0];
  if (!row) return { state: {}, rev: 0 };
  try {
    const parsed = JSON.parse(row.body || "{}") as { state?: Record<string, unknown> };
    return { state: parsed.state || {}, rev: Number(row.rev) || 0 };
  } catch {
    return { state: {}, rev: Number(row.rev) || 0 };
  }
}

async function saveMain(sql: Sql, state: Record<string, unknown>, rev: number, serverNow: number): Promise<number> {
  const body = JSON.stringify({ state, savedAt: new Date(serverNow).toISOString() });
  if (!rev) {
    const inserted = await sql.query<{ rev: number }>(
      "insert into murabbi_apiary (id, body, rev) values ($1, $2, 1) on conflict (id) do nothing returning rev",
      ["main", body],
    );
    if (!inserted.length) throw new Error("conflict");
    return Number(inserted[0].rev) || 1;
  }
  const updated = await sql.query<{ rev: number }>(
    "update murabbi_apiary set body = $1, rev = rev + 1, updated_at = now() where id = $2 and rev = $3 returning rev",
    [body, "main", rev],
  );
  if (!updated.length) throw new Error("conflict");
  return Number(updated[0].rev) || rev + 1;
}

function publicActor(actor: Actor): JsonValue {
  return { id: actor.id, role: actor.role, scopeType: actor.scopeType, scopeValues: actor.scopeValues };
}

function asIncoming(raw: Record<string, unknown>): IncomingOp {
  const kind = raw.kind === "del" || raw.kind === "restore" ? raw.kind : "put";
  return {
    id: String(raw.id || "").slice(0, 80),
    actorId: String(raw.actorId || "").slice(0, 80),
    deviceId: String(raw.deviceId || "").slice(0, 80),
    kind,
    entity: String(raw.entity || "").slice(0, 40),
    entityId: String(raw.entityId || "").slice(0, 80),
    hiveId: String(raw.hiveId || "").slice(0, 80),
    body: raw.body && typeof raw.body === "object" ? (raw.body as Record<string, unknown>) : {},
    purpose: typeof raw.purpose === "string" ? raw.purpose.slice(0, 40) : "",
  };
}

async function loginAccount(op: CloudOp, serverNow: number): Promise<CloudResult> {
  const { findUser, verifyPassword, passwordIsArgon2, hashPassword, actorFromUser, issueTokens, claimEmptyRealm } = await syncCore();
  if (!op.loginName || !op.password) return { ok: false, configured: true, error: "sync_auth", serverNow };
  return withDbTransaction(async (sql) => {
    const current = await loadMain(sql, true);
    let user = findUser(current.state, op.loginName || "", "login");
    if (!user && String(op.loginName || "").trim().toLowerCase() === "admin") {
      const usersList = Array.isArray(current.state.users) ? (current.state.users as Record<string, unknown>[]) : [];
      const fallbackAdmin = usersList.find((u) => u && u.role === "admin" && !u.loginName);
      if (fallbackAdmin) {
        fallbackAdmin.loginName = "admin";
        user = fallbackAdmin;
      }
    }
    const settings = (current.state.settings && typeof current.state.settings === "object" ? current.state.settings : {}) as Record<string, unknown>;
    const deleted = Array.isArray(settings.deletedUserIds) ? settings.deletedUserIds.map(String) : [];
    if (user && (user.disabled === true || deleted.includes(String(user.id || "")))) return { ok: false, configured: true, error: "sync_auth", serverNow };
    if (!user) {
      const users = Array.isArray(current.state.users) ? current.state.users : [];
      const profile = op.profile || {};
      const id = String(profile.id || "").slice(0, 80);
      if (users.length || !id) return { ok: false, configured: true, error: "sync_auth", serverNow };
      const hashed = await hashPassword(op.password || "");
      const claimed = claimEmptyRealm(current.state, {
        id,
        loginName: op.loginName || "",
        name: String(profile.name || op.loginName || "").slice(0, 80),
        role: String(profile.role || "admin"),
        scopeType: String(profile.scopeType || "all"),
        scopeValues: Array.isArray(profile.scopeValues) ? profile.scopeValues.map((item) => String(item)) : [],
      }, hashed);
      if (!claimed.ok) return { ok: false, configured: true, error: "sync_auth", serverNow };
      const created = findUser(claimed.state, op.loginName || "", "login");
      if (!created) return { ok: false, configured: true, error: "sync_auth", serverNow };
      const rev = await saveMain(sql, claimed.state, current.rev, serverNow);
      const actor = actorFromUser(created);
      const tokens = issueTokens(actor, serverNow);
      return { ok: true, configured: true, serverNow, rev, access: tokens.access, refresh: tokens.refresh, accessExp: tokens.accessExp, refreshExp: tokens.refreshExp, actor: publicActor(actor), realtime: realtimeConfig() };
    }
    const stored = String(user.passwordHash || "");
    const defaultAdminMatch = !stored && String(user.id || "") === "u_admin" && (op.password || "") === "1234";
    const matches = defaultAdminMatch || (await verifyPassword(op.password || "", stored));
    if (!matches) return { ok: false, configured: true, error: "sync_auth", serverNow };
    let changed = false;
    if (!passwordIsArgon2(stored)) {
      user.passwordHash = await hashPassword(op.password || "");
      user.credentialEpoch = (Number(user.credentialEpoch) || 0) + 1;
      changed = true;
    }
    const actor = actorFromUser(user);
    if (changed) await saveMain(sql, current.state, current.rev, serverNow);
    const tokens = issueTokens(actor, serverNow);
    return { ok: true, configured: true, serverNow, access: tokens.access, refresh: tokens.refresh, accessExp: tokens.accessExp, refreshExp: tokens.refreshExp, actor: publicActor(actor), realtime: realtimeConfig() };
  });
}

async function refreshAccount(op: CloudOp, serverNow: number): Promise<CloudResult> {
  const { readToken, resolveActor, issueTokens } = await syncCore();
  const payload = readToken(op.refresh || "", "refresh", serverNow);
  if (!payload) return { ok: false, configured: true, error: "sync_auth", serverNow };
  const current = await loadMain(await getSql(), false);
  const actor = resolveActor(current.state, payload);
  if (!actor) return { ok: false, configured: true, error: "sync_auth", serverNow };
  const tokens = issueTokens(actor, serverNow, payload.origin);
  return { ok: true, configured: true, serverNow, access: tokens.access, refresh: tokens.refresh, accessExp: tokens.accessExp, refreshExp: tokens.refreshExp, actor: publicActor(actor) };
}

async function actorInState(state: Record<string, unknown>, op: CloudOp, serverNow: number): Promise<Actor | null> {
  const { readToken, resolveActor, findUser, actorFromUser } = await syncCore();
  const payload = readToken(op.session || "", "access", serverNow);
  if (payload) {
    const actor = resolveActor(state, payload);
    if (actor) return actor;
  }
  if (op.proof) {
    const lock = adminLock(state);
    if (lock && proofMatches(lock, op.proof)) {
      const admin = findUser(state, op.proof.login, "login");
      if (admin) {
        const actor = actorFromUser(admin);
        if (!actor.disabled) return actor;
      }
    }
  }
  return null;
}

async function actorOf(op: CloudOp, serverNow: number): Promise<{ actor: Actor; state: Record<string, unknown>; rev: number } | CloudResult> {
  const { readToken } = await syncCore();
  if (!op.proof && !readToken(op.session || "", "access", serverNow)) {
    return { ok: false, configured: true, error: "sync_auth", serverNow };
  }
  const current = await loadMain(await getSql(), false);
  const actor = await actorInState(current.state, op, serverNow);
  if (!actor) return { ok: false, configured: true, error: "sync_auth", serverNow };
  return { actor, state: current.state, rev: current.rev };
}

async function setPassword(op: CloudOp, serverNow: number): Promise<CloudResult> {
  const { hashPassword, findUser, commitOps } = await syncCore();
  const gate = await actorOf(op, serverNow);
  if ("ok" in gate) return gate;
  if (!op.password || op.password.length < 4 || !op.userId) return { ok: false, configured: true, error: "bad_op", serverNow };
  if (gate.actor.id !== op.userId && gate.actor.role !== "admin") return { ok: false, configured: true, error: "forbidden", serverNow };
  const hashed = await hashPassword(op.password);
  const res = await withDbTransaction(async (sql) => {
    const current = await loadMain(sql, true);
    const actor = await actorInState(current.state, op, serverNow);
    if (!actor || (actor.id !== op.userId && actor.role !== "admin")) return { ok: false, configured: true, error: "forbidden", serverNow };
    const user = findUser(current.state, op.userId || "", "id");
    if (!user) return { ok: false, configured: true, error: "forbidden", serverNow };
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
      body: {},
    }], actor, serverNow);
    if (committed.error) return { ok: false, configured: true, error: committed.error, serverNow };
    committed.state.users = current.state.users;
    const rev = await saveMain(sql, committed.state, current.rev, serverNow);
    return { ok: true, configured: true, serverNow, rev, acks: committed.acks as JsonValue[] };
  });
  if (res.ok && res.rev) await broadcastRevBump(res.rev, 0, "server");
  return res;
}

async function createAccount(op: CloudOp, serverNow: number): Promise<CloudResult> {
  const { hashPassword, findUser, commitOps } = await syncCore();
  const gate = await actorOf(op, serverNow);
  if ("ok" in gate) return gate;
  if (gate.actor.role !== "admin") return { ok: false, configured: true, error: "forbidden", serverNow };
  const profile = op.profile || {};
  const loginName = String(profile.loginName || op.loginName || "").trim();
  const password = String(profile.password || op.password || "");
  const name = String(profile.name || "").trim();
  if (!loginName || password.length < 4 || !name) return { ok: false, configured: true, error: "bad_op", serverNow };
  const hashed = await hashPassword(password);
  const res = await withDbTransaction(async (sql) => {
    const current = await loadMain(sql, true);
    const actor = await actorInState(current.state, op, serverNow);
    if (!actor || actor.role !== "admin") return { ok: false, configured: true, error: "forbidden", serverNow };
    if (findUser(current.state, loginName, "login")) return { ok: false, configured: true, error: "conflict", serverNow };
    const userId = String(profile.id || "").slice(0, 80) || `u_${serverNow}`;
    const committed = commitOps(
      { ...current.state },
      [{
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
          scopeValues: Array.isArray(profile.scopeValues) ? profile.scopeValues : [],
        },
      }],
      actor,
      serverNow,
    );
    if (committed.error) return { ok: false, configured: true, error: committed.error, serverNow };
    const users = Array.isArray(committed.state.users) ? (committed.state.users as Record<string, unknown>[]) : [];
    const created = users.find((user) => user && String(user.id || "") === userId);
    if (created) {
      created.passwordHash = hashed;
      created.credentialEpoch = 1;
    }
    const savedRev = await saveMain(sql, committed.state, current.rev, serverNow);
    return { ok: true, configured: true, serverNow, rev: savedRev, actor: { id: userId } as JsonValue };
  });
  if (res.ok && res.rev) await broadcastRevBump(res.rev, 0, "server");
  return res;
}

async function pullAccount(op: CloudOp, serverNow: number): Promise<CloudResult> {
  const { readToken, snapshotView, wantedHives } = await syncCore();
  // Fast lightweight rev check (~20 bytes SQL) when client already has a synced rev
  if (typeof op.knownRev === "number" && op.knownRev > 0 && !(op.want && op.want.length)) {
    const token = readToken(op.session || "", "access", serverNow);
    if (!token && !op.proof) return { ok: false, configured: true, error: "sync_auth", serverNow };
    if (token) {
      const currentRev = await loadMainRev(await getSql());
      if (currentRev > 0 && currentRev === op.knownRev) {
        return {
          ok: true,
          configured: true,
          serverNow,
          incremental: true,
          unchanged: true,
          rev: currentRev,
          ops: [],
          realtime: realtimeConfig(),
        };
      }
    }
  }
  const gate = await actorOf(op, serverNow);
  if ("ok" in gate) return gate;
  const { actor, state, rev } = gate;
  if (op.want && op.want.length) {
    const view = snapshotView(state, 0, actor, rev);
    return { ok: true, configured: true, serverNow, incremental: true, hives: wantedHives(state, op.want, actor) as JsonValue[], rev, head: view.head, hiveIds: view.hiveIds, redIds: view.redIds, hiveCount: view.hiveCount };
  }
  const since = typeof op.since === "number" ? op.since : 0;
  const view = snapshotView(state, since, actor, rev);
  return {
    ok: true,
    configured: true,
    serverNow,
    incremental: true,
    gap: view.gap,
    ops: view.ops as JsonValue[],
    head: view.head,
    oldest: view.oldest,
    cursor: view.cursor,
    rev: view.rev,
    hiveIds: view.hiveIds,
    redIds: view.redIds,
    hiveCount: view.hiveCount,
    realtime: realtimeConfig(),
  };
}

async function pushAccount(op: CloudOp, serverNow: number): Promise<CloudResult> {
  const { readToken, commitOps, snapshotView } = await syncCore();
  if (!op.proof && !readToken(op.session || "", "access", serverNow)) {
    return { ok: false, configured: true, error: "sync_auth", serverNow };
  }
  const incoming = (op.ops || []).map((item) => asIncoming(item));
  if (!incoming.length) {
    const rev = await loadMainRev(await getSql());
    return { ok: true, configured: true, serverNow, acks: [], head: rev, rev };
  }
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      const outcome = await withDbTransaction(async (sql) => {
        const current = await loadMain(sql, true);
        const actor = await actorInState(current.state, op, serverNow);
        if (!actor) {
          return {
            changed: false,
            rev: 0,
            head: 0,
            result: { ok: false, configured: true, error: "sync_auth", serverNow } as CloudResult,
          };
        }
        const committed = commitOps(current.state, incoming, actor, serverNow);
        if (committed.error) {
          return {
            changed: false,
            rev: 0,
            head: 0,
            result: { ok: false, configured: true, error: committed.error, rejectedId: committed.rejectedId, serverNow } as CloudResult,
          };
        }
        const changed = committed.acks.some((ack) => !ack.replay);
        const rev = changed ? await saveMain(sql, committed.state, current.rev, serverNow) : current.rev;
        const view = snapshotView(committed.state, 0, actor, rev);
        return {
          changed,
          rev,
          head: view.head,
          result: {
            ok: true,
            configured: true,
            serverNow,
            rev,
            head: view.head,
            hiveCount: view.hiveCount,
            hiveIds: view.hiveIds,
            redIds: view.redIds,
            acks: committed.acks as JsonValue[],
          } as CloudResult,
        };
      });
      if (outcome.changed && outcome.rev > 0) {
        await broadcastRevBump(outcome.rev, outcome.head, incoming[0]?.deviceId || "");
      }
      return outcome.result;
    } catch (error) {
      if (error instanceof Error && error.message === "conflict") continue;
      throw error;
    }
  }
  return { ok: false, configured: true, error: "conflict", serverNow };
}

async function run(op: CloudOp, _trusted: boolean): Promise<CloudResult> {
  const serverNow = Date.now();
  if (dbSource === "pglite") {
    return {
      ok: false,
      configured: false,
      error: "shared_database_missing",
      serverNow,
    };
  }
  if (op.error) return { ok: false, configured: true, error: op.error, serverNow };
  try {
    await ensureMurabbiTables(await getSql());
    if (op.action === "login") return loginAccount(op, serverNow);
    if (op.action === "refresh") return refreshAccount(op, serverNow);
    if (op.action === "setPassword") return setPassword(op, serverNow);
    if (op.action === "createUser") return createAccount(op, serverNow);
    if (op.action === "putMedia" || op.action === "getMedia") {
      // Verify short-lived HMAC access token directly without loading full apiary JSON from Postgres
      const { readToken } = await syncCore();
      const token = readToken(op.session || "", "access", serverNow);
      if (!token) {
        const gate = await actorOf(op, serverNow);
        if ("ok" in gate) return gate;
      }
      const useR2 = configured();
      if (op.action === "putMedia") {
        if (!op.id || !op.dataUrl) return { ok: false, configured: true, error: "bad_media", serverNow };
        if (useR2) {
          const saved = await r2("PUT", "media/" + op.id, op.dataUrl);
          if (saved.status >= 300) return { ok: false, configured: true, error: "r2_" + saved.status, serverNow };
          return { ok: true, configured: true, serverNow };
        }
        return putMediaDb(op.id, op.dataUrl, serverNow);
      }
      if (!op.id) return { ok: false, configured: true, error: "bad_media", serverNow };
      if (useR2) {
        const loaded = await r2("GET", "media/" + op.id);
        if (loaded.status < 300 && (loaded.text.startsWith("data:image/") || loaded.text.startsWith("data:audio/"))) {
          return { ok: true, configured: true, dataUrl: loaded.text, serverNow };
        }
        if (loaded.status !== 404) return { ok: false, configured: true, error: "r2_" + loaded.status, serverNow };
      }
      return getMediaDb(op.id, serverNow);
    }
    if (op.action === "push") return pushAccount(op, serverNow);
    return pullAccount(op, serverNow);
  } catch (error) {
    console.error("[murabbi-cloud]", error);
    return { ok: false, configured: true, error: error instanceof Error ? error.message.slice(0, 80) : "cloud_failed", serverNow };
  }
}

export function runCloud(input: unknown) {
  return run(asOp(input), false);
}
