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
    if (typeof value === "string") {
      if (value.indexOf("data:image/") === 0 || value.indexOf("data:audio/") === 0 || value.length > 120000) return "";
      return value;
    }
    if (Array.isArray(value)) return value.map(stripMedia);
    if (!value || typeof value !== "object") return value;
    const copy = {};
    Object.keys(value).forEach((key) => {
      if (key === "dataUrl" || key === "recordedAudioUrl" || key === "audioDataUrl") return;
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
    snapshotIds,
    diffTombstones,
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

  let journalChain = Promise.resolve();

  function journal(state) {
    const run = journalChain.then(() => journalWork(state), () => journalWork(state));
    journalChain = run.then(() => undefined, () => undefined);
    return run;
  }

  async function journalWork(state) {
    if (root.APP && root.APP._booting) return { wrote: 0, booting: true };
    if (!headsReady) sealHeads(state);
    const hash = await ensureRuleset();
    const rows = rowsFromState(state || {});
    const ops = [];
    const live = {};
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const key = row.entity + ":" + row.id;
      live[key] = 1;
      const sig = opSig(row.body);
      const previous = heads.get(key);
      if (previous && previous.contentHash === sig) continue;
      if (row.entity === "hive" && readQuarantine()[String(row.id)]) continue;
      const bodyText = canonical(row.body);
      const contentHash = sig;
      const link = chainLink(previous, contentHash, previous ? previous.baseRevision : 0);
      const clientOpId = root.crypto && root.crypto.randomUUID ? root.crypto.randomUUID() : "00000000-0000-4000-8000-" + String(contentHash).slice(0, 12);
      const op = {
        key: clientOpId,
        clientOpId,
        at: Date.now(),
        type: "upsert",
        entity: row.entity,
        entityId: row.id,
        hiveId: (row.body && row.body.hiveId) || "",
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
        actorId: activeActor() || ((root.APP && root.APP.state && root.APP.state.currentUserId) || ""),
        deviceId: deviceId(),
        origin: "user",
      };
      op.fingerprint = await fingerprintOf(op);
      ops.push(op);
      heads.set(key, { contentHash, clientOpId, baseRevision: link.baseRevision, localRevision: link.localRevision, entity: row.entity, entityId: row.id, queued: 1 });
    }
    const settings = (state && state.settings) || {};
    const red = {};
    (settings.redKilledV58 || []).forEach((id) => { red[String(id)] = 1; });
    const records = {};
    (settings.deletedRecords || []).forEach((id) => { records[String(id)] = 1; });
    Array.from(heads.keys()).forEach((key) => {
      if (!key || live[key] || key.indexOf("del:") === 0) return;
      const splitAt = key.indexOf(":");
      if (splitAt < 0) return;
      const entity = key.slice(0, splitAt);
      const entityId = key.slice(splitAt + 1);
      let hiveId = "";
      let tomb = false;
      if (entity === "hive") {
        if (!red[entityId]) return;
        tomb = true;
      } else {
        const plural = entity.endsWith("s") ? entity : entity + "s";
        Object.keys(records).forEach((record) => {
          if (tomb) return;
          if (record === plural + ":" + entityId || record === entity + ":" + entityId || record.endsWith(":" + entityId)) {
            tomb = true;
            const parts = record.split(":");
            if (parts.length === 3) hiveId = parts[1];
          }
        });
        if (!tomb) return;
        if (hiveId && red[hiveId]) {
          heads.set("del:" + key, { contentHash: "1" });
          heads.delete(key);
          return;
        }
      }
      const delKey = "del:" + key;
      if (heads.get(delKey)) return;
      const clientOpId = root.crypto && root.crypto.randomUUID ? root.crypto.randomUUID() : "00000000-0000-4000-8000-" + entityId.slice(0, 12);
      const op = {
        key: clientOpId,
        clientOpId,
        at: Date.now(),
        type: "delete",
        entity: entity,
        entityId: entityId,
        hiveId: hiveId,
        red: entity === "hive",
        baseRevision: 0,
        parentHash: "",
        payload: {},
        canonicalBody: "{}",
        contentHash: "1",
        localRevision: 0,
        rulesetVersion: RULESET_VERSION,
        rulesetHash: hash,
        status: "pending",
        sent: false,
        actorId: activeActor() || ((root.APP && root.APP.state && root.APP.state.currentUserId) || ""),
        deviceId: deviceId(),
        origin: "user",
      };
      ops.push(op);
      heads.set(delKey, { contentHash: "1" });
      heads.delete(key);
    });
    if (ops.length) touchChanged(ops);
    if (!ops.length) return { wrote: 0 };
    scheduleCloud();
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

  const TOUCH_KEY = "murabbi_sync_times";
  const LISTS = ["hives", "tasks", "messages", "expenses", "payments", "queens", "harvests", "extractions", "inventoryMoves", "sales", "relocationEvents", "notices", "careLogs", "seasons", "users", "partners", "messageTemplates", "taskTemplates", "activity", "conflicts", "devices"];

  function readTimes() {
    try {
      return JSON.parse((root.localStorage && root.localStorage.getItem(TOUCH_KEY)) || "{}");
    } catch (error) {
      return {};
    }
  }

  function writeTimes(times) {
    if (!root.localStorage) return;
    root.localStorage.setItem(TOUCH_KEY, JSON.stringify(times));
  }

  function recordKey(item, index) {
    if (!item || typeof item !== "object") return "i:" + index;
    if (item.id) return "id:" + item.id;
    if (item.code) return "code:" + item.code;
    return "raw:" + canonical(item).slice(0, 180);
  }

  function mergeList(left, right, times) {
    const items = [].concat(Array.isArray(left) ? left : [], Array.isArray(right) ? right : []);
    const map = new Map();
    const score = new Map();
    items.forEach((item, index) => {
      if (!item || typeof item !== "object") return;
      const key = recordKey(item, index);
      const when = typeof times[key] === "number" ? times[key] : Date.parse(item.updatedAt || item.createdAt || item.date || "") || 0;
      const prev = map.get(key);
      if (!prev || when >= (score.get(key) || 0)) {
        const next = Object.assign({}, prev || {}, item);
        if ((prev && prev.deletedAt) || item.deletedAt) next.deletedAt = (prev && prev.deletedAt) || item.deletedAt;
        if (prev && item && (prev.access || item.access || prev.accessUpdatedAt || item.accessUpdatedAt)) {
          const prevAt = Date.parse(prev.accessUpdatedAt || "") || 0;
          const itemAt = Date.parse(item.accessUpdatedAt || "") || 0;
          const source = itemAt >= prevAt ? item : prev;
          if (source.access) next.access = JSON.parse(JSON.stringify(source.access));
          if (source.accessUpdatedAt) next.accessUpdatedAt = source.accessUpdatedAt;
        }
        if (prev && (Array.isArray(prev.inspections) || Array.isArray(item.inspections))) next.inspections = mergeList(prev.inspections, item.inspections, times);
        if (prev && (Array.isArray(prev.photos) || Array.isArray(item.photos))) next.photos = mergeList(prev.photos, item.photos, times);
        if (prev && (Array.isArray(prev.transfers) || Array.isArray(item.transfers))) next.transfers = mergeList(prev.transfers, item.transfers, times);
        map.set(key, next);
        score.set(key, Math.max(when, score.get(key) || 0));
      } else if (prev) {
        if (item.deletedAt) prev.deletedAt = item.deletedAt;
        if (Array.isArray(prev.inspections) || Array.isArray(item.inspections)) prev.inspections = mergeList(prev.inspections, item.inspections, times);
        if (Array.isArray(prev.photos) || Array.isArray(item.photos)) prev.photos = mergeList(prev.photos, item.photos, times);
      }
    });
    return Array.from(map.values());
  }

  function unionStrings(left, right) {
    return []
      .concat(Array.isArray(left) ? left : [])
      .concat(Array.isArray(right) ? right : [])
      .map(String)
      .filter((id, index, list) => id && list.indexOf(id) === index);
  }

  function tombKey(list, id, parentId) {
    const own = String(id || "");
    if (!own) return "";
    return parentId ? list + ":" + parentId + ":" + own : list + ":" + own;
  }

  function rememberTomb(tomb, key) {
    if (key && tomb.indexOf(key) < 0) tomb.push(key);
  }

  function harvestDeleted(state, tomb) {
    LISTS.forEach((name) => {
      (state[name] || []).forEach((item) => {
        if (item && item.deletedAt) rememberTomb(tomb, tombKey(name, item.id));
      });
    });
    (state.hives || []).forEach((hive) => {
      if (!hive) return;
      [["inspections", "inspection"], ["photos", "photo"], ["transfers", "transfer"]].forEach((pair) => {
        (hive[pair[0]] || []).forEach((item) => {
          if (item && item.deletedAt) rememberTomb(tomb, tombKey(pair[1], item.id, hive.id));
        });
      });
    });
  }

  function applyTombstones(state, tomb, deletedHiveIds) {
    const gone = new Set(tomb);
    const hivesGone = new Set(deletedHiveIds || []);
    LISTS.forEach((name) => {
      if (!Array.isArray(state[name])) return;
      state[name] = state[name].filter((item) => {
        if (!item || item.deletedAt) return false;
        if (name === "hives" && hivesGone.has(String(item.id || ""))) return false;
        const key = tombKey(name, item.id);
        return !key || !gone.has(key);
      });
    });
    (state.hives || []).forEach((hive) => {
      [["inspections", "inspection"], ["photos", "photo"], ["transfers", "transfer"]].forEach((pair) => {
        if (!Array.isArray(hive[pair[0]])) return;
        hive[pair[0]] = hive[pair[0]].filter((item) => {
          if (!item || item.deletedAt) return false;
          const key = tombKey(pair[1], item.id, hive.id);
          return !key || !gone.has(key);
        });
      });
    });
  }

  function mergeApiary(local, remote, times) {
    const out = Object.assign({}, remote || {}, local || {});
    LISTS.forEach((name) => {
      if ((local && local[name]) || (remote && remote[name])) out[name] = mergeList(remote && remote[name], local && local[name], times || {});
    });
    const localSettings = local && local.settings || {};
    const remoteSettings = remote && remote.settings || {};
    const deletedUserIds = unionStrings(remoteSettings.deletedUserIds, localSettings.deletedUserIds);
    const localHealed = localSettings.hiveListHealedV56 === true;
    const remoteHealed = remoteSettings.hiveListHealedV56 === true;
    const amnesty = localSettings.hiveAmnestyV58 === true || remoteSettings.hiveAmnestyV58 === true || localHealed || remoteHealed;
    const redKilled = unionStrings(localSettings.redKilledV58, remoteSettings.redKilledV58);
    const deletedHiveIds = amnesty ? redKilled : unionStrings(remoteSettings.deletedHiveIds, localSettings.deletedHiveIds);
    let deletedRecords = unionStrings(remoteSettings.deletedRecords, localSettings.deletedRecords);
    if (amnesty) deletedRecords = deletedRecords.filter((key) => String(key).indexOf("hives:") !== 0 || deletedHiveIds.indexOf(String(key).slice(6)) >= 0);
    harvestDeleted(out, deletedRecords);
    const confirmed = {};
    [local && local.confirmedHiveDels, remote && remote.confirmedHiveDels].forEach((map) => {
      if (!map) return;
      Object.keys(map).forEach((id) => {
        const seq = Number(map[id]) || 0;
        if (id && seq > (confirmed[id] || 0)) confirmed[id] = seq;
      });
    });
    if (Object.keys(confirmed).length) out.confirmedHiveDels = confirmed;
    out.settings = Object.assign({}, remoteSettings, localSettings, {
      deviceId: localSettings.deviceId || remoteSettings.deviceId || "",
      purgedDemoV1: localSettings.purgedDemoV1 === true || remoteSettings.purgedDemoV1 === true,
      hiveListHealedV56: amnesty,
      hiveAmnestyV58: amnesty,
      explicitKilledHiveIds: deletedHiveIds.slice(),
      redKilledV58: deletedHiveIds.slice(),
      deletedUserIds: deletedUserIds,
      deletedHiveIds: deletedHiveIds,
      deletedRecords: deletedRecords,
    });
    applyTombstones(out, deletedRecords, deletedHiveIds);
    stabilizeUsers(out);
    return out;
  }

  function accessStamp(user) {
    const parsed = Date.parse((user && user.accessUpdatedAt) || "");
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  function mergeUserRecords(prev, item) {
    const prevProfile = Date.parse((prev && prev.updatedAt) || "") || 0;
    const itemProfile = Date.parse((item && item.updatedAt) || "") || 0;
    const next = itemProfile >= prevProfile ? Object.assign({}, prev, item) : Object.assign({}, item, prev);
    const source = accessStamp(item) >= accessStamp(prev) ? item : prev;
    if (source && source.access) next.access = JSON.parse(JSON.stringify(source.access));
    if (source && source.accessUpdatedAt) next.accessUpdatedAt = source.accessUpdatedAt;
    return next;
  }

  function stabilizeUsers(state) {
    if (!state) return state;
    const settings = state.settings || {};
    const deleted = new Set((settings.deletedUserIds || []).map(String));
    const demo = settings.purgedDemoV1 === true;
    const byId = new Map();
    (state.users || []).forEach((user) => {
      if (!user || !user.id) return;
      const id = String(user.id);
      if (deleted.has(id) || (demo && (id === "u_w1" || id === "u_w2" || id === "u_w3"))) return;
      const prev = byId.get(id);
      const copy = Object.assign({}, user);
      if (copy.access) copy.access = JSON.parse(JSON.stringify(copy.access));
      byId.set(id, prev ? mergeUserRecords(prev, copy) : copy);
    });
    const byLogin = new Map();
    const users = [];
    byId.forEach((user) => {
      const login = String(user.loginName || "").trim().toLowerCase();
      if (!login) {
        users.push(user);
        return;
      }
      const prev = byLogin.get(login);
      if (!prev) {
        byLogin.set(login, user);
        users.push(user);
        return;
      }
      const kept = mergeUserRecords(prev, user);
      if (state.currentUserId === user.id) kept.id = user.id;
      else if (state.currentUserId === prev.id) kept.id = prev.id;
      const index = users.indexOf(prev);
      if (index >= 0) users[index] = kept;
      byLogin.set(login, kept);
    });
    state.users = users;
    if (state.currentUserId && !users.some((user) => user.id === state.currentUserId)) {
      const admin = users.find((user) => user.role === "admin");
      if (admin) state.currentUserId = admin.id;
    }
    return state;
  }

  function stripState(state) {
    return stripMedia(state || {});
  }

  function syncClock() {
    const server = root.__murabbiServerNow || 0;
    const local = Date.now();
    if (server && local + 1500 < server) return server + 1;
    return local;
  }

  function touchChanged(ops) {
    const times = readTimes();
    const now = syncClock();
    ops.forEach((op) => {
      times[recordKey(op.payload, 0)] = now;
    });
    writeTimes(times);
  }

  let cloudTimer = 0;
  let cloudBusy = false;
  let isLeader = false;
  let electionStarted = false;
  let syncHalt = "";
  let lastMediaSync = 0;

  function inspectionIdle(root) {
    const app = root.APP;
    if (!app) return true;
    const top = (app.viewStack || [])[app.viewStack.length - 1];
    if (top && (top.name === "inspection_form" || top.name === "care_form")) return false;
    const guard = root.NAV_GUARD;
    if (guard && guard.isDirty) return false;
    return true;
  }

  function syncProof() {
    const users = (root.APP && root.APP.state && root.APP.state.users) || [];
    const admins = users.filter((user) => user && user.role === "admin" && user.passwordHash);
    const admin = admins.find((user) => String(user.loginName || "").trim().toLowerCase() === "admin") || admins[0];
    if (!admin) return null;
    return { login: String(admin.loginName || "admin").trim(), hash: String(admin.passwordHash) };
  }

  function cloudCall(payload) {
    if (payload && (payload.action === "login" || payload.action === "refresh")) return root.murabbiCloud(payload);
    return freshAccess().then((session) => {
      if (!session) return { ok: false, error: "sync_auth" };
      return root.murabbiCloud(Object.assign({}, payload, { session: session }));
    });
  }

  function offerSyncPassword(force) {
    if (!root.document) return;
    if (!force && root.__murabbiSyncAsked) return;
    root.__murabbiSyncAsked = true;
    showLinkBar(force === true);
  }

  function showLinkBar(focusNow) {
    const doc = root.document;
    if (!doc) return;
    const existing = doc.getElementById("murabbiLinkBar");
    if (existing) {
      if (focusNow) {
        const inp = doc.getElementById("murabbiLinkPass");
        if (inp) inp.focus();
      }
      return;
    }
    const app = root.APP;
    const currentUser = app && typeof app.getCurrentUser === "function" ? app.getCurrentUser() : null;
    const defaultLogin = (currentUser && currentUser.loginName) || "admin";
    const safeLogin = String(defaultLogin).split('"').join("&quot;");
    const bar = doc.createElement("div");
    bar.id = "murabbiLinkBar";
    bar.setAttribute("dir", "rtl");
    bar.setAttribute("style", "background:#ecfdf5;color:#064e3b;padding:10px 12px;font-size:12px;line-height:1.5;border-bottom:2px solid #10b981;position:relative;z-index:9000");
    bar.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">' +
      '<span style="font-weight:800">🔐 لتفعيل المزامنة بين المتصفحات، سجّل الدخول السحابي مرة واحدة:</span>' +
      '<button type="button" id="murabbiLinkClose" style="background:transparent;border:none;color:#065f46;font-weight:900;font-size:14px;cursor:pointer;padding:2px 6px">✕</button>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
      '<input id="murabbiLinkUser" type="text" autocomplete="username" value="' + safeLogin + '" placeholder="اسم الدخول (مثل admin)" style="flex:1;min-width:110px;border:1px solid #6ee7b7;border-radius:10px;padding:8px;color:#064e3b;background:#fff;font-weight:800" />' +
      '<input id="murabbiLinkPass" type="password" autocomplete="current-password" placeholder="كلمة المرور" style="flex:1;min-width:120px;border:1px solid #6ee7b7;border-radius:10px;padding:8px;color:#064e3b;background:#fff;font-weight:800" />' +
      '<button type="button" id="murabbiLinkGo" style="padding:8px 14px;border-radius:10px;background:#065f46;color:#fff;font-weight:800;border:none;cursor:pointer">ربط ومزامنة</button>' +
      '</div>' +
      '<div id="murabbiLinkMsg" style="margin-top:5px;font-size:11px;font-weight:700;color:#b45309"></div>';
    const header = doc.querySelector("header");
    if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling);
    else doc.body.insertBefore(bar, doc.body.firstChild);
    const closeBtn = doc.getElementById("murabbiLinkClose");
    if (closeBtn) closeBtn.onclick = function () { bar.remove(); };
    const go = doc.getElementById("murabbiLinkGo");
    const passEl = doc.getElementById("murabbiLinkPass");
    const userEl = doc.getElementById("murabbiLinkUser");
    const msgEl = doc.getElementById("murabbiLinkMsg");
    if (focusNow && passEl) passEl.focus();
    const runLink = function () {
      const loginName = ((userEl && userEl.value) || "").trim();
      const password = (passEl && passEl.value) || "";
      if (!loginName || !password) {
        if (msgEl) msgEl.textContent = "أدخل اسم الدخول وكلمة المرور";
        return;
      }
      if (!root.murabbiAuth || typeof root.murabbiAuth.login !== "function") {
        if (msgEl) msgEl.textContent = "محرك الدخول السحابي غير محمّل";
        return;
      }
      if (go) { go.disabled = true; go.textContent = "جاري الربط…"; }
      if (msgEl) msgEl.textContent = "";
      const users = (root.APP && root.APP.state && root.APP.state.users) || [];
      const localUser = users.find((u) => u && String(u.loginName || "").trim().toLowerCase() === loginName.toLowerCase()) || currentUser || null;
      const profile = localUser ? {
        id: localUser.id,
        name: localUser.name || loginName,
        role: localUser.role || "admin",
        scopeType: localUser.scopeType || "all",
        scopeValues: Array.isArray(localUser.scopeValues) ? localUser.scopeValues : [],
      } : { id: "u_admin", name: loginName, role: "admin", scopeType: "all", scopeValues: [] };
      root.murabbiAuth.login(loginName, password, profile).then((res) => {
        if (go) { go.disabled = false; go.textContent = "ربط ومزامنة"; }
        if (!res || !res.ok) {
          if (res && res.configured === false) {
            if (msgEl) msgEl.textContent = "⚠️ قاعدة البيانات السحابية (DATABASE_URL) غير مضبوطة في الخادم.";
          } else if (res && res.error === "sync_auth") {
            if (msgEl) msgEl.textContent = "⚠️ اسم الدخول أو كلمة المرور غير مطابقة للسحابة.";
          } else {
            if (msgEl) msgEl.textContent = "⚠️ تعذر الربط: " + ((res && res.error) || "خطأ غير معروف");
          }
          return;
        }
        if (root.APP && root.APP.state && res.actor && res.actor.id) {
          root.APP.state.currentUserId = res.actor.id;
          try {
            root.sessionStorage && root.sessionStorage.setItem("murabbi_session", res.actor.id);
            root.localStorage && root.localStorage.setItem("murabbi_session_actor", res.actor.id);
          } catch (error) {}
        }
        root.__murabbiSyncAsked = false;
        bar.remove();
        setBadge(true, "تم الربط · جاري المزامنة…");
        if (root.APP && typeof root.APP.toast === "function") root.APP.toast("✅ تم ربط المزامنة السحابية بنجاح");
        cloudCycle();
      }).catch((err) => {
        if (go) { go.disabled = false; go.textContent = "ربط ومزامنة"; }
        const detail = err && err.message ? " (" + String(err.message).slice(0, 90) + ")" : "";
        if (msgEl) msgEl.textContent = "⚠️ تعذر الاتصال بالخادم" + detail;
      });
    };
    if (go) go.onclick = runLink;
    if (passEl) passEl.onkeydown = function (e) { if (e && e.key === "Enter") runLink(); };
  }

  function setBadge(on, text) {
    root.__murabbiCloudOn = on;
    root.__murabbiCloudLabel = text;
    const badge = root.document && root.document.getElementById("syncStatusBadge");
    if (!badge) return;
    badge.textContent = text;
    badge.dataset.needAuth = text.indexOf("اضغط") === 0 ? "1" : "0";
    badge.style.cursor = "pointer";
    if (!badge.dataset.syncBound) {
      badge.dataset.syncBound = "1";
      badge.onclick = function () {
        bumpUserActivity();
        if (badge.dataset.needAuth === "1") offerSyncPassword(true);
        else {
          writeKnownRev(0);
          scheduleCloud(0, true);
        }
      };
    }
    badge.className = "inline-block text-[10px] px-2 py-1 rounded-lg " + (on ? "bg-emerald-500/25 text-emerald-100 border border-emerald-400/50" : "bg-amber-500/30 text-amber-50 border border-amber-200/40");
  }

  function userHolding() {
    const app = root.APP;
    const doc = root.document;
    if (!app || !doc) return false;
    if (app._lastInput && Date.now() - app._lastInput < 30000) return true;
    const el = doc.activeElement;
    const tag = el && el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (el && el.isContentEditable)) return true;
    if (root.NAV_GUARD && root.NAV_GUARD.isDirty) return true;
    const modal = doc.getElementById("modalContainer");
    if (modal && !modal.classList.contains("hidden")) return true;
    const guard = doc.getElementById("unsavedGuardModal");
    if (guard && !guard.classList.contains("hidden")) return true;
    const top = (app.viewStack || [])[app.viewStack.length - 1];
    if (top && (top.name === "inspection_form" || top.name === "care_form")) return true;
    return false;
  }

  let photoQuietAt = 0;

  function mergePhotosOnly(local, remote) {
    const remoteHives = remote && Array.isArray(remote.hives) ? remote.hives : [];
    (local.hives || []).forEach((hive) => {
      const other = remoteHives.find((item) => item.id === hive.id);
      if (!other || !Array.isArray(other.photos)) return;
      const previous = new Map((hive.photos || []).map((photo) => [photo.id, photo.dataUrl || ""]));
      hive.photos = mergeList(hive.photos, other.photos, {});
      const gone = new Set(((local.settings || {}).deletedRecords) || []);
      hive.photos = (hive.photos || []).filter((photo) => photo && !photo.deletedAt && !(photo.id && gone.has("photo:" + hive.id + ":" + photo.id)));
      (hive.photos || []).forEach((photo) => {
        if (!photo.dataUrl && previous.get(photo.id)) photo.dataUrl = previous.get(photo.id);
      });
    });
  }

  async function quietPhotos() {
    if (readCursor() != null) return;
    if (Date.now() - photoQuietAt < 8000) return;
    if (!root.murabbiCloud || !root.APP || !root.APP.state) return;
    photoQuietAt = Date.now();
    try {
      const pulled = await cloudCall({ action: "pull" });
      if (pulled && typeof pulled.serverNow === "number") root.__murabbiServerNow = Math.max(root.__murabbiServerNow || 0, pulled.serverNow);
      if (pulled && pulled.ok && pulled.state) mergePhotosOnly(root.APP.state, pulled.state);
      await syncPhotos();
    } catch (error) {
      noteLag("quiet-photos");
    }
  }

  function screenBusy() {
    const app = root.APP;
    const doc = root.document;
    if (!app || !doc) return false;
    const el = doc.activeElement;
    const tag = el && el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (el && el.isContentEditable)) return true;
    if (root.NAV_GUARD && root.NAV_GUARD.isDirty) return true;
    const modal = doc.getElementById("modalContainer");
    if (modal && !modal.classList.contains("hidden")) return true;
    const guard = doc.getElementById("unsavedGuardModal");
    if (guard && !guard.classList.contains("hidden")) return true;
    const top = (app.viewStack || [])[app.viewStack.length - 1];
    return Boolean(top && (top.name === "inspection_form" || top.name === "care_form"));
  }

  function showCloudChanges() {
    const app = root.APP;
    if (!app) return;
    if (typeof app.paintSmartBell === "function") {
      try { app.paintSmartBell(); } catch (error) { noteLag("bell"); }
    }
    if (screenBusy()) {
      const topBusy = (app.viewStack || [])[app.viewStack.length - 1];
      if (topBusy && (topBusy.name === "inspection_form" || topBusy.name === "care_form")) return;
    }
    if (app.settingsStack && app.settingsStack.length) return;
    if (typeof app.render !== "function") return;
    app._allowCloudPaint = true;
    try { app.render(); } catch (error) { noteLag("paint"); }
    app._allowCloudPaint = false;
  }

  function hiveCountOf(state) {
    return state && Array.isArray(state.hives) ? state.hives.length : 0;
  }

  function sameApiaryLabel(state) {
    return "نفس المنحل · " + hiveCountOf(state);
  }

  async function pullFull() {
    let pulled;
    try {
      pulled = await withTimeout(cloudCall({ action: "pull" }), 45000);
    } catch (error) {
      return { ok: false, error: "timeout" };
    }
    if (!pulled || !pulled.ok || !pulled.hivePages) return pulled;
    let state = pulled.state || {};
    const pages = pulled.hivePages;
    async function pullPage(page) {
      let last = null;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          last = await withTimeout(cloudCall({ action: "pull", page: page }), 45000);
        } catch (error) {
          last = null;
        }
        if (last && last.ok) return last;
        await new Promise((resolve) => root.setTimeout(resolve, 400 * (attempt + 1)));
      }
      return last;
    }
    const parts = new Array(pages);
    const pending = [];
    for (let page = 0; page < pages; page += 1) pending.push(page);
    let failed = false;
    const workers = Math.min(3, pending.length);
    await Promise.all(new Array(workers).fill(0).map(async () => {
      while (pending.length) {
        const page = pending.shift();
        const part = await pullPage(page);
        if (!part || !part.ok) {
          failed = true;
          continue;
        }
        parts[page] = part.state || {};
      }
    }));
    parts.forEach((part) => {
      if (part) state = mergeApiary(state, part, pulled.times || {});
    });
    pulled.state = state;
    pulled.partial = failed;
    return pulled;
  }

  function stateSig(state) {
    const slim = stripState(state || {});
    let text = "";
    try { text = JSON.stringify(slim); } catch (error) { text = ""; }
    if (text && text.length < 180000) return text;
    const settings = slim.settings || {};
    const bits = [(settings.deletedHiveIds || []).join(","), String((settings.deletedRecords || []).length), String((settings.deletedRecords || []).slice(-12).join(","))];
    (slim.hives || []).forEach((hive) => {
      if (!hive) return;
      const top = (hive.inspections || [])[0] || {};
      bits.push(hive.id, hive.code, String((hive.inspections || []).length), top.id || "", top.date || "", String(top.notes || "").slice(0, 40), String((hive.photos || []).length));
    });
    ["tasks", "messages", "expenses", "payments", "users", "notices"].forEach((name) => {
      (slim[name] || []).forEach((item) => {
        if (!item) return;
        bits.push(name, item.id || "", item.updatedAt || "", item.title || "", item.text || "", String(item.amount || ""));
      });
    });
    return bits.join("\u0001");
  }

  function tombSettings(settings) {
    settings = settings || {};
    const red = Array.isArray(settings.redKilledV58) ? settings.redKilledV58 : [];
    const ids = [];
    const seen = {};
    red.forEach((id) => {
      const key = String(id || "");
      if (!key || seen[key]) return;
      seen[key] = 1;
      ids.push(key);
    });
    const records = Array.isArray(settings.deletedRecords) ? settings.deletedRecords.map(String) : [];
    return {
      deletedHiveIds: ids,
      explicitKilledHiveIds: ids.slice(),
      redKilledV58: ids.slice(),
      deletedRecords: records.filter((key) => key.indexOf("hives:") !== 0 || ids.indexOf(key.slice(6)) >= 0),
      deletedUserIds: Array.isArray(settings.deletedUserIds) ? settings.deletedUserIds : [],
      purgedDemoV1: settings.purgedDemoV1 === true,
      hiveListHealedV56: true,
      hiveAmnestyV58: true,
    };
  }

  async function pushCall(payload) {
    let last = null;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        last = await withTimeout(cloudCall(payload), 20000);
      } catch (error) {
        last = { ok: false, error: "timeout" };
      }
      if (last && (last.ok || last.error === "sync_auth")) return last;
      if (last && last.error !== "conflict" && last.error !== "timeout") return last;
      await new Promise((resolve) => root.setTimeout(resolve, 350 * (attempt + 1)));
    }
    return last || { ok: false, error: "timeout" };
  }

  async function pushHiveSlice(list, settings) {
    const part = await pushCall({ action: "push", state: { hives: list, settings: tombSettings(settings) }, times: {}, ack: true });
    if (part && part.ok) return part;
    if (list.length > 1 && (!part || part.error !== "sync_auth")) {
      const mid = Math.ceil(list.length / 2);
      const left = await pushHiveSlice(list.slice(0, mid), settings);
      if (left && left.error === "sync_auth") return left;
      const right = await pushHiveSlice(list.slice(mid), settings);
      if (!left || !left.ok) return left;
      return right && right.ok ? right : right || left;
    }
    return part;
  }

  function timesForLists(state, times, names) {
    const out = {};
    names.forEach((name) => {
      (state[name] || []).forEach((item) => {
        if (!item || !item.id || !times) return;
        const key = "id:" + item.id;
        if (typeof times[key] === "number") out[key] = times[key];
      });
    });
    return out;
  }

  function hiveBrief(hive) {
    if (!hive) return "";
    const inspections = hive.inspections || [];
    const top = inspections[0] || {};
    return [
      hive.code || "", hive.status || "", hive.site || "", hive.apiary || "", hive.num || "",
      inspections.length, top.id || "", top.date || "", String(top.notes || "").slice(0, 80),
      (hive.photos || []).length, hive.score == null ? "" : hive.score, hive.type || "", hive.hiveCategory || "",
    ].join("\u0001");
  }

  function hivesToSend(localHives, remoteHives) {
    const remote = new Map();
    (remoteHives || []).forEach((hive) => {
      if (hive && hive.id) remote.set(String(hive.id), hive);
    });
    return (localHives || []).filter((hive) => {
      if (!hive || !hive.id) return false;
      const other = remote.get(String(hive.id));
      if (!other) return true;
      return hiveBrief(hive) !== hiveBrief(other);
    }).sort((a, b) => {
      const left = /^h_(\d{10,16})$/.exec(String(a.id || ""));
      const right = /^h_(\d{10,16})$/.exec(String(b.id || ""));
      return (right ? Number(right[1]) : 0) - (left ? Number(left[1]) : 0);
    });
  }

  function usersDiffer(localUsers, remoteUsers) {
    const remote = new Map();
    (remoteUsers || []).forEach((user) => {
      if (user && user.id) remote.set(String(user.id), user);
    });
    return (localUsers || []).some((user) => {
      if (!user || !user.id) return false;
      const other = remote.get(String(user.id));
      if (!other) return true;
      return String(user.passwordHash || "") !== String(other.passwordHash || "")
        || String(user.loginName || "") !== String(other.loginName || "")
        || String(user.name || "") !== String(other.name || "")
        || String(user.role || "") !== String(other.role || "")
        || String(user.accessUpdatedAt || "") !== String(other.accessUpdatedAt || "")
        || JSON.stringify(user.access || null) !== JSON.stringify(other.access || null);
    });
  }

  function tombsDiffer(localSettings, remoteSettings) {
    const remote = new Set([].concat((remoteSettings && remoteSettings.deletedHiveIds) || [], (remoteSettings && remoteSettings.deletedRecords) || []).map(String));
    return [].concat((localSettings && localSettings.deletedHiveIds) || [], (localSettings && localSettings.deletedRecords) || []).some((id) => id && !remote.has(String(id)));
  }

  function lightShell(slim) {
    const skip = { hives: 1, activity: 1, i18nOverrides: 1, inspectionDrafts: 1, backupLog: 1, syncQueue: 1, aiSuggestions: 1, syncOps: 1 };
    const shell = { hives: [] };
    Object.keys(slim || {}).forEach((key) => {
      if (skip[key]) return;
      let size = 0;
      try { size = JSON.stringify(slim[key]).length; } catch (error) { return; }
      if (size > 160000) return;
      shell[key] = slim[key];
    });
    return shell;
  }

  async function pushCatalog(state, remoteHives) {
    const baseSettings = (state && state.settings) || {};
    const settings = Object.assign({}, baseSettings, tombSettings(baseSettings));
    delete settings.syncOps;
    const killed = {};
    (settings.redKilledV58 || []).forEach((id) => { killed[String(id)] = 1; });
    const hives = ((state && state.hives) || []).filter((hive) => hive && hive.id && !killed[String(hive.id)]);
    const manifest = { hiveIds: hives.map((hive) => String(hive.id)), redIds: (settings.redKilledV58 || []).slice() };
    const shell = lightShell(stripState(state));
    shell.settings = settings;
    shell.hives = [];
    delete shell.syncOps;
    let result = await pushCall({ action: "push", state: shell, manifest: manifest, ack: true });
    if (!result || !result.ok) return result;
    const wanted = {};
    const queue = [];
    const remember = (hive) => {
      if (!hive || !hive.id || killed[String(hive.id)] || wanted[String(hive.id)]) return;
      wanted[String(hive.id)] = 1;
      queue.push(hive);
    };
    if (remoteHives == null) hives.forEach(remember);
    else {
      hivesToSend(hives, remoteHives).forEach(remember);
      const remoteIds = {};
      (remoteHives || []).forEach((hive) => { if (hive && hive.id) remoteIds[String(hive.id)] = 1; });
      hives.forEach((hive) => { if (!remoteIds[String(hive.id)]) remember(hive); });
    }
    (result.need || []).forEach((id) => {
      const hive = hives.find((item) => String(item.id) === String(id));
      if (hive) remember(hive);
    });
    for (let i = 0; i < queue.length; i += 8) {
      const slice = queue.slice(i, i + 8).map((hive) => stripMedia(hive));
      setBadge(true, "رفع الخلايا · " + Math.min(i + slice.length, queue.length) + "/" + queue.length);
      result = await pushCall({ action: "push", state: { settings: settings, hives: slice }, manifest: manifest, ack: true });
      if (!result || !result.ok) return result;
    }
    return result || { ok: true, pending: 0 };
  }

  function applyCloudState(app, merged) {
    app.state = merged;
    app._listsSorted = false;
    if (app.state) {
      app.state.settings = app.state.settings || {};
      app.state.settings.localSavedAt = Date.now();
    }
    if (typeof root.murabbiNormalizeState === "function") root.murabbiNormalizeState(app.state);
    const save = app.saveState;
    app._cloudWrite = true;
    let saved = true;
    try { saved = save.call(app) !== false; } catch (error) { noteLag("save"); saved = false; }
    app._cloudWrite = false;
    return saved;
  }

  function withTimeout(promise, ms) {
    return new Promise((resolve, reject) => {
      const timer = root.setTimeout(() => reject(new Error("timeout")), ms);
      Promise.resolve(promise).then((value) => {
        root.clearTimeout(timer);
        resolve(value);
      }, (error) => {
        root.clearTimeout(timer);
        reject(error);
      });
    });
  }

  function floodGet(kind) {
    try {
      return (root.localStorage && root.localStorage.getItem("murabbi_flood_" + kind)) || "";
    } catch (error) {
      return "";
    }
  }

  function floodSet(kind, value) {
    try {
      if (root.localStorage) root.localStorage.setItem("murabbi_flood_" + kind, value);
    } catch (error) {
      noteLag("flood");
    }
  }

  function ensureHoldBar() {
    const doc = root.document;
    if (!doc) return null;
    const existing = doc.getElementById("murabbiHoldBar");
    if (existing) return existing;
    const bar = doc.createElement("div");
    bar.id = "murabbiHoldBar";
    bar.setAttribute("style", "background:#fff7ed;color:#7c2d12;padding:8px 12px;font-size:12px;line-height:1.55;border-bottom:1px solid #fdba74");
    bar.addEventListener("click", (event) => {
      const act = event.target && event.target.getAttribute && event.target.getAttribute("data-act");
      if (!act) return;
      if (act === "push") floodSet("push", "yes");
      if (act === "keep") floodSet("push", "no");
      if (act === "pull") floodSet("pull", "yes");
      if (act === "stay") floodSet("pull", "no");
      root.__murabbiForcePush = act === "push" || act === "pull";
      paintHoldBar();
      scheduleCloud();
    });
    const header = doc.querySelector("header");
    const link = doc.getElementById("murabbiLinkBar");
    const anchor = link || header;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    else doc.body.insertBefore(bar, doc.body.firstChild);
    return bar;
  }

  function paintHoldBar() {
    const doc = root.document;
    if (!doc) return;
    const pushN = root.__murabbiHoldPush || 0;
    const pullN = root.__murabbiHoldPull || 0;
    const pushChoice = floodGet("push");
    const pullChoice = floodGet("pull");
    let html = "";
    if (pushN && pushChoice !== "yes") {
      html += pushChoice === "no"
        ? '<div>بقيت <b>' + pushN + '</b> خلية على هذا الجهاز ولم تُرفع. <button type="button" data-act="push" style="margin:0 4px;padding:4px 8px;border-radius:8px;background:#9a3412;color:#fff;font-weight:800">ارفعها للكل</button></div>'
        : '<div>هذا الجهاز فيه <b>' + pushN + '</b> خلية غير موجودة في السحابة. لن أرفعها حتى لا تنتقل لكل الجوالات. <button type="button" data-act="push" style="margin:0 4px;padding:4px 8px;border-radius:8px;background:#9a3412;color:#fff;font-weight:800">ارفعها للكل</button><button type="button" data-act="keep" style="margin:0 4px;padding:4px 8px;border-radius:8px;background:#fff;color:#9a3412;border:1px solid #fdba74;font-weight:800">ابقها هنا</button></div>';
    }
    if (pullN && pullChoice !== "yes") {
      html += pullChoice === "no"
        ? '<div>السحابة أكبر ولم تُنزَّل (<b>' + pullN + '</b>). <button type="button" data-act="pull" style="margin:0 4px;padding:4px 8px;border-radius:8px;background:#9a3412;color:#fff;font-weight:800">نزّلها هنا</button></div>'
        : '<div>السحابة فيها <b>' + pullN + '</b> خلية ليست على هذا الجهاز. لن أنزلها حتى لا تمتلئ الشاشة بخلايا قديمة. <button type="button" data-act="pull" style="margin:0 4px;padding:4px 8px;border-radius:8px;background:#9a3412;color:#fff;font-weight:800">نزّلها هنا</button><button type="button" data-act="stay" style="margin:0 4px;padding:4px 8px;border-radius:8px;background:#fff;color:#9a3412;border:1px solid #fdba74;font-weight:800">ابق جهازي</button></div>';
    }
    if (!html) {
      const old = doc.getElementById("murabbiHoldBar");
      if (old) old.remove();
      return;
    }
    const bar = ensureHoldBar();
    if (bar && bar.innerHTML !== html) bar.innerHTML = html;
  }

  function editingForm() {
    const app = root.APP;
    if (!app) return false;
    const top = (app.viewStack || [])[app.viewStack.length - 1];
    if (top && (top.name === "inspection_form" || top.name === "care_form")) return true;
    return Boolean(root.NAV_GUARD && root.NAV_GUARD.isDirty);
  }

  function remoteForMerge(remoteState) {
    root.__murabbiHoldPull = 0;
    root.__murabbiHoldPush = 0;
    return remoteState || {};
  }

  function choosePushHives(state) {
    root.__murabbiHoldPush = 0;
    root.__murabbiHoldPull = 0;
    return (state && state.hives) || [];
  }

  function apiaryGap(state, pulled) {
    const local = ((state && state.hives) || []).map((hive) => (hive && hive.id ? String(hive.id) : "")).filter(Boolean);
    const ids = pulled && Array.isArray(pulled.hiveIds) ? pulled.hiveIds.map(String).filter(Boolean) : null;
    if (ids) {
      const have = new Set(local);
      const remote = new Set(ids);
      let missing = 0;
      let extra = 0;
      ids.forEach((id) => { if (!have.has(id)) missing += 1; });
      local.forEach((id) => { if (!remote.has(id)) extra += 1; });
      return { known: true, missing: missing, extra: extra, local: local.length };
    }
    if (pulled && typeof pulled.hiveCount === "number") {
      return {
        known: true,
        missing: Math.max(0, pulled.hiveCount - local.length),
        extra: Math.max(0, local.length - pulled.hiveCount),
        local: local.length,
      };
    }
    return { known: false, missing: 0, extra: 0, local: local.length };
  }

  function syncLabel(state, pulled) {
    const count = hiveCountOf(state);
    const gap = apiaryGap(state, pulled);
    if (gap.known && (gap.missing || gap.extra)) {
      const cloud = gap.local - gap.extra + gap.missing;
      return "هنا " + gap.local + " · السحابة " + cloud;
    }
    return "نفس المنحل · " + count;
  }

  function sameIdSet(left, right) {
    const a = (left || []).map(String).filter(Boolean).sort();
    const b = (right || []).map(String).filter(Boolean).sort();
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
    return true;
  }

  function stampRemoteReds(pulled) {
    if (!pulled || !Array.isArray(pulled.redIds)) return;
    pulled.state = pulled.state || {};
    const settings = pulled.state.settings || {};
    pulled.state.settings = settings;
    const seen = {};
    const red = [];
    [].concat(settings.redKilledV58 || [], pulled.redIds).forEach((id) => {
      const key = String(id || "");
      if (!key || seen[key]) return;
      seen[key] = 1;
      red.push(key);
    });
    settings.redKilledV58 = red;
    settings.deletedHiveIds = red.slice();
    settings.explicitKilledHiveIds = red.slice();
    settings.hiveAmnestyV58 = true;
    settings.hiveListHealedV56 = true;
  }

  function slimOps(state) {
    if (!state || !Array.isArray(state.syncOps) || state.syncOps.length <= 40) return false;
    state.syncOps = state.syncOps.filter((op) => op && op.kind === "del" && op.red === true).slice(-40);
    return true;
  }

  const OP_LISTS = ["tasks", "messages", "expenses", "payments", "notices", "users", "queens", "harvests", "extractions", "inventoryMoves", "sales", "relocationEvents", "careLogs", "partners"];
  const DEMO_HIVE = { h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1 };

  function freshOpId() {
    return "op_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function opSig(value) {
    try { return JSON.stringify(stripMedia(value)); } catch (error) { return ""; }
  }

  function hiveShell(hive) {
    const copy = {};
    Object.keys(hive || {}).forEach((key) => {
      if (key === "inspections" || key === "photos" || key === "transfers") return;
      copy[key] = hive[key];
    });
    return stripMedia(copy);
  }

  function latestOpAt(state, key) {
    const ops = (state && state.syncOps) || [];
    let at = 0;
    for (let i = 0; i < ops.length; i += 1) {
      if (ops[i] && ops[i].key === key && (ops[i].at || 0) > at) at = ops[i].at;
    }
    return at;
  }

  function confirmedDelSeq(state, entityId) {
    const map = state && state.confirmedHiveDels;
    return map ? Number(map[entityId]) || 0 : 0;
  }

  function noteConfirmedDel(state, entityId, seq) {
    if (!state || !entityId) return;
    if (!state.confirmedHiveDels || typeof state.confirmedHiveDels !== "object") state.confirmedHiveDels = {};
    const prev = Number(state.confirmedHiveDels[entityId]) || 0;
    const next = Number(seq) || 0;
    if (!prev || next >= prev) state.confirmedHiveDels[entityId] = next || prev || 1;
  }

  const ENTITY_TO_LIST = {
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
    user: "users",
    partner: "partners",
    messageTemplate: "messageTemplates",
    taskTemplate: "taskTemplates",
    activity: "activity",
    conflict: "conflicts",
    device: "devices",
  };

  function entityListName(entity) {
    if (ENTITY_TO_LIST[entity]) return ENTITY_TO_LIST[entity];
    return LISTS.indexOf(entity) >= 0 ? entity : "";
  }

  function applyOneOp(state, op) {
    if (!state || !op) return;
    if (op.redacted) return;
    state.settings = state.settings || {};
    const entity = String(op.entity || "");
    const entityId = String(op.entityId || "");
    if (!entity || !entityId) return;
    if (op.kind === "restore" && entity === "hive") {
      if (state.confirmedHiveDels) delete state.confirmedHiveDels[entityId];
      ["redKilledV58", "deletedHiveIds", "explicitKilledHiveIds"].forEach((key) => {
        state.settings[key] = (state.settings[key] || []).filter((id) => String(id) !== entityId);
      });
    }
    const prior = latestOpAt(state, op.key || entity + ":" + entityId);
    const older = (op.at || 0) && prior && op.at < prior;
    if (op.kind === "del") {
      if (older) return;
      if (entity === "hive") {
        if (op.red !== true) return;
        noteConfirmedDel(state, entityId, op.seq || 0);
        const red = Array.isArray(state.settings.redKilledV58) ? state.settings.redKilledV58.slice() : [];
        if (red.indexOf(entityId) < 0) red.push(entityId);
        state.settings.redKilledV58 = red;
        state.settings.deletedHiveIds = red.slice();
        state.settings.explicitKilledHiveIds = red.slice();
        state.hives = (state.hives || []).filter((hive) => !hive || String(hive.id) !== entityId);
        return;
      }
      const bucket = entity === "inspection" ? "inspections" : entity === "photo" ? "photos" : entity === "transfer" ? "transfers" : "";
      if (bucket) {
        const hive = (state.hives || []).find((item) => item && String(item.id) === String(op.hiveId || ""));
        if (hive && Array.isArray(hive[bucket])) hive[bucket] = hive[bucket].filter((item) => !item || String(item.id) !== entityId);
        return;
      }
      const listKey = entityListName(entity);
      if (listKey && Array.isArray(state[listKey])) {
        state[listKey] = state[listKey].filter((item) => !item || String(item.id) !== entityId);
      }
      return;
    }
    if (older) return;
    const body = op.body && typeof op.body === "object" ? op.body : {};
    if (entity === "hive") {
      if (confirmedDelSeq(state, entityId) || (state.settings.redKilledV58 || []).map(String).indexOf(entityId) >= 0) return;
      state.hives = state.hives || [];
      let hive = state.hives.find((item) => item && String(item.id) === entityId);
      if (!hive) {
        hive = Object.assign({ inspections: [], photos: [], transfers: [] }, body, { id: entityId });
        projectHiveLight(hive);
        state.hives.push(hive);
        return;
      }
      Object.keys(body).forEach((key) => {
        if (key === "inspections" || key === "photos" || key === "transfers") {
          if (op.hydrate && Array.isArray(body[key])) {
            hive[key] = mergeList(hive[key], body[key], {});
          }
          return;
        }
        hive[key] = body[key];
      });
      if (op.hydrate) projectHiveLight(hive);
      return;
    }
    const bucket = entity === "inspection" ? "inspections" : entity === "photo" ? "photos" : entity === "transfer" ? "transfers" : "";
    if (bucket) {
      const hiveId = String(op.hiveId || "");
      if ((state.settings.redKilledV58 || []).map(String).indexOf(hiveId) >= 0) return;
      state.hives = state.hives || [];
      let hive = state.hives.find((item) => item && String(item.id) === hiveId);
      if (!hive) {
        hive = { id: hiveId, inspections: [], photos: [], transfers: [] };
        state.hives.push(hive);
      }
      hive[bucket] = Array.isArray(hive[bucket]) ? hive[bucket] : [];
      const index = hive[bucket].findIndex((item) => item && String(item.id) === entityId);
      const next = Object.assign({}, body, { id: entityId });
      if (index < 0) hive[bucket].unshift(next);
      else hive[bucket][index] = Object.assign({}, hive[bucket][index], next);
      if (bucket === "inspections") projectHiveLight(hive, next);
      return;
    }
    const listKey = entityListName(entity);
    if (!listKey) return;
    state[listKey] = Array.isArray(state[listKey]) ? state[listKey] : [];
    const index = state[listKey].findIndex((item) => item && String(item.id) === entityId);
    const next = Object.assign({}, body, { id: entityId });
    if (index < 0) state[listKey].push(next);
    else if (listKey === "users") state[listKey][index] = mergeUserRecords(state[listKey][index], next);
    else state[listKey][index] = Object.assign({}, state[listKey][index], next);
  }

  function applySyncOps(state, incoming) {
    if (!state) return false;
    const seen = {};
    (state.syncOps || []).forEach((op) => { if (op && op.id) seen[op.id] = 1; });
    let changed = false;
    (incoming || []).forEach((op) => {
      if (!op || !op.id || seen[op.id]) return;
      seen[op.id] = 1;
      state.syncOps = state.syncOps || [];
      state.syncOps.push(Object.assign({}, op, { acked: true }));
      applyOneOp(state, op);
      changed = true;
    });
    if (state.syncOps && state.syncOps.length > 4000) state.syncOps = state.syncOps.slice(state.syncOps.length - 4000);
    return changed;
  }

  function adoptRemoteCatalog(local, remote) {
    if (!local || !remote) return false;
    let changed = applySyncOps(local, remote.syncOps || []);
    local.settings = local.settings || {};
    const remoteSettings = remote.settings || {};
    const localRed = (local.settings.redKilledV58 || []).map(String);
    const remoteRed = (remoteSettings.redKilledV58 || []).map(String);
    remoteRed.forEach((id) => {
      if (localRed.indexOf(id) >= 0) return;
      applyOneOp(local, { id: "red_" + id, key: "del:hive:" + id, at: Date.now(), kind: "del", entity: "hive", entityId: id, red: true });
      changed = true;
    });
    const blocked = {};
    (local.settings.redKilledV58 || []).forEach((id) => { blocked[String(id)] = 1; });
    const demo = local.settings.purgedDemoV1 === true || remoteSettings.purgedDemoV1 === true;
    if (remoteSettings.purgedDemoV1 === true) local.settings.purgedDemoV1 = true;
    const remoteRecords = (remoteSettings.deletedRecords || []).map(String).filter(Boolean);
    if (remoteRecords.length) {
      const haveRecords = {};
      const kept = [];
      ((local.settings.deletedRecords || []).concat(remoteRecords)).forEach((key) => {
        const text = String(key || "");
        if (!text || haveRecords[text]) return;
        haveRecords[text] = 1;
        kept.push(text);
      });
      const beforeRecords = ((local.settings.deletedRecords || []).map(String)).join("\u0001");
      if (beforeRecords !== kept.join("\u0001")) {
        local.settings.deletedRecords = kept;
        changed = true;
      }
      applyTombstones(local, kept, (local.settings.redKilledV58 || local.settings.deletedHiveIds || []).map(String));
    }
    const have = {};
    (local.hives || []).forEach((hive) => { if (hive && hive.id) have[String(hive.id)] = 1; });
    (remote.hives || []).forEach((hive) => {
      if (!hive || !hive.id) return;
      const id = String(hive.id);
      if (have[id] || blocked[id]) return;
      if (demo && DEMO_HIVE[id]) return;
      local.hives = local.hives || [];
      local.hives.push(hive);
      have[id] = 1;
      changed = true;
    });
    OP_LISTS.forEach((name) => {
      const seen = {};
      (local[name] || []).forEach((item) => { if (item && item.id) seen[String(item.id)] = 1; });
      (remote[name] || []).forEach((item) => {
        if (!item || !item.id || seen[String(item.id)]) return;
        local[name] = local[name] || [];
        local[name].push(item);
        seen[String(item.id)] = 1;
        changed = true;
      });
    });
    return changed;
  }

  function recordOps(app) {
    if (!app || !app.state || app._cloudWrite) return;
    const state = app.state;
    state.settings = state.settings || {};
    slimOps(state);
    const ops = Array.isArray(state.syncOps) ? state.syncOps : [];
    state.syncOps = ops;
    const known = {};
    ops.forEach((op) => { if (op && op.key) known[op.key] = 1; });
    const alive = {};
    (state.hives || []).forEach((hive) => { if (hive && hive.id) alive[String(hive.id)] = 1; });
    (state.settings.redKilledV58 || []).forEach((id) => {
      const keyId = String(id || "");
      if (!keyId || alive[keyId]) return;
      const key = "del:hive:" + keyId;
      if (known[key]) return;
      ops.push({ id: freshOpId(), at: Date.now(), kind: "del", entity: "hive", entityId: keyId, hiveId: "", key: key, sig: "1", red: true });
      known[key] = 1;
    });
    if (ops.length > 80) state.syncOps = ops.slice(-80);
  }

  async function baselineCycle() {
    if (!root.murabbiCloud || !root.APP || !root.APP.state) return;
    if (root.navigator && root.navigator.onLine === false) {
      setBadge(false, "بلا شبكة");
      return;
    }
    let changed = false;
    try {
      if (slimOps(root.APP.state)) {
        root.APP._cloudWrite = true;
        try { root.APP.saveState(); } catch (error) { noteLag("ops"); }
        root.APP._cloudWrite = false;
      }
      setBadge(true, "أقرأ السحابة…");
      let pulled = null;
      let pullFailed = false;
      try {
        pulled = await withTimeout(pullFull(), 120000);
      } catch (error) {
        pullFailed = true;
      }
      if (pulled && typeof pulled.serverNow === "number") root.__murabbiServerNow = Math.max(root.__murabbiServerNow || 0, pulled.serverNow);
      if (pulled && pulled.error === "sync_auth") {
        setBadge(false, "اضغط للمزامنة");
        offerSyncPassword(false);
        return;
      }
      if (pulled && pulled.configured === false) {
        setBadge(false, "قاعدة مشتركة غير مضبوطة");
        return;
      }
      if (!pulled || !pulled.ok) pullFailed = true;
      const times = Object.assign({}, readTimes(), (pulled && pulled.times) || {});
      let remoteHives = null;
      if (!pullFailed && pulled) {
        stampRemoteReds(pulled);
        remoteHives = (pulled.state && pulled.state.hives) || [];
        root.__murabbiKnownHiveIds = remoteHives;
        if (!editingForm() && pulled.state) {
          const before = stateSig(root.APP.state);
          if (adoptRemoteCatalog(root.APP.state, remoteForMerge(pulled.state)) || stateSig(root.APP.state) !== before) {
            applyCloudState(root.APP, root.APP.state);
            changed = true;
          }
        }
      }
      const state = root.APP.state;
      const revAtPush = root.APP._localRev;
      const localReds = ((state.settings || {}).redKilledV58 || []).map(String).filter(Boolean);
      const remoteReds = (!pullFailed && pulled && pulled.redIds) || [];
      const gapNow = !pullFailed ? apiaryGap(state, pulled) : null;
      const changedHives = !pullFailed && remoteHives ? hivesToSend(state.hives || [], remoteHives) : [];
      const remoteState = !pullFailed && pulled && pulled.state ? pulled.state : null;
      const accountDrift = !pullFailed && (!remoteState || usersDiffer(state.users, remoteState.users) || tombsDiffer(state.settings, remoteState.settings));
      const redsDiffer = !pullFailed && !sameIdSet(localReds, remoteReds);
      const mustPush = pullFailed
        ? revAtPush !== root.APP._pushedRev
        : Boolean((gapNow && gapNow.extra) || redsDiffer || changedHives.length || accountDrift || revAtPush !== root.APP._pushedRev);
      if (!mustPush && pullFailed) {
        setBadge(false, "تعذر السحابة");
        scheduleCloud();
        return;
      }
      if (!mustPush) {
        if (pulled && pulled.partial) scheduleCloud();
        noteBaseline(pulled);
        setBadge(true, syncLabel(state, pulled));
      } else {
        let pushed = null;
        try {
          pushed = await pushCatalog(state, pullFailed ? null : remoteHives);
        } catch (error) {
          pushed = { ok: false, error: "timeout" };
        }
        if (pushed && pushed.ok) {
          root.__murabbiPushTries = 0;
          if (root.APP._localRev === revAtPush) root.APP._pushedRev = revAtPush;
          else scheduleCloud();
          let again = null;
          try { again = await pullFull(); } catch (error) { again = null; }
          if (again && typeof again.serverNow === "number") root.__murabbiServerNow = Math.max(root.__murabbiServerNow || 0, again.serverNow);
          if (again && again.error === "sync_auth") {
            setBadge(false, "اضغط للمزامنة");
            offerSyncPassword(false);
          } else if (again && again.ok) {
            stampRemoteReds(again);
            root.__murabbiKnownHiveIds = (again.state && again.state.hives) || [];
            writeTimes(Object.assign({}, times, again.times || {}));
            if (!editingForm() && again.state) {
              const beforeFinal = stateSig(root.APP.state);
              if (adoptRemoteCatalog(root.APP.state, remoteForMerge(again.state)) || stateSig(root.APP.state) !== beforeFinal) {
                applyCloudState(root.APP, root.APP.state);
                changed = true;
              }
            }
            const finalGap = apiaryGap(root.APP.state, again);
            const finalReds = ((root.APP.state.settings || {}).redKilledV58 || []).map(String);
            if ((finalGap.known && (finalGap.missing || finalGap.extra)) || !sameIdSet(finalReds, again.redIds || []) || again.partial) scheduleCloud();
            else noteBaseline(again);
            setBadge(true, syncLabel(root.APP.state, again));
          } else {
            setBadge(false, "أعيد الربط…");
            scheduleCloud();
          }
        } else if (pushed && pushed.error === "sync_auth") {
          setBadge(false, "اضغط للمزامنة");
          offerSyncPassword(false);
        } else {
          root.__murabbiPushTries = (root.__murabbiPushTries || 0) + 1;
          if ((root.__murabbiPushTries || 0) < 6) scheduleCloud();
          setBadge(false, "أعيد الرفع…");
        }
      }
    } catch (error) {
      setBadge(false, "بلا شبكة");
    } finally {
      if (root.APP) root.APP._cloudWrite = false;
      if (root.APP) hydrateAudio(root.APP).catch(() => noteLag("audio-local"));
    }
    if (changed && root.APP && typeof root.APP.refreshSmartNotices === "function") {
      try { root.APP.refreshSmartNotices(); } catch (error) { noteLag("notices"); }
    }
    if (changed) showCloudChanges();
    const now = Date.now();
    if (now - lastMediaSync > 45000) {
      lastMediaSync = now;
      syncPhotos().catch(() => noteLag("photos"));
      syncAudio().catch(() => noteLag("audio"));
    }
  }

  function photoNeedsUpload(photo) {
    return Boolean(photo && photo.dataUrl && String(photo.dataUrl).indexOf("data:image/") === 0 && !photo.cloud);
  }

  function photoNeedsDownload(photo) {
    return Boolean(photo && photo.cloud && !photo.dataUrl && (photo.mediaId || photo.id));
  }

  function mediaDb() {
    return new Promise((resolve, reject) => {
      if (!root.indexedDB) {
        reject(new Error("no-idb"));
        return;
      }
      const request = root.indexedDB.open("murabbi-media", 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains("photos")) request.result.createObjectStore("photos");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function mediaRead(id) {
    return mediaDb().then((db) => new Promise((resolve) => {
      const request = db.transaction("photos", "readonly").objectStore("photos").get(id);
      request.onsuccess = () => resolve(request.result || "");
      request.onerror = () => resolve("");
    })).catch(() => "");
  }

  function mediaWrite(id, dataUrl) {
    return mediaDb().then((db) => new Promise((resolve) => {
      const tx = db.transaction("photos", "readwrite");
      tx.objectStore("photos").put(dataUrl, id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    })).catch(() => false);
  }

  let photoSyncing = false;
  let audioSyncing = false;

  function audioClips(app) {
    const clips = [];
    ((app && app.state && app.state.hives) || []).forEach((hive) => (hive.inspections || []).forEach((item) => clips.push(item)));
    ((app && app.state && app.state.messages) || []).forEach((item) => clips.push(item));
    return clips;
  }

  async function runPool(items, worker) {
    const queue = items.slice();
    const size = Math.min(3, queue.length);
    const runners = [];
    for (let n = 0; n < size; n += 1) {
      runners.push((async () => {
        while (queue.length) {
          const item = queue.shift();
          try {
            await worker(item);
          } catch (error) {
            noteLag("media");
          }
        }
      })());
    }
    if (runners.length) await Promise.all(runners);
  }

  async function syncPhotos() {
    const app = root.APP;
    if (!app || !app.state || !root.murabbiCloud || photoSyncing) return { up: 0, down: 0 };
    photoSyncing = true;
    try {
      const photos = [];
      (app.state.hives || []).forEach((hive) => (hive.photos || []).forEach((photo) => photos.push(photo)));
      let changed = false;
      let up = 0;
      let down = 0;
      await runPool(photos, async (photo) => {
        const index = photos.indexOf(photo);
        if (photo.dataUrl && !photo.mediaId) {
          photo.mediaId = "media_" + (photo.id || ("ph" + index));
          changed = true;
        }
        if (!photo.dataUrl && photo.mediaId) {
          const local = await mediaRead(photo.mediaId);
          if (local) photo.dataUrl = local;
        }
        if (photoNeedsUpload(photo)) {
          const put = await cloudCall({ action: "putMedia", id: photo.mediaId, dataUrl: photo.dataUrl });
          if (put && put.ok) {
            photo.cloud = true;
            changed = true;
            up += 1;
          }
        } else if (photoNeedsDownload(photo)) {
          const id = photo.mediaId || photo.id;
          const got = await cloudCall({ action: "getMedia", id });
          if (got && got.ok && got.dataUrl) {
            photo.dataUrl = got.dataUrl;
            if (!photo.mediaId) photo.mediaId = id;
            await mediaWrite(photo.mediaId, got.dataUrl);
            down += 1;
            changed = true;
            if (typeof app.paintPhoto === "function") app.paintPhoto(photo.id);
          }
        }
      });
      if (changed) {
        try { app.saveState(); } catch (error) { noteLag("photo-save"); }
      }
      if (down && typeof app.refreshHivePhotoGrid === "function") app.refreshHivePhotoGrid();
      else if (typeof app.paintPendingPhotos === "function") app.paintPendingPhotos();
      return { up, down };
    } finally {
      photoSyncing = false;
    }
  }

  async function hydrateAudio(app) {
    if (!app || !app.state) return false;
    let changed = false;
    const clips = audioClips(app);
    for (let i = 0; i < clips.length; i += 1) {
      const clip = clips[i];
      if (clip.audioDataUrl || !clip.audioId) continue;
      const data = await mediaRead(clip.audioId);
      if (data) {
        clip.audioDataUrl = data;
        changed = true;
      }
    }
    return changed;
  }

  async function syncAudio() {
    const app = root.APP;
    if (!app || !app.state || !root.murabbiCloud || audioSyncing) return { up: 0, down: 0 };
    audioSyncing = true;
    try {
      const clips = audioClips(app);
      let changed = false;
      let up = 0;
      let down = 0;
      await runPool(clips, async (clip) => {
        const index = clips.indexOf(clip);
        if (clip.audioDataUrl && !clip.audioId) {
          clip.audioId = "aud_" + (clip.id || ("c" + index));
          changed = true;
        }
        if (clip.audioDataUrl && clip.audioId) {
          await mediaWrite(clip.audioId, clip.audioDataUrl);
        } else if (!clip.audioDataUrl && clip.audioId) {
          const local = await mediaRead(clip.audioId);
          if (local) {
            clip.audioDataUrl = local;
            changed = true;
          }
        }
        if (clip.audioDataUrl && !clip.audioCloud && clip.audioId) {
          const put = await cloudCall({ action: "putMedia", id: clip.audioId, dataUrl: clip.audioDataUrl });
          if (put && put.ok) {
            clip.audioCloud = true;
            changed = true;
            up += 1;
          }
        } else if (clip.audioCloud && !clip.audioDataUrl && clip.audioId) {
          const got = await cloudCall({ action: "getMedia", id: clip.audioId });
          if (got && got.ok && got.dataUrl) {
            clip.audioDataUrl = got.dataUrl;
            await mediaWrite(clip.audioId, got.dataUrl);
            changed = true;
            down += 1;
          }
        }
      });
      if (changed) {
        try { app.saveState(); } catch (error) { noteLag("audio-save"); }
      }
      return { up, down };
    } finally {
      audioSyncing = false;
    }
  }

  const CURSOR_KEY = "murabbi_sync_cursor_v62";
  const ACK_KEY = "murabbi_op_ack_v62";
  let headsReady = false;
  let tabChannel = null;

  function cursorStorageKey() {
    return "murabbi_cursor:main:" + (activeActor() || "none") + ":" + deviceId();
  }

  function ackStorageKey() {
    return "murabbi_ack:main:" + (activeActor() || "none") + ":" + deviceId();
  }

  function readCursor() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(cursorStorageKey());
      if (raw == null || raw === "") return null;
      const value = Number(raw);
      return Number.isFinite(value) && value >= 0 ? value : null;
    } catch (error) {
      return null;
    }
  }

  function writeCursor(value) {
    try {
      if (root.localStorage) root.localStorage.setItem(cursorStorageKey(), String(value || 0));
    } catch (error) {
      noteLag("cursor");
    }
  }

  let lastUserActiveAt = Date.now();
  let forceNextSync = false;

  function bumpUserActivity() {
    lastUserActiveAt = Date.now();
  }

  function revStorageKey() {
    return "murabbi_rev:main:" + (activeActor() || "none") + ":" + deviceId();
  }

  function readKnownRev() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(revStorageKey());
      const value = Number(raw);
      return Number.isFinite(value) && value > 0 ? value : 0;
    } catch (error) {
      return 0;
    }
  }

  function writeKnownRev(value) {
    try {
      if (!root.localStorage) return;
      const num = Number(value) || 0;
      if (num > 0) root.localStorage.setItem(revStorageKey(), String(num));
      else root.localStorage.removeItem(revStorageKey());
    } catch (error) {
      noteLag("rev");
    }
  }

  let realtimeClient = null;
  let realtimeUrl = "";
  let realtimeChannel = null;
  let realtimeTopic = "";
  let realtimeConfigCache = null;
  let realtimeConnected = false;
  let realtimeConnecting = false;
  let lastFallbackCheckAt = Date.now();

  function loadSupabaseSdk() {
    if (root.supabase && typeof root.supabase.createClient === "function") return Promise.resolve(true);
    const src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
    if (typeof root.murabbiLoadScript === "function") return root.murabbiLoadScript(src);
    return new Promise((resolve) => {
      if (!root.document) { resolve(false); return; }
      const script = root.document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      root.document.head.appendChild(script);
    });
  }

  function disconnectRealtime() {
    realtimeConnected = false;
    realtimeConnecting = false;
    if (realtimeChannel && realtimeClient) {
      try { realtimeClient.removeChannel(realtimeChannel); } catch (error) { noteLag("rt-close"); }
    }
    realtimeChannel = null;
    realtimeTopic = "";
  }

  async function ensureRealtime(cfg) {
    if (cfg && cfg.url && cfg.anonKey && cfg.topic) realtimeConfigCache = cfg;
    const active = realtimeConfigCache;
    if (!active || !isLeader || !activeActor()) return;
    if (root.document && root.document.hidden) return;
    if (root.navigator && root.navigator.onLine === false) return;
    if (realtimeChannel && realtimeTopic === active.topic && (realtimeConnected || realtimeConnecting)) return;
    realtimeConnecting = true;
    try {
      const loaded = await loadSupabaseSdk();
      if (!loaded || !root.supabase || typeof root.supabase.createClient !== "function") {
        realtimeConnecting = false;
        return;
      }
      if (!isLeader || (root.document && root.document.hidden)) {
        realtimeConnecting = false;
        return;
      }
      if (!realtimeClient || realtimeUrl !== active.url) {
        disconnectRealtime();
        realtimeClient = root.supabase.createClient(active.url, active.anonKey, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        });
        realtimeUrl = active.url;
      } else if (realtimeChannel) {
        disconnectRealtime();
      }
      realtimeTopic = active.topic;
      realtimeChannel = realtimeClient
        .channel(active.topic, { config: { broadcast: { self: false, ack: false } } })
        .on("broadcast", { event: "rev_bump" }, (message) => {
          const payload = (message && message.payload) || {};
          if (payload.deviceId && String(payload.deviceId) === deviceId()) return;
          const incomingRev = Number(payload.rev) || 0;
          if (incomingRev > 0 && incomingRev <= readKnownRev()) return;
          lastFallbackCheckAt = Date.now();
          writeKnownRev(0);
          scheduleCloud(150, true);
        })
        .subscribe((status) => {
          realtimeConnecting = false;
          realtimeConnected = status === "SUBSCRIBED";
          if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            realtimeConnected = false;
          }
        });
    } catch (error) {
      realtimeConnecting = false;
      realtimeConnected = false;
      noteLag("rt-init");
    }
  }

  async function hasPendingLocalOps() {
    try { await journalChain; } catch (error) { noteLag("journal"); }
    try {
      const db = await openDb();
      const all = await getAll(db, "local_ops");
      const actor = activeActor();
      if (!actor) return false;
      const quarantine = readQuarantine();
      return (all || []).some((op) => opSendable(op, actor, quarantine));
    } catch (error) {
      return false;
    }
  }

  function hasPendingMedia(app) {
    if (!app || !app.state) return false;
    const hives = app.state.hives || [];
    for (let i = 0; i < hives.length; i += 1) {
      const photos = (hives[i] && hives[i].photos) || [];
      for (let j = 0; j < photos.length; j += 1) {
        if (photoNeedsUpload(photos[j]) || photoNeedsDownload(photos[j])) return true;
      }
    }
    const clips = audioClips(app);
    for (let i = 0; i < clips.length; i += 1) {
      const clip = clips[i];
      if (!clip) continue;
      if ((clip.audioDataUrl && !clip.audioCloud) || (clip.audioCloud && !clip.audioDataUrl && clip.audioId)) return true;
    }
    return false;
  }

  function noteBaseline(pulled) {
    if (!pulled || !pulled.ok || !root.APP || !root.APP.state) return;
    const gap = apiaryGap(root.APP.state, pulled);
    if (gap.known && (gap.missing || gap.extra)) return;
    const head = typeof pulled.head === "number" ? pulled.head : 0;
    writeCursor(head);
    sealHeads(root.APP.state);
  }

  function sealHeads(state) {
    rowsFromState(state || {}).forEach((row) => {
      const key = row.entity + ":" + row.id;
      const sig = opSig(row.body);
      const prev = heads.get(key);
      heads.set(key, { contentHash: sig, baseRevision: 0, localRevision: 0, entity: row.entity, entityId: row.id, queued: prev && prev.contentHash === sig ? prev.queued : 0 });
    });
    headsReady = true;
  }

  function lockName() {
    return "murabbi-sync:main:" + (activeActor() || "none") + ":" + deviceId();
  }

  function deviceId() {
    const key = "murabbi_device_id";
    try {
      const existing = root.localStorage && root.localStorage.getItem(key);
      if (existing) return existing;
      const created = "dev_" + Math.random().toString(36).slice(2, 12);
      if (root.localStorage) root.localStorage.setItem(key, created);
      return created;
    } catch (error) {
      return "dev";
    }
  }

  function activeActor() {
    try {
      return (root.localStorage && root.localStorage.getItem("murabbi_active_actor")) || "";
    } catch (error) {
      return "";
    }
  }

  function tokenKey(actor) {
    return "murabbi_tokens:main:" + actor;
  }

  function readTokens(actor) {
    try {
      return JSON.parse((root.localStorage && root.localStorage.getItem(tokenKey(actor))) || "null");
    } catch (error) {
      return null;
    }
  }

  function writeTokens(actor, result) {
    if (!root.localStorage || !actor || !result) return;
    root.localStorage.setItem(tokenKey(actor), JSON.stringify({
      access: result.access,
      refresh: result.refresh,
      accessExp: result.accessExp,
      refreshExp: result.refreshExp,
    }));
  }

  function quarantineKey() {
    return "murabbi_quarantine:main:" + (activeActor() || "none") + ":" + deviceId();
  }

  function readQuarantine() {
    try {
      return JSON.parse((root.localStorage && root.localStorage.getItem(quarantineKey())) || "{}");
    } catch (error) {
      return {};
    }
  }

  function opSendable(op, actorId, quarantine) {
    if (!op || op.acked || !op.clientOpId) return false;
    if (!op.actorId || op.actorId !== actorId) return false;
    if (op.entity === "hive" && quarantine && quarantine[String(op.entityId)]) return false;
    return true;
  }

  function freezeLegacy() {
    try {
      if (!root.localStorage || root.localStorage.getItem("murabbi_legacy_frozen_v63")) return;
      const state = root.localStorage.getItem("murabbi_shawkah_v3_v4_master_state");
      const cursor = root.localStorage.getItem("murabbi_sync_cursor_v62");
      if (state) root.localStorage.setItem("murabbi_legacy_snapshot_v63", state);
      if (cursor != null) root.localStorage.setItem("murabbi_legacy_cursor_v63", cursor);
      root.localStorage.setItem("murabbi_legacy_frozen_v63", "1");
    } catch (error) {
      noteLag("legacy");
    }
  }

  async function freshAccess() {
    const actor = activeActor();
    if (!actor || !root.murabbiCloud) return "";
    const tokens = readTokens(actor);
    if (!tokens) return "";
    if (tokens.access && Number(tokens.accessExp) > Date.now() + 5000) return tokens.access;
    if (!tokens.refresh || Number(tokens.refreshExp) <= Date.now()) return "";
    const renewed = await root.murabbiCloud({ action: "refresh", refresh: tokens.refresh });
    if (!renewed || !renewed.ok || !renewed.access) return "";
    writeTokens(actor, renewed);
    return renewed.access;
  }

  function wireOp(op) {
    const app = root.APP;
    return {
      id: op.clientOpId,
      at: op.at || Date.now(),
      kind: op.type === "delete" ? "del" : op.type === "restore" ? "restore" : "put",
      entity: op.entity,
      entityId: String(op.entityId || ""),
      hiveId: op.hiveId || "",
      red: op.red === true,
      deviceId: op.deviceId || deviceId(),
      actorId: op.actorId || "",
      userId: op.actorId || (app && app.state ? app.state.currentUserId || "" : ""),
      body: op.payload || {},
      purpose: op.purpose || "",
    };
  }

  function normalizeLogged(op) {
    if (!op) return null;
    return {
      id: op.id || op.clientOpId,
      at: op.at || 0,
      kind: op.kind === "del" || op.type === "delete" ? "del" : op.kind === "restore" ? "restore" : "put",
      entity: op.entity,
      entityId: op.entityId,
      hiveId: op.hiveId || "",
      red: op.red === true,
      redacted: op.redacted === true,
      seq: Number(op.seq) || 0,
      body: op.body || op.payload || {},
    };
  }

  function readAck() {
    try {
      return JSON.parse((root.localStorage && root.localStorage.getItem(ackStorageKey())) || "{}");
    } catch (error) {
      return {};
    }
  }

  function writeAck(ack) {
    try {
      if (root.localStorage) root.localStorage.setItem(ackStorageKey(), JSON.stringify(ack));
    } catch (error) {
      noteLag("ack");
    }
  }

  function rememberAck(op) {
    if (!op || op.type === "delete" || !op.entity || !op.entityId) return;
    const ack = readAck();
    ack[op.entity + ":" + op.entityId] = op.contentHash || "1";
    writeAck(ack);
    const head = heads.get(op.entity + ":" + op.entityId);
    if (head) head.queued = 0;
  }

  function projectHiveLight(hive, inspection) {
    if (!hive) return;
    const latest = inspection || (hive.inspections || [])[0] || {};
    const visual = latest.visual || {};
    if (visual.strength) {
      hive.evaluation = Object.assign({}, hive.evaluation, { strength: visual.strength });
      if (visual.strength === "strong") hive.score = 90;
      else if (visual.strength === "mid") hive.score = 68;
      else if (visual.strength === "weak") hive.score = 40;
    } else if (latest.score != null && latest.score !== "") {
      hive.score = latest.score;
    }
    if (latest.framesBees != null && latest.framesBees !== "") hive.framesBees = latest.framesBees;
    if (latest.framesBrood != null && latest.framesBrood !== "") hive.framesBrood = latest.framesBrood;
    if (latest.framesHoney != null && latest.framesHoney !== "") hive.framesHoney = latest.framesHoney;
    if (latest.framesPollen != null && latest.framesPollen !== "") hive.framesPollen = latest.framesPollen;
    if (latest.varroaTreatment) {
      hive.lastVarroaTreatment = latest.varroaTreatment;
      if (latest.date) hive.lastVarroaDate = latest.date;
    }
  }

  function recordIsRecent(item) {
    if (!item) return false;
    const raw = item.createdAt || item.updatedAt || item.date || item.at || "";
    const when = Date.parse(String(raw));
    if (!Number.isFinite(when)) return false;
    return Date.now() - when >= 0 && Date.now() - when < 14 * 86400000;
  }

  function hiveIdIsRecent(id) {
    const match = /^h_(\d{10,16})$/.exec(String(id || ""));
    if (!match) return false;
    const stamp = Number(match[1]);
    if (!stamp) return false;
    const age = Date.now() - stamp;
    return age >= 0 && age < 14 * 86400000;
  }

  function slimPhoneCopy(state) {
    if (!state) return false;
    (state.hives || []).forEach((hive) => {
      if (!hive) return;
      projectHiveLight(hive);
    });
    return false;
  }

  function alignHivesToServer(state, hiveIds, redIds, pending) {
    if (!state || !Array.isArray(hiveIds)) return false;
    pending = pending || {};
    const live = {};
    hiveIds.forEach((id) => { if (id) live[String(id)] = 1; });
    const red = {};
    (redIds || []).forEach((id) => { if (id) red[String(id)] = 1; });
    const next = (state.hives || []).filter((hive) => {
      if (!hive || !hive.id) return false;
      const id = String(hive.id);
      if (red[id]) return false;
      if (DEMO_HIVE[id] && !live[id] && !pending["hive:" + id]) return false;
      return true;
    });
    const changed = next.length !== (state.hives || []).length;
    state.hives = next;
    return changed;
  }

  async function pendingMap() {
    const map = {};
    try {
      const rows = await getAll(await openDb(), "local_ops");
      (rows || []).forEach((op) => {
        if (!op || op.acked || op.status === "rejected" || op.status === "cutover" || !op.entity || !op.entityId) return;
        map[op.entity + ":" + op.entityId] = 1;
      });
      return map;
    } catch (error) {
      noteLag("idb");
      return null;
    }
  }

  async function cutoverQueue() {
    try {
      if (!root.localStorage || root.localStorage.getItem("murabbi_queue_cutover_v2")) return;
      const db = await openDb();
      const rows = await getAll(db, "local_ops");
      for (let i = 0; i < (rows || []).length; i += 1) {
        const op = rows[i];
        if (!op || op.acked) continue;
        const exam = op.entity === "inspection" || op.entity === "photo" || op.entity === "transfer";
        const keep = op.origin === "user" || op.type === "delete" || (exam && recordIsRecent(op.payload || {})) || (op.entity === "hive" && op.type !== "delete" && (hiveIdIsRecent(op.entityId) || recordIsRecent(op.payload || {})));
        if (keep) continue;
        op.acked = true;
        op.status = "cutover";
        await putStore(db, "local_ops", op);
      }
      root.localStorage.setItem("murabbi_queue_cutover_v2", "1");
    } catch (error) {
      noteLag("cutover");
    }
  }

  function releaseQuarantine() {
    try {
      if (root.localStorage) root.localStorage.setItem(quarantineKey(), "{}");
    } catch (error) {
      noteLag("quarantine");
    }
  }

  async function forgetDroppedOps(state) {
    const live = {};
    (state.hives || []).forEach((hive) => { if (hive && hive.id) live[String(hive.id)] = 1; });
    const keepExam = {};
    (state.hives || []).forEach((hive) => {
      (hive.inspections || []).forEach((item) => { if (item && item.id) keepExam["inspection:" + item.id] = 1; });
      (hive.photos || []).forEach((item) => { if (item && (item.id || item.mediaId)) keepExam["photo:" + (item.id || item.mediaId)] = 1; });
      (hive.transfers || []).forEach((item) => { if (item && item.id) keepExam["transfer:" + item.id] = 1; });
    });
    try {
      const db = await openDb();
      const rows = await getAll(db, "local_ops");
      for (let i = 0; i < (rows || []).length; i += 1) {
        const op = rows[i];
        if (!op || op.acked) continue;
        const exam = op.entity === "inspection" || op.entity === "photo" || op.entity === "transfer";
        const goneHive = op.entity === "hive" && op.type !== "delete" && !live[String(op.entityId)];
        const goneExam = exam && !keepExam[op.entity + ":" + op.entityId];
        if (!goneHive && !goneExam) continue;
        op.acked = true;
        op.status = "dropped";
        await putStore(db, "local_ops", op);
      }
    } catch (error) {
      noteLag("idb");
    }
  }

  async function settlePhone(pulled) {
    const app = root.APP;
    if (!app || !app.state) return true;
    await cutoverQueue();
    releaseQuarantine();
    const pending = await pendingMap();
    const slimmed = pending ? slimPhoneCopy(app.state, pending) : false;
    let aligned = false;
    if (pulled && pending && serverHasCatalog(pulled)) aligned = alignHivesToServer(app.state, pulled.hiveIds || [], pulled.redIds || [], pending);
    await forgetDroppedOps(app.state);
    if (!slimmed && !aligned) return true;
    app._cloudWrite = true;
    let saved = true;
    try { saved = app.saveState() !== false; } catch (error) { saved = false; }
    app._cloudWrite = false;
    if (saved !== false && typeof app.render === "function") {
      try { app.render(); } catch (error) { noteLag("render"); }
    }
    return saved !== false;
  }

  async function ensureHiveOps(pulled) {
    const app = root.APP;
    if (!app || !app.state) return 0;
    const isAdminUser = typeof app.isAdmin === "function" ? app.isAdmin() : true;
    if (!serverHasCatalog(pulled)) {
      const hives = (app.state.hives || []).filter((hive) => hive && hive.id);
      if (!hives.length) return 0;
      heads.clear();
      headsReady = true;
      const res = await journal(app.state);
      return (res && res.wrote) || 0;
    }
    const remoteLive = new Set((pulled.hiveIds || []).map(String));
    const remoteRed = new Set((pulled.redIds || []).map(String));
    const settings = app.state.settings || {};
    const localKilled = new Set(
      [].concat(settings.redKilledV58 || [], settings.explicitKilledHiveIds || [], settings.deletedHiveIds || []).map(String).filter(Boolean)
    );
    let rescued = 0;
    (app.state.hives || []).forEach((hive) => {
      const id = hive && hive.id ? String(hive.id) : "";
      if (!id || remoteLive.has(id) || remoteRed.has(id) || localKilled.has(id) || DEMO_HIVE[id]) return;
      if (!isAdminUser && !hiveIdIsRecent(id)) return;
      heads.delete("hive:" + id);
      (hive.inspections || []).forEach((item) => { if (item && item.id) heads.delete("inspection:" + item.id); });
      (hive.photos || []).forEach((item) => { if (item && (item.id || item.mediaId)) heads.delete("photo:" + (item.id || item.mediaId)); });
      rescued += 1;
    });
    if (isAdminUser) {
      localKilled.forEach((id) => {
        if (!remoteLive.has(id) || remoteRed.has(id)) return;
        const aliveLocally = (app.state.hives || []).some((hive) => hive && String(hive.id) === id);
        if (aliveLocally) return;
        settings.redKilledV58 = Array.isArray(settings.redKilledV58) ? settings.redKilledV58 : [];
        if (settings.redKilledV58.map(String).indexOf(id) < 0) settings.redKilledV58.push(id);
        heads.set("hive:" + id, { contentHash: "pending-del", baseRevision: 0, localRevision: 0, entity: "hive", entityId: id, queued: 0 });
        heads.delete("del:hive:" + id);
        rescued += 1;
      });
    }
    if (!rescued) return 0;
    const res = await journal(app.state);
    return (res && res.wrote) || 0;
  }

  function clearPoisonReds(state, serverReds) {
    if (!state) return;
    state.settings = state.settings || {};
    const keep = {};
    (serverReds || []).forEach((id) => { if (id) keep[String(id)] = 1; });
    const confirmed = state.confirmedHiveDels || {};
    Object.keys(confirmed).forEach((id) => { if (confirmed[id]) keep[String(id)] = 1; });
    const pending = {};
    (state.syncOps || []).forEach((op) => {
      if (op && op.kind === "del" && op.entity === "hive" && op.red === true && op.entityId) pending[String(op.entityId)] = 1;
    });
    const next = [];
    (state.settings.redKilledV58 || []).forEach((id) => {
      const key = String(id || "");
      if (key && (keep[key] || pending[key])) next.push(key);
    });
    state.settings.redKilledV58 = next;
    state.settings.deletedHiveIds = next.slice();
    state.settings.explicitKilledHiveIds = next.slice();
  }

  async function flushJournalOps() {
    try { await journalChain; } catch (error) { noteLag("journal"); }
    let db = null;
    try {
      db = await openDb();
    } catch (error) {
      return { ok: true, sent: 0 };
    }
    const all = await getAll(db, "local_ops");
    const actor = activeActor();
    if (!actor) return { ok: false, error: "sync_auth" };
    const opPriority = (op) => {
      if (op.type === "delete") return 3;
      if (op.entity === "hive") return 0;
      if (op.entity === "inspection" || op.entity === "photo" || op.entity === "transfer") return 2;
      return 1;
    };
    const pending = (all || [])
      .filter((op) => opSendable(op, actor, readQuarantine()))
      .sort((a, b) => (opPriority(a) - opPriority(b)) || ((Number(a.at) || 0) - (Number(b.at) || 0)));
    if (!pending.length) return { ok: true, sent: 0, head: null };
    const batch = pending.slice(0, 80);
    const result = await pushCall({ action: "push", ops: batch.map(wireOp), ack: true });
    if (!result || !result.ok) {
      if (result && result.rejectedId) {
        const rejected = batch.find((op) => op.clientOpId === result.rejectedId);
        if (rejected) {
          rejected.acked = true;
          rejected.status = "rejected";
          await putStore(db, "local_ops", rejected);
        }
      }
      return result || { ok: false };
    }
    const ackedIds = {};
    (result.acks || []).forEach((ack) => { if (ack && ack.id) ackedIds[ack.id] = 1; });
    for (let i = 0; i < batch.length; i += 1) {
      if (!ackedIds[batch[i].clientOpId]) continue;
      batch[i].acked = true;
      rememberAck(batch[i]);
      await putStore(db, "local_ops", batch[i]);
    }
    return { ok: true, sent: batch.length, pending: pending.length - batch.length, head: result.head };
  }

  function applyLoggedOps(ops) {
    const app = root.APP;
    if (!app || !app.state) return false;
    if (!ops || !ops.length) return true;
    let changed = false;
    ops.forEach((raw) => {
      const op = normalizeLogged(raw);
      if (!op || !op.entity || !op.entityId) return;
      applyOneOp(app.state, op);
      changed = true;
    });
    if (changed) {
      sealHeads(app.state);
      const saved = applyCloudState(app, app.state);
      tellTabs({ type: "applied", cursor: readCursor(), hiveCount: hiveCountOf(app.state) });
      return saved !== false;
    }
    return true;
  }

  function applyRemoteReds(redIds, head) {
    const app = root.APP;
    if (!app || !app.state) return { ok: false, changed: false };
    if (!redIds || !redIds.length) return { ok: true, changed: false };
    const have = {};
    ((app.state.settings && app.state.settings.redKilledV58) || []).forEach((id) => { have[String(id)] = 1; });
    let changed = false;
    redIds.forEach((id) => {
      const key = String(id || "");
      if (!key) return;
      const stillInList = (app.state.hives || []).some((hive) => hive && String(hive.id) === key);
      if (have[key] && !stillInList) return;
      applyOneOp(app.state, { id: "red_" + key, at: Date.now(), kind: "del", entity: "hive", entityId: key, red: true, seq: head || 1 });
      have[key] = 1;
      changed = true;
    });
    if (changed) {
      sealHeads(app.state);
      return { ok: applyCloudState(app, app.state) !== false, changed: true };
    }
    return { ok: true, changed: false };
  }

  function noteQuarantine(pulled) {
    const app = root.APP;
    if (!app || !app.state || !root.localStorage) return;
    const live = {};
    const dead = {};
    (pulled.hiveIds || []).forEach((id) => { if (id) live[String(id)] = 1; });
    (pulled.redIds || []).forEach((id) => { if (id) dead[String(id)] = 1; });
    const held = readQuarantine();
    Object.keys(held).forEach((id) => { if (live[id]) delete held[id]; });
    (app.state.hives || []).forEach((hive) => {
      const id = hive && hive.id ? String(hive.id) : "";
      if (!id || !live[id]) return;
      if (held[id]) delete held[id];
    });
    try { root.localStorage.setItem(quarantineKey(), JSON.stringify(held)); } catch (error) { noteLag("quarantine"); }
  }

  function serverHasCatalog(pulled) {
    if (!pulled) return false;
    if ((pulled.hiveIds || []).length || (pulled.redIds || []).length) return true;
    return Number(pulled.head) > 0;
  }

  async function fetchMissingHives(pulled, forceAll) {
    const app = root.APP;
    if (!app || !app.state) return { ok: false, changed: false };
    const have = {};
    (app.state.hives || []).forEach((hive) => { if (hive && hive.id) have[String(hive.id)] = 1; });
    const allIds = (pulled.hiveIds || []).map(String).filter(Boolean);
    const needAll = forceAll ? allIds : allIds.filter((id) => !have[id]);
    if (!needAll.length) return { ok: true, changed: false };
    let changed = false;
    const target = forceAll ? needAll : needAll.slice(0, 50);
    for (let i = 0; i < target.length; i += 25) {
      const slice = target.slice(i, i + 25);
      let got = null;
      try { got = await withTimeout(cloudCall({ action: "pull", want: slice }), 20000); } catch (error) { got = null; }
      if (!got || !got.ok) return { ok: false, changed: changed };
      ((got && got.hives) || []).forEach((hive) => {
        if (!hive || !hive.id) return;
        applyOneOp(app.state, {
          id: "body_" + hive.id,
          at: Date.now(),
          kind: "put",
          entity: "hive",
          entityId: String(hive.id),
          body: hive,
          hydrate: true,
        });
        changed = true;
      });
    }
    if (changed) {
      sealHeads(app.state);
      return { ok: applyCloudState(app, app.state) !== false, changed: true };
    }
    return { ok: true, changed: false };
  }

  async function incrementalCycle() {
    if (!root.murabbiCloud || !root.APP || !root.APP.state) return;
    absorbSharedState();
    let cursor = readCursor();
    if (cursor == null) cursor = 0;
    const pendingLocal = await hasPendingLocalOps();
    const knownRev = (!pendingLocal && cursor > 0) ? readKnownRev() : 0;
    if (!knownRev) setBadge(true, "أحدّث العمليات…");
    let pulled = null;
    try {
      const pullReq = knownRev > 0 ? { action: "pull", since: cursor, knownRev: knownRev } : { action: "pull", since: cursor };
      pulled = await withTimeout(cloudCall(pullReq), 20000);
    } catch (error) {
      pulled = null;
    }
    if (pulled && pulled.configured === false) {
      setBadge(false, "قاعدة مشتركة غير مضبوطة");
      return;
    }
    if (pulled && pulled.error === "sync_auth") {
      writeKnownRev(0);
      setBadge(false, "اضغط للمزامنة");
      offerSyncPassword(false);
      return;
    }
    if (!pulled || !pulled.ok) {
      setBadge(false, "تعذر السحابة");
      scheduleCloud(10000);
      return;
    }
    if (typeof pulled.serverNow === "number") root.__murabbiServerNow = Math.max(root.__murabbiServerNow || 0, pulled.serverNow);
    lastFallbackCheckAt = Date.now();
    if (pulled.realtime) ensureRealtime(pulled.realtime);
    // Fast path: server rev did not change and no local pending ops -> zero body read!
    if (pulled.unchanged === true && !pendingLocal) {
      const oldLinkBar = root.document && root.document.getElementById("murabbiLinkBar");
      if (oldLinkBar) oldLinkBar.remove();
      const heldFast = Object.keys(readQuarantine()).length;
      const fastLabel = sameApiaryLabel(root.APP.state);
      setBadge(true, heldFast ? fastLabel + " · " + heldFast + " محلية لم تُرفع" : fastLabel);
      if (hasPendingMedia(root.APP) && Date.now() - lastMediaSync > 30000) {
        lastMediaSync = Date.now();
        syncPhotos().catch(() => noteLag("photos"));
        syncAudio().catch(() => noteLag("audio"));
      }
      return;
    }
    let uiChanged = false;
    if (serverHasCatalog(pulled)) {
      const redRes = applyRemoteReds(pulled.redIds || [], pulled.head);
      if (!redRes.ok) {
        setBadge(false, "تعذر حفظ العمليات");
        scheduleCloud(5000);
        return;
      }
      if (redRes.changed) uiChanged = true;
      noteQuarantine(pulled);
    }
    try { await ensureHiveOps(pulled); } catch (error) { noteLag("journal"); }
    let pushed = null;
    try {
      pushed = await flushJournalOps();
    } catch (error) {
      pushed = { ok: false };
    }
    if (pushed && pushed.error === "sync_auth") {
      writeKnownRev(0);
      setBadge(false, "اضغط للمزامنة");
      offerSyncPassword(false);
      return;
    }
    if (pushed && pushed.ok === false) {
      setBadge(false, "أعيد الرفع…");
      scheduleCloud(5000);
      return;
    }
    // Only pull a second time if we actually pushed new ops (avoids doubling DB reads when idle!)
    if (pushed && pushed.sent > 0) {
      try {
        pulled = await withTimeout(cloudCall({ action: "pull", since: cursor }), 20000);
      } catch (error) {
        pulled = null;
      }
      if (!pulled || !pulled.ok) {
        setBadge(false, "تعذر السحابة");
        scheduleCloud(5000);
        return;
      }
    }
    const redRes2 = applyRemoteReds(pulled.redIds || [], pulled.head);
    const savedOps = pulled.gap ? true : applyLoggedOps(pulled.ops || []);
    const bodyRes = await fetchMissingHives(pulled, Boolean(pulled.gap));
    if (!redRes2.ok || savedOps === false || !bodyRes.ok) {
      setBadge(false, "تعذر حفظ العمليات");
      scheduleCloud(5000);
      return;
    }
    if (redRes2.changed || bodyRes.changed || (pulled.ops || []).length) uiChanged = true;
    noteQuarantine(pulled);
    clearPoisonReds(root.APP.state, pulled.redIds || []);
    await settlePhone(pulled);
    const nextCursor = pulled.gap
      ? (typeof pulled.head === "number" ? pulled.head : cursor)
      : (typeof pulled.cursor === "number" ? pulled.cursor : cursor);
    writeCursor(nextCursor);
    const behind = typeof pulled.head === "number" && nextCursor < pulled.head;
    const stillMissing = (pulled.hiveIds || []).some((id) => id && !(root.APP.state.hives || []).some((hive) => hive && String(hive.id) === String(id)));
    const morePending = Boolean(pushed && pushed.pending > 0);
    if (behind || stillMissing || morePending) {
      writeKnownRev(0);
      scheduleCloud(350, true);
    } else if (typeof pulled.rev === "number" && pulled.rev > 0) {
      writeKnownRev(pulled.rev);
    }
    const oldLinkBar = root.document && root.document.getElementById("murabbiLinkBar");
    if (oldLinkBar) oldLinkBar.remove();
    const held = Object.keys(readQuarantine()).length;
    const label = syncLabel(root.APP.state, { hiveIds: pulled.hiveIds || null, hiveCount: pulled.hiveCount });
    setBadge(true, held ? label + " · " + held + " محلية لم تُرفع" : label);
    if (uiChanged) showCloudChanges();
    const now = Date.now();
    if (hasPendingMedia(root.APP) && now - lastMediaSync > 20000) {
      lastMediaSync = now;
      syncPhotos().catch(() => noteLag("photos"));
      syncAudio().catch(() => noteLag("audio"));
    }
  }

  function tellTabs(message) {
    try {
      if (!tabChannel && root.BroadcastChannel) tabChannel = new root.BroadcastChannel(lockName());
      if (tabChannel) tabChannel.postMessage(message);
    } catch (error) {
      noteLag("tabs");
    }
  }

  function absorbSharedState() {
    const app = root.APP;
    if (!app || !app.state || editingForm() || userHolding()) return;
    let saved = null;
    try {
      saved = JSON.parse((root.localStorage && root.localStorage.getItem(LEGACY_KEY)) || "null");
    } catch (error) {
      saved = null;
    }
    if (!saved || !saved.settings) return;
    const savedAt = Number(saved.settings.localSavedAt) || 0;
    const mine = Number((app.state.settings && app.state.settings.localSavedAt) || 0);
    if (savedAt <= mine) return;
    app.state = saved;
    sealHeads(app.state);
    app._listsSorted = false;
    app._userNav = true;
    if (typeof app.render === "function") {
      try { app.render(); } catch (error) { noteLag("tabs"); }
    }
  }

  function tabId() {
    if (root.__murabbiTabId) return root.__murabbiTabId;
    let id = "";
    try { id = (root.sessionStorage && root.sessionStorage.getItem("murabbi_tab_id")) || ""; } catch (error) { id = ""; }
    if (!id) id = "tab_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    try { if (root.sessionStorage) root.sessionStorage.setItem("murabbi_tab_id", id); } catch (error) { noteLag("tabs"); }
    root.__murabbiTabId = id;
    return id;
  }

  function leaderLeaseFree() {
    try {
      const raw = (root.localStorage && root.localStorage.getItem("murabbi_sync_leader")) || "";
      const split = raw.indexOf(":");
      const at = Number(split >= 0 ? raw.slice(0, split) : 0) || 0;
      const id = split >= 0 ? raw.slice(split + 1) : "";
      if (!at || Date.now() - at > 8000) return true;
      return id === tabId();
    } catch (error) {
      return false;
    }
  }

  function holdLeaderLease() {
    try {
      if (root.localStorage) root.localStorage.setItem("murabbi_sync_leader", Date.now() + ":" + tabId());
    } catch (error) {
      noteLag("tabs");
    }
  }

  function releaseLeaderLease() {
    try {
      const raw = (root.localStorage && root.localStorage.getItem("murabbi_sync_leader")) || "";
      const split = raw.indexOf(":");
      if (split >= 0 && raw.slice(split + 1) === tabId() && root.localStorage) root.localStorage.removeItem("murabbi_sync_leader");
    } catch (error) {
      noteLag("tabs");
    }
  }

  async function cloudCycle() {
    const forced = forceNextSync;
    forceNextSync = false;
    if (syncHalt) {
      setBadge(false, "توقف التحقق من التسلسل");
      return;
    }
    if (!isLeader || cloudBusy || !root.murabbiCloud || !root.APP || !root.APP.state) return;
    if (!forced && root.document && root.document.hidden) return;
    if (root.navigator && root.navigator.onLine === false) {
      setBadge(false, "بلا شبكة");
      return;
    }
    if (!activeActor()) {
      setBadge(false, "اضغط للمزامنة");
      offerSyncPassword(false);
      return;
    }
    cloudBusy = true;
    try {
      if (readCursor() == null) writeCursor(0);
      await incrementalCycle();
    } finally {
      cloudBusy = false;
    }
  }

  function beginElection() {
    if (electionStarted) return;
    electionStarted = true;
    tabId();
    const locks = root.navigator && root.navigator.locks;
    if (locks && typeof locks.request === "function") {
      locks.request(lockName(), async () => {
        isLeader = true;
        root.__murabbiSyncLeader = true;
        holdLeaderLease();
        const beat = root.setInterval(() => holdLeaderLease(), 2000);
        try {
          scheduleCloud();
          await new Promise((resolve) => {
            if (root.addEventListener) root.addEventListener("pagehide", () => resolve(), { once: true });
          });
        } finally {
          root.clearInterval(beat);
          disconnectRealtime();
          isLeader = false;
          root.__murabbiSyncLeader = false;
          releaseLeaderLease();
        }
      }).catch(() => beginLeaseElection());
      if (root.setInterval) {
        root.setInterval(() => {
          if (isLeader || syncHalt) return;
          locks.query().then((query) => {
            const held = query && (query.held || []).some((item) => item && item.name === lockName());
            if (held) setBadge(true, "تبويب آخر يزامن");
          }).catch(() => {});
        }, 2000);
      }
      return;
    }
    beginLeaseElection();
  }

  function beginLeaseElection() {
    if (root.__murabbiLeaseElection) return;
    root.__murabbiLeaseElection = true;
    const tick = () => {
      if (syncHalt) return;
      if (!leaderLeaseFree()) {
        disconnectRealtime();
        isLeader = false;
        root.__murabbiSyncLeader = false;
        setBadge(true, "تبويب آخر يزامن");
        return;
      }
      holdLeaderLease();
      const raw = (root.localStorage && root.localStorage.getItem("murabbi_sync_leader")) || "";
      if (raw.slice(raw.indexOf(":") + 1) !== tabId()) return;
      isLeader = true;
      root.__murabbiSyncLeader = true;
      scheduleCloud();
    };
    tick();
    if (root.setInterval) root.setInterval(tick, 1500);
    if (root.addEventListener) root.addEventListener("pagehide", () => { disconnectRealtime(); isLeader = false; root.__murabbiSyncLeader = false; releaseLeaderLease(); });
  }

  function scheduleCloud(delayMs, force) {
    if (force) forceNextSync = true;
    const ms = typeof delayMs === "number" && delayMs >= 0 ? delayMs : 1500;
    if (cloudTimer) root.clearTimeout(cloudTimer);
    cloudTimer = root.setTimeout(() => { cloudTimer = 0; cloudCycle(); }, ms);
  }

  function hasSession(actorId) {
    const id = String(actorId || activeActor() || "");
    if (!id) return false;
    const tokens = readTokens(id);
    return Boolean(tokens && tokens.access && Number(tokens.accessExp) > Date.now());
  }

  async function reconcileNow() {
    const app = root.APP;
    if (!app || !app.state) return { ok: false, reason: "no_state" };
    if (!activeActor()) {
      if (typeof app.showLoginGate === "function") app.showLoginGate();
      return { ok: false, reason: "sync_auth" };
    }
    if (!hasSession(activeActor())) {
      if (typeof app.showLoginGate === "function") app.showLoginGate();
      setBadge(false, "يلزم الدخول للمزامنة");
      return { ok: false, reason: "sync_auth" };
    }
    try { await journal(app.state); } catch (error) { noteLag("journal"); }
    scheduleCloud();
    return { ok: true, reason: "scheduled" };
  }

  function pushPending() {
    scheduleCloud();
    return Promise.resolve({ sent: 0, reason: "scheduled" });
  }

  root.murabbiStabilizeUsers = stabilizeUsers;
  if (typeof root.murabbiNormalizeState === "function") {
    const previousNormalize = root.murabbiNormalizeState;
    root.murabbiNormalizeState = function (state) {
      const result = previousNormalize(state);
      stabilizeUsers(state);
      return result || state;
    };
  }
  root.MurabbiSync = Object.assign(api, { journal, recoverMirror, syncNow: reconcileNow, hasSession, cloudCall, storageMode, pushPending, mergeApiary, photoNeedsUpload, photoNeedsDownload, lag, heads, stabilizeUsers, hiveFloodPlan, opSendable, slimPhoneCopy, alignHivesToServer, projectHiveLight });
  root.murabbiAuth = {
    login: function (loginName, password, profile) {
      freezeLegacy();
      const payload = { action: "login", loginName: loginName, password: password };
      if (profile && profile.id) payload.profile = profile;
      return cloudCall(payload).then((result) => {
        if (!result || !result.ok || !result.actor || !result.actor.id) return result;
        try { root.localStorage.setItem("murabbi_active_actor", result.actor.id); } catch (error) { noteLag("actor"); }
        writeTokens(result.actor.id, result);
        if (result.realtime) ensureRealtime(result.realtime);
        return result;
      });
    },
    setPassword: function (userId, password, loginName) {
      return cloudCall({ action: "setPassword", userId: userId, password: password, loginName: loginName || "" });
    },
    createUser: function (profile) {
      return cloudCall({ action: "createUser", profile: profile });
    },
  };

  function isRecentHive(hive, now) {
    if (!hive) return false;
    const match = /^h_(\d{10,16})$/.exec(String(hive.id || ""));
    if (!match) return false;
    const stamp = Number(match[1]);
    if (!stamp) return false;
    const age = now - stamp;
    return age >= 0 && age < 180 * 24 * 60 * 60 * 1000;
  }

  function hiveFloodPlan(localHives, remoteHives, now) {
    now = now || Date.now();
    const local = Array.isArray(localHives) ? localHives : [];
    const unknown = remoteHives == null;
    const remote = unknown ? [] : remoteHives;
    const remoteIds = new Set();
    remote.forEach((hive) => {
      if (hive && hive.id) remoteIds.add(String(hive.id));
    });
    const localIds = new Set();
    local.forEach((hive) => {
      if (hive && hive.id) localIds.add(String(hive.id));
    });
    const localExtra = [];
    const pushIds = [];
    local.forEach((hive) => {
      if (!hive || !hive.id) return;
      const id = String(hive.id);
      if ((!unknown && remoteIds.has(id)) || isRecentHive(hive, now)) pushIds.push(id);
      else localExtra.push(id);
    });
    const remoteExtra = [];
    const remoteStale = [];
    if (!unknown) {
      remote.forEach((hive) => {
        if (!hive || !hive.id) return;
        const id = String(hive.id);
        if (localIds.has(id)) return;
        if (isRecentHive(hive, now)) remoteExtra.push(id);
        else remoteStale.push(id);
      });
    }
    const holdPush = localExtra.length > 40;
    const holdPull = remoteStale.length > 40;
    const allIds = local.filter((hive) => hive && hive.id).map((hive) => String(hive.id));
    return {
      localExtra: localExtra,
      remoteExtra: holdPull ? remoteStale : remoteStale.concat(remoteExtra),
      pushIds: holdPush ? pushIds : allIds,
      holdPush: holdPush,
      holdPull: holdPull,
    };
  }

  function idSet(list) {
    const set = new Set();
    (list || []).forEach((item) => {
      if (item && item.id) set.add(String(item.id));
    });
    return set;
  }

  function snapshotIds(state) {
    const map = {};
    LISTS.forEach((name) => {
      map[name] = idSet(state && state[name]);
    });
    const nested = {};
    const hives = new Set();
    ((state && state.hives) || []).forEach((hive) => {
      if (!hive || !hive.id) return;
      const id = String(hive.id);
      hives.add(id);
      nested[id] = {
        inspection: idSet(hive.inspections),
        photo: idSet(hive.photos),
        transfer: idSet(hive.transfers),
      };
    });
    return { map: map, nested: nested, hives: hives };
  }

  function diffTombstones(app, prev) {
    if (!prev || !app || !app.state) return;
    const now = snapshotIds(app.state);
    const settings = app.state.settings || (app.state.settings = {});
    const tomb = Array.isArray(settings.deletedRecords) ? settings.deletedRecords.slice() : [];
    let added = false;
    const add = (key) => {
      if (!key || tomb.indexOf(key) >= 0) return;
      tomb.push(key);
      added = true;
    };
    LISTS.forEach((name) => {
      if (name === "hives") return;
      const before = prev.map[name] || new Set();
      const after = now.map[name] || new Set();
      before.forEach((id) => {
        if (!after.has(id)) add(name + ":" + id);
      });
    });
    prev.hives.forEach((hiveId) => {
      const oldNested = prev.nested[hiveId] || {};
      const hiveRemoved = !now.hives.has(hiveId);
      const neu = hiveRemoved ? {} : (now.nested[hiveId] || {});
      ["inspection", "photo", "transfer"].forEach((bucket) => {
        const was = oldNested[bucket] || new Set();
        const still = neu[bucket] || new Set();
        was.forEach((id) => {
          if (hiveRemoved || !still.has(id)) add(bucket + ":" + hiveId + ":" + id);
        });
      });
      if (hiveRemoved) {
        add("hives:" + hiveId);
        const red = Array.isArray(settings.redKilledV58) ? settings.redKilledV58.map(String) : [];
        if (!red.includes(String(hiveId))) red.push(String(hiveId));
        settings.redKilledV58 = red;
        settings.deletedHiveIds = red.slice();
        settings.explicitKilledHiveIds = red.slice();
        settings.hiveAmnestyV58 = true;
        settings.hiveListHealedV56 = true;
      }
    });
    if (added) settings.deletedRecords = tomb;
  }

  function parkAudio(app) {
    const kept = [];
    audioClips(app).forEach((clip, index) => {
      if (!clip || !clip.audioDataUrl) return;
      if (!clip.audioId) clip.audioId = "aud_" + (clip.id || ("c" + index));
      mediaWrite(clip.audioId, clip.audioDataUrl);
      kept.push([clip, clip.audioDataUrl]);
      clip.audioDataUrl = "";
    });
    return kept;
  }

  function clearHiveChunks() {
    if (!root.localStorage) return;
    try {
      const prev = Number(root.localStorage.getItem("murabbi_hive_chunks") || 0);
      for (let i = 0; i < prev && i < 400; i += 1) root.localStorage.removeItem("murabbi_hive_chunk_" + i);
      root.localStorage.removeItem("murabbi_hive_chunks");
    } catch (error) {
      noteLag("chunks");
    }
  }

  function persistHiveChunks() {
    clearHiveChunks();
  }

  function loadHiveChunks() {
    if (!root.localStorage) return [];
    try {
      const n = Number(root.localStorage.getItem("murabbi_hive_chunks") || 0);
      const hives = [];
      for (let i = 0; i < n && i < 400; i += 1) {
        const part = JSON.parse(root.localStorage.getItem("murabbi_hive_chunk_" + i) || "[]");
        if (Array.isArray(part)) part.forEach((hive) => hives.push(hive));
      }
      return hives;
    } catch (error) {
      return [];
    }
  }

  function amnestyLegacyHiveKills(state) {
    if (!state) return false;
    state.settings = state.settings || {};
    if (state.settings.hiveAmnestyV58 === true) return false;
    const red = Array.isArray(state.settings.redKilledV58) ? state.settings.redKilledV58.map(String).filter(Boolean) : [];
    state.settings.redKilledV58 = red;
    state.settings.explicitKilledHiveIds = red.slice();
    state.settings.deletedHiveIds = red.slice();
    const records = Array.isArray(state.settings.deletedRecords) ? state.settings.deletedRecords.map(String) : [];
    state.settings.deletedRecords = records.filter((key) => key.indexOf("hives:") !== 0 || red.indexOf(key.slice(6)) >= 0);
    state.settings.hiveListHealedV56 = true;
    state.settings.hiveAmnestyV58 = true;
    return true;
  }

  function install() {
    const app = root.APP;
    if (!app || typeof app.saveState !== "function" || app.__murabbiSyncInstalled) return;
    app.__murabbiSyncInstalled = true;
    freezeLegacy();
    setTimeout(() => { settlePhone(null).catch(() => noteLag("settle")); }, 800);
    if (typeof app.getAccessibleHives === "function" && !app.__murabbiAccessWrapped) {
      app.__murabbiAccessWrapped = true;
      const previousAccess = app.getAccessibleHives;
      app.getAccessibleHives = function () {
        const hives = previousAccess.apply(this, arguments) || [];
        const held = readQuarantine();
        return hives.filter((hive) => hive && !held[String(hive.id)]);
      };
    }
    if (typeof app.logout === "function" && !app.__murabbiLogoutWrapped) {
      app.__murabbiLogoutWrapped = true;
      const previousLogout = app.logout;
      app.logout = function () {
        const actor = activeActor();
        try {
          writeKnownRev(0);
          realtimeConfigCache = null;
          disconnectRealtime();
          if (actor && root.localStorage) root.localStorage.removeItem(tokenKey(actor));
          if (root.localStorage) root.localStorage.removeItem("murabbi_active_actor");
        } catch (error) { noteLag("logout"); }
        return previousLogout.apply(this, arguments);
      };
    }
    const previousSave = app.saveState;
    app.saveState = function () {
      if (!this._cloudWrite && this.state) {
        this.state.settings = this.state.settings || {};
        this.state.settings.localSavedAt = Date.now();
      }
      if (!this._cloudWrite && this._idSnap) diffTombstones(this, this._idSnap);
      if (!this._cloudWrite) recordOps(this);
      const parked = parkAudio(this);
      try { if (this.state) persistHiveChunks(this.state); } catch (error) { noteLag("chunks"); }
      const result = previousSave.apply(this, arguments);
      parked.forEach((pair) => {
        pair[0].audioDataUrl = pair[1];
      });
      if (result !== false && this.state) {
        persistHiveChunks(this.state);
        this._idSnap = snapshotIds(this.state);
        if (!this._cloudWrite) {
          bumpUserActivity();
          this._listsSorted = false;
          this._localRev = (this._localRev || 0) + 1;
          const snapshot = this.state;
          Promise.resolve().then(() => journal(snapshot)).catch(() => noteLag("journal"));
          scheduleCloud(1200, true);
        }
      }
      return result;
    };
    const previousRender = app.render;
    if (typeof previousRender === "function" && !app.__murabbiRenderLocked) {
      app.__murabbiRenderLocked = true;
      app.render = function () {
        if (this._userNav) {
          this._userNav = false;
          return previousRender.apply(this, arguments);
        }
        if (this._allowCloudPaint) return previousRender.apply(this, arguments);
        const doc = root.document;
        const el = doc && doc.activeElement;
        const editing = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
        const dirty = root.NAV_GUARD && root.NAV_GUARD.isDirty;
        const gesture = this._lastInput && Date.now() - this._lastInput < 8000;
        if (this._lastInput && !gesture && (editing || dirty || userHolding())) return;
        return previousRender.apply(this, arguments);
      };
    }
    if (root.document && !root.__murabbiClickArm) {
      root.__murabbiClickArm = true;
      const armClick = () => { if (root.APP) root.APP._userNav = true; };
      root.document.addEventListener("pointerdown", armClick, true);
      root.document.addEventListener("click", armClick, true);
    }
    if (app.state && !app._idSnap) app._idSnap = snapshotIds(app.state);
    const previousInit = app.init;
    if (typeof previousInit === "function") {
      app.init = function () {
        this._booting = true;
        const result = previousInit.apply(this, arguments);
        this._booting = false;
        sealHeads(this.state);
        if (this._localRev == null) this._localRev = 1;
        if (this._pushedRev == null) this._pushedRev = 0;
        try {
          if (root.localStorage) {
            root.localStorage.removeItem("murabbi_flood_push");
            root.localStorage.removeItem("murabbi_flood_pull");
          }
        } catch (error) { noteLag("flood"); }
        if (amnestyLegacyHiveKills(this.state)) {
          this._cloudWrite = true;
          try { this.saveState(); } catch (error) { noteLag("heal"); }
          this._cloudWrite = false;
        }
        const chunkHives = loadHiveChunks();
        if (chunkHives.length) {
          const restored = mergeApiary(this.state || {}, { hives: chunkHives }, {});
          const beforeIds = ((this.state && this.state.hives) || []).map((hive) => hive && hive.id).join(",");
          const afterIds = (restored.hives || []).map((hive) => hive && hive.id).join(",");
          if (beforeIds !== afterIds) {
            this.state = restored;
            this._cloudWrite = true;
            try { this.saveState(); } catch (error) { noteLag("chunks"); }
            this._cloudWrite = false;
            this._userNav = true;
            if (typeof this.render === "function") {
              try { this.render(); } catch (error) { noteLag("chunks"); }
            }
          }
          clearHiveChunks();
        }
        this._idSnap = snapshotIds(this.state || {});
        try {
          const sealed = mergeApiary(this.state || {}, { settings: {} }, {});
          const before = ((this.state && this.state.hives) || []).map((hive) => hive && hive.id).join(",");
          const after = (sealed.hives || []).map((hive) => hive && hive.id).join(",");
          if (before !== after) {
            this.state = sealed;
            this._cloudWrite = true;
            try { this.saveState(); } catch (error) { noteLag("seal"); }
            this._cloudWrite = false;
            this._idSnap = snapshotIds(this.state || {});
          }
        } catch (error) { noteLag("seal"); }
        hydrateAudio(this).catch(() => noteLag("audio-local"));
        sealHeads(this.state);
        if (root.BroadcastChannel && !root.__murabbiTabChannel) {
          try {
            root.__murabbiTabChannel = new root.BroadcastChannel(lockName());
            root.__murabbiTabChannel.onmessage = () => {
              if (!root.__murabbiSyncLeader) absorbSharedState();
            };
          } catch (error) { noteLag("tabs"); }
        }
        if (root.addEventListener && !root.__murabbiStorageSync) {
          root.__murabbiStorageSync = true;
          root.addEventListener("storage", (event) => {
            if (!event || event.key !== LEGACY_KEY || root.__murabbiSyncLeader) return;
            absorbSharedState();
          });
        }
        Promise.resolve().then(() => recoverMirror()).then(() => beginElection()).catch(() => noteLag("recover"));
        if (root.document && !root.__murabbiActivityTrack) {
          root.__murabbiActivityTrack = true;
          ["pointerdown", "keydown", "input", "touchstart"].forEach((ev) => {
            root.document.addEventListener(ev, bumpUserActivity, { capture: true, passive: true });
          });
        }
        if (root.setInterval) {
          root.setInterval(() => {
            if (root.document && root.document.hidden) return;
            if (Date.now() - lastUserActiveAt > 5 * 60 * 1000) return;
            const minGap = realtimeConnected ? 5 * 60 * 1000 : 60 * 1000;
            if (Date.now() - lastFallbackCheckAt < minGap) return;
            scheduleCloud(0, false);
          }, 60000);
        }
        if (root.addEventListener) {
          root.addEventListener("online", () => {
            bumpUserActivity();
            if (realtimeConfigCache) ensureRealtime(realtimeConfigCache);
            scheduleCloud(300, true);
          });
        }
        if (root.document && !root.__murabbiVisSync) {
          root.__murabbiVisSync = true;
          root.document.addEventListener("visibilitychange", () => {
            if (root.document.visibilityState === "visible") {
              bumpUserActivity();
              if (realtimeConfigCache) ensureRealtime(realtimeConfigCache);
              scheduleCloud(300, true);
            } else {
              disconnectRealtime();
            }
          });
        }
        return result;
      };
    }
  }

  install();
})(typeof window !== "undefined" ? window : globalThis);
