/* محرك التخزين 2.6.9. لا يغيّر الواجهة ولا معادلات الشاشة. الملف القديم يُكتب أولاً. */
(function (root) {
  const RULESET_VERSION = 1;
  const RULESET_SOURCE = "murabbi-sync-ruleset-1\npayment-reversed-excluded\nsale-reversed-excluded\nexpense-amount-as-stored\ncontra-not-in-sum\n";
  const PART_BYTES = 5242880;
  const SINGLE_LIMIT = 64 * 1024 * 1024;
  const CLOUD_LIMIT = 512 * 1024 * 1024;
  const MIRROR_KEY = "murabbi_sync_mirror";
  const LEGACY_KEY = "murabbi_shawkah_v3_v4_master_state";
  const DB_NAME = "murabbi-local";

  function canonical(value) {
    if (value === null || typeof value !== "object") return JSON.stringify(value);
    if (Array.isArray(value)) return "[" + value.map((item) => canonical(item)).join(",") + "]";
    const keys = Object.keys(value).filter((key) => value[key] !== undefined).sort();
    return "{" + keys.map((key) => JSON.stringify(key) + ":" + canonical(value[key])).join(",") + "}";
  }

  function sha256Hex(text) {
    const data = new TextEncoder().encode(String(text));
    return crypto.subtle.digest("SHA-256", data).then((buffer) => {
      const bytes = new Uint8Array(buffer);
      let out = "";
      for (let i = 0; i < bytes.length; i += 1) out += bytes[i].toString(16).padStart(2, "0");
      return out;
    });
  }

  function mediaPlan(bytes) {
    const size = Number(bytes) || 0;
    if (size > CLOUD_LIMIT) return { mode: "local_retained", partSize: 0 };
    if (size > SINGLE_LIMIT) return { mode: "parts", partSize: PART_BYTES };
    return { mode: "single", partSize: size };
  }

  function stripMedia(value) {
    if (Array.isArray(value)) return value.map(stripMedia);
    if (!value || typeof value !== "object") return value;
    const copy = {};
    Object.keys(value).forEach((key) => {
      if (key === "dataUrl" || key === "recordedAudioUrl") return;
      copy[key] = stripMedia(value[key]);
    });
    return copy;
  }

  function rowsFromState(state) {
    const rows = [];
    const push = (entity, id, body) => {
      if (!id) return;
      rows.push({ entity, id: String(id), body: stripMedia(body) });
    };
    const list = (name) => (state && Array.isArray(state[name]) ? state[name] : []);
    list("hives").forEach((hive) => {
      const { inspections, photos, transfers, ...rest } = hive;
      push("hive", hive.id, rest);
      (inspections || []).forEach((item) => push("inspection", item.id, { ...item, hiveId: hive.id }));
      (photos || []).forEach((item) => push("photo", item.id || item.mediaId, { ...item, hiveId: hive.id }));
      (transfers || []).forEach((item) => push("transfer", item.id, { ...item, hiveId: hive.id }));
    });
    ["tasks", "messages", "expenses", "payments", "queens", "harvests", "extractions", "inventoryMoves", "sales", "relocationEvents", "notices", "careLogs", "seasons", "users", "partners", "messageTemplates", "taskTemplates", "activity"].forEach((name) => {
      list(name).forEach((item) => push(name.replace(/s$/, "").replace(/ie$/, "y"), item.id, item));
    });
    return rows;
  }

  async function fingerprintOf(op) {
    const body = canonical({
      type: op.type,
      entity: op.entity,
      entityId: op.entityId,
      baseRevision: op.baseRevision,
      parentHash: op.parentHash,
      payload: op.payload,
      rulesetVersion: op.rulesetVersion,
    });
    return sha256Hex(body);
  }

  function createMemory() {
    let seq = 0;
    let locked = null;
    const ops = new Map();
    const heads = new Map();
    const branches = new Map();
    const rules = new Map();
    return {
      ops,
      heads,
      branches,
      rules,
      async withLock(work) {
        while (locked) await locked;
        let release;
        const gate = new Promise((resolve) => {
          release = resolve;
        });
        locked = gate;
        try {
          return await work({
            takeSeq() {
              seq += 1;
              return seq;
            },
          });
        } finally {
          locked = null;
          release();
        }
      },
    };
  }

  async function registerRuleset(memory, version, source) {
    const hash = await sha256Hex(source);
    const existing = memory.rules.get(version);
    if (existing && existing.hash !== hash) throw new Error("ruleset-immutable");
    if (!existing) memory.rules.set(version, { hash, source });
    return memory.rules.get(version);
  }

  function chainLink(previous, bodyHash, serverRevision, serverHash) {
    const baseRevision = previous ? previous.baseRevision + 1 : serverRevision;
    const localRevision = previous ? previous.localRevision + 1 : serverRevision + 1;
    return {
      baseRevision,
      localRevision,
      parentHash: previous ? previous.contentHash : serverHash || null,
      contentHash: bodyHash,
    };
  }

  async function applySim(memory, op, session) {
    if (!session || !session.userId || !session.deviceId) return { status: "rejected", reason: "session" };
    return memory.withLock(async (lock) => {
      const fingerprint = op.fingerprint || (await fingerprintOf(op));
      const existing = memory.ops.get(op.clientOpId);
      if (existing) {
        if (existing.fingerprint !== fingerprint || existing.userId !== session.userId || existing.deviceId !== session.deviceId) {
          return { status: "rejected", reason: "mismatch", result: existing.result };
        }
        return { status: "replay", result: existing.result, seq: existing.seq };
      }
      const key = op.entity + ":" + op.entityId;
      const open = [...memory.branches.values()].find((branch) => branch.entityKey === key && (branch.state === "opening" || branch.state === "frozen"));
      if (op.type !== "resolve_conflict" && open) return { status: "rejected", reason: "branch_open" };
      if (op.type === "resolve_conflict") {
        const branch = memory.branches.get(op.branchId);
        if (!branch || branch.state !== "frozen") return { status: "rejected", reason: "not_frozen" };
      }
      const rule = memory.rules.get(op.rulesetVersion);
      if (!rule || rule.hash !== op.rulesetHash) return { status: "rejected", reason: "ruleset" };
      const changeSeq = lock.takeSeq();
      const head = memory.heads.get(key);
      const revision = head ? head.revision + 1 : 1;
      const contentHash = await sha256Hex(canonical(op.payload));
      const result = { changeSeq, revision, contentHash };
      memory.ops.set(op.clientOpId, { fingerprint, userId: session.userId, deviceId: session.deviceId, result, seq: changeSeq });
      memory.heads.set(key, { revision, contentHash, rulesetVersion: op.rulesetVersion, rulesetHash: op.rulesetHash });
      if (op.type === "resolve_conflict") {
        const branch = memory.branches.get(op.branchId);
        branch.state = "resolved";
        branch.resolvedAt = op.resolvedAt || "server";
        branch.resolutionRevision = revision;
      }
      return { status: "applied", result, seq: changeSeq };
    });
  }

  function openBranch(memory, branch) {
    memory.branches.set(branch.branchId, {
      branchId: branch.branchId,
      entityKey: branch.entity + ":" + branch.entityId,
      state: "frozen",
      frozenAt: branch.frozenAt || "open",
      resolvedAt: null,
    });
  }

  function mayArchive(written, readBack) {
    if (!written || !readBack) return false;
    return ["canonicalBody", "contentHash", "serverRevision", "localRevision", "opId", "rulesetVersion", "rulesetHash"].every((key) => written[key] === readBack[key]);
  }

  function paymentExcluded(payment) {
    return !payment || payment.reversed === true;
  }

  function saleExcluded(sale) {
    return !sale || sale.reversed === true;
  }

  function dueForPartner(state, partner) {
    const hives = (state && state.hives) || [];
    const activeTotal = hives.filter((hive) => hive.status === "active").length || 1;
    const allTotal = hives.length || 1;
    const owned = hives.filter((hive) => hive.partner === partner.code);
    const pActive = owned.filter((hive) => hive.status === "active").length;
    const pAll = owned.length;
    let due = 0;
    ((state && state.expenses) || []).forEach((expense) => {
      const amount = Number(expense.amount || 0);
      if (expense.rule === "active_hives") due += amount * (pActive / activeTotal);
      else if (expense.rule === "all_hives") due += amount * (pAll / allTotal);
      else if (expense.rule === "equal_split") due += Number((((expense.allocations || []).find((row) => row.partnerCode === partner.code) || {}).amount) || 0);
      else {
        const snapshot = expense.shareSnapshot || {};
        const percent = snapshot[partner.code] != null ? snapshot[partner.code] : partner.sharePercent || 0;
        due += amount * (percent / 100);
      }
    });
    const paid = ((state && state.payments) || [])
      .filter((payment) => payment.partnerCode === partner.code && !paymentExcluded(payment))
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    return { due: Math.round(due * 100) / 100, paid: Math.round(paid * 100) / 100 };
  }

  function effectiveExpenseTotal(expenses) {
    const list = expenses || [];
    const reversedIds = new Set(list.filter((row) => row.reversesExpenseId).map((row) => row.reversesExpenseId));
    return list.reduce((sum, row) => {
      if (row.reversesExpenseId || reversedIds.has(row.id)) return sum;
      return sum + Number(row.amount || 0);
    }, 0);
  }

  const api = {
    RULESET_VERSION,
    RULESET_SOURCE,
    PART_BYTES,
    SINGLE_LIMIT,
    CLOUD_LIMIT,
    MIRROR_KEY,
    LEGACY_KEY,
    canonical,
    sha256Hex,
    mediaPlan,
    stripMedia,
    rowsFromState,
    fingerprintOf,
    createMemory,
    registerRuleset,
    chainLink,
    applySim,
    openBranch,
    mayArchive,
    paymentExcluded,
    saleExcluded,
    dueForPartner,
    effectiveExpenseTotal,
  };

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!root.indexedDB) {
        reject(new Error("no-idb"));
        return;
      }
      const request = root.indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        ["local_ops", "record_chains", "record_heads", "anchors"].forEach((name) => {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: "key" });
        });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function putStore(db, name, value) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(name, "readwrite");
      tx.objectStore(name).put(value);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  function getAll(db, name) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(name, "readonly");
      const request = tx.objectStore(name).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  const heads = new Map();
  let rulesetHash = "";
  const lag = [];

  function ensureRuleset() {
    if (rulesetHash) return Promise.resolve(rulesetHash);
    return sha256Hex(RULESET_SOURCE).then((hash) => {
      rulesetHash = hash;
      return hash;
    });
  }

  function mirrorRead() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(MIRROR_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function mirrorWrite(body) {
    if (!root.localStorage) return false;
    root.localStorage.setItem(MIRROR_KEY, JSON.stringify(body));
    const readBack = mirrorRead();
    return mayArchive(
      {
        canonicalBody: body.canonicalBody,
        contentHash: body.contentHash,
        serverRevision: body.serverRevision,
        localRevision: body.localRevision,
        opId: body.opId,
        rulesetVersion: body.rulesetVersion,
        rulesetHash: body.rulesetHash,
      },
      readBack && {
        canonicalBody: readBack.canonicalBody,
        contentHash: readBack.contentHash,
        serverRevision: readBack.serverRevision,
        localRevision: readBack.localRevision,
        opId: readBack.opId,
        rulesetVersion: readBack.rulesetVersion,
        rulesetHash: readBack.rulesetHash,
      },
    );
  }

  async function journal(state) {
    const hash = await ensureRuleset();
    const rows = rowsFromState(state || {});
    const ops = [];
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const bodyText = canonical(row.body);
      const contentHash = await sha256Hex(bodyText);
      const key = row.entity + ":" + row.id;
      const previous = heads.get(key);
      if (previous && previous.contentHash === contentHash) continue;
      const link = chainLink(previous, contentHash, previous ? previous.baseRevision : 0);
      const clientOpId = root.crypto && root.crypto.randomUUID ? root.crypto.randomUUID() : "00000000-0000-4000-8000-" + contentHash.slice(0, 12);
      const op = {
        key: clientOpId,
        clientOpId,
        type: "upsert",
        entity: row.entity,
        entityId: row.id,
        baseRevision: link.baseRevision,
        parentHash: link.parentHash,
        payload: row.body,
        canonicalBody: bodyText,
        contentHash,
        localRevision: link.localRevision,
        rulesetVersion: RULESET_VERSION,
        rulesetHash: hash,
        status: "pending",
        sent: false,
      };
      op.fingerprint = await fingerprintOf(op);
      ops.push(op);
      heads.set(key, { ...link, contentHash, clientOpId, baseRevision: link.baseRevision });
    }
    if (!ops.length) return { wrote: 0 };
    let db = null;
    try {
      db = await openDb();
      for (let i = 0; i < ops.length; i += 1) {
        await putStore(db, "local_ops", ops[i]);
        await putStore(db, "record_chains", ops[i]);
        await putStore(db, "record_heads", { key: ops[i].entity + ":" + ops[i].entityId, ...heads.get(ops[i].entity + ":" + ops[i].entityId) });
      }
    } catch (error) {
      lag.push("idb");
    }
    const anchor = ops[ops.length - 1];
    let mirrorOk = false;
    try {
      mirrorOk = mirrorWrite({
        canonicalBody: anchor.canonicalBody,
        contentHash: anchor.contentHash,
        serverRevision: anchor.baseRevision,
        localRevision: anchor.localRevision,
        opId: anchor.clientOpId,
        rulesetVersion: anchor.rulesetVersion,
        rulesetHash: anchor.rulesetHash,
        pending: ops.map((item) => item.clientOpId),
        dirty: !db,
      });
    } catch (error) {
      lag.push("mirror");
    }
    if (!mirrorOk) lag.push("mirror");
    return { wrote: ops.length, mirrorOk, legacyUntouched: true };
  }

  async function recoverMirror() {
    const mirror = mirrorRead();
    if (!mirror || !mirror.opId) return { restored: 0 };
    try {
      const db = await openDb();
      const existing = await getAll(db, "local_ops");
      if (existing.length) return { restored: 0, kept: existing.length };
      await putStore(db, "anchors", { key: "checkpoint", ...mirror });
      return { restored: 0, anchor: true, guessed: false };
    } catch (error) {
      return { restored: 0, anchor: false };
    }
  }

  function noteLag(reason) {
    lag.push(reason);
  }

  function storageMode(state) {
    const mode = state && state.settings && state.settings.storageMode;
    if (mode === "dual" || mode === "new" || mode === "legacy") return mode;
    return "legacy";
  }

  function pushPending() {
    return Promise.resolve({ sent: 0, reason: "cloud-write-refused-until-server-session" });
  }

  root.MurabbiSync = Object.assign(api, { journal, recoverMirror, noteLag, storageMode, pushPending, lag, heads });

  function install() {
    const app = root.APP;
    if (!app || typeof app.saveState !== "function" || app.__murabbiSyncInstalled) return;
    app.__murabbiSyncInstalled = true;
    const previousSave = app.saveState;
    app.saveState = function () {
      const result = previousSave.apply(this, arguments);
      if (result !== false && this.state) {
        const snapshot = this.state;
        Promise.resolve().then(() => journal(snapshot)).catch(() => noteLag("journal"));
      }
      return result;
    };
    const previousInit = app.init;
    if (typeof previousInit === "function") {
      app.init = function () {
        const result = previousInit.apply(this, arguments);
        Promise.resolve().then(() => recoverMirror()).catch(() => noteLag("recover"));
        return result;
      };
    }
  }

  install();
})(typeof window !== "undefined" ? window : globalThis);
