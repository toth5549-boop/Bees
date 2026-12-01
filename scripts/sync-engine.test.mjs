import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import { webcrypto } from "node:crypto";

const source = readFileSync(new URL("../public/murabbi/sync-engine.js", import.meta.url), "utf8");
const sandbox = {
  console,
  crypto: webcrypto,
  TextEncoder,
  Uint8Array,
  Promise,
  Map,
  Set,
  Object,
  JSON,
  Math,
  Number,
  String,
  Error,
  Array,
  Date,
};
sandbox.globalThis = sandbox;
sandbox.window = sandbox;
vm.runInNewContext(source, sandbox, { filename: "sync-engine.js" });
const sync = sandbox.MurabbiSync;

test("canonical hash is stable", async () => {
  const left = await sync.sha256Hex(sync.canonical({ b: 1, a: [2, { d: 1, c: 2 }] }));
  const right = await sync.sha256Hex(sync.canonical({ a: [2, { c: 2, d: 1 }], b: 1 }));
  assert.equal(left, right);
});

test("offline chain keeps each base revision", async () => {
  const serverHash = await sync.sha256Hex("server");
  const firstBody = await sync.sha256Hex("a");
  const first = sync.chainLink(null, firstBody, 8, serverHash);
  assert.equal(first.baseRevision, 8);
  assert.equal(first.parentHash, serverHash);
  const second = sync.chainLink(first, await sync.sha256Hex("b"), 8, serverHash);
  const third = sync.chainLink(second, await sync.sha256Hex("c"), 8, serverHash);
  assert.deepEqual([second.baseRevision, third.baseRevision], [9, 10]);
  assert.equal(third.parentHash, second.contentHash);
});

test("replay precedes the frozen check", async () => {
  const memory = sync.createMemory();
  const rule = await sync.registerRuleset(memory, 1, sync.RULESET_SOURCE);
  const session = { userId: "u1", deviceId: "d1" };
  sync.openBranch(memory, { branchId: "b1", entity: "hive", entityId: "h1" });
  const op = {
    clientOpId: "op-1",
    type: "resolve_conflict",
    branchId: "b1",
    entity: "hive",
    entityId: "h1",
    baseRevision: 8,
    parentHash: "p",
    payload: { keep: "a" },
    rulesetVersion: 1,
    rulesetHash: rule.hash,
  };
  op.fingerprint = await sync.fingerprintOf(op);
  const first = await sync.applySim(memory, op, session);
  assert.equal(first.status, "applied");
  assert.equal(memory.branches.get("b1").state, "resolved");
  const replay = await sync.applySim(memory, op, session);
  assert.equal(replay.status, "replay");
  assert.equal(replay.seq, first.seq);
  op.payload = { keep: "b" };
  delete op.fingerprint;
  const mismatch = await sync.applySim(memory, { ...op, fingerprint: await sync.fingerprintOf(op) }, session);
  assert.equal(mismatch.status, "rejected");
});

test("a later sequence cannot commit before the earlier lock resolves", async () => {
  const memory = sync.createMemory();
  let release;
  const paused = new Promise((resolve) => {
    release = resolve;
  });
  let firstSeq = 0;
  const first = memory.withLock(async (lock) => {
    firstSeq = lock.takeSeq();
    await paused;
    return firstSeq;
  });
  await Promise.resolve();
  let secondSeq = 0;
  const second = memory.withLock(async (lock) => {
    secondSeq = lock.takeSeq();
    return secondSeq;
  });
  await Promise.resolve();
  assert.equal(secondSeq, 0);
  assert.equal(firstSeq, 1);
  release();
  assert.equal(await second, 2);
  assert.equal(await first, 1);
});

test("archive waits for a verified mirror", () => {
  const anchor = {
    canonicalBody: "{\"a\":1}",
    contentHash: "abc",
    serverRevision: 4,
    localRevision: 5,
    opId: "op",
    rulesetVersion: 1,
    rulesetHash: "hash",
  };
  assert.equal(sync.mayArchive(anchor, { ...anchor }), true);
  assert.equal(sync.mayArchive(anchor, { ...anchor, contentHash: "nope" }), false);
  assert.equal(sync.mayArchive(anchor, null), false);
});

test("media limits and current ledger rounding stay fixed", () => {
  assert.equal(sync.mediaPlan(1000).mode, "single");
  assert.equal(sync.mediaPlan(sync.SINGLE_LIMIT + 1).partSize, sync.PART_BYTES);
  assert.equal(sync.mediaPlan(sync.CLOUD_LIMIT + 1).mode, "local_retained");
  const state = {
    hives: [{ id: "1", status: "active", partner: "T" }],
    expenses: [{ id: "e", amount: 10, rule: "monthly_fixed", shareSnapshot: { T: 100 } }],
    payments: [
      { partnerCode: "T", amount: 4, reversed: true },
      { partnerCode: "T", amount: 3, reversed: false },
    ],
  };
  const row = sync.dueForPartner(state, { code: "T", sharePercent: 100 });
  assert.equal(row.due, 10);
  assert.equal(row.paid, 3);
  assert.equal(sync.effectiveExpenseTotal([
    { id: "a", amount: 100 },
    { id: "b", amount: 100, reversesExpenseId: "a" },
    { id: "c", amount: 50 },
  ]), 50);
  assert.equal(sync.saleExcluded({ reversed: true }), true);
});

test("sql stays out of the auto-migration folder and locks change_log", () => {
  const sql = readFileSync(new URL("../migrations/sync/001_sync_2_6_9.sql", import.meta.url), "utf8");
  assert.match(sql, /pg_advisory_xact_lock\(91422026\)/);
  assert.match(sql, /change_log accepts apply_op only/);
  assert.match(sql, /client_op_id/);
  assert.match(sql, /conflict_branches/);
  assert.doesNotMatch(sql, /grant insert on murabbi_sync\.change_log/i);
  const root = readFileSync(new URL("../scripts/migrate.mjs", import.meta.url), "utf8");
  assert.match(root, /non-recursive/);
});

test("two phones keep both hives and the newer inspection", () => {
  const phoneA = { hives: [{ id: "h1", code: "T-1", inspections: [{ id: "i1", notes: "قديم" }] }], expenses: [{ id: "e1", amount: 10 }] };
  const phoneB = { hives: [{ id: "h2", code: "A-1" }, { id: "h1", code: "T-1", inspections: [{ id: "i1", notes: "جديد" }, { id: "i2", notes: "إضافة" }] }] };
  const times = { "id:i1": 20, "id:h1": 20 };
  const merged = sync.mergeApiary(phoneB, phoneA, times);
  const hives = merged.hives.map((hive) => hive.id).sort();
  assert.deepEqual(hives, ["h1", "h2"]);
  const hive = merged.hives.find((item) => item.id === "h1");
  assert.equal(hive.inspections.find((item) => item.id === "i1").notes, "جديد");
  assert.equal(hive.inspections.some((item) => item.id === "i2"), true);
  assert.equal(merged.expenses.length, 1);
});

test("a photo with bytes is uploaded and a cloud photo is downloaded", () => {
  assert.equal(sync.photoNeedsUpload({ dataUrl: "data:image/webp;base64,aaa" }), true);
  assert.equal(sync.photoNeedsUpload({ dataUrl: "data:image/webp;base64,aaa", cloud: true }), false);
  assert.equal(sync.photoNeedsDownload({ cloud: true, mediaId: "media_1" }), true);
  assert.equal(sync.photoNeedsDownload({ cloud: true, mediaId: "media_1", dataUrl: "data:image/webp;base64,aaa" }), false);
});

test("explicit hive deletion remains separate from accidental hive disappearance", () => {
  const engine = readFileSync(new URL("../public/murabbi/sync-engine.js", import.meta.url), "utf8");
  assert.match(engine, /اختفاء الخلية محلياً وحده لا يعني حذفاً صريحاً/);
  assert.match(engine, /confirmedHiveIds/);
});

test("hive card keeps delete at the top and removes duplicate move/care tools", () => {
  const program = readFileSync(new URL("../public/murabbi/program-build.js", import.meta.url), "utf8");
  assert.doesNotMatch(program, /نقل الموقع دون تغيير رمز الخلية/);
  assert.match(program, /completedHiveIds: \[hiveId\]/);
  assert.doesNotMatch(program, /تغذية أو علاج لهذه الخلية/);
  assert.match(program, /return identity \+ wipe \+ summary/);
});

test("traditional hive fields are removed from the inspection form", () => {
  const kind = readFileSync(new URL("../public/murabbi/kind-ops.js", import.meta.url), "utf8");
  assert.doesNotMatch(kind, /فتحة المدخل|طول الجذع بالتقريب|غطاء الجذع|عدد أقراص الشمراني|حجم صندوق المحايل|النحل على فوهة الجيزاني/);
});

test("new hive save requires explicit confirmation", () => {
  const field = readFileSync(new URL("../public/murabbi/field-upgrades.js", import.meta.url), "utf8");
  assert.match(field, /تأكيد إضافة الخلية/);
});

test("a hive deleted on one phone stays deleted on the other", () => {
  const phone = {
    hives: [],
    settings: { deletedHiveIds: ["h9"], deletedRecords: ["hives:h9"] },
  };
  const computer = {
    hives: [{ id: "h9", code: "ب-9" }, { id: "h2", code: "ب-2" }],
    settings: {},
  };
  const merged = sync.mergeApiary(computer, phone, { "id:h9": 999 });
  assert.deepEqual(merged.hives.map((hive) => hive.id), ["h2"]);
  assert.equal(merged.settings.deletedHiveIds.includes("h9"), true);
  assert.equal(merged.settings.deletedRecords.includes("hives:h9"), true);
});

test("a deleted task or message does not come back", () => {
  const phone = { tasks: [{ id: "t2", title: "تبقى" }], messages: [], settings: { deletedRecords: ["tasks:t1", "messages:m1"] } };
  const other = { tasks: [{ id: "t1", title: "محذوفة" }, { id: "t2", title: "تبقى" }], messages: [{ id: "m1", text: "احذف" }, { id: "m2", text: "تبقى" }] };
  const merged = sync.mergeApiary(other, phone, { "id:t1": 40, "id:m1": 40 });
  assert.deepEqual(merged.tasks.map((item) => item.id), ["t2"]);
  assert.deepEqual(merged.messages.map((item) => item.id), ["m2"]);
});

test("real numbered hives are not treated as probe junk", () => {
  const cloud = readFileSync(new URL("../src/lib/murabbi-cloud.server.ts", import.meta.url), "utf8");
  assert.match(cloud, /id === "probe1"/);
  assert.doesNotMatch(cloud, /n > 6/);
});

test("a deleted expense, inspection, or photo does not come back", () => {
  const phoneA = {
    hives: [{ id: "h1", inspections: [{ id: "i1", notes: "باقي" }], photos: [] }],
    expenses: [{ id: "e1", amount: 10 }],
    settings: { deletedRecords: ["expenses:e2", "inspection:h1:i2", "photo:h1:p1"] },
  };
  const phoneB = {
    hives: [{ id: "h1", inspections: [{ id: "i1" }, { id: "i2", notes: "رجع" }], photos: [{ id: "p1" }] }],
    expenses: [{ id: "e1", amount: 10 }, { id: "e2", amount: 5 }],
  };
  const merged = sync.mergeApiary(phoneA, phoneB, { "id:e2": 50, "id:i2": 50, "id:p1": 50 });
  assert.deepEqual(merged.expenses.map((item) => item.id), ["e1"]);
  const hive = merged.hives.find((item) => item.id === "h1");
  assert.deepEqual(hive.inspections.map((item) => item.id), ["i1"]);
  assert.equal(hive.photos.length, 0);
  assert.equal(merged.expenses[0].amount, 10);
});

test("a small hive gap still syncs and a huge extra set is held back", () => {
  const now = Date.now();
  const phone = [{ id: "h1" }, { id: "h_" + now, createdAt: new Date(now).toISOString() }];
  const other = ["h1", "h2", "h3", "h4", "h5", "h6"].map((id) => ({ id }));
  const small = sync.hiveFloodPlan(phone, other, now);
  assert.equal(small.holdPush, false);
  assert.equal(small.holdPull, false);
  assert.deepEqual(small.pushIds.sort(), ["h1", "h_" + now].sort());
  const restored = [];
  for (let n = 0; n < 210; n += 1) restored.push({ id: "old" + n });
  restored.push({ id: "h1" });
  const flood = sync.hiveFloodPlan(restored, other, now);
  assert.equal(flood.holdPush, true);
  assert.equal(flood.holdPull, false);
  assert.equal(JSON.stringify(flood.pushIds), JSON.stringify(["h1"]));
  const fresh = sync.hiveFloodPlan(restored.concat([{ id: "h_" + now }]), other, now);
  assert.equal(fresh.pushIds.includes("h_" + now), true);
  assert.equal(fresh.pushIds.includes("old0"), false);
  const heavyCloud = [];
  for (let n = 0; n < 216; n += 1) heavyCloud.push({ id: "c" + n });
  const download = sync.hiveFloodPlan(other, heavyCloud, now);
  assert.equal(download.holdPull, true);
  assert.equal(download.holdPush, false);
  heavyCloud.push({ id: "h_" + now });
  const withNew = sync.hiveFloodPlan(other, heavyCloud, now);
  assert.equal(withNew.holdPull, true);
  assert.equal(withNew.remoteExtra.indexOf("h_" + now), -1);
  assert.equal(withNew.remoteExtra.indexOf("c0") >= 0, true);
  const unknown = sync.hiveFloodPlan(restored, null, now);
  assert.equal(unknown.holdPush, true);
  assert.equal(unknown.pushIds.length, 0);
});

test("sync keeps running while the screen is in use and remembers its badge", () => {
  const engineSource = readFileSync(new URL("../public/murabbi/sync-engine.js", import.meta.url), "utf8");
  assert.doesNotMatch(engineSource, /_lastInput && Date\.now\(\) - root\.APP\._lastInput < 2000/);
  assert.match(engineSource, /__murabbiCloudLabel/);
  assert.match(engineSource, /لن أرفعها حتى لا تنتقل لكل الجوالات/);
  const engine = readFileSync(new URL("../public/murabbi/engine.js", import.meta.url), "utf8");
  const summary = engine.indexOf("<!--view:home_summary-->");
  const follow = engine.indexOf("<!--slot:follow-->");
  const actions = engine.indexOf("<!--view:home_actions-->");
  const notices = engine.indexOf("<!--slot:notices-->");
  const messages = engine.indexOf("<!--view:home_messages-->");
  assert.ok(summary >= 0 && summary < follow && follow < actions && actions < notices && notices < messages);
  const field = readFileSync(new URL("../public/murabbi/field-ops.js", import.meta.url), "utf8");
  assert.match(field, /view_trad_kind/);
  assert.match(field, /view_trad_entrance/);
  assert.match(field, /view_trad_length/);
  assert.match(field, /view_trad_cover/);
  const settings = readFileSync(new URL("../public/murabbi/settings-workspace.js", import.meta.url), "utf8");
  assert.match(settings, /view_trad_kind/);
});

test("permissions include edit delete and translation controls", () => {
  const settings = readFileSync(new URL("../public/murabbi/settings-workspace.js", import.meta.url), "utf8");
  assert.match(settings, /hive_edit/);
  assert.match(settings, /hive_delete/);
  assert.match(settings, /inspect_edit/);
  assert.match(settings, /inspect_delete/);
  assert.match(settings, /translateAllLanguages/);
  assert.match(settings, /ترجمة كل اللغات/);
});

test("AI server no longer requires platform account middleware", () => {
  const ai = readFileSync(new URL("../src/lib/murabbi-ai.ts", import.meta.url), "utf8");
  assert.doesNotMatch(ai, /if \(!context\.userId\)/);
  assert.match(ai, /return complete\(data\)/);
});

test("offline background sync stores auth and registers a service worker tag", () => {
  const engine = readFileSync(new URL("../public/murabbi/sync-engine.js", import.meta.url), "utf8");
  assert.match(engine, /sync_auth/);
  assert.match(engine, /murabbi-offline-sync/);
  assert.match(engine, /rememberSyncAuth/);
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(sw, /murabbi-offline-sync/);
  assert.match(sw, /\/api\/murabbi-sync/);
  const route = readFileSync(new URL("../src/routes/api/murabbi-sync.ts", import.meta.url), "utf8");
  assert.match(route, /runCloud/);
  assert.match(route, /action: "push"/);
});

test("R2 merge never stops at a conditional conflict", () => {
  const cloud = readFileSync(new URL("../src/lib/murabbi-cloud.server.ts", import.meta.url), "utf8");
  assert.match(cloud, /for \(let attempt = 0; attempt < 8/);
  assert.match(cloud, /const latest = await readCloud\(\)/);
  assert.match(cloud, /const wrote = await r2\("PUT", "sync\/apiary\.json", body\)/);
  assert.match(cloud, /wrote\.status === 412 \|\| wrote\.status === 409/);
});

test("requested hive IDs are returned instead of an empty want response", () => {
  const cloud = readFileSync(new URL("../src/lib/murabbi-cloud.server.ts", import.meta.url), "utf8");
  assert.match(cloud, /want\?: string\[\]/);
  assert.match(cloud, /want\?: string\[\]/);
  assert.match(cloud, /Array\.isArray\(raw\.want\)/);
  assert.match(cloud, /raw\.want/);
});

test("catalog sync uses the admin proof or a valid session and runs incremental updates", () => {
  const engine = readFileSync(new URL("../public/murabbi/sync-engine.js", import.meta.url), "utf8");
  assert.match(engine, /function cloudCycle\(/);
  assert.match(engine, /function syncProof\(/);
  assert.match(engine, /function cloudCall\(/);
  assert.match(engine, /if \(!session && !proof\) return \{ ok: false, error: "sync_auth" \}/);
  assert.match(engine, /incrementalCycle/);
  assert.match(engine, /settlePhone/);
  const cloud = readFileSync(new URL("../src/lib/murabbi-cloud.server.ts", import.meta.url), "utf8");
  assert.match(cloud, /export function apiaryProofAllows/);
  assert.match(cloud, /export function mergeApiary/);
  assert.match(cloud, /matched && String\(matched\.passwordHash/);
  assert.match(cloud, /return run\(asOp\(input\), false\)/);
  assert.doesNotMatch(cloud, /createServerFn/);
  assert.match(cloud, /redKilledV58/);
  const clientCloud = readFileSync(new URL("../src/lib/murabbi-cloud.ts", import.meta.url), "utf8");
  assert.match(clientCloud, /murabbi-cloud\.server/);
  assert.doesNotMatch(clientCloud, /node:crypto/);
  assert.doesNotMatch(clientCloud, /hash-wasm/);
  const program = readFileSync(new URL("../public/murabbi/program-build.js", import.meta.url), "utf8");
  assert.match(program, /murabbiAuth/);
  assert.match(program, /passHash\(password\)/);
});
