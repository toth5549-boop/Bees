import { createHash, createHmac } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { checkToken, cleanToken } from "./murabbi-guard";

type CloudOp = {
  action: "pull" | "push" | "putMedia" | "getMedia";
  state?: Record<string, unknown>;
  times?: Record<string, number>;
  id?: string;
  dataUrl?: string;
  token?: string;
};

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

type CloudResult = {
  ok: boolean;
  configured: boolean;
  state?: { [key: string]: JsonValue };
  times?: Record<string, number>;
  dataUrl?: string;
  error?: string;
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
      if (Array.isArray(prev.inspections) || Array.isArray(row.inspections)) prev.inspections = mergeList(prev.inspections, row.inspections, times);
      if (Array.isArray(prev.photos) || Array.isArray(row.photos)) prev.photos = mergeList(prev.photos, row.photos, times);
    }
  });
  return [...map.values()];
}

export function mergeApiary(local: Record<string, unknown>, remote: Record<string, unknown>, times: Record<string, number>) {
  const out: Record<string, unknown> = { ...remote, ...local };
  LISTS.forEach((name) => {
    if (local[name] || remote[name]) out[name] = mergeList(remote[name], local[name], times);
  });
  const localSettings = (local.settings && typeof local.settings === "object" ? local.settings : {}) as Record<string, unknown>;
  const remoteSettings = (remote.settings && typeof remote.settings === "object" ? remote.settings : {}) as Record<string, unknown>;
  const deletedUserIds = Array.from(new Set([...(Array.isArray(remoteSettings.deletedUserIds) ? remoteSettings.deletedUserIds : []), ...(Array.isArray(localSettings.deletedUserIds) ? localSettings.deletedUserIds : [])].map(String)));
  const deletedHiveIds = Array.from(new Set([...(Array.isArray(remoteSettings.deletedHiveIds) ? remoteSettings.deletedHiveIds : []), ...(Array.isArray(localSettings.deletedHiveIds) ? localSettings.deletedHiveIds : [])].map(String)));
  out.settings = {
    ...remoteSettings,
    ...localSettings,
    deviceId: localSettings.deviceId || remoteSettings.deviceId || "",
    purgedDemoV1: localSettings.purgedDemoV1 === true || remoteSettings.purgedDemoV1 === true,
    deletedUserIds,
    deletedHiveIds,
  };
  if (deletedHiveIds.length) {
    const gone = new Set(deletedHiveIds);
    out.hives = (Array.isArray(out.hives) ? out.hives : []).filter((hive) => hive && typeof hive === "object" && !gone.has(String((hive as { id?: string }).id || "")));
  }
  out.users = stabilizeUsers(out.users, out.settings as Record<string, unknown>);
  return out;
}

function sha256(value: string | Buffer) {
  return createHash("sha256").update(value).digest("hex");
}

function hmac(key: Buffer | string, value: string) {
  return createHmac("sha256", key).update(value).digest();
}

async function r2(method: "GET" | "PUT", key: string, body?: string): Promise<{ status: number; text: string }> {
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
  const canonicalHeaders = `host:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzdate}\n`;
  const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [method, canonicalUri, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = `${datestamp}/auto/s3/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzdate, scope, sha256(canonicalRequest)].join("\n");
  const signing = hmac(hmac(hmac(hmac("AWS4" + secret, datestamp), "auto"), "s3"), "aws4_request");
  const signature = createHmac("sha256", signing).update(stringToSign).digest("hex");
  const response = await fetch(endpoint + canonicalUri, {
    method,
    headers: {
      authorization: `AWS4-HMAC-SHA256 Credential=${access}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
      "x-amz-date": amzdate,
      "x-amz-content-sha256": payloadHash,
      "content-type": "application/json",
    },
    body: method === "PUT" ? payload : undefined,
  });
  return { status: response.status, text: await response.text() };
}

async function readCloud(): Promise<{ state: Record<string, unknown>; times: Record<string, number> }> {
  const result = await r2("GET", "sync/apiary.json");
  if (result.status === 404) return { state: {}, times: {} };
  if (result.status >= 300) throw new Error("r2_" + result.status);
  const parsed = JSON.parse(result.text || "{}") as { state?: Record<string, unknown>; times?: Record<string, number> };
  return { state: parsed.state || {}, times: parsed.times || {} };
}

async function writeCloud(state: Record<string, unknown>, times: Record<string, number>) {
  const body = JSON.stringify({ state, times, savedAt: new Date().toISOString() });
  const result = await r2("PUT", "sync/apiary.json", body);
  if (result.status >= 300) throw new Error("r2_" + result.status);
}

function mediaId(value: string | undefined): string {
  const id = String(value || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
  return id.length >= 4 ? id : "";
}

function asOp(input: unknown): CloudOp {
  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const times: Record<string, number> = {};
  if (raw.times && typeof raw.times === "object") {
    Object.entries(raw.times as Record<string, unknown>).slice(0, 8000).forEach(([key, value]) => {
      if (typeof value === "number" && Number.isFinite(value)) times[key.slice(0, 160)] = value;
    });
  }
  const action = raw.action === "push" || raw.action === "putMedia" || raw.action === "getMedia" ? raw.action : "pull";
  const dataUrl = typeof raw.dataUrl === "string" && (raw.dataUrl.startsWith("data:image/") || raw.dataUrl.startsWith("data:audio/")) ? raw.dataUrl.slice(0, 12_000_000) : "";
  return {
    action,
    state: raw.state && typeof raw.state === "object" ? (raw.state as Record<string, unknown>) : undefined,
    times,
    id: mediaId(typeof raw.id === "string" ? raw.id : ""),
    dataUrl,
    token: cleanToken(raw.token),
  };
}

async function run(op: CloudOp): Promise<CloudResult> {
  const gate = checkToken(op.token);
  if (gate !== "ok") return { ok: false, configured: configured(), error: gate };
  if (!configured()) return { ok: false, configured: false, error: "missing_r2" };
  try {
    if (op.action === "putMedia") {
      if (!op.id || !op.dataUrl) return { ok: false, configured: true, error: "bad_media" };
      const saved = await r2("PUT", "media/" + op.id, op.dataUrl);
      if (saved.status >= 300) return { ok: false, configured: true, error: "r2_" + saved.status };
      return { ok: true, configured: true };
    }
    if (op.action === "getMedia") {
      if (!op.id) return { ok: false, configured: true, error: "bad_media" };
      const loaded = await r2("GET", "media/" + op.id);
      if (loaded.status === 404) return { ok: false, configured: true, error: "missing" };
      if (loaded.status >= 300 || !(loaded.text.startsWith("data:image/") || loaded.text.startsWith("data:audio/"))) return { ok: false, configured: true, error: "r2_" + loaded.status };
      return { ok: true, configured: true, dataUrl: loaded.text };
    }
    const current = await readCloud();
    if (op.action === "pull" || !op.state) return { ok: true, configured: true, state: asState(current.state), times: current.times };
    const times = { ...current.times, ...op.times };
    const merged = mergeApiary(op.state, current.state, times);
    await writeCloud(merged, times);
    const again = await readCloud();
    if (JSON.stringify(again.state) !== JSON.stringify(merged)) {
      const second = mergeApiary(merged, again.state, { ...again.times, ...times });
      await writeCloud(second, { ...again.times, ...times });
      return { ok: true, configured: true, state: asState(second), times: { ...again.times, ...times } };
    }
    return { ok: true, configured: true, state: asState(merged), times };
  } catch (error) {
    return { ok: false, configured: true, error: error instanceof Error ? error.message.slice(0, 80) : "cloud_failed" };
  }
}

export const murabbiCloud = createServerFn({ method: "POST" })
  .validator((input: unknown) => asOp(input))
  .handler(async ({ data }): Promise<CloudResult> => run(data));
