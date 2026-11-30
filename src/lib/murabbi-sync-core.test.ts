import assert from "node:assert/strict";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import {
  actorFromUser,
  claimEmptyRealm,
  commitOps,
  confirmedOpsBytes,
  hashPassword,
  issueTokens,
  legacyPasswordHash,
  passwordIsArgon2,
  readToken,
  snapshotView,
  tombVisible,
  verifyPassword,
  wantedHives,
  type Actor,
  type IncomingOp,
} from "./murabbi-sync-core.ts";

const admin = actorFromUser({ id: "u_admin", role: "admin", scopeType: "all", scopeValues: [], credentialEpoch: 1 });
const worker = actorFromUser({ id: "u_w1", role: "worker", scopeType: "site", scopeValues: ["النماص"], credentialEpoch: 1 });

function hiveOp(id: string, over: Partial<IncomingOp> = {}): IncomingOp {
  return {
    id: `op-${id}`,
    actorId: admin.id,
    deviceId: "dev_a",
    kind: "put",
    entity: "hive",
    entityId: id,
    body: { id, code: id, site: "النماص", apiary: "أ", stand: "1" },
    ...over,
  };
}

function emptyState(): Record<string, unknown> {
  return { hives: [], users: [{ id: "u_admin", role: "admin", loginName: "admin", credentialEpoch: 1 }, { id: "u_w1", role: "worker", loginName: "ibrahim", scopeType: "site", scopeValues: ["النماص"], credentialEpoch: 1 }], changeLog: [], changeSeq: 0, confirmedOps: {}, confirmedHiveDels: {} };
}

test("argon2id stores a salted hash and rejects sha256-only reuse", async () => {
  const stored = await hashPassword("1234");
  assert.equal(stored.startsWith("$argon2id$"), true);
  assert.equal(passwordIsArgon2(stored), true);
  assert.equal(await verifyPassword("1234", stored), true);
  assert.equal(await verifyPassword("9999", stored), false);
  assert.equal(legacyPasswordHash("1234") === stored, false);
});

test("access token expires and epoch mismatch is rejected", () => {
  const now = 1_700_000_000_000;
  const tokens = issueTokens(admin, now);
  assert.ok(readToken(tokens.access, "access", now + 1000));
  assert.equal(readToken(tokens.access, "access", now + 16 * 60 * 1000), null);
  assert.equal(readToken(tokens.refresh, "refresh", now + 13 * 60 * 60 * 1000), null);
  const late = readToken(tokens.refresh, "refresh", now + 8 * 24 * 60 * 60 * 1000);
  assert.equal(late, null);
  const payload = readToken(tokens.access, "access", now + 1000);
  assert.ok(payload);
  assert.equal(payload && payload.ep, 1);
});

test("confirmedOps survives changeLog trim and replay does not apply twice", () => {
  let state = emptyState();
  for (let i = 0; i < 6; i += 1) {
    const done = commitOps(state, [hiveOp("h" + i, { id: "id-" + i })], admin, 1000 + i);
    assert.equal(done.error, undefined);
    state = done.state;
  }
  state.changeLog = (state.changeLog as unknown[]).slice(-1);
  const again = commitOps(state, [hiveOp("h0", { id: "id-0" })], admin, 5000);
  assert.equal(again.acks[0]?.replay, true);
  assert.equal(again.acks[0]?.seq, 1);
  assert.equal((again.state.hives as { id: string }[]).length, 6);
  const mismatch = commitOps(state, [hiveOp("h0", { id: "id-0", deviceId: "dev_b" })], admin, 5001);
  assert.equal(mismatch.error, "op_identity_mismatch");
  assert.equal((mismatch.state.hives as unknown[]).length, 6);
});

test("delete tombstone uses the server hive scope and blocks an older put", () => {
  let state = emptyState();
  state = commitOps(state, [hiveOp("h1", { body: { id: "h1", code: "A", site: "النماص", apiary: "أ", stand: "1" } })], admin, 10).state;
  const deleted = commitOps(state, [{
    id: "del-1",
    actorId: admin.id,
    deviceId: "dev_a",
    kind: "del",
    entity: "hive",
    entityId: "h1",
    body: { site: "خارج", apiary: "مزيف", stand: "9" },
  }], admin, 20);
  const tomb = (deleted.state.confirmedHiveDels as Record<string, { site: string; scoped: boolean; opId: string }>)["h1"];
  assert.equal(tomb.site, "النماص");
  assert.equal(tomb.scoped, true);
  assert.equal(tomb.opId, "del-1");
  assert.equal((deleted.state.hives as unknown[]).length, 0);
  const older = commitOps(deleted.state, [hiveOp("h1", { id: "old-put" })], admin, 30);
  assert.equal(older.acks[0]?.superseded, true);
  assert.equal((older.state.hives as unknown[]).length, 0);
  const backup = commitOps(deleted.state, [hiveOp("h1", { id: "backup-1", purpose: "backup-accept" })], admin, 40);
  assert.equal(backup.error, "tombstone");
  assert.equal((backup.state.hives as unknown[]).length, 0);
});

test("legacy tombstone is hidden from a worker and not guessed", () => {
  const state = emptyState();
  state.confirmedHiveDels = { ghost: 4 };
  const tombs = state.confirmedHiveDels as Record<string, number>;
  assert.equal(tombs.ghost, 4);
  const view = snapshotView(state, 0, worker, 3);
  assert.equal(view.redIds.includes("ghost"), false);
  assert.equal(tombVisible(worker, { opId: "", seq: 4, actorId: "", confirmedAt: 0, site: "", apiary: "", stand: "", scoped: false }, "ghost"), false);
  assert.equal(tombVisible(admin, { opId: "", seq: 4, actorId: "", confirmedAt: 0, site: "", apiary: "", stand: "", scoped: false }, "ghost"), true);
});

test("worker cannot receive an out-of-scope hive body or red id", () => {
  let state = emptyState();
  state = commitOps(state, [hiveOp("in", { body: { id: "in", site: "النماص" } }), hiveOp("out", { id: "op-out", body: { id: "out", site: "جدة" } })], admin, 10).state;
  state = commitOps(state, [{ id: "del-out", actorId: admin.id, deviceId: "dev_a", kind: "del", entity: "hive", entityId: "out" }], admin, 11).state;
  const view = snapshotView(state, 0, worker, 8);
  assert.deepEqual(view.hiveIds, ["in"]);
  assert.equal(view.redIds.includes("out"), false);
  assert.equal(wantedHives(state, ["in", "out"], worker).map((hive) => hive.id).join(), "in");
  const withExam = emptyState();
  withExam.hives = [{ id: "in", site: "النماص", inspections: [{ id: "i1", visual: { strength: "strong" } }], photos: [{ id: "p1" }] }];
  const shell = wantedHives(withExam, ["in"], worker)[0];
  assert.equal(shell.inspections, undefined);
  assert.equal(shell.photos, undefined);
  assert.equal((shell.evaluation as { strength?: string }).strength, "strong");
  const denied = commitOps(state, [hiveOp("secret", { id: "w-put", actorId: worker.id, body: { id: "secret", site: "جدة" } })], worker, 12);
  assert.equal(denied.error, "forbidden");
});

test("gap response keeps cursor and still exposes in-scope reds from one snapshot", () => {
  let state = emptyState();
  state = commitOps(state, [hiveOp("keep")], admin, 1).state;
  state = commitOps(state, [{ id: "del-keep", actorId: admin.id, deviceId: "dev_a", kind: "del", entity: "hive", entityId: "keep" }], admin, 2).state;
  for (let i = 0; i < 3; i += 1) state = commitOps(state, [hiveOp("n" + i, { id: "n" + i })], admin, 3 + i).state;
  state.changeLog = (state.changeLog as { seq: number }[]).filter((op) => op.seq >= 4);
  const view = snapshotView(state, 1, admin, 9);
  assert.equal(view.gap, true);
  assert.equal(view.cursor, 1);
  assert.equal(view.head, 5);
  assert.equal(view.redIds.includes("keep"), true);
  assert.equal(view.ops.length, 0);
  assert.equal(view.rev, 9);
});

test("confirmedOps growth stays inside the document and is not trimmed", async () => {
  const one = confirmedOpsBytes(1);
  const thousand = confirmedOpsBytes(1000);
  const tenThousand = confirmedOpsBytes(10000);
  const fiftyThousand = confirmedOpsBytes(50000);
  assert.ok(thousand > one * 500);
  assert.ok(tenThousand > 400_000);
  assert.ok(tenThousand < 8_000_000);
  assert.ok(fiftyThousand > tenThousand * 4);
  const confirmed: Record<string, { actorId: string; deviceId: string; seq: number; confirmedAt: number; opType: string }> = {};
  for (let i = 0; i < 50000; i += 1) {
    confirmed[`op-${i}`] = { actorId: "u_admin", deviceId: "dev_preview", seq: i + 1, confirmedAt: 1_700_000_000_000 + i, opType: "put" };
  }
  const body = JSON.stringify({ state: { hives: [], changeLog: [], changeSeq: 0, confirmedOps: confirmed, confirmedHiveDels: {} } });
  const parseStart = performance.now();
  const parsed = JSON.parse(body) as { state: { confirmedOps: Record<string, unknown> } };
  const parseMs = performance.now() - parseStart;
  assert.equal(Object.keys(parsed.state.confirmedOps).length, 50000);
  assert.ok(parseMs < 2000, `parse ${Math.round(parseMs)}ms`);
  const pg = new PGlite();
  await pg.exec("create table murabbi_apiary (id text primary key, body text not null, rev bigint not null default 1, updated_at timestamptz not null default now())");
  const writeStart = performance.now();
  await pg.query("insert into murabbi_apiary (id, body, rev) values ($1, $2, 1)", ["main", body]);
  const writeMs = performance.now() - writeStart;
  const readStart = performance.now();
  const stored = await pg.query<{ body: string }>("select body from murabbi_apiary where id = $1", ["main"]);
  const readMs = performance.now() - readStart;
  assert.equal(stored.rows[0].body.length, body.length);
  assert.ok(writeMs < 5000, `write ${Math.round(writeMs)}ms`);
  assert.ok(readMs < 5000, `read ${Math.round(readMs)}ms`);
  console.log(JSON.stringify({ bytes: { n1: one, n1000: thousand, n10000: tenThousand, n50000: fiftyThousand, document: body.length }, ms: { parse: Math.round(parseMs), write: Math.round(writeMs), read: Math.round(readMs) } }));
  await pg.close();
});

test("two writers commit distinct sequences without losing either op", async () => {
  const pg = new PGlite();
  await pg.exec("create table murabbi_apiary (id text primary key, body text not null, rev bigint not null default 1, updated_at timestamptz not null default now())");
  const seed = emptyState();
  await pg.query("insert into murabbi_apiary (id, body, rev) values ($1, $2, 1)", ["main", JSON.stringify({ state: seed })]);
  async function write(op: IncomingOp) {
    return pg.transaction(async (tx) => {
      const rows = await tx.query<{ body: string; rev: number }>("select body, rev from murabbi_apiary where id = $1 for update", ["main"]);
      const parsed = JSON.parse(rows.rows[0].body) as { state: Record<string, unknown> };
      const committed = commitOps(parsed.state, [op], admin, Date.now());
      if (committed.error) throw new Error(committed.error);
      const body = JSON.stringify({ state: committed.state });
      const updated = await tx.query("update murabbi_apiary set body = $1, rev = rev + 1 where id = $2 and rev = $3 returning rev", [body, "main", rows.rows[0].rev]);
      if (!updated.rows.length) throw new Error("conflict");
      return committed.acks[0]?.seq;
    });
  }
  const seqs = await Promise.all([
    write(hiveOp("left", { id: "left-op" })),
    write(hiveOp("right", { id: "right-op" })),
  ]);
  const stored = await pg.query<{ body: string }>("select body from murabbi_apiary where id = $1", ["main"]);
  const parsed = JSON.parse(stored.rows[0].body) as { state: { hives: { id: string }[]; confirmedOps: Record<string, { seq: number }>; changeSeq: number } };
  assert.deepEqual(parsed.state.hives.map((hive) => hive.id).sort(), ["left", "right"]);
  assert.equal(parsed.state.confirmedOps["left-op"].seq > 0, true);
  assert.equal(parsed.state.confirmedOps["right-op"].seq > 0, true);
  assert.notEqual(parsed.state.confirmedOps["left-op"].seq, parsed.state.confirmedOps["right-op"].seq);
  assert.equal(parsed.state.changeSeq, 2);
  assert.equal(new Set(seqs).size, 2);
  await pg.close();
});

test("empty realm accepts the device password once, then the same password logs in again", async () => {
  const password = "1234";
  const claimed = claimEmptyRealm({ hives: [{ id: "h1" }] }, { id: "u_admin", loginName: "admin", name: "أبو هلا", role: "admin" }, await hashPassword(password));
  assert.equal(claimed.ok, true);
  if (!claimed.ok) return;
  const user = (claimed.state.users as { passwordHash: string; credentialEpoch: number }[])[0];
  assert.equal(await verifyPassword(password, user.passwordHash), true);
  assert.equal(await verifyPassword("wrong", user.passwordHash), false);
  const again = claimEmptyRealm(claimed.state, { id: "u_w1", loginName: "ibrahim", name: "إبراهيم", role: "worker" }, await hashPassword("1234"));
  assert.equal(again.ok, false);
});

test("inspection is stored on the hive and a later delete keeps the tomb", () => {
  const committed = commitOps(emptyState(), [
    hiveOp("h1"),
    { id: "op-i1", actorId: admin.id, deviceId: "dev_a", kind: "put", entity: "inspection", entityId: "i1", hiveId: "h1", body: { id: "i1", notes: "نحل" } },
  ], admin, Date.now());
  const hive = (committed.state.hives as { id: string; inspections: { notes: string }[] }[])[0];
  assert.equal(hive.inspections[0].notes, "نحل");
  const removed = commitOps(committed.state, [hiveOp("h1", { id: "op-del", kind: "del" })], admin, Date.now());
  assert.equal((removed.state.hives as unknown[]).length, 0);
  assert.equal((removed.state.confirmedHiveDels as Record<string, { scoped: boolean }>).h1.scoped, true);
});
