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
    if (key === "audioDataUrl" && value.audioCloud) return;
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
        if (Array.isArray(prev.inspections) || Array.isArray(item.inspections)) prev.inspections = mergeList(prev.inspections, item.inspections, times);
        if (Array.isArray(prev.photos) || Array.isArray(item.photos)) prev.photos = mergeList(prev.photos, item.photos, times);
      }
    });
    return Array.from(map.values());
  }

  function mergeApiary(local, remote, times) {
    const out = Object.assign({}, remote || {}, local || {});
    LISTS.forEach((name) => {
      if ((local && local[name]) || (remote && remote[name])) out[name] = mergeList(remote && remote[name], local && local[name], times || {});
    });
    const localSettings = local && local.settings || {};
    const remoteSettings = remote && remote.settings || {};
    const deletedUserIds = []
      .concat(Array.isArray(remoteSettings.deletedUserIds) ? remoteSettings.deletedUserIds : [])
      .concat(Array.isArray(localSettings.deletedUserIds) ? localSettings.deletedUserIds : [])
      .map(String)
      .filter((id, index, list) => id && list.indexOf(id) === index);
    const deletedHiveIds = []
      .concat(Array.isArray(remoteSettings.deletedHiveIds) ? remoteSettings.deletedHiveIds : [])
      .concat(Array.isArray(localSettings.deletedHiveIds) ? localSettings.deletedHiveIds : [])
      .map(String)
      .filter((id, index, list) => id && list.indexOf(id) === index);
    out.settings = Object.assign({}, remoteSettings, localSettings, {
      deviceId: localSettings.deviceId || remoteSettings.deviceId || "",
      purgedDemoV1: localSettings.purgedDemoV1 === true || remoteSettings.purgedDemoV1 === true,
      deletedUserIds: deletedUserIds,
      deletedHiveIds: deletedHiveIds,
    });
    if (deletedHiveIds.length) {
      const gone = new Set(deletedHiveIds);
      out.hives = (out.hives || []).filter((hive) => hive && !gone.has(String(hive.id)));
    }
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

  function touchChanged(ops) {
    const times = readTimes();
    const now = Date.now();
    ops.forEach((op) => {
      times[recordKey(op.payload, 0)] = now;
    });
    writeTimes(times);
  }

  let cloudTimer = 0;
  let cloudBusy = false;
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

  function setBadge(on, text) {
    root.__murabbiCloudOn = on;
    const badge = root.document && root.document.getElementById("syncStatusBadge");
    if (!badge) return;
    badge.textContent = text;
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
      (hive.photos || []).forEach((photo) => {
        if (!photo.dataUrl && previous.get(photo.id)) photo.dataUrl = previous.get(photo.id);
      });
    });
  }

  async function quietPhotos() {
    if (Date.now() - photoQuietAt < 8000) return;
    if (!root.murabbiCloud || !root.APP || !root.APP.state) return;
    photoQuietAt = Date.now();
    try {
      const pulled = await root.murabbiCloud({ action: "pull" });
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
    if (screenBusy()) return;
    if (app._lastInput && Date.now() - app._lastInput < 12000) return;
    if (typeof app.render !== "function") return;
    app._allowCloudPaint = true;
    try { app.render(); } catch (error) { noteLag("paint"); }
    app._allowCloudPaint = false;
  }

  async function cloudCycle() {
    if (cloudBusy || !root.murabbiCloud || !root.APP || !root.APP.state) return;
    if (root.APP._lastInput && Date.now() - root.APP._lastInput < 2000) {
      scheduleCloud();
      return;
    }
    if (root.navigator && root.navigator.onLine === false) {
      setBadge(false, "محلي بلا شبكة");
      return;
    }
    cloudBusy = true;
    root.APP._fromCloud = true;
    let changed = false;
    try {
      const pulled = await root.murabbiCloud({ action: "pull" });
      if (!pulled || pulled.configured === false) {
        setBadge(false, "السحابة غير مهيأة");
        return;
      }
      if (!pulled.ok) {
        setBadge(false, "تعذر السحابة");
        return;
      }
      const times = Object.assign({}, readTimes(), pulled.times || {});
      const merged = mergeApiary(root.APP.state, pulled.state || {}, times);
      const before = canonical(stripState(root.APP.state));
      if (canonical(stripState(merged)) !== before) {
        root.APP.state = merged;
        root.APP._listsSorted = false;
        if (typeof root.murabbiNormalizeState === "function") root.murabbiNormalizeState(root.APP.state);
        const save = root.APP.saveState;
        root.APP._cloudWrite = true;
        try { save.call(root.APP); } catch (error) { noteLag("save"); }
        root.APP._cloudWrite = false;
        changed = true;
      }
      const localDirty = root.APP._localRev !== root.APP._pushedRev;
      if (!localDirty) {
        setBadge(true, "تمت المزامنة");
      } else {
        const pushed = await root.murabbiCloud({ action: "push", state: stripState(root.APP.state), times });
        if (pushed && pushed.ok && pushed.state) {
          root.APP._pushedRev = root.APP._localRev;
          const finalTimes = Object.assign({}, times, pushed.times || {});
          writeTimes(finalTimes);
          const finalState = mergeApiary(root.APP.state, pushed.state, finalTimes);
          if (canonical(stripState(finalState)) !== canonical(stripState(root.APP.state))) {
            root.APP.state = finalState;
            root.APP._listsSorted = false;
            if (typeof root.murabbiNormalizeState === "function") root.murabbiNormalizeState(root.APP.state);
            const save = root.APP.saveState;
            root.APP._cloudWrite = true;
            try { save.call(root.APP); } catch (error) { noteLag("save"); }
            root.APP._cloudWrite = false;
            changed = true;
          }
          setBadge(true, "تمت المزامنة");
        } else setBadge(false, "تعذر الرفع");
      }
    } catch (error) {
      setBadge(false, "محلي بلا شبكة");
    } finally {
      if (root.APP) {
        root.APP._fromCloud = false;
        root.APP._cloudWrite = false;
      }
      cloudBusy = false;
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
    for (let i = 0; i < photos.length; i += 1) {
      const photo = photos[i];
      if (photo.dataUrl && !photo.mediaId) {
        photo.mediaId = "media_" + (photo.id || ("ph" + i));
        changed = true;
      }
      if (!photo.dataUrl && photo.mediaId) photo.dataUrl = await mediaRead(photo.mediaId);
      if (photoNeedsUpload(photo)) {
        const put = await root.murabbiCloud({ action: "putMedia", id: photo.mediaId, dataUrl: photo.dataUrl });
        if (put && put.ok) {
          photo.cloud = true;
          changed = true;
          up += 1;
        }
      } else if (photoNeedsDownload(photo)) {
        const id = photo.mediaId || photo.id;
        const got = await root.murabbiCloud({ action: "getMedia", id });
        if (got && got.ok && got.dataUrl) {
          photo.dataUrl = got.dataUrl;
          if (!photo.mediaId) photo.mediaId = id;
          await mediaWrite(photo.mediaId, got.dataUrl);
          down += 1;
          changed = true;
          if (typeof app.paintPhoto === "function") app.paintPhoto(photo.id);
        }
      }
    }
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

  async function syncAudio() {
    const app = root.APP;
    if (!app || !app.state || !root.murabbiCloud) return { up: 0, down: 0 };
    const clips = [];
    (app.state.hives || []).forEach((hive) => (hive.inspections || []).forEach((item) => clips.push(item)));
    (app.state.messages || []).forEach((item) => clips.push(item));
    let changed = false;
    let up = 0;
    let down = 0;
    for (let i = 0; i < clips.length; i += 1) {
      const clip = clips[i];
      if (clip.audioDataUrl && !clip.audioId) {
        clip.audioId = "aud_" + (clip.id || ("c" + i));
        changed = true;
      }
      if (clip.audioDataUrl && !clip.audioCloud && clip.audioId) {
        const put = await root.murabbiCloud({ action: "putMedia", id: clip.audioId, dataUrl: clip.audioDataUrl });
        if (put && put.ok) {
          clip.audioCloud = true;
          changed = true;
          up += 1;
        }
      } else if (clip.audioCloud && !clip.audioDataUrl && clip.audioId) {
        const got = await root.murabbiCloud({ action: "getMedia", id: clip.audioId });
        if (got && got.ok && got.dataUrl) {
          clip.audioDataUrl = got.dataUrl;
          changed = true;
          down += 1;
        }
      }
    }
    if (changed) {
      try { app.saveState(); } catch (error) { noteLag("audio-save"); }
    }
    return { up, down };
  }

  function scheduleCloud() {
    if (cloudTimer) root.clearTimeout(cloudTimer);
    cloudTimer = root.setTimeout(() => { cloudTimer = 0; cloudCycle(); }, 1500);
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
  root.MurabbiSync = Object.assign(api, { journal, recoverMirror, noteLag, storageMode, pushPending, mergeApiary, photoNeedsUpload, photoNeedsDownload, lag, heads, stabilizeUsers });

  function install() {
    const app = root.APP;
    if (!app || typeof app.saveState !== "function" || app.__murabbiSyncInstalled) return;
    app.__murabbiSyncInstalled = true;
    const previousSave = app.saveState;
    app.saveState = function () {
      const result = previousSave.apply(this, arguments);
      if (result !== false && this.state && !this._cloudWrite) {
        this._listsSorted = false;
        this._localRev = (this._localRev || 0) + 1;
        const snapshot = this.state;
        Promise.resolve().then(() => journal(snapshot)).catch(() => noteLag("journal"));
      }
      return result;
    };
    const previousRender = app.render;
    if (typeof previousRender === "function" && !app.__murabbiRenderLocked) {
      app.__murabbiRenderLocked = true;
      app.render = function () {
        if (this._userNav || this._allowCloudPaint) {
          this._userNav = false;
          return previousRender.apply(this, arguments);
        }
        if (this._fromCloud) return;
        const doc = root.document;
        const el = doc && doc.activeElement;
        const editing = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
        const dirty = root.NAV_GUARD && root.NAV_GUARD.isDirty;
        const gesture = this._lastInput && Date.now() - this._lastInput < 8000;
        if (this._lastInput && !gesture && (editing || dirty || userHolding())) return;
        return previousRender.apply(this, arguments);
      };
    }
    const previousInit = app.init;
    if (typeof previousInit === "function") {
      app.init = function () {
        const result = previousInit.apply(this, arguments);
        if (this._localRev == null) this._localRev = 1;
        if (this._pushedRev == null) this._pushedRev = 0;
        Promise.resolve().then(() => recoverMirror()).then(() => scheduleCloud()).catch(() => noteLag("recover"));
        if (root.setInterval) root.setInterval(() => scheduleCloud(), 25000);
        if (root.addEventListener) root.addEventListener("online", () => scheduleCloud());
        return result;
      };
    }
  }

  install();
})(typeof window !== "undefined" ? window : globalThis);
