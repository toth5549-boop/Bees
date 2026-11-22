import { createHash, createHmac } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";

type CloudOp = {
  action: "pull" | "push";
  state?: Record<string, unknown>;
  times?: Record<string, number>;
  mediaPull?: string[];
  mediaPush?: Record<string, string>;
};

type CloudResult = {
  ok: boolean;
  configured: boolean;
  state?: Record<string, any>;
  times?: Record<string, number>;
  media?: Record<string, string>;
  error?: string;
};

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
  const safeRemoteSettings = { ...remoteSettings } as Record<string, unknown>;
  const safeLocalSettings = { ...localSettings } as Record<string, unknown>;
  delete safeRemoteSettings.geminiApiKey;
  delete safeRemoteSettings.xaiApiKey;
  delete safeRemoteSettings.openaiApiKey;
  delete safeLocalSettings.geminiApiKey;
  delete safeLocalSettings.xaiApiKey;
  delete safeLocalSettings.openaiApiKey;
  out.settings = { ...safeRemoteSettings, ...safeLocalSettings, deviceId: safeLocalSettings.deviceId || safeRemoteSettings.deviceId || "" };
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

function safeMediaId(value: unknown): string {
  return typeof value === "string" ? value.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 160) : "";
}

async function readMedia(ids: string[]) {
  const media: Record<string, string> = {};
  for (const id of ids.slice(0, 40)) {
    const safeId = safeMediaId(id);
    if (!safeId) continue;
    const result = await r2("GET", `sync/media/${safeId}.json`);
    if (result.status === 404) continue;
    if (result.status >= 300) throw new Error("r2_media_" + result.status);
    try {
      const parsed = JSON.parse(result.text || "{}") as { dataUrl?: unknown };
      if (typeof parsed.dataUrl === "string") media[id] = parsed.dataUrl;
    } catch {}
  }
  return media;
}

async function writeMedia(media: Record<string, string>) {
  let count = 0;
  for (const [id, dataUrl] of Object.entries(media)) {
    if (count >= 40) break;
    if (typeof dataUrl !== "string" || dataUrl.length > 12 * 1024 * 1024) continue;
    const safeId = safeMediaId(id);
    if (!safeId) continue;
    const result = await r2("PUT", `sync/media/${safeId}.json`, JSON.stringify({ dataUrl, savedAt: new Date().toISOString() }));
    if (result.status >= 300) throw new Error("r2_media_" + result.status);
    count += 1;
  }
}

function asOp(input: unknown): CloudOp {
  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const times: Record<string, number> = {};
  if (raw.times && typeof raw.times === "object") {
    Object.entries(raw.times as Record<string, unknown>).slice(0, 8000).forEach(([key, value]) => {
      if (typeof value === "number" && Number.isFinite(value)) times[key.slice(0, 160)] = value;
    });
  }
  const mediaPull = Array.isArray(raw.mediaPull)
    ? raw.mediaPull.filter((value): value is string => typeof value === "string").slice(0, 40)
    : [];
  const mediaPush: Record<string, string> = {};
  if (raw.mediaPush && typeof raw.mediaPush === "object") {
    Object.entries(raw.mediaPush as Record<string, unknown>).slice(0, 40).forEach(([id, dataUrl]) => {
      if (typeof dataUrl === "string" && dataUrl.length <= 12 * 1024 * 1024) mediaPush[id.slice(0, 160)] = dataUrl;
    });
  }
  return {
    action: raw.action === "push" ? "push" : "pull",
    state: raw.state && typeof raw.state === "object" ? (raw.state as Record<string, unknown>) : undefined,
    times,
    mediaPull,
    mediaPush,
  };
}

async function run(op: CloudOp): Promise<CloudResult> {
  if (!configured()) return { ok: false, configured: false, error: "missing_r2" };
  try {
    const current = await readCloud();
    const media = await readMedia(op.mediaPull || []);
    if (op.action === "pull" || !op.state) return { ok: true, configured: true, state: current.state, times: current.times, media };
    if (op.mediaPush) await writeMedia(op.mediaPush);
    const times = { ...current.times, ...op.times };
    const merged = mergeApiary(op.state, current.state, times);
    await writeCloud(merged, times);
    const again = await readCloud();
    if (JSON.stringify(again.state) !== JSON.stringify(merged)) {
      const second = mergeApiary(merged, again.state, { ...again.times, ...times });
      await writeCloud(second, { ...again.times, ...times });
      return { ok: true, configured: true, state: second, times: { ...again.times, ...times } };
    }
    return { ok: true, configured: true, state: merged, times };
  } catch (error) {
    return { ok: false, configured: true, error: error instanceof Error ? error.message.slice(0, 80) : "cloud_failed" };
  }
}

export const murabbiCloud = createServerFn({ method: "POST" })
  .validator((input: unknown) => asOp(input))
  .handler(async ({ data }): Promise<CloudResult> => run(data));
