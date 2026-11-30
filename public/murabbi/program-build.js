/* دفعة المرجع: لوحة المتابعة، تاريخ الخلية، الصحة، الملكات، الإنتاج، وقفل الجهاز */
(function () {
  if (!window.APP) return;

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&" + "amp;")
      .replace(/</g, "&" + "lt;")
      .replace(/>/g, "&" + "gt;")
      .replace(/"/g, "&" + "quot;");
  }

  function who() {
    const user = APP.getCurrentUser ? APP.getCurrentUser() : null;
    return user || { id: "", name: "غير معروف" };
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function rid(prefix) {
    return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  }

  function grams(value) {
    const number = Math.round(Number(value) || 0);
    return number;
  }

  function note(action, kind, summary, detail) {
    if (typeof APP.logActivity === "function") {
      APP.logActivity({ action, kind, targetId: "", summary, detail: detail || "" });
    }
    APP.state.syncQueue = Array.isArray(APP.state.syncQueue) ? APP.state.syncQueue : [];
    APP.state.syncQueue.unshift({
      id: rid("sync"),
      at: new Date().toISOString(),
      action,
      summary,
      detail: detail || "",
      by: who().name,
      status: "local",
    });
    APP.state.syncQueue = APP.state.syncQueue.slice(0, 200);
  }

  function stock(state) {
    let bulk = 0;
    let packed = 0;
    (state.inventoryMoves || []).forEach((move) => {
      const amount = grams(move.grams);
      if (move.bucket === "bulk") bulk += amount;
      if (move.bucket === "packed") packed += amount;
    });
    const revenue = (state.sales || []).reduce((sum, sale) => sum + (sale.reversed ? 0 : Number(sale.price) || 0), 0);
    return { bulk, packed, revenue };
  }

  function harvestedGrams(state) {
    return (state.harvests || []).reduce((sum, item) => sum + Math.max(0, grams(item.grams)), 0);
  }

  function extractedGrams(state) {
    return (state.extractions || []).reduce((sum, item) => sum + Math.max(0, grams(item.grams)), 0);
  }

  APP.programStock = function () {
    return stock(this.state);
  };

  const originalAccessible = APP.getAccessibleHives;
  APP.getAccessibleHives = function () {
    const user = this.getCurrentUser();
    if (user && user.role === "regional") {
      const hives = Array.isArray(this.state.hives) ? this.state.hives : [];
      const values = new Set(Array.isArray(user.scopeValues) ? user.scopeValues : []);
      if (user.scopeType === "all") return hives;
      if (user.scopeType === "site") return hives.filter((hive) => values.has(hive.site));
      if (user.scopeType === "apiary") return hives.filter((hive) => values.has(hive.apiary));
      if (user.scopeType === "stand") return hives.filter((hive) => values.has(hive.stand));
      if (user.scopeType === "hives") return hives.filter((hive) => values.has(hive.id));
      return [];
    }
    return originalAccessible.call(this);
  };

  const originalCanPage = APP.canPage;
  APP.canPage = function (tab) {
    const user = this.getCurrentUser();
    if (user && user.role === "regional" && (tab === "reports" || tab === "home" || tab === "hives" || tab === "tasks")) return true;
    return originalCanPage.call(this, tab);
  };

  APP.setUserRole = function (id, role) {
    if (!this.isAdmin() || (role !== "worker" && role !== "regional")) return;
    const user = (this.state.users || []).find((item) => item.id === id);
    if (!user || user.role === "admin") return;
    user.role = role;
    note("edit", "task", "دور المستخدم", (user.name || "") + " → " + role);
    this.saveState();
    this.render();
    this.toast(role === "regional" ? "أصبح مدير نطاق حسب الخلايا المحددة" : "عاد حساباً عاملاً");
  };

  APP.markTaskStarted = function (taskId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    if (!task || task.cancelledAt) return;
    task.startedAt = task.startedAt || new Date().toISOString();
    task.blockedReason = "";
    this.saveState();
    this.render();
  };

  APP.blockTask = function (taskId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    if (!task || task.cancelledAt) return;
    const reason = window.prompt("سبب تعذر التنفيذ", task.blockedReason || "");
    if (!reason) return;
    task.blockedReason = reason.trim();
    note("edit", "task", task.title, "تعذر التنفيذ: " + task.blockedReason);
    this.saveState();
    this.render();
  };

  APP.cancelTask = function (taskId) {
    if (!this.isAdmin()) return;
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    if (!task) return;
    if (!window.confirm("إلغاء المهمة مع إبقاء سجلها؟ لن تُحذف.")) return;
    task.cancelledAt = new Date().toISOString();
    note("edit", "task", task.title, "أُلغيت مع حفظ التاريخ");
    this.saveState();
    this.render();
  };

  function hiveName(id) {
    const hive = (APP.state.hives || []).find((item) => item.id === id);
    return hive ? hive.code : id;
  }

  APP.renderHiveTimeline = function (hiveId) {
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    if (!hive) return "<p>الخلية غير موجودة</p>";
    const events = [];
    (hive.inspections || []).forEach((item) => {
      events.push({ at: item.date || item.createdAt || "", title: "فحص", detail: "نحل " + (item.framesBees ?? "—") + " • حضنة " + (item.framesBrood ?? "—") + " • " + (item.notes || ""), by: item.by || item.createdByName || "" });
    });
    (hive.photos || []).forEach((item) => {
      events.push({ at: item.date || "", title: "صورة", detail: "صورة محفوظة على الجهاز", by: "" });
    });
    (hive.transfers || []).forEach((item) => {
      events.push({ at: item.date || "", title: "نقل", detail: item.notes || item.to || "انتقال", by: item.by || "" });
    });
    (this.state.frameTransfersLog || []).forEach((item) => {
      if (item.donorCode === hive.code || item.recipientCode === hive.code) {
        events.push({ at: item.date, title: "دعم براويز", detail: item.donorCode + " ← " + item.recipientCode + " • " + item.count, by: item.by || "" });
      }
    });
    (this.state.careLogs || []).forEach((item) => {
      if (item.hiveId === hive.id) events.push({ at: item.date, title: item.kind === "feed" ? "تغذية" : item.kind === "treat" ? "علاج" : "ملاحظة صحية", detail: (item.product || "") + " " + (item.dose || "") + " " + (item.notes || ""), by: item.byName || "" });
    });
    (this.state.harvests || []).forEach((item) => {
      if ((item.hiveIds || []).includes(hive.id)) events.push({ at: item.date, title: "جني", detail: item.grams + " غ", by: item.byName || "" });
    });
    (this.state.tasks || []).forEach((task) => {
      if ((task.hiveIds || []).includes(hive.id)) events.push({ at: task.dueDate || "", title: "مهمة", detail: (task.title || "") + " • " + (this.taskWaitingLabel ? this.taskWaitingLabel(task) : ""), by: "" });
    });
    events.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    const inspections = hive.inspections || [];
    let compare = "";
    if (inspections.length >= 2) {
      const now = inspections[0];
      const prev = inspections[1];
      compare = '<div class="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-[11px]">مقارنة آخر فحص بالسابق: النحل ' + (Number(now.framesBees || 0) - Number(prev.framesBees || 0)) + " • الحضنة " + (Number(now.framesBrood || 0) - Number(prev.framesBrood || 0)) + " • العسل " + (Number(now.framesHoney || 0) - Number(prev.framesHoney || 0)) + "</div>";
    }
    const rows = events.length
      ? events.map((event) => '<article class="bg-white rounded-2xl border p-3"><div class="flex justify-between gap-2"><b class="text-sm">' + esc(event.title) + '</b><span class="text-[10px] text-slate-400" dir="ltr">' + esc(event.at) + "</span></div><p class=\"text-[11px] text-slate-600\">" + esc(event.detail) + "</p>" + (event.by ? '<p class="text-[10px] text-slate-400">' + esc(event.by) + "</p>" : "") + "</article>").join("")
      : '<p class="text-xs text-slate-500">لا أحداث مسجلة بعد لهذه الخلية.</p>';
    const options = inspections.map((item, index) => '<option value="' + index + '">' + esc(item.date || index) + "</option>").join("");
    const picker = inspections.length >= 2
      ? '<div class="bg-white border rounded-2xl p-3 space-y-2"><p class="text-[11px] font-bold">قارن فحصين</p><div class="grid grid-cols-2 gap-2"><select id="cmpA" class="border rounded-xl p-2 text-xs">' + options + '</select><select id="cmpB" class="border rounded-xl p-2 text-xs">' + options + '</select></div><button type="button" onclick="APP.compareChosenInspections(\'' + hive.id + '\')" class="w-full py-2 rounded-xl bg-slate-900 text-white text-[11px] font-extrabold">اعرض الفرق</button><div id="cmpOut" class="text-[11px]"></div></div>'
      : "";
    const seasonLines = (this.state.harvests || []).filter((item) => (item.hiveIds || []).includes(hive.id)).map((item) => {
      const season = (this.state.seasons || []).find((row) => row.id === item.seasonId);
      return '<div class="text-[11px]">' + esc(item.date) + " • " + item.grams + " غ • " + esc(season ? season.name : "بلا موسم") + "</div>";
    }).join("");
    const pics = (hive.photos || []).filter((photo) => photo.dataUrl).slice(0, 2);
    const picHtml = pics.length >= 2 ? '<div class="grid grid-cols-2 gap-2"><img alt="" class="rounded-xl h-28 w-full object-cover" src="' + pics[0].dataUrl + '"/><img alt="" class="rounded-xl h-28 w-full object-cover" src="' + pics[1].dataUrl + '"/></div>' : "";
    const careEffect = (this.state.careLogs || []).filter((item) => item.hiveId === hive.id).map((item) => {
      const ordered = inspections.slice().sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
      const before = ordered.filter((row) => String(row.date || "") <= String(item.date || "")).pop();
      const after = ordered.find((row) => String(row.date || "") > String(item.date || ""));
      if (!before || !after) return '<div class="text-[11px]">' + esc(item.date) + " " + esc(item.product || item.kind) + " • لا فحص قبلها وبعدها للمقارنة</div>";
      return '<div class="text-[11px]">' + esc(item.date) + " " + esc(item.product || item.kind) + " • تغير النحل " + (Number(after.framesBees || 0) - Number(before.framesBees || 0)) + " • الحضنة " + (Number(after.framesBrood || 0) - Number(before.framesBrood || 0)) + "</div>";
    }).join("");
    return '<div class="space-y-3 animate-fade-in"><div class="flex items-center gap-2"><button type="button" onclick="APP.triggerBack()" class="w-9 h-9 rounded-full bg-white border font-bold">→</button><div><h2 class="font-black text-lg">تاريخ ' + esc(hive.code) + '</h2><p class="text-[11px] text-slate-500">' + esc(hive.site || "") + "</p></div></div>" + compare + picker + picHtml + (careEffect ? '<div class="bg-emerald-50 border rounded-2xl p-3"><b class="text-xs">ما بعد التغذية أو العلاج</b>' + careEffect + "</div>" : "") + (seasonLines ? '<div class="bg-amber-50 border rounded-2xl p-3"><b class="text-xs">إنتاج الخلية حسب الموسم</b>' + seasonLines + "</div>" : "") + rows + "</div>";
  };

  const originalHive = APP.renderHiveDetailView;
  if (typeof originalHive === "function") {
    APP.renderHiveDetailView = function (hiveId) {
      const html = originalHive.apply(this, arguments);
      const button = '<button type="button" onclick="APP.pushView({name:\'hive_timeline\',hiveId:\'' + hiveId + '\'})" class="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold">التاريخ الكامل للخلية</button>';
      if (html.indexOf("سجل الفحوصات السابقة") >= 0) return html.replace("سجل الفحوصات السابقة", button + '<div class="h-2"></div>سجل الفحوصات السابقة');
      return button + html;
    };
  }

  APP.renderHomeBoard = function () {
    if (this.canSee && !this.canSee("view_home_follow")) return "";
    const hives = this.getAccessibleHives();
    const lights = { strong: 0, medium: 0, weak: 0, empty: 0 };
    const stale = [];
    const limit = Date.now() - 14 * 86400000;
    hives.forEach((hive) => {
      const light = this.getTrafficLight(hive);
      lights[light.code] = (lights[light.code] || 0) + 1;
      const last = (hive.inspections || [])[0];
      const when = last && last.date ? new Date(last.date).getTime() : 0;
      if (hive.status === "active" && (!when || when < limit)) stale.push(hive);
    });
    const overdue = (this.state.tasks || []).filter((task) => {
      if (task.cancelledAt) return false;
      const waiting = this.taskWaitingLabel ? this.taskWaitingLabel(task) : "";
      return task.dueDate && task.dueDate < today() && waiting !== "اكتملت";
    });
    const sync = typeof window !== "undefined" && window.__murabbiCloudOn ? "نفس الخلايا على الجوال والكمبيوتر" : "تتم مزامنة الخلايا بين الأجهزة";
    const boxes = [
      ["الخلايا", hives.length],
      ["قوية", lights.strong || 0],
      ["ضعيفة", lights.weak || 0],
      ["تحتاج فحصاً", stale.length],
      ["مهام متأخرة", overdue.length],
    ];
    return (
      '<!--view:home_follow--><section class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">متابعة اليوم</h3><span class="text-[10px] text-slate-500">' + esc(sync) + '</span></div>' +
      '<button type="button" onclick="APP.pushView({name:\'daily_follow\'})" class="w-full py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-extrabold">فتح المتابعة اليومية</button>' +
      '<div class="grid grid-cols-5 gap-1">' + boxes.map((box) => '<div class="rounded-xl bg-slate-50 p-1.5 text-center"><div class="font-black text-sm">' + box[1] + '</div><div class="text-[9px] text-slate-500">' + box[0] + "</div></div>").join("") + "</div>" +
      "</section><!--/view:home_follow-->"
    );
  };

  const originalHome = APP.renderHomeTab;
  if (typeof originalHome === "function") {
    APP.renderHomeTab = function () {
      const html = originalHome.apply(this, arguments);
      const board = this.renderHomeBoard();
      if (html.indexOf("<!--slot:follow-->") >= 0) return html.replace("<!--slot:follow-->", board);
      return board + html;
    };
  }

  function field(id, label, value, type) {
    return '<label class="text-[11px] font-bold text-slate-500">' + esc(label) + '</label><input id="' + id + '" type="' + (type || "text") + '" value="' + esc(value || "") + '" class="w-full border rounded-xl p-2.5 text-xs font-bold mb-2" />';
  }

  function hiveOptions(selected) {
    return (APP.getAccessibleHives ? APP.getAccessibleHives() : APP.state.hives).map((hive) => '<option value="' + hive.id + '"' + (hive.id === selected ? " selected" : "") + ">" + esc(hive.code) + "</option>").join("");
  }

  APP.opsTab = APP.opsTab || "care";

  APP.renderOpsPage = function () {
    const tab = this.opsTab || "care";
    const chip = (id, label) => '<button type="button" onclick="APP.opsTab=\'' + id + '\'; APP.render()" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border ' + (tab === id ? "bg-emerald-800 text-white" : "bg-white") + '">' + label + "</button>";
    let body = "";
    if (tab === "care") body = renderCare();
    else if (tab === "queens") body = renderQueens();
    else if (tab === "seasons") body = renderSeasons();
    else body = renderProduction();
    return '<div class="space-y-3 animate-fade-in"><div class="flex items-center gap-2"><button type="button" onclick="APP.closeSettingsPage()" class="w-9 h-9 rounded-full bg-white border font-bold">→</button><div><h2 class="font-black text-lg">التشغيل والإنتاج</h2><p class="text-[11px] text-slate-500">منفصل عن توزيع المصروفات الحالي</p></div></div><div class="flex gap-1.5 overflow-x-auto">' + chip("care", "الصحة") + chip("queens", "الملكات") + chip("seasons", "المواسم") + chip("production", "الجني والمخزون") + "</div>" + body + "</div>";
  };

  function renderCare() {
    const rows = (APP.state.careLogs || []).slice(0, 30).map((item) => '<div class="bg-white border rounded-xl p-2 text-[11px]"><b>' + esc(hiveName(item.hiveId)) + "</b> • " + esc(item.date) + "<div>" + esc(item.kind) + " • " + esc(item.product || "") + " • " + esc(item.dose || "") + "</div></div>").join("");
    return '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.saveCareLog(event)" data-guard-form="true" data-guard-label="سجل صحي" class="bg-white rounded-2xl border p-3 space-y-1"><select name="hiveId" class="w-full border rounded-xl p-2 text-xs font-bold">' + hiveOptions() + '</select><select name="kind" class="w-full border rounded-xl p-2 text-xs font-bold"><option value="feed">تغذية</option><option value="treat">علاج</option><option value="health">ملاحظة صحية</option></select>' + field("careProduct", "المنتج", "") + field("careDose", "الجرعة أو الكمية المسجلة", "") + field("careWithdraw", "أيام التوقف قبل الجني", "14", "number") + field("careFollow", "موعد المتابعة", "", "date") + '<button class="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">حفظ السجل الصحي</button></form>' + rows;
  }

  APP.saveCareLog = function (event) {
    if (event && event.preventDefault) event.preventDefault();
    const form = event.target;
    const actor = who();
    const item = {
      id: rid("care"),
      hiveId: form.hiveId.value,
      kind: form.kind.value,
      product: document.getElementById("careProduct").value.trim(),
      dose: document.getElementById("careDose").value.trim(),
      followUp: document.getElementById("careFollow").value,
      withdrawDays: Math.max(0, grams(document.getElementById("careWithdraw").value || 14)),
      date: today(),
      byId: actor.id,
      byName: actor.name,
      notes: "",
    };
    this.state.careLogs.unshift(item);
    note("create", "inspection", "سجل صحي " + hiveName(item.hiveId), item.product);
    this.saveState();
    this.render();
    return false;
  };

  function renderQueens() {
    const rows = (APP.state.queens || []).map((item) => '<div class="bg-white border rounded-xl p-2 text-[11px]"><b>' + esc(item.code) + "</b> • " + esc(hiveName(item.hiveId)) + (item.replacedAt ? " • استُبدلت " + esc(item.replacedAt) : "") + "<div>" + esc(item.strain || "سلالة غير موثقة") + " • " + esc(item.source || "") + "</div><button type=\"button\" onclick=\"APP.moveQueen('" + item.id + "')\" class=\"mt-1 text-[10px] font-extrabold text-emerald-800\">نقل إلى خلية أخرى</button> <button type=\"button\" onclick=\"APP.replaceQueen('" + item.id + "')\" class=\"mt-1 text-[10px] font-extrabold text-rose-800\">تسجيل استبدال</button></div>").join("");
    const fromHives = (APP.state.hives || []).filter((hive) => hive.pedigree && hive.pedigree.queenCode && hive.pedigree.queenCode !== "-").map((hive) => '<div class="text-[11px] text-slate-600">من البطاقة: ' + esc(hive.code) + " • " + esc(hive.pedigree.queenCode) + " • " + esc(hive.pedigree.strain || "") + "</div>").join("");
    return '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.saveQueen(event)" class="bg-white rounded-2xl border p-3">' + field("queenCode", "رمز الملكة", "") + '<select name="hiveId" class="w-full border rounded-xl p-2 text-xs font-bold mb-2">' + hiveOptions() + "</select>" + field("queenStrain", "السلالة إن كانت موثقة", "") + field("queenSource", "المصدر", "") + '<button class="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">حفظ الملكة</button></form><div class="space-y-1">' + fromHives + rows + "</div>";
  }

  APP.saveQueen = function (event) {
    event.preventDefault();
    const code = document.getElementById("queenCode").value.trim();
    if (!code) return false;
    const actor = who();
    this.state.queens.unshift({
      id: rid("queen"),
      code,
      hiveId: event.target.hiveId.value,
      strain: document.getElementById("queenStrain").value.trim(),
      source: document.getElementById("queenSource").value.trim(),
      date: today(),
      byId: actor.id,
      byName: actor.name,
    });
    note("create", "inspection", "ملكة " + code, "");
    this.saveState();
    this.render();
    return false;
  };

  function renderSeasons() {
    const rows = (APP.state.seasons || []).map((item) => '<div class="bg-white border rounded-xl p-2 text-[11px]"><b>' + esc(item.name) + "</b> • " + esc(item.pasture || "") + "<div>" + esc(item.start || "") + " → " + esc(item.end || "") + "</div></div>").join("");
    return '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.saveSeason(event)" class="bg-white rounded-2xl border p-3">' + field("seasonName", "اسم الموسم", "") + field("seasonPasture", "المرعى", "") + field("seasonRegion", "المنطقة", "") + field("seasonBloom", "حالة الإزهار", "") + field("seasonWeather", "الطقس المسجل", "") + field("seasonStart", "البداية", "", "date") + field("seasonEnd", "النهاية", "", "date") + '<button class="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">حفظ الموسم</button></form>' + rows + renderPins();
  }

  APP.saveSeason = function (event) {
    event.preventDefault();
    const name = document.getElementById("seasonName").value.trim();
    if (!name) return false;
    this.state.seasons.unshift({
      id: rid("season"),
      name,
      pasture: document.getElementById("seasonPasture").value.trim(),
      region: document.getElementById("seasonRegion").value.trim(),
      start: document.getElementById("seasonStart").value,
      end: document.getElementById("seasonEnd").value,
      bloom: document.getElementById("seasonBloom").value.trim(),
      weather: document.getElementById("seasonWeather").value.trim(),
    });
    this.saveState();
    this.render();
    return false;
  };

  function renderProduction() {
    const totals = stock(APP.state);
    const openHarvest = harvestedGrams(APP.state) - extractedGrams(APP.state);
    const seasons = (APP.state.seasons || []).map((item) => '<option value="' + item.id + '">' + esc(item.name) + "</option>").join("");
    const harvestOptions = (APP.state.harvests || []).map((item) => '<option value="' + item.id + '">' + esc(item.date) + " • " + item.grams + " غ</option>").join("");
    return (
      '<div class="grid grid-cols-3 gap-2 text-center">' +
      '<div class="bg-white border rounded-xl p-2"><div class="text-[10px]">سائب غ</div><b>' + totals.bulk + '</b></div>' +
      '<div class="bg-white border rounded-xl p-2"><div class="text-[10px]">معبأ غ</div><b>' + totals.packed + '</b></div>' +
      '<div class="bg-white border rounded-xl p-2"><div class="text-[10px]">مبيعات</div><b>' + totals.revenue + "</b></div></div>" +
      '<p class="text-[11px] text-slate-500">الجني المتبقي قبل الاستخلاص: ' + openHarvest + " غ. الاستخلاص لا يضاعف الجني، والتعبئة تنقل الكمية ولا تنسخها.</p>" +
      '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.saveHarvest(event)" class="bg-white border rounded-2xl p-3"><h3 class="font-extrabold text-sm mb-1">جني</h3><div class="max-h-28 overflow-auto border rounded-xl p-2 mb-1 space-y-1">' + (APP.getAccessibleHives ? APP.getAccessibleHives() : APP.state.hives).map((hive) => '<label class="flex items-center gap-2 text-[11px] font-bold"><input type="checkbox" name="harvestHive" value="' + hive.id + '"> ' + esc(hive.code) + "</label>").join("") + '</div><select name="seasonId" class="w-full border rounded-xl p-2 text-xs mb-1"><option value="">بدون موسم</option>' + seasons + "</select>" + field("harvestGrams", "الغرامات لكل العملية", "", "number") + '<button class="w-full py-2 rounded-xl bg-amber-500 text-emerald-950 text-xs font-extrabold">تسجيل الجني</button></form>' +
      '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.saveExtraction(event)" class="bg-white border rounded-2xl p-3"><h3 class="font-extrabold text-sm mb-1">استخلاص من عمليات جني</h3><div class="max-h-28 overflow-auto border rounded-xl p-2 mb-1 space-y-1">' + (APP.state.harvests || []).map((item) => '<label class="flex items-center gap-2 text-[11px] font-bold"><input type="checkbox" name="extractHarvest" value="' + item.id + '"> ' + esc(item.date) + " • " + item.grams + " غ</label>").join("") + "</div>" + field("extractGrams", "غرامات داخلة للمخزون السائب", "", "number") + '<button class="w-full py-2 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">تسجيل الاستخلاص</button></form>' +
      '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.packHoney(event)" class="bg-white border rounded-2xl p-3"><h3 class="font-extrabold text-sm mb-1">تعبئة</h3>' + field("packGrams", "غرامات من السائب إلى المعبأ", "", "number") + '<button class="w-full py-2 rounded-xl bg-slate-800 text-white text-xs font-extrabold">نقل إلى المعبأ</button></form>' +
      '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.saveSale(event)" class="bg-white border rounded-2xl p-3"><h3 class="font-extrabold text-sm mb-1">بيع</h3><select name="bucket" class="w-full border rounded-xl p-2 text-xs mb-1"><option value="packed">من المعبأ</option><option value="bulk">من السائب</option></select>' + field("saleGrams", "الغرامات", "", "number") + field("salePrice", "السعر", "", "number") + '<button class="w-full py-2 rounded-xl bg-emerald-800 text-white text-xs font-extrabold">تسجيل البيع</button></form>' +
      '<button type="button" onclick="APP.downloadHarvestCsv()" class="w-full py-2 rounded-xl bg-white border text-[11px] font-extrabold">تنزيل الجني والمخزون CSV</button>' +
      (APP.state.sales || []).slice(0, 12).map((sale) => '<div class="bg-white border rounded-xl p-2 text-[11px] flex justify-between gap-2"><span>' + sale.grams + " غ • " + sale.price + (sale.reversed ? " • مُلغى بقيد عكسي" : "") + '</span>' + (!sale.reversed ? '<button type="button" onclick="APP.reverseSale(\'' + sale.id + '\')" class="text-rose-700 font-bold">قيد عكسي</button>' : "") + "</div>").join("")
    );
  }

  APP.saveHarvest = function (event) {
    event.preventDefault();
    const amount = Math.max(0, grams(document.getElementById("harvestGrams").value));
    if (!amount) return false;
    const actor = who();
    const hiveId = event.target.hiveId.value;
    this.state.harvests.unshift({
      id: rid("harvest"),
      date: today(),
      hiveIds: [hiveId],
      seasonId: event.target.seasonId.value,
      site: ((this.state.hives || []).find((hive) => hive.id === hiveId) || {}).site || "",
      grams: amount,
      byId: actor.id,
      byName: actor.name,
    });
    note("create", "expense", "جني " + hiveName(hiveId), amount + " غ");
    this.saveState();
    this.render();
    return false;
  };

  APP.saveExtraction = function (event) {
    event.preventDefault();
    const amount = Math.max(0, grams(document.getElementById("extractGrams").value));
    const harvestId = event.target.harvestId.value;
    if (!amount || !harvestId) return false;
    if (extractedGrams(this.state) + amount > harvestedGrams(this.state)) {
      this.toast("لا يمكن استخلاص أكثر من الجني المسجل");
      return false;
    }
    const id = rid("extract");
    this.state.extractions.unshift({ id, date: today(), harvestIds: [harvestId], grams: amount });
    this.state.inventoryMoves.unshift({ id: rid("move"), bucket: "bulk", grams: amount, ref: id, at: new Date().toISOString() });
    this.saveState();
    this.render();
    return false;
  };

  APP.packHoney = function (event) {
    event.preventDefault();
    const amount = Math.max(0, grams(document.getElementById("packGrams").value));
    if (!amount) return false;
    if (stock(this.state).bulk < amount) {
      this.toast("السائب لا يكفي");
      return false;
    }
    const at = new Date().toISOString();
    this.state.inventoryMoves.unshift({ id: rid("move"), bucket: "bulk", grams: -amount, ref: "pack", at });
    this.state.inventoryMoves.unshift({ id: rid("move"), bucket: "packed", grams: amount, ref: "pack", at });
    this.saveState();
    this.render();
    return false;
  };

  APP.saveSale = function (event) {
    event.preventDefault();
    const amount = Math.max(0, grams(document.getElementById("saleGrams").value));
    const price = Number(document.getElementById("salePrice").value) || 0;
    const bucket = event.target.bucket.value;
    if (!amount || price < 0) return false;
    const have = stock(this.state)[bucket];
    if (have < amount) {
      this.toast("الرصيد لا يكفي");
      return false;
    }
    const id = rid("sale");
    this.state.sales.unshift({ id, grams: amount, price, bucket, date: today(), reversed: false, byId: who().id });
    this.state.inventoryMoves.unshift({ id: rid("move"), bucket, grams: -amount, ref: id, at: new Date().toISOString() });
    note("create", "expense", "بيع عسل", amount + " غ / " + price);
    this.saveState();
    this.render();
    return false;
  };

  APP.reverseSale = function (id) {
    if (!this.isAdmin()) return;
    const sale = (this.state.sales || []).find((item) => item.id === id);
    if (!sale || sale.reversed) return;
    sale.reversed = true;
    sale.reversedAt = new Date().toISOString();
    this.state.inventoryMoves.unshift({ id: rid("move"), bucket: sale.bucket, grams: sale.grams, ref: id + "_reverse", at: sale.reversedAt });
    note("edit", "expense", "قيد عكسي لبيع", sale.grams + " غ");
    this.saveState();
    this.render();
  };

  function pinHash(pin) {
    let hash = 2166136261;
    const text = "murabbi-device:" + pin;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
  }

  APP.setDevicePin = function () {
    if (!this.isAdmin()) return;
    const pin = window.prompt("رمز من 4 أرقام لقفل هذا الجهاز. اتركه فارغاً لإلغاء القفل.", "");
    if (pin === null) return;
    if (!pin) {
      delete this.state.settings.devicePinHash;
      sessionStorage.removeItem("murabbi_pin_ok");
      this.saveState();
      this.toast("أُلغي قفل الجهاز");
      return;
    }
    if (!/^\d{4,6}$/.test(pin)) {
      this.toast("الرمز 4 إلى 6 أرقام");
      return;
    }
    this.state.settings.devicePinHash = pinHash(pin);
    sessionStorage.setItem("murabbi_pin_ok", "1");
    this.saveState();
    this.toast("قُفل الجهاز بهذا الرمز");
  };

  APP.unlockDevice = function () {
    const input = document.getElementById("devicePinInput");
    const pin = input ? input.value : "";
    if (pinHash(pin) === this.state.settings.devicePinHash) {
      sessionStorage.setItem("murabbi_pin_ok", "1");
      const cover = document.getElementById("deviceLock");
      if (cover) cover.remove();
      return;
    }
    this.toast("الرمز غير صحيح");
  };

  APP.showDeviceLock = function () {
    if (!this.state.settings || !this.state.settings.devicePinHash) return;
    if (sessionStorage.getItem("murabbi_pin_ok") === "1") return;
    if (document.getElementById("deviceLock")) return;
    const cover = document.createElement("div");
    cover.id = "deviceLock";
    cover.className = "fixed inset-0 z-[10000] bg-emerald-950 text-white flex items-center justify-center p-6";
    cover.innerHTML = '<div class="w-full max-w-xs space-y-3 text-center"><h2 class="font-black text-xl">المُربّي الذكي</h2><p class="text-xs text-emerald-100">هذا قفل للجهاز فقط، وليس دخولاً مستقلاً بعد.</p><input id="devicePinInput" type="password" inputmode="numeric" class="w-full rounded-xl p-3 text-center text-slate-900 font-black" placeholder="الرمز" /><button type="button" onclick="APP.unlockDevice()" class="w-full py-3 rounded-xl bg-amber-400 text-emerald-950 font-extrabold">دخول</button></div>';
    document.body.appendChild(cover);
  };

  const ROADMAP = [
    ["المرحلة 1 — حماية الموجود", "الصفحات السبع والفحص والخلايا والمهام والرسائل والمصروفات", true],
    ["المرحلة 1", "صلاحيات العامل وحفظها قبل التطبيق", true],
    ["المرحلة 1", "سجل العمليات للتعديل والحذف", true],
    ["المرحلة 1", "النسخ JSON والرفع اليدوي", true],
    ["المرحلة 1", "لوحة متابعة اليوم والخلايا المتأخرة", true],
    ["المرحلة 1", "تاريخ الخلية ومقارنة آخر فحصين", true],
    ["المرحلة 1", "دورة المهمة حتى التعذر والإلغاء المحفوظ", true],
    ["المرحلة 1", "قفل رمز على الجهاز", true],
    ["المرحلة 2 — دخول ومزامنة آمنة", "حساب مستقل وكلمة مرور وRLS", false],
    ["المرحلة 2", "IndexedDB وطابور مزامنة وتعارضات", false],
    ["المرحلة 2", "صور في ملفات مستقلة لا داخل السجل", false],
    ["المرحلة 3 — الفحص", "فحص متتابع ومسودة وفحص بلا اتصال كما هو محلياً", true],
    ["المرحلة 3", "تحليل صور بموافقة ودرجة ثقة وخادم وسيط", false],
    ["المرحلة 4", "صحة وتغذية وعلاج بتاريخ", true],
    ["المرحلة 4", "سجل ملكات مرتبط بالخلية دون نسب غير موثق", true],
    ["المرحلة 4", "مدير نطاق على مواقع محددة", true],
    ["المرحلة 5", "جني واستخلاص ومخزون بالغرام وبيع بقيد عكسي", true],
    ["المرحلة 5", "عدم تغيير قواعد توزيع المصروفات القديمة", true],
    ["المرحلة 5", "PDF وExcel وكشف زمني للشركاء", false],
    ["المرحلة 6", "مواسم ومراعٍ للربط", true],
    ["المرحلة 6", "خريطة وتوقعات ومساعد يغيّر البيانات وحده", false],
    ["المرحلة 3", "فحص الخلية التالية ومسودة آخر إدخال وإظهار الفحص السابق", true],
    ["المرحلة 3", "تصنيف صورة الفحص: عامة، مدخل، براويز، ملكة، صحة", true],
    ["المرحلة 4", "ملاحظة ووقت عند تعليم خلية المهمة منفَّذة", true],
    ["المرحلة 5", "تثبيت نسب الشركاء على المصروف الجديد دون إعادة حساب القديم", true],
    ["المرحلة 5", "تقرير إنتاج ومخزون وصحة مع التصفية داخل التقارير", true],
    ["المرحلة 1", "تصدير بلا وسائط وملخص قبل دمج النسخة", true],
    ["المرحلة 7 — الإنتاج", "اختبارات أجهزة حقيقية وموافقة نشر", false],
    ["المرحلة 5", "سند سداد مرقم وإلغاؤه دون حذف ودون احتسابه في المسدد", true],
    ["المرحلة 3", "مقارنة أي فحصين وإنتاج الخلية حسب الموسم", true],
    ["المرحلة 4", "نقل الملكة مع حفظ الخلية السابقة", true],
    ["المرحلة 4", "تحذير فترة التوقف بعد العلاج قبل الجني", true],
    ["المرحلة 6", "عدد فحوصات كل عامل داخل التقرير", true],
    ["المرحلة 6", "إحداثيات موقع ورابط خريطة عند توفرها", true],
    ["المرحلة 1", "قفل تلقائي بعد عشر دقائق من الخمول", true],
    ["المرحلة 1", "نسختان محليتان بلا وسائط يمكن استرجاعهما", true],
    ["المرحلة 2", "طابور محلي يوضح ما لم يُرسل، بلا مزامنة صامتة", true],
    ["المرحلة 2", "الصور الجديدة تُحفظ خارج السجل بعد نجاح التخزين، والنسخة الكاملة تعيدها", true],
    ["المرحلة 5", "كشف شركاء CSV وصفحة طباعة من غير تغيير الحساب", true],
    ["المرحلة 3", "فحص الخلايا الضعيفة بالتتابع وزر بدأ على كل خلية", true],
    ["المرحلة 3", "رمز مستقل للحساب عند التبديل، وليس دخولاً على الخادم", true],
    ["المرحلة 2", "إظهار تعارض الفحص عند الدمج دون إسقاط أي نسخة", true],
    ["المرحلة 5", "مستند رقمي للمصروف الجديد دون تغيير مبلغه", true],
    ["المرحلة 5", "جني عدة خلايا بكمية واحدة واستخلاص لا يتجاوز متبقي كل عملية", true],
    ["المرحلة 4", "نقل موقع الخلية مع بقاء رمزها ومعرفها", true],
    ["المرحلة 3", "مقارنة آخر صورتين وفحص الخلايا المتأخرة بالتتابع", true],
    ["المرحلة 6", "متوسط قوة السلالة الموثقة في البطاقة فقط", true],
    ["المرحلة 6", "اقتراح الذكاء يُحفظ للمراجعة ولا يغير حالة الخلية", true],
    ["المرحلة 4", "تغذية وعلاج من بطاقة الخلية مع نتيجة المتابعة", true],
    ["المرحلة 5", "كشف الشريك الزمني وتنزيل الجني CSV", true],
    ["المرحلة 6", "تصفية التقرير بالمنحل والمالك", true],
    ["المرحلة 4", "استبدال الملكة يبقى في السجل", true],
    ["المرحلة 1", "تسجيل الجهاز الظاهر عند فتح التطبيق", true],
    ["المرحلة 3", "ربط آخر صورة بالخلية داخل المهمة دون نسخها", true],
    ["المرحلة 3", "تعذر التنفيذ لخلية واحدة دون إغلاق المهمة", true],
    ["المرحلة 4", "تنبيه الفاروا إذا تجاوز آخر علاج 30 يوماً", true],
    ["المرحلة 1", "نسخة طوارئ بلا صور إذا امتلأت مساحة الحفظ", true],
    ["المرحلة 5", "بطاقة الخلية تفصل الرمز الظاهر عن المعرف الداخلي", true],
    ["المرحلة 6", "أثر التغذية والعلاج يظهر إذا وُجد فحص قبلها وبعدها", true],
    ["المرحلة 6", "تصفية التقرير بالتاريخ ودعم البراويز داخل الفترة", true],
    ["المرحلة 4", "ربط الرسالة بمهمة من غير خلط القراءة بالتنفيذ", true],
    ["المرحلة 3", "موقع التنفيذ اختياري ولا يُطلب وحده", true],
    ["المرحلة 1", "تغيير الدور والصلاحيات يُكتب في سجل العمليات", true],
  ];

  APP.renderRoadmapPage = function () {
    const done = ROADMAP.filter((item) => item[2]).length;
    const rows = ROADMAP.map((item) => '<div class="bg-white border rounded-xl p-2.5 flex gap-2"><span class="font-black ' + (item[2] ? "text-emerald-700" : "text-slate-300") + '">' + (item[2] ? "✓" : "○") + '</span><div><div class="text-[10px] text-slate-400">' + esc(item[0]) + '</div><div class="text-xs font-bold">' + esc(item[1]) + "</div></div></div>").join("");
    return '<div class="space-y-3 animate-fade-in"><div class="flex items-center gap-2"><button type="button" onclick="APP.closeSettingsPage()" class="w-9 h-9 rounded-full bg-white border font-bold">→</button><div><h2 class="font-black text-lg">خارطة التطوير</h2><p class="text-[11px] text-slate-500">' + done + " من " + ROADMAP.length + " هدفاً في هذه النسخة التجريبية</p></div></div>" +
      '<div class="grid grid-cols-2 gap-2"><button type="button" onclick="APP.setDevicePin()" class="py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold">قفل الجهاز</button><button type="button" onclick="APP.exportJsonBackup(true)" class="py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-extrabold">تصدير بلا وسائط</button><button type="button" onclick="APP.saveLocalSlot()" class="py-2.5 rounded-xl bg-amber-500 text-emerald-950 text-xs font-extrabold">نسخة محلية</button><button type="button" onclick="APP.restoreLocalSlot(0)" class="py-2.5 rounded-xl bg-white border text-xs font-extrabold">استرجاع الأخيرة</button><button type="button" onclick="APP.restoreLocalSlot(1)" class="py-2.5 rounded-xl bg-white border text-xs font-extrabold">استرجاع الأقدم</button><button type="button" onclick="APP.downloadActivityCsv()" class="py-2.5 rounded-xl bg-slate-800 text-white text-xs font-extrabold">سجل العمليات CSV</button></div>' +
      '<p class="text-[11px] text-slate-500">بانتظار الإرسال يدوياً: ' + ((this.state.syncQueue || []).filter((item) => item.status === "local").length) + ' تغييراً. تعارضات فحص ظاهرة: ' + ((this.state.conflicts || []).length) + '. لا يُحذف سجل عند التعارض، ولا يُرسل شيء وحده.</p>' +
      (this.state.syncQueue || []).slice(0, 6).map((item) => '<div class="text-[11px] bg-white border rounded-xl p-2">' + esc(item.at || "") + " • " + esc(item.summary || "") + " • " + esc(item.by || "") + "</div>").join("") +
      (this.state.devices || []).slice(0, 4).map((item) => '<div class="text-[11px] text-slate-500">' + esc(item.label || "جهاز") + " • " + esc(item.lastUser || "") + " • " + esc(item.lastSeen || "") + "</div>").join("") +
      (this.state.conflicts || []).slice(-5).map((item) => '<div class="text-[11px] bg-amber-50 border rounded-xl p-2">' + esc(item.code) + " • " + esc(item.date) + " • نحل محلي " + esc(item.localBees) + " / وارد " + esc(item.incomingBees) + "</div>").join("") +
      '<p class="text-[11px] text-slate-500">العلامة تعني أن الوظيفة تعمل داخل هذه النسخة المحلية. ما بلا علامة لم يُبنَ بعد ولا يُعد مكتملاً.</p>' + rows + "</div>";
  };

  APP.openNextInspection = function (hiveId) {
    const queued = Array.isArray(this._inspectQueue) ? this._inspectQueue : [];
    const list = queued.length
      ? queued.map((id) => (this.state.hives || []).find((hive) => hive.id === id)).filter(Boolean)
      : this.getAccessibleHives().filter((hive) => hive.status === "active");
    const index = list.findIndex((hive) => hive.id === hiveId);
    const next = list[index + 1];
    if (!next) {
      this._inspectQueue = [];
      this.toast(queued.length ? "انتهت خلايا هذا المسار" : "لا توجد خلية تالية في النطاق");
      return;
    }
    this.rememberInspectionDraft(hiveId);
    this.viewStack = (this.viewStack || []).filter((view) => view.name !== "inspection_form");
    this.pushView({ name: "inspection_form", hiveId: next.id });
  };

  APP.startWeakInspection = function () {
    const list = this.getAccessibleHives().filter((hive) => hive.status === "active" && hive.score != null && hive.score !== "" && Number(hive.score) < 60);
    if (!list.length) {
      this.toast("لا توجد خلايا ضعيفة في نطاقك");
      return;
    }
    this._inspectQueue = list.map((hive) => hive.id);
    this.pushView({ name: "inspection_form", hiveId: list[0].id });
  };

  APP.startStaleInspection = function () {
    const limit = Date.now() - 14 * 86400000;
    const list = this.getAccessibleHives().filter((hive) => {
      if (hive.status !== "active") return false;
      const last = (hive.inspections || [])[0];
      const when = last && last.date ? new Date(last.date).getTime() : 0;
      return !when || when < limit;
    });
    if (!list.length) {
      this.toast("لا توجد خلايا متأخرة عن الفحص");
      return;
    }
    this._inspectQueue = list.map((hive) => hive.id);
    this.pushView({ name: "inspection_form", hiveId: list[0].id });
  };

  APP.moveHivePlace = function (hiveId) {
    if (!this.isAdmin()) return;
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    if (!hive) return;
    const site = window.prompt("الموقع الجديد", hive.site || "");
    if (!site) return;
    const apiary = window.prompt("المنحل", hive.apiary || "");
    if (!apiary) return;
    const stand = window.prompt("الدفاية أو الكرسي", hive.stand || "");
    if (stand === null) return;
    const before = hive.site + " / " + hive.apiary + " / " + hive.stand;
    hive.site = site.trim();
    hive.apiary = apiary.trim();
    hive.stand = stand.trim();
    hive.transfers = hive.transfers || [];
    hive.transfers.unshift({ date: today(), notes: before + " ← " + hive.site + " / " + hive.apiary + " / " + hive.stand, by: who().name });
    note("edit", "inspection", "نقل موقع " + hive.code, hive.code);
    this.saveState();
    this.render();
  };

  function draftStore() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("no-idb"));
        return;
      }
      const request = indexedDB.open("murabbi-inspection-drafts", 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains("drafts")) request.result.createObjectStore("drafts");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function readInspectionSnap(hiveId) {
    const form = document.querySelector("[data-guard-form='true']");
    if (!form || !document.getElementById("insNotes") && !document.getElementById("visStrength")) return null;
    const fields = [];
    form.querySelectorAll("input, textarea, select").forEach((node) => {
      if (!node.id) return;
      fields.push({ id: node.id, value: node.value, checked: !!node.checked });
    });
    const photos = (APP._pendingInspectionPhotos || []).filter((item) => item.hiveId === hiveId);
    const audio = APP._audioHiveId === hiveId ? APP.recordedAudioUrl || "" : "";
    const filled = fields.some((item) => String(item.value || "").trim()) || photos.length || audio;
    if (!filled) return null;
    return { hiveId, fields, photos, audio, seconds: APP.recSeconds || 0, at: Date.now() };
  }

  function applyInspectionSnap(snap) {
    if (!snap) return;
    (snap.fields || []).forEach((item) => {
      const node = document.getElementById(item.id);
      if (node && "value" in node) node.value = item.value;
      document.querySelectorAll("[data-pick='" + item.id + "']").forEach((button) => {
        const list = APP._pickLists && APP._pickLists[item.id];
        const choice = list && list[Number(button.getAttribute("data-index"))];
        const on = !!(choice && item.value && choice.value === item.value);
        button.style.borderColor = on ? "#065f46" : "#e2e8f0";
        button.style.boxShadow = on ? "inset 0 -3px 0 #d4a017" : "none";
      });
    });
    if (snap.audio) {
      APP.recordedAudioUrl = snap.audio;
      APP.recSeconds = snap.seconds || 0;
      APP._audioHiveId = snap.hiveId;
    }
    if (Array.isArray(snap.photos)) {
      APP._pendingInspectionPhotos = (APP._pendingInspectionPhotos || []).filter((item) => item.hiveId !== snap.hiveId).concat(snap.photos);
    }
    const hint = document.getElementById("inspectionPhotoHint");
    if (hint && snap.photos && snap.photos.length) hint.textContent = "محفوظة على الجهاز حتى اعتماد الفحص: " + snap.photos.length + " صورة";
    const strip = document.getElementById("pendingPhotoStrip");
    if (strip) {
      strip.innerHTML = (snap.photos || []).map((item) => {
        const photo = item.photo || item;
        if (!photo || !photo.dataUrl) return "";
        return '<button type="button" class="w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-white" onclick="APP.zoomPendingPhoto(\'' + snap.hiveId + '\')"><img src="' + photo.dataUrl + '" alt="" class="w-full h-full object-cover" /></button>';
      }).join("");
    }
  }

  APP.paintPendingInspectionPhotos = function (hiveId) {
    const photos = (APP._pendingInspectionPhotos || []).filter((item) => item.hiveId === hiveId);
    if (!photos.length) return;
    const hint = document.getElementById("inspectionPhotoHint");
    if (hint) hint.textContent = "محفوظة على الجهاز حتى اعتماد الفحص: " + photos.length + " صورة";
    const strip = document.getElementById("pendingPhotoStrip");
    if (!strip) return;
    strip.innerHTML = photos.map((item) => {
      const photo = item.photo || item;
      if (!photo || !photo.dataUrl) return "";
      return '<button type="button" class="w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-white" onclick="APP.zoomPendingPhoto(\'' + hiveId + '\')"><img src="' + photo.dataUrl + '" alt="" class="w-full h-full object-cover" /></button>';
    }).join("");
  };

  const OPEN_INSPECTION_KEY = "murabbi_open_inspection";

  function writeSessionDraft(snap) {
    try {
      sessionStorage.setItem(OPEN_INSPECTION_KEY, JSON.stringify(snap));
      return;
    } catch (error) {}
    try {
      const slim = Object.assign({}, snap, { photos: [] });
      sessionStorage.setItem(OPEN_INSPECTION_KEY, JSON.stringify(slim));
    } catch (error) {}
  }

  function readSessionDraft() {
    try {
      const raw = sessionStorage.getItem(OPEN_INSPECTION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  APP.persistInspectionDraft = function (hiveId) {
    const snap = readInspectionSnap(hiveId);
    if (!snap) return Promise.resolve();
    this._inspectionSnap = snap;
    writeSessionDraft(snap);
    return draftStore()
      .then((db) => new Promise((resolve) => {
        const tx = db.transaction("drafts", "readwrite");
        tx.objectStore("drafts").put(snap, hiveId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      }))
      .catch(() => undefined);
  };

  APP.clearInspectionDraft = function (hiveId) {
    this._inspectionSnap = null;
    try { sessionStorage.removeItem(OPEN_INSPECTION_KEY); } catch (error) {}
    return draftStore()
      .then((db) => new Promise((resolve) => {
        const tx = db.transaction("drafts", "readwrite");
        tx.objectStore("drafts").delete(hiveId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      }))
      .catch(() => undefined);
  };

  APP.loadInspectionDraft = function (hiveId) {
    return draftStore()
      .then((db) => new Promise((resolve) => {
        const request = db.transaction("drafts", "readonly").objectStore("drafts").get(hiveId);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => resolve(null);
      }))
      .catch(() => null);
  };

  if (!APP._draftHideBound && typeof window !== "undefined") {
    APP._draftHideBound = true;
    const flushDraft = () => {
      const top = (APP.viewStack || []).slice(-1)[0];
      if (top && top.name === "inspection_form") APP.persistInspectionDraft(top.hiveId);
    };
    window.addEventListener("pagehide", flushDraft);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushDraft();
    });
    document.addEventListener("pointerdown", (event) => {
      const label = event.target && event.target.closest ? event.target.closest("label") : null;
      if (!label || !label.querySelector("input[type='file']")) return;
      flushDraft();
    }, true);
    document.addEventListener("input", flushDraft, true);
    document.addEventListener("change", flushDraft, true);
    setInterval(flushDraft, 2000);
  }

  APP.rememberInspectionDraft = function (hiveId) {
    const read = (id) => (document.getElementById(id) ? document.getElementById(id).value : "");
    if (!document.getElementById("insFramesBees") && !document.getElementById("insNotes")) return;
    this.state.inspectionDrafts = this.state.inspectionDrafts || {};
    this.state.inspectionDrafts[hiveId] = {
      bees: read("insFramesBees"),
      brood: read("insFramesBrood"),
      honey: read("insFramesHoney"),
      pollen: read("insFramesPollen"),
      notes: read("insNotes"),
      userTouched: true,
      at: new Date().toISOString(),
    };
  };

  const originalInspectionView = APP.renderInspectionFormView;
  if (typeof originalInspectionView === "function") {
    APP.renderInspectionFormView = function (hiveId) {
      const html = originalInspectionView.apply(this, arguments);
      const hive = (this.state.hives || []).find((item) => item.id === hiveId);
      const banner = hive
        ? '<div class="rounded-xl bg-slate-50 border p-2 text-[11px]">تكوين الخلية ثابت: ' + esc(typeof APP.getHiveFrameCapacityLabel === "function" ? APP.getHiveFrameCapacityLabel(hive) : "") + ". الحضنة والقوة وباقي التقييم لا تُنسخ من الفحص السابق.</div>"
        : "";
      const next = '<button type="button" onclick="APP.openNextInspection(\'' + hiveId + '\')" class="px-3 py-1.5 rounded-xl bg-emerald-800 text-white text-[11px] font-extrabold">الخلية التالية</button>';
      return html.replace(
        '<button type="button" onclick="APP.triggerBack()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">',
        next + '<button type="button" onclick="APP.triggerBack()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">',
      ).replace('<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">', banner + '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">');
    };
  }

  const originalSaveInspection = APP.saveInspectionForm;
  if (typeof originalSaveInspection === "function") {
    APP.saveInspectionForm = function (hiveId) {
      const ok = originalSaveInspection.apply(this, arguments);
      if (ok !== false && this.state.inspectionDrafts) delete this.state.inspectionDrafts[hiveId];
      if (ok !== false && typeof this.clearInspectionDraft === "function") this.clearInspectionDraft(hiveId);
      return ok;
    };
  }

  const originalRenderForDraft = APP.render;
  APP.render = function () {
    const result = originalRenderForDraft.apply(this, arguments);
    const top = (this.viewStack || [])[this.viewStack.length - 1];
    if (top && top.name === "inspection_form") {
      const draft = (this.state.inspectionDrafts || {})[top.hiveId];
      if (draft && draft.userTouched && !document.getElementById("insEditId")?.value) {
        const set = (id, value) => {
          const node = document.getElementById(id);
          if (node && value !== undefined && value !== "") node.value = value;
        };
        set("insFramesBees", draft.bees);
        set("insFramesBrood", draft.brood);
        set("insFramesHoney", draft.honey);
        set("insFramesPollen", draft.pollen);
        set("insNotes", draft.notes);
      }
      const form = document.querySelector("[data-guard-form='true']");
      if (form && !form.dataset.draftBound) {
        form.dataset.draftBound = "1";
        const keep = () => APP.persistInspectionDraft(top.hiveId);
        form.addEventListener("input", keep);
        form.addEventListener("change", () => {
          APP.rememberInspectionDraft(top.hiveId);
          keep();
        });
        form.addEventListener("click", () => setTimeout(keep, 0));
      }
      const memory = this._inspectionSnap && this._inspectionSnap.hiveId === top.hiveId ? this._inspectionSnap : readSessionDraft();
      if (!this._suppressDraftReplay && memory && memory.hiveId === top.hiveId) setTimeout(() => applyInspectionSnap(memory), 40);
      if (!this._suppressDraftReplay) this.loadInspectionDraft(top.hiveId).then((snap) => {
        if (!snap || snap.hiveId !== top.hiveId) return;
        const current = (APP.viewStack || []).slice(-1)[0];
        if (!current || current.name !== "inspection_form" || current.hiveId !== top.hiveId) return;
        const newer = APP._inspectionSnap && APP._inspectionSnap.hiveId === top.hiveId ? APP._inspectionSnap : readSessionDraft();
        if (newer && newer.hiveId === top.hiveId && (newer.at || 0) >= (snap.at || 0)) {
          if ((!newer.photos || !newer.photos.length) && snap.photos && snap.photos.length) {
            newer.photos = snap.photos;
            applyInspectionSnap(newer);
          }
          return;
        }
        applyInspectionSnap(snap);
      });
    }
    return result;
  };

  const originalPhoto = APP.handleHivePhotoWebpLocalSave;
  if (typeof originalPhoto === "function") {
    APP.handleHivePhotoWebpLocalSave = function (event, hiveId) {
      const picked = document.getElementById("hivePhotoKind");
      this._photoKind = (picked && picked.value) || (event && event.target && event.target.dataset && event.target.dataset.kind) || "general";
      return originalPhoto.apply(this, arguments);
    };
  }

  const originalHiveCard = APP.renderHiveDetailView;
  if (typeof originalHiveCard === "function") {
    APP.renderHiveDetailView = function (hiveId) {
      const html = originalHiveCard.apply(this, arguments);
      const allowPhotoTools = typeof this.hivePhotoToolsOn === "function" ? this.hivePhotoToolsOn() : true;
      const picker = allowPhotoTools
        ? '<label class="block text-[11px] font-bold text-slate-500 mb-1 col-span-full">نوع الصورة قبل الالتقاط</label><select id="hivePhotoKind" class="w-full border rounded-xl p-2 text-xs font-bold mb-2 col-span-full"><option value="general">صورة عامة</option><option value="entrance">مدخل الخلية</option><option value="frames">البراويز</option><option value="queen">الملكة</option><option value="health">ملاحظة صحية</option></select>'
        : "";
      const marker = '<label class="py-3 px-3 rounded-xl bg-sky-50';
      const withPicker = html.indexOf(marker) >= 0 ? html.replace(marker, picker + marker) : html;
      const hive = (this.state.hives || []).find((item) => item.id === hiveId);
      const showCare = !this.state.settings || this.state.settings.showHiveCare !== false;
      const showMove = !this.state.settings || this.state.settings.showHiveMove !== false;
      const move = showMove ? '<button type="button" onclick="APP.moveHivePlace(\'' + hiveId + '\')" class="w-full py-2 rounded-xl border border-slate-300 text-[11px] font-extrabold">نقل الموقع دون تغيير رمز الخلية</button>' : "";
      const care = showCare && this.canAction("hive_inspect") ? '<button type="button" onclick="APP.pushView({name:\'care_form\',hiveId:\'' + hiveId + '\'})" class="w-full py-2 rounded-xl bg-emerald-50 text-emerald-900 text-[11px] font-extrabold">تغذية أو علاج لهذه الخلية</button>' : "";
      const tools = this.isAdmin()
        ? '<div class="grid grid-cols-2 gap-1"><button type="button" onclick="APP.toggleHiveTool(\'care\')" class="py-2 rounded-xl border text-[10px] font-extrabold ' + (showCare ? "bg-emerald-50" : "bg-slate-100 text-slate-500") + '">تغذية أو علاج: ' + (showCare ? "ظاهرة" : "مخفية") + '</button><button type="button" onclick="APP.toggleHiveTool(\'move\')" class="py-2 rounded-xl border text-[10px] font-extrabold ' + (showMove ? "bg-emerald-50" : "bg-slate-100 text-slate-500") + '">نقل الموقع: ' + (showMove ? "ظاهر" : "مخفي") + "</button></div>"
        : "";
      const wipe = this.isAdmin() ? '<button type="button" onclick="APP.deleteHiveForever(\'' + hiveId + '\')" class="w-full py-2 rounded-xl bg-rose-700 text-white text-[11px] font-extrabold">حذف الخلية نهائياً مع كل صورها</button>' : "";
      const openTasks = (this.state.tasks || []).filter((task) => !task.cancelledAt && (task.hiveIds || []).includes(hiveId) && !(task.completedHiveIds || []).includes(hiveId)).length;
      const lastCare = (this.state.careLogs || []).find((item) => item.hiveId === hiveId);
      const identity = this.isAdmin() && hive
        ? '<div class="bg-slate-900 text-white rounded-2xl p-2 text-[11px]">الرمز الظاهر <b>' + esc(hive.code) + "</b> • المعرف الداخلي <b>" + esc(hive.id) + "</b></div>"
        : "";
      const summary = hive
        ? '<div class="bg-slate-50 border rounded-2xl p-2 text-[11px] space-y-1"><div>مهام مفتوحة: ' + openTasks + (lastCare ? " • آخر رعاية " + esc(lastCare.date) + " " + esc(lastCare.product || "") : "") + "</div>" + (hive.lastVarroaDate && hive.lastVarroaDate !== "-" ? "<div>آخر فاروا " + esc(hive.lastVarroaDate) + "</div>" : "<div>لا تاريخ فاروا مسجل</div>") + "</div>"
        : "";
      const tips = (this.state.aiSuggestions || []).filter((item) => item.hiveId === hiveId && item.status === "review").slice(0, 1);
      const tip = tips.length ? '<div class="bg-purple-50 border border-purple-200 rounded-2xl p-2 text-[11px]"><b>اقتراح للمراجعة</b><p>' + esc(tips[0].text).slice(0, 280) + '</p><button type="button" onclick="APP.dismissAiSuggestion(\'' + tips[0].id + '\')" class="text-[10px] font-extrabold text-purple-900">حفظته كمراجعة ولا يغيّر الخلية</button></div>' : "";
      return identity + summary + tip + tools + care + move + wipe + withPicker;
    };
  }

  const originalExecute = APP.markTaskHiveExecuted;
  if (typeof originalExecute === "function") {
    APP.markTaskHiveExecuted = function (taskId, hiveId) {
      const task = (this.state.tasks || []).find((item) => item.id === taskId);
      if (!task) return;
      const text = window.prompt("ملاحظة التنفيذ. اتركها فارغة إن لم توجد. الإلغاء لا يُثبت التنفيذ.", "");
      if (text === null) return;
      task.hiveProof = task.hiveProof || {};
      task.hiveProof[hiveId] = {
        note: String(text || "").trim(),
        startedAt: task.startedAt || "",
        endedAt: new Date().toISOString(),
      };
      return originalExecute.call(this, taskId, hiveId);
    };
  }

  const originalExpense = APP.saveNewExpense;
  if (typeof originalExpense === "function") {
    APP.saveNewExpense = function () {
      const ok = originalExpense.apply(this, arguments);
      if (ok === false) return ok;
      const expense = (this.state.expenses || [])[0];
      if (expense && !expense.shareSnapshot && (expense.rule === "monthly_fixed" || expense.rule === "percent_share")) {
        expense.shareSnapshot = {};
        (this.state.partners || []).forEach((partner) => {
          expense.shareSnapshot[partner.code] = Number(partner.sharePercent || 0);
        });
        expense.approvedBy = who().name;
      }
      if (expense && !expense.docNo) {
        const used = (this.state.expenses || []).map((item) => Number(item.docNo) || 0);
        expense.docNo = Math.max(0, ...used, 0) + 1;
        this.saveState();
      }
      return ok;
    };
  }

  function harvestLeft(state) {
    const left = {};
    (state.harvests || []).forEach((item) => {
      left[item.id] = Math.max(0, grams(item.grams));
    });
    (state.extractions || []).forEach((item) => {
      if (Array.isArray(item.allocations) && item.allocations.length) {
        item.allocations.forEach((part) => {
          left[part.harvestId] = (left[part.harvestId] || 0) - grams(part.grams);
        });
      } else if (item.harvestIds && item.harvestIds[0]) {
        left[item.harvestIds[0]] = (left[item.harvestIds[0]] || 0) - grams(item.grams);
      }
    });
    return left;
  }

  APP.saveHarvest = function (event) {
    event.preventDefault();
    const amount = Math.max(0, grams(document.getElementById("harvestGrams").value));
    const hiveIds = Array.from(document.querySelectorAll("input[name='harvestHive']:checked")).map((node) => node.value);
    if (!amount || !hiveIds.length) return false;
    const actor = who();
    const date = today();
    const signature = hiveIds.slice().sort().join(",");
    const duplicate = (this.state.harvests || []).some((item) => item.date === date && (item.hiveIds || []).slice().sort().join(",") === signature && item.grams === amount);
    if (duplicate) {
      this.toast("هذه العملية مسجلة اليوم لنفس الخلايا والكمية");
      return false;
    }
    const treatment = (this.state.careLogs || []).find((item) => {
      if (!hiveIds.includes(item.hiveId) || item.kind !== "treat" || !item.date) return false;
      const elapsed = (Date.now() - new Date(item.date).getTime()) / 86400000;
      return elapsed >= 0 && elapsed < (Number(item.withdrawDays) || 14);
    });
    if (treatment && !window.confirm("يوجد علاج حديث في إحدى الخلايا (" + (treatment.product || "بدون اسم") + "). هل تريد متابعة الجني رغم فترة التوقف؟")) return false;
    const first = (this.state.hives || []).find((hive) => hive.id === hiveIds[0]) || {};
    this.state.harvests.unshift({
      id: rid("harvest"),
      date,
      hiveIds,
      seasonId: event.target.seasonId.value,
      site: first.site || "",
      grams: amount,
      startedAt: new Date().toISOString(),
      endedAt: new Date().toISOString(),
      byId: actor.id,
      byName: actor.name,
      deviceId: (this.state.settings && this.state.settings.deviceId) || "",
      syncStatus: "local",
    });
    note("create", "expense", "جني " + hiveIds.map(hiveName).join("، "), amount + " غ");
    this.saveState();
    this.render();
    return false;
  };

  APP.saveExtraction = function (event) {
    event.preventDefault();
    const amount = Math.max(0, grams(document.getElementById("extractGrams").value));
    const ids = Array.from(document.querySelectorAll("input[name='extractHarvest']:checked")).map((node) => node.value);
    if (!amount || !ids.length) return false;
    if (extractedGrams(this.state) + amount > harvestedGrams(this.state)) {
      this.toast("لا يمكن استخلاص أكثر من الجني المسجل");
      return false;
    }
    const left = harvestLeft(this.state);
    let need = amount;
    const allocations = [];
    ids.forEach((id) => {
      if (need <= 0) return;
      const take = Math.min(Math.max(0, left[id] || 0), need);
      if (take > 0) {
        allocations.push({ harvestId: id, grams: take });
        need -= take;
      }
    });
    if (need > 0) {
      this.toast("العمليات المحددة لا تغطي هذه الكمية");
      return false;
    }
    const id = rid("extract");
    this.state.extractions.unshift({ id, date: today(), harvestIds: allocations.map((part) => part.harvestId), allocations, grams: amount });
    this.state.inventoryMoves.unshift({ id: rid("move"), bucket: "bulk", grams: amount, ref: id, at: new Date().toISOString() });
    this.saveState();
    this.render();
    return false;
  };

  function stripMedia(value) {
    if (Array.isArray(value)) return value.map(stripMedia);
    if (!value || typeof value !== "object") return value;
    const copy = {};
    Object.keys(value).forEach((key) => {
      if (key === "dataUrl" || key === "audioDataUrl") return;
      copy[key] = stripMedia(value[key]);
    });
    return copy;
  }

  const originalExport = APP.exportJsonBackup;
  APP.exportJsonBackup = async function (withoutMedia) {
    if (!withoutMedia && typeof this.hydratePhotos === "function") await this.hydratePhotos();
    const source = withoutMedia ? stripMedia(this.state) : this.state;
    const blob = new Blob([JSON.stringify(source, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "murabbi_backup_" + (withoutMedia ? "lite_" : "") + new Date().toISOString().slice(0, 10) + ".json";
    link.click();
    URL.revokeObjectURL(url);
    this.state.backupLog = this.state.backupLog || [];
    this.state.backupLog.unshift({ at: new Date().toISOString(), kind: withoutMedia ? "export-lite" : "export", by: who().name });
    this.saveState();
    this.toast(withoutMedia ? "صُدّرت نسخة بلا صور وصوت" : "صُدّرت النسخة الكاملة");
  };
  void originalExport;

  const originalImport = APP.importJsonBackup;
  APP.importJsonBackup = function (event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let parsed;
      try {
        parsed = JSON.parse(reader.result);
      } catch (error) {
        APP.toast("ملف JSON غير صالح");
        return;
      }
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.hives)) {
        APP.toast("الملف ليس نسخة منحل");
        return;
      }
      const summary = "الخلايا في الملف: " + parsed.hives.length + " • الفحوصات: " + parsed.hives.reduce((sum, hive) => sum + ((hive.inspections || []).length), 0) + " • المصروفات: " + ((parsed.expenses || []).length) + " • إصدار البيانات: " + ((parsed.settings && parsed.settings.dataVersion) || "قديمة");
      if (!window.confirm("دمج هذه النسخة؟ " + summary)) return;
      const result = APP.mergeLegacyPayload(parsed);
      APP.state.backupLog = APP.state.backupLog || [];
      APP.state.backupLog.unshift({ at: new Date().toISOString(), kind: "import", by: who().name, summary });
      APP.saveState();
      APP.render();
      APP.toast("دُمجت النسخة: " + (result && result.addedHives != null ? result.addedHives + " خلايا جديدة" : "تم"));
    };
    reader.readAsText(file);
  };
  void originalImport;

  APP.renderOpsReport = function () {
    const season = this._reportSeason || "";
    const hives = this.getAccessibleHives();
    const harvests = (this.state.harvests || []).filter((item) => (!season || item.seasonId === season) && (!this._reportFrom || String(item.date || "") >= this._reportFrom) && (!this._reportTo || String(item.date || "") <= this._reportTo));
    const byHive = {};
    harvests.forEach((item) => {
      (item.hiveIds || []).forEach((id) => {
        byHive[id] = (byHive[id] || 0) + grams(item.grams);
      });
    });
    const totals = stock(this.state);
    const careDue = (this.state.careLogs || []).filter((item) => item.followUp && item.followUp <= today()).length;
    const seasonOptions = '<option value="">كل المواسم</option>' + (this.state.seasons || []).map((item) => '<option value="' + item.id + '"' + (item.id === season ? " selected" : "") + ">" + esc(item.name) + "</option>").join("");
    const apiary = this._reportApiary || "";
    const owner = this._reportOwner || "";
    const apiaries = Array.from(new Set(hives.map((hive) => hive.apiary).filter(Boolean)));
    const owners = Array.from(new Set(hives.map((hive) => hive.partner).filter(Boolean)));
    const filteredHives = hives.filter((hive) => (!apiary || hive.apiary === apiary) && (!owner || hive.partner === owner));
    const rows = Object.keys(byHive).filter((id) => filteredHives.some((hive) => hive.id === id)).map((id) => "<div class='flex justify-between text-[11px]'><span>" + esc(hiveName(id)) + "</span><b>" + byHive[id] + " غ</b></div>").join("") || "<p class='text-[11px] text-slate-500'>لا جني مطابق للتصفية.</p>";
    const weak = filteredHives.filter((hive) => hive.status === "active" && hive.score != null && hive.score !== "" && Number(hive.score) < 60).length;
    const workers = {};
    filteredHives.forEach((hive) => {
      (hive.inspections || []).forEach((item) => {
        const name = item.createdByName || item.by || "غير محدد";
        workers[name] = (workers[name] || 0) + 1;
      });
    });
    const workerRows = Object.keys(workers).map((name) => '<div class="flex justify-between text-[11px]"><span>' + esc(name) + "</span><b>" + workers[name] + " فحصاً</b></div>").join("");
    const strains = {};
    filteredHives.forEach((hive) => {
      if (hive.status !== "active") return;
      const name = (hive.pedigree && hive.pedigree.strain) || hive.queenOrigin || "";
      if (!name || name === "-") return;
      strains[name] = strains[name] || { count: 0, score: 0 };
      strains[name].count += 1;
      strains[name].score += Number(hive.score) || 0;
    });
    const strainRows = Object.keys(strains).map((name) => '<div class="flex justify-between text-[11px]"><span>' + esc(name) + "</span><b>" + strains[name].count + " • متوسط " + Math.round(strains[name].score / strains[name].count) + "</b></div>").join("");
    const apiaryOptions = '<option value="">كل المناحل</option>' + apiaries.map((name) => '<option value="' + esc(name) + '"' + (name === apiary ? " selected" : "") + ">" + esc(name) + "</option>").join("");
    const ownerOptions = '<option value="">كل الملاك</option>' + owners.map((name) => '<option value="' + esc(name) + '"' + (name === owner ? " selected" : "") + ">" + esc(name) + "</option>").join("");
    const transfers = (this.state.frameTransfersLog || []).filter((item) => (!this._reportFrom || String(item.date || "") >= this._reportFrom) && (!this._reportTo || String(item.date || "") <= this._reportTo));
    const careRows = (this.state.careLogs || []).filter((item) => (!this._reportFrom || String(item.date || "") >= this._reportFrom) && (!this._reportTo || String(item.date || "") <= this._reportTo));
    const transferLines = transfers.slice(0, 6).map((item) => '<div class="text-[11px]">' + esc(item.donorCode) + " ← " + esc(item.recipientCode) + " • " + esc(item.count) + " " + esc(item.frameType || "") + "</div>").join("");
    return '<section class="bg-white rounded-2xl border p-3 space-y-2"><h3 class="font-extrabold text-sm">إنتاج وصحة</h3><select onchange="APP._reportSeason=this.value; APP.render()" class="w-full border rounded-xl p-2 text-xs">' + seasonOptions + '</select><div class="grid grid-cols-2 gap-2"><input type="date" value="' + esc(this._reportFrom || "") + '" onchange="APP._reportFrom=this.value; APP.render()" class="border rounded-xl p-2 text-xs"/><input type="date" value="' + esc(this._reportTo || "") + '" onchange="APP._reportTo=this.value; APP.render()" class="border rounded-xl p-2 text-xs"/></div><div class="grid grid-cols-2 gap-2"><select onchange="APP._reportApiary=this.value; APP.render()" class="border rounded-xl p-2 text-xs">' + apiaryOptions + '</select><select onchange="APP._reportOwner=this.value; APP.render()" class="border rounded-xl p-2 text-xs">' + ownerOptions + "</select></div>" + rows + "<p class='text-[11px]'>سائب " + totals.bulk + " غ • معبأ " + totals.packed + " غ • مبيعات " + totals.revenue + " • ضعيفة " + weak + " • متابعة صحية حانت " + careDue + " • رعاية في الفترة " + careRows.length + " • دعم براويز " + transfers.length + "</p>" + transferLines + workerRows + (strainRows ? '<h4 class="text-xs font-extrabold">سلالات موثقة في البطاقات</h4>' + strainRows : "") + "</section>";
  };

  const originalReports = APP.renderReportsTab;
  if (typeof originalReports === "function") {
    APP.renderReportsTab = function () {
      const html = originalReports.apply(this, arguments);
      if (!this.isAdmin() && this.getCurrentUser() && this.getCurrentUser().role !== "regional") return html;
      return this.renderOpsReport() + html;
    };
  }

  const originalHomeBoard = APP.renderHomeBoard;
  APP.renderHomeBoard = function () {
    const base = originalHomeBoard.apply(this, arguments);
    const dueCare = (this.state.careLogs || []).filter((item) => item.followUp && item.followUp <= today()).length;
    const lastMove = (this.state.relocationEvents || [])[0];
    let extra = "";
    if (dueCare) extra += '<p class="text-[11px] font-bold text-rose-800">متابعة صحية أو علاجية حان موعدها: ' + dueCare + "</p>";
    const varroaLate = this.getAccessibleHives().filter((hive) => {
      if (hive.status !== "active" || !hive.lastVarroaDate || hive.lastVarroaDate === "-") return false;
      const when = new Date(hive.lastVarroaDate).getTime();
      return when && Date.now() - when > 30 * 86400000;
    });
    if (varroaLate.length) extra += '<p class="text-[11px] font-bold text-rose-800">فاروا أقدم من 30 يوماً: ' + varroaLate.slice(0, 4).map((hive) => esc(hive.code)).join("، ") + "</p>";
    if (lastMove) extra += '<p class="text-[11px] text-slate-600">آخر ترحيل: ' + esc(lastMove.date || lastMove.targetSite || "") + "</p>";
    if (this.isAdmin()) {
      const money = (this.state.expenses || []).reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const totals = stock(this.state);
      extra += '<p class="text-[11px] text-slate-600">مصروفات مسجلة ' + money + " • مخزون " + (totals.bulk + totals.packed) + " غ</p>";
    }
    extra += '<button type="button" onclick="APP.startWeakInspection()" class="w-full py-2 rounded-xl bg-rose-50 text-rose-900 text-[11px] font-extrabold">فحص الخلايا الضعيفة بالتتابع</button>';
    extra += '<button type="button" onclick="APP.startStaleInspection()" class="w-full py-2 rounded-xl bg-amber-50 text-amber-950 text-[11px] font-extrabold">فحص الخلايا المتأخرة بالتتابع</button>';
    extra += '<button type="button" onclick="APP.startStandInspection()" class="w-full py-2 rounded-xl bg-white border text-[11px] font-extrabold">فحص خلايا كرسي أو دفاية</button>';
    this.dailyFollowDetails = extra;
    return base;
  };

  const originalRender = APP.render;
  APP.render = function () {
    const topLive = (this.viewStack || [])[this.viewStack.length - 1];
    const liveForm = document.querySelector("[data-live-inspection]");
    if (!this._repaintInspection && topLive && topLive.name === "inspection_form" && liveForm && liveForm.getAttribute("data-live-inspection") === topLive.hiveId) {
      if (typeof this.paintSmartBell === "function") this.paintSmartBell();
      if (typeof this.paintPendingInspectionPhotos === "function") this.paintPendingInspectionPhotos(topLive.hiveId);
      return;
    }
    this._repaintInspection = false;
    if (typeof this.refreshSmartNotices === "function") this.refreshSmartNotices();
    const top = (this.viewStack || [])[this.viewStack.length - 1];
    if (top && top.name === "smart_notices" && typeof this.renderSmartNotices === "function") {
      const main = document.getElementById("appMain");
      if (main) main.innerHTML = this.renderSmartNotices();
      if (typeof this.translateVisiblePage === "function") this.translateVisiblePage();
      return;
    }
    if (top && top.name === "hive_timeline") {
      const main = document.getElementById("appMain");
      if (main) main.innerHTML = this.renderHiveTimeline(top.hiveId);
      if (typeof this.translateVisiblePage === "function") this.translateVisiblePage();
      return;
    }
    if (top && top.name === "care_form") {
      const main = document.getElementById("appMain");
      if (main) main.innerHTML = this.renderCareForm(top.hiveId);
      if (typeof this.translateVisiblePage === "function") this.translateVisiblePage();
      this.armOpenForms();
      return;
    }
    if (top && top.name === "daily_follow") {
      const main = document.getElementById("appMain");
      if (main) main.innerHTML = this.renderDailyFollow();
      if (typeof this.translateVisiblePage === "function") this.translateVisiblePage();
      return;
    }
    const topBefore = (this.viewStack || [])[this.viewStack.length - 1];
    const snap = topBefore && topBefore.name === "inspection_form" ? readInspectionSnap(topBefore.hiveId) : null;
    if (snap) this._suppressDraftReplay = true;
    const rendered = originalRender.apply(this, arguments);
    this._suppressDraftReplay = false;
    const topAfter = (this.viewStack || [])[this.viewStack.length - 1];
    if (topAfter && topAfter.name === "inspection_form") {
      if (snap && snap.hiveId === topAfter.hiveId) applyInspectionSnap(snap);
      else this.loadInspectionDraft(topAfter.hiveId).then((saved) => {
        const still = (this.viewStack || []).slice(-1)[0];
        if (!saved || !still || still.hiveId !== topAfter.hiveId || readInspectionSnap(topAfter.hiveId)) return;
        const newer = APP._inspectionSnap && APP._inspectionSnap.hiveId === topAfter.hiveId ? APP._inspectionSnap : readSessionDraft();
        if (newer && (newer.at || 0) > (saved.at || 0)) return;
        applyInspectionSnap(saved);
      });
    }
    this.armOpenForms();
    return rendered;
  };

  APP.renderSmartNotices = function () {
    const me = this.state.currentUserId;
    const tones = { task: "مهمة", late: "متأخر", message: "رسالة", inspect: "فحص", weak: "ضعيفة", care: "علاج" };
    const rows = (this.state.notices || []).filter((notice) => typeof this.noticeStillOpen === "function" ? this.noticeStillOpen(notice, me) : (notice.userIds || []).includes(me));
    const cards = rows.map((notice) => {
      const taskOpen = notice.tone === "task" || notice.tone === "late" || notice.go === "task";
      const seen = !taskOpen && notice.read && notice.read[me];
      return '<button type="button" onclick="APP.openWorkNotice(\'' + notice.id + '\')" class="w-full text-right rounded-2xl border p-3 ' + (seen ? "bg-white border-slate-200" : "bg-sky-50 border-sky-300") + '"><div class="text-[10px] font-black text-emerald-800">' + esc(tones[notice.tone] || "تنبيه") + "</div><div class=\"text-sm font-extrabold\">" + esc(notice.title) + "</div></button>";
    }).join("");
    const device = typeof Notification === "undefined" ? "هذا المتصفح لا يدعم إشعار الجهاز" : Notification.permission === "granted" ? "إشعار الجهاز مفعّل" : "إشعار الجهاز غير مفعّل";
    return '<div class="space-y-3 animate-fade-in"><div class="flex items-center gap-2"><button type="button" onclick="APP.triggerBack()" class="px-3 h-9 rounded-full bg-white border text-xs font-extrabold">رجوع</button><div><h2 class="font-black text-lg">الإشعارات الذكية</h2><p class="text-[11px] text-slate-500">' + esc(device) + "</p></div></div>" +
      '<button type="button" onclick="APP.enableWorkNotices()" class="w-full py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-extrabold">تفعيل إشعار الجهاز</button>' +
      '<button type="button" onclick="APP.markAllNoticesRead()" class="w-full py-2 rounded-xl bg-white border text-xs font-extrabold">تعليم الكل كمقروء</button>' +
      (cards || '<p class="text-xs text-slate-500">لا تنبيهات الآن. تظهر هنا المهام والرسائل والفحص المتأخر والخلايا الضعيفة.</p>') + "</div>";
  };

  APP.markAllNoticesRead = function () {
    const me = this.state.currentUserId;
    const now = new Date().toISOString();
    (this.state.notices || []).forEach((notice) => {
      if (notice.tone === "task" || notice.tone === "late" || notice.go === "task") return;
      if (!(notice.userIds || []).includes(me)) return;
      notice.read = notice.read || {};
      notice.read[me] = now;
    });
    this.saveState();
    if (typeof this.paintSmartBell === "function") this.paintSmartBell();
    this.render();
  };

  function renderPins() {
    const rows = (APP.state.locationPins || []).map((pin) => {
      const href = "https://www.openstreetmap.org/?mlat=" + encodeURIComponent(pin.lat) + "&mlon=" + encodeURIComponent(pin.lng) + "#map=16/" + encodeURIComponent(pin.lat) + "/" + encodeURIComponent(pin.lng);
      return '<a class="block text-[11px] font-bold text-emerald-800 underline" href="' + href + '" target="_blank" rel="noopener">' + esc(pin.name) + "</a>";
    }).join("");
    return '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.saveLocationPin(event)" class="bg-white rounded-2xl border p-3"><h3 class="font-extrabold text-sm mb-1">موقع بإحداثيات</h3>' + field("pinName", "اسم الموقع", "") + field("pinLat", "خط العرض", "", "number") + field("pinLng", "خط الطول", "", "number") + '<button class="w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold">حفظ وفتحه لاحقاً على الخريطة</button></form>' + rows;
  }

  APP.saveLocationPin = function (event) {
    event.preventDefault();
    const name = document.getElementById("pinName").value.trim();
    const lat = Number(document.getElementById("pinLat").value);
    const lng = Number(document.getElementById("pinLng").value);
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) return false;
    this.state.locationPins = this.state.locationPins || [];
    this.state.locationPins.unshift({ id: rid("pin"), name, lat, lng });
    this.saveState();
    this.render();
    return false;
  };

  APP.moveQueen = function (id) {
    const queen = (this.state.queens || []).find((item) => item.id === id);
    if (!queen) return;
    const code = window.prompt("رمز الخلية الجديدة، مثل A-423", "");
    if (!code) return;
    const hive = (this.state.hives || []).find((item) => String(item.code).toLowerCase() === code.trim().toLowerCase());
    if (!hive) {
      this.toast("لا توجد خلية بهذا الرمز");
      return;
    }
    queen.moves = queen.moves || [];
    queen.moves.unshift({ from: queen.hiveId, to: hive.id, at: today(), by: who().name });
    queen.hiveId = hive.id;
    note("edit", "inspection", "نقل ملكة " + queen.code, hive.code);
    this.saveState();
    this.render();
  };

  APP.compareChosenInspections = function (hiveId) {
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    const out = document.getElementById("cmpOut");
    if (!hive || !out) return;
    const a = hive.inspections[Number(document.getElementById("cmpA").value)];
    const b = hive.inspections[Number(document.getElementById("cmpB").value)];
    if (!a || !b) return;
    const diff = (key) => Number(a[key] || 0) - Number(b[key] || 0);
    out.textContent = "الفرق بين " + (a.date || "") + " و " + (b.date || "") + ": نحل " + diff("framesBees") + " • حضنة " + diff("framesBrood") + " • عسل " + diff("framesHoney") + " • الملكة " + (a.queenStatus || "—") + " / " + (b.queenStatus || "—") + " • الفاروا " + (a.varroaTreatment || a.lastVarroaTreatment || "—") + " / " + (b.varroaTreatment || b.lastVarroaTreatment || "—");
  };

  const originalPayment = APP.saveNewPayment;
  if (typeof originalPayment === "function") {
    APP.saveNewPayment = function () {
      const before = (this.state.payments || []).length;
      const ok = originalPayment.apply(this, arguments);
      if (ok && (this.state.payments || []).length > before) {
        const payment = this.state.payments[0];
        const used = (this.state.payments || []).map((item) => Number(item.voucherNo) || 0);
        payment.voucherNo = Math.max(0, ...used) + 1;
        payment.createdBy = who().name;
        payment.reversed = false;
        note("create", "expense", "سند " + payment.voucherNo, payment.amount);
        this.saveState();
      }
      return ok;
    };
  }

  APP.reversePayment = function (id) {
    if (!this.isAdmin()) return;
    const payment = (this.state.payments || []).find((item) => item.id === id);
    if (!payment || payment.reversed) return;
    if (!window.confirm("إلغاء السند " + (payment.voucherNo || "") + " دون حذفه؟")) return;
    payment.reversed = true;
    payment.reversedAt = new Date().toISOString();
    payment.reversedBy = who().name;
    note("edit", "expense", "قيد عكسي لسند " + (payment.voucherNo || ""), payment.amount);
    this.saveState();
    this.render();
  };

  const originalLedger = APP.renderPartnersLedgerSubTab;
  if (typeof originalLedger === "function") {
    APP.renderPartnersLedgerSubTab = function () {
      const html = originalLedger.apply(this, arguments);
      const lines = (this.state.payments || []).map((payment) => '<div class="flex justify-between gap-2 text-[11px] border-b py-1"><span>سند ' + esc(payment.voucherNo || "—") + " • " + esc(payment.partnerCode) + " • " + esc(payment.date) + (payment.reversed ? " • ملغى" : "") + "</span>" + (!payment.reversed && this.isAdmin() ? '<button type="button" onclick="APP.reversePayment(\'' + payment.id + '\')" class="text-rose-700 font-bold">إلغاء</button>' : "") + "</div>").join("");
      return html + '<div class="bg-white rounded-2xl border p-3 mt-3 space-y-2"><div class="flex gap-2"><button type="button" onclick="APP.downloadPartnerCsv()" class="flex-1 py-2 rounded-xl bg-emerald-800 text-white text-[11px] font-extrabold">تنزيل CSV</button><button type="button" onclick="APP.printPartnerStatement()" class="flex-1 py-2 rounded-xl bg-white border text-[11px] font-extrabold">طباعة الكشف</button></div>' + APP.partnerTimelineHtml() + '<h3 class="font-extrabold text-sm">سندات السداد</h3>' + (lines || '<p class="text-[11px] text-slate-500">لا سندات.</p>') + "</div>";
    };
  }

  APP.saveLocalSlot = function () {
    try {
      const slots = JSON.parse(localStorage.getItem("murabbi_local_slots") || "[]");
      slots.unshift({ at: new Date().toISOString(), state: stripMedia(this.state) });
      localStorage.setItem("murabbi_local_slots", JSON.stringify(slots.slice(0, 2)));
      this.toast("حُفظت نسخة محلية بلا وسائط");
    } catch (error) {
      this.toast("تعذر الحفظ المحلي، المساحة لا تكفي");
    }
  };

  APP.restoreLocalSlot = function (index) {
    const slots = JSON.parse(localStorage.getItem("murabbi_local_slots") || "[]");
    const slot = slots[index];
    if (!slot || !slot.state) return;
    const hives = (slot.state.hives || []).length;
    if (!window.confirm("استرجاع النسخة المحلية وفيها " + hives + " خلية؟ الدمج لا يحذف السجلات الحالية.")) return;
    this.mergeLegacyPayload(slot.state);
    this.saveState();
    this.render();
    this.toast("استُرجعت النسخة المحلية بالدمج");
  };

  function openMediaDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("no-idb"));
        return;
      }
      const request = indexedDB.open("murabbi-media", 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains("photos")) request.result.createObjectStore("photos");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function mediaGet(id) {
    return openMediaDb().then(
      (db) =>
        new Promise((resolve) => {
          const request = db.transaction("photos", "readonly").objectStore("photos").get(id);
          request.onsuccess = () => resolve(request.result || "");
          request.onerror = () => resolve("");
        }),
    );
  }

  function mediaPut(id, dataUrl) {
    return openMediaDb().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction("photos", "readwrite");
          tx.objectStore("photos").put(dataUrl, id);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
        }),
    );
  }

  APP.paintPhoto = function (id) {
    let found = null;
    (this.state.hives || []).some((hive) => (hive.photos || []).some((photo) => {
      if (photo.id !== id) return false;
      found = photo;
      return true;
    }));
    if (!found || !found.dataUrl) return;
    document.querySelectorAll('[data-photo="' + id + '"]').forEach((img) => {
      if (img.getAttribute("src") !== found.dataUrl) img.setAttribute("src", found.dataUrl);
    });
    document.querySelectorAll('[data-photo-wait="' + id + '"]').forEach((node) => node.remove());
  };

  APP.paintPendingPhotos = function () {
    (this.state.hives || []).forEach((hive) => (hive.photos || []).forEach((photo) => {
      if (photo.dataUrl) this.paintPhoto(photo.id);
    }));
  };

  APP.refreshHivePhotoGrid = function () {
    const top = (this.viewStack || []).slice(-1)[0];
    const grid = document.getElementById("hivePhotoGrid");
    if (!top || top.name !== "hive_detail" || !grid) {
      this.paintPendingPhotos();
      return;
    }
    const hive = (this.state.hives || []).find((item) => item.id === top.hiveId);
    if (!hive) return;
    const filter = this.photoSideFilter || "all";
    const photos = (hive.photos || []).filter((photo) => {
      if (filter === "all") return true;
      if (filter === "frame") return photo.side === "frame" || (!photo.side && photo.kind !== "entrance");
      return photo.side === filter;
    });
    const count = document.getElementById("hivePhotoCount");
    if (count) count.textContent = "🖼️ عارض الصور الزمني WebP (" + (hive.photos || []).length + ")";
    const shown = photos;
    grid.className = "grid grid-cols-4 gap-1.5";
    grid.innerHTML = shown.map((photo) => (
      '<button type="button" onclick="APP.openInspectionPhoto(\'' + hive.id + "','" + photo.id + '\')" class="relative rounded-lg overflow-hidden border border-slate-200 aspect-square bg-slate-100">' +
      '<img data-photo="' + photo.id + '" src="' + (photo.dataUrl || "") + '" alt="" class="w-full h-full object-cover" />' +
      (photo.dataUrl ? "" : '<span data-photo-wait="' + photo.id + '" class="absolute inset-0 flex items-center justify-center text-[9px] text-slate-500 px-1 text-center">تصل</span>') +
      '<span class="absolute bottom-0 inset-x-0 bg-black/70 text-white text-[8px] truncate px-0.5">' + (photo.side === "front" ? "أمام" : photo.side === "back" ? "خلف" : photo.side === "hive" ? "الخلية" : "براويز") + "</span></button>"
    )).join("");
  };

  APP.hydratePhotos = async function () {
    const hives = this.state.hives || [];
    for (let i = 0; i < hives.length; i += 1) {
      const photos = hives[i].photos || [];
      for (let j = 0; j < photos.length; j += 1) {
        const photo = photos[j];
        if (photo.dataUrl || !photo.mediaId) continue;
        photo.dataUrl = await mediaGet(photo.mediaId);
        if (photo.dataUrl) this.paintPhoto(photo.id);
      }
    }
    this.paintPendingPhotos();
  };

  APP.offloadHivePhotos = async function (hiveId) {
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    if (!hive) return;
    let moved = 0;
    for (let i = 0; i < (hive.photos || []).length; i += 1) {
      const photo = hive.photos[i];
      if (!photo.dataUrl || photo.mediaId) continue;
      const mediaId = "media_" + (photo.id || rid("ph"));
      try {
        await mediaPut(mediaId, photo.dataUrl);
        photo.mediaId = mediaId;
        moved += 1;
      } catch (error) {
        photo.mediaId = "";
      }
    }
    if (moved) {
      this.saveState();
      this.toast("حُفظت الصورة خارج سجل المنحل");
    }
  };

  const originalPhotoOffload = APP.handleHivePhotoWebpLocalSave;
  if (typeof originalPhotoOffload === "function") {
    APP.handleHivePhotoWebpLocalSave = function (event, hiveId) {
      const result = originalPhotoOffload.apply(this, arguments);
      const top = (this.viewStack || []).slice(-1)[0];
      if (!(top && top.name === "inspection_form")) setTimeout(() => APP.offloadHivePhotos(hiveId), 700);
      return result;
    };
  }

  const originalSaveForMedia = APP.saveState;
  APP.saveState = function () {
    const kept = [];
    (this.state.hives || []).forEach((hive) => {
      (hive.photos || []).forEach((photo) => {
        if (!photo || !photo.dataUrl) return;
        if (!photo.mediaId) photo.mediaId = "media_" + (photo.id || ("p" + kept.length));
        kept.push([photo, photo.dataUrl, photo.mediaId]);
        photo.dataUrl = "";
      });
    });
    kept.forEach((pair) => {
      mediaPut(pair[2], pair[1]).catch(() => {});
    });
    const result = originalSaveForMedia.apply(this, arguments);
    kept.forEach((pair) => {
      pair[0].dataUrl = pair[1];
    });
    if (result === false) {
      try {
        localStorage.setItem("murabbi_emergency", JSON.stringify({ at: new Date().toISOString(), state: stripMedia(this.state) }));
        this.toast("تعذر الحفظ الكامل، وحُفظت نسخة طوارئ بلا صور");
      } catch (error) {
        this.toast("تعذر الحفظ ونسخة الطوارئ. صدّر الملف الآن.");
      }
    }
    return result;
  };

  function partnerBalances(app) {
    const hives = app.state.hives || [];
    const activeTotal = hives.filter((hive) => hive.status === "active").length || 1;
    const allTotal = hives.length || 1;
    return (app.state.partners || []).map((partner) => {
      const owned = hives.filter((hive) => hive.partner === partner.code);
      const pActive = owned.filter((hive) => hive.status === "active").length;
      const pAll = owned.length;
      let due = 0;
      (app.state.expenses || []).forEach((expense) => {
        const amount = Number(expense.amount || 0);
        if (expense.rule === "active_hives") due += amount * (pActive / activeTotal);
        else if (expense.rule === "all_hives") due += amount * (pAll / allTotal);
        else if (expense.rule === "equal_split") due += Number(((expense.allocations || []).find((row) => row.partnerCode === partner.code) || {}).amount || 0);
        else {
          const snapshot = expense.shareSnapshot || {};
          const percent = snapshot[partner.code] != null ? snapshot[partner.code] : partner.sharePercent || 0;
          due += amount * (percent / 100);
        }
      });
      const paid = (app.state.payments || []).filter((payment) => payment.partnerCode === partner.code && !payment.reversed).reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
      return { code: partner.code, name: partner.name, due: Math.round(due * 100) / 100, paid: Math.round(paid * 100) / 100, balance: Math.round((due - paid) * 100) / 100 };
    });
  }

  APP.downloadPartnerCsv = function () {
    if (this.canAction && !this.canAction("prod_export") && !this.isAdmin()) return;
    const rows = [["الرمز", "الشريك", "المستحق", "المسدد", "المتبقي"]];
    partnerBalances(this).forEach((row) => rows.push([row.code, row.name, row.due, row.paid, row.balance]));
    const csv = "\uFEFF" + rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "partners-" + today() + ".csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  APP.printPartnerStatement = function () {
    const lines = partnerBalances(this).map((row) => "<tr><td>" + esc(row.code) + "</td><td>" + esc(row.name) + "</td><td>" + row.due + "</td><td>" + row.paid + "</td><td>" + row.balance + "</td></tr>").join("");
    const page = window.open("", "_blank");
    if (!page) {
      this.toast("اسمح بالنوافذ المنبثقة للطباعة");
      return;
    }
    page.document.write("<html lang='ar' dir='rtl'><title>كشف الشركاء</title><body><h1>كشف الشركاء</h1><table border='1' cellpadding='6'><tr><th>الرمز</th><th>الشريك</th><th>المستحق</th><th>المسدد</th><th>المتبقي</th></tr>" + lines + "</table><script>print()<\/script></body></html>");
    page.document.close();
  };

  APP.markHiveWorkStarted = function (taskId, hiveId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    if (!task || task.cancelledAt) return;
    task.startedAt = task.startedAt || new Date().toISOString();
    task.hiveProof = task.hiveProof || {};
    task.hiveProof[hiveId] = Object.assign({}, task.hiveProof[hiveId], { startedAt: new Date().toISOString() });
    this.saveState();
    this.render();
  };

  APP.setAccountPin = function (id) {
    if (!this.isAdmin()) return;
    const user = (this.state.users || []).find((item) => item.id === id);
    if (!user) return;
    const pin = window.prompt("رمز هذا الحساب من 4 أرقام. اتركه فارغاً لإلغائه.", "");
    if (pin === null) return;
    if (!pin) {
      delete user.pinHash;
      this.saveState();
      this.render();
      return;
    }
    if (!/^\d{4,6}$/.test(pin)) {
      this.toast("الرمز 4 إلى 6 أرقام");
      return;
    }
    user.pinHash = pinHash(pin);
    this.saveState();
    this.render();
    this.toast("حُفظ رمز الحساب على هذا الجهاز فقط");
  };

  const originalSwitch = APP.switchActiveUser;
  if (typeof originalSwitch === "function") {
    APP.switchActiveUser = function (id) {
      const user = (this.state.users || []).find((item) => item.id === id);
      if (user && user.passwordHash && user.id !== this.state.currentUserId) {
        const password = window.prompt("كلمة مرور " + (user.loginName || user.name), "");
        if (!password) {
          this.toast("كلمة المرور مطلوبة");
          return;
        }
        if (window.murabbiAuth && typeof window.murabbiAuth.login === "function") {
          window.murabbiAuth.login(user.loginName || user.name || id, password, user).then((result) => {
            if (!result || !result.ok || !result.actor) {
              this.toast("تعذر ربط هذا الحساب بالمزامنة");
              return;
            }
            const actorId = result.actor.id;
            sessionStorage.setItem("murabbi_session", actorId);
            localStorage.setItem("murabbi_session_actor", actorId);
            localStorage.setItem("murabbi_active_actor", actorId);
            originalSwitch.call(this, actorId);
            if (window.MurabbiSync && typeof window.MurabbiSync.syncNow === "function") {
              window.MurabbiSync.syncNow();
            }
          }).catch(() => this.toast("تعذر ربط الحساب بالسحابة"));
          return;
        }
        if (passHash(password) !== user.passwordHash) {
          this.toast("كلمة المرور غير صحيحة");
          return;
        }
      }
      sessionStorage.setItem("murabbi_session", id);
      try {
        localStorage.setItem("murabbi_session_actor", id);
        localStorage.setItem("murabbi_active_actor", id);
      } catch (error) {}
      return originalSwitch.call(this, id);
    };
  }

  const originalMergeSeen = APP.mergeLegacyPayload;
  if (typeof originalMergeSeen === "function") {
    APP.mergeLegacyPayload = function (oldData) {
      const found = [];
      if (oldData && Array.isArray(oldData.hives)) {
        oldData.hives.forEach((incoming) => {
          const existing = (this.state.hives || []).find((hive) => hive.code === incoming.code);
          if (!existing || !Array.isArray(incoming.inspections)) return;
          incoming.inspections.forEach((inspection) => {
            const local = (existing.inspections || []).find((item) => item.date === inspection.date);
            if (!local) return;
            const different = Number(local.framesBees) !== Number(inspection.framesBees) || String(local.notes || "") !== String(inspection.notes || "");
            if (different) {
              found.push({
                id: rid("conflict"),
                at: new Date().toISOString(),
                code: existing.code,
                date: inspection.date,
                localNotes: local.notes || "",
                incomingNotes: inspection.notes || "",
                localBees: local.framesBees,
                incomingBees: inspection.framesBees,
              });
            }
          });
        });
      }
      const result = originalMergeSeen.apply(this, arguments);
      if (found.length) {
        this.state.conflicts = (this.state.conflicts || []).concat(found).slice(-100);
        this.toast("ظهر تعارض فحص ولم يُحذف أي من السجلين");
      }
      return result;
    };
  }

  const originalAiEval = APP.runAiHiveEvaluation;
  if (typeof originalAiEval === "function") {
    APP.runAiHiveEvaluation = async function (hiveId) {
      await originalAiEval.call(this, hiveId);
      const box = document.getElementById("aiQuickEvalBox");
      const text = box ? String(box.textContent || "").trim() : "";
      if (!text) return;
      this.state.aiSuggestions = this.state.aiSuggestions || [];
      this.state.aiSuggestions.unshift({ id: rid("ai"), hiveId, text: text.slice(0, 2000), at: new Date().toISOString(), status: "review" });
      this.saveState();
      if (box) box.insertAdjacentHTML("beforeend", '<p class="mt-2 text-[11px] font-bold text-amber-800">اقتراح للمراجعة فقط، ولم تُغيّر حالة الخلية.</p>');
    };
  }

  const originalPullConfirm = APP.pullStateFromSupabase;
  if (typeof originalPullConfirm === "function") {
    APP.pullStateFromSupabase = async function () {
      if (!window.confirm("سيتم دمج السحابة مع هذا الجهاز، لا استبدال صامت للمنحل. المتابعة؟")) return;
      return originalPullConfirm.apply(this, arguments);
    };
  }

  APP.renderCareForm = function (hiveId) {
    if (this.canAction && !this.canAction("hive_inspect")) return "<p class='text-sm'>هذه الخانة غير مسموحة لهذا الحساب.</p>";
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    if (!hive) return "<p>الخلية غير موجودة</p>";
    return '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.saveQuickCare(event,\'' + hiveId + '\')" data-guard-form="true" data-guard-label="رعاية الخلية" class="space-y-2 bg-white border rounded-2xl p-3"><div class="flex items-center gap-2"><button type="button" onclick="APP.triggerBack()" class="w-9 h-9 rounded-full border font-bold">→</button><h2 class="font-black text-lg">رعاية ' + esc(hive.code) + '</h2></div><select name="kind" class="w-full border rounded-xl p-2 text-xs font-bold"><option value="feed">تغذية</option><option value="treat">علاج</option><option value="health">ملاحظة صحية</option></select>' + field("quickProduct", "المنتج", "") + field("quickDose", "الجرعة", "") + field("quickDays", "أيام التوقف قبل الجني", "14", "number") + field("quickFollow", "موعد المتابعة", "", "date") + field("quickResult", "النتيجة إن وُجدت", "") + '<button class="w-full py-3 rounded-xl bg-emerald-700 text-white text-sm font-extrabold">حفظ</button></form>';
  };

  APP.saveQuickCare = function (event, hiveId) {
    event.preventDefault();
    if (this.canAction && !this.canAction("hive_inspect")) return false;
    const actor = who();
    this.state.careLogs.unshift({
      id: rid("care"),
      hiveId,
      kind: event.target.kind.value,
      product: document.getElementById("quickProduct").value.trim(),
      dose: document.getElementById("quickDose").value.trim(),
      withdrawDays: Math.max(0, grams(document.getElementById("quickDays").value || 14)),
      followUp: document.getElementById("quickFollow").value,
      result: document.getElementById("quickResult").value.trim(),
      date: today(),
      byId: actor.id,
      byName: actor.name,
    });
    note("create", "inspection", "رعاية " + hiveName(hiveId), event.target.kind.value);
    this.saveState();
    this.triggerBack();
    return false;
  };

  APP.replaceQueen = function (id) {
    const queen = (this.state.queens || []).find((item) => item.id === id);
    if (!queen) return;
    const reason = window.prompt("سبب الاستبدال. السجل يبقى.", "");
    if (reason === null) return;
    queen.replacedAt = today();
    queen.replacementNote = reason.trim();
    queen.active = false;
    note("edit", "inspection", "استبدال ملكة " + queen.code, queen.replacementNote);
    this.saveState();
    this.render();
  };

  APP.attachTaskPhoto = function (taskId, hiveId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    const photo = hive && hive.photos && hive.photos[0];
    if (!task || !photo) {
      this.toast("لا توجد صورة محفوظة لهذه الخلية");
      return;
    }
    task.hiveProof = task.hiveProof || {};
    const side = window.prompt("اكتب قبل أو بعد. الإلغاء لا يربط الصورة.", "بعد");
    if (side === null) return;
    task.hiveProof[hiveId] = Object.assign({}, task.hiveProof[hiveId], { photoId: photo.mediaId || photo.id || "", photoSide: side.trim() || "بعد" });
    this.saveState();
    this.toast("رُبطت آخر صورة كـ" + (side.trim() || "بعد") + " من غير نسخها");
  };

  APP.blockHiveTask = function (taskId, hiveId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    if (!task || task.cancelledAt) return;
    const reason = window.prompt("سبب تعذر هذه الخلية. المهمة تبقى.", "");
    if (!reason) return;
    task.hiveProof = task.hiveProof || {};
    task.hiveProof[hiveId] = Object.assign({}, task.hiveProof[hiveId], { blocked: reason.trim(), blockedAt: new Date().toISOString() });
    note("edit", "task", task.title || "مهمة", "تعذر " + hiveName(hiveId) + ": " + reason.trim());
    this.saveState();
    this.render();
  };

  APP.clearHiveBlock = function (taskId, hiveId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    if (!task || !task.hiveProof || !task.hiveProof[hiveId]) return;
    delete task.hiveProof[hiveId].blocked;
    delete task.hiveProof[hiveId].blockedAt;
    this.saveState();
    this.render();
  };

  APP.downloadActivityCsv = function () {
    const rows = [["الوقت", "الإجراء", "النوع", "الملخص", "المنفذ"]];
    (this.state.activity || []).forEach((item) => {
      rows.push([item.at || "", item.action || "", item.kind || "", item.summary || "", item.byName || item.by || ""]);
    });
    const csv = "\uFEFF" + rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "activity-" + today() + ".csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  APP.startStandInspection = function () {
    const stands = Array.from(new Set(this.getAccessibleHives().map((hive) => hive.stand).filter(Boolean)));
    const name = window.prompt("اسم الكرسي أو الدفاية:\n" + stands.join("، "), stands[0] || "");
    if (!name) return;
    const list = this.getAccessibleHives().filter((hive) => hive.stand === name.trim() && hive.status === "active");
    if (!list.length) {
      this.toast("لا خلايا عامرة بهذا الاسم");
      return;
    }
    this._inspectQueue = list.map((hive) => hive.id);
    this.pushView({ name: "inspection_form", hiveId: list[0].id });
  };

  function shareFor(app, expense, partner) {
    const hives = app.state.hives || [];
    const activeTotal = hives.filter((hive) => hive.status === "active").length || 1;
    const allTotal = hives.length || 1;
    const owned = hives.filter((hive) => hive.partner === partner.code);
    const active = owned.filter((hive) => hive.status === "active").length;
    const amount = Number(expense.amount || 0);
    if (expense.rule === "active_hives") return amount * (active / activeTotal);
    if (expense.rule === "all_hives") return amount * (owned.length / allTotal);
    if (expense.rule === "equal_split") return Number(((expense.allocations || []).find((row) => row.partnerCode === partner.code) || {}).amount || 0);
    const snapshot = expense.shareSnapshot || {};
    const percent = snapshot[partner.code] != null ? snapshot[partner.code] : partner.sharePercent || 0;
    return amount * (percent / 100);
  }

  APP.partnerTimelineHtml = function () {
    const partners = this.state.partners || [];
    if (!partners.length) return "";
    const partner = partners.find((item) => item.code === this._partnerTimeline) || partners[0];
    const options = partners.map((item) => '<option value="' + esc(item.code) + '"' + (item.code === partner.code ? " selected" : "") + ">" + esc(item.name) + "</option>").join("");
    const events = [];
    (this.state.expenses || []).forEach((expense) => {
      events.push({ date: expense.date || "", label: (expense.docNo ? "مستند " + expense.docNo + " " : "") + (expense.title || ""), amount: Math.round(shareFor(this, expense, partner) * 100) / 100 });
    });
    (this.state.payments || []).forEach((payment) => {
      if (payment.partnerCode !== partner.code) return;
      events.push({ date: payment.date || "", label: "سند " + (payment.voucherNo || "") + (payment.reversed ? " ملغى" : ""), amount: payment.reversed ? 0 : -Number(payment.amount || 0) });
    });
    events.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const rows = events.map((event) => '<div class="flex justify-between gap-2 text-[11px]"><span>' + esc(event.date) + " " + esc(event.label) + "</span><b>" + event.amount + "</b></div>").join("");
    return '<select onchange="APP._partnerTimeline=this.value; APP.render()" class="w-full border rounded-xl p-2 text-xs">' + options + '</select><h3 class="font-extrabold text-sm">الحركة الزمنية</h3>' + rows;
  };

  APP.downloadHarvestCsv = function () {
    const rows = [["التاريخ", "الخلايا", "الغرامات", "الموسم"]];
    (this.state.harvests || []).forEach((item) => {
      const season = (this.state.seasons || []).find((row) => row.id === item.seasonId);
      rows.push([item.date, (item.hiveIds || []).map(hiveName).join(" | "), item.grams, season ? season.name : ""]);
    });
    const totals = stock(this.state);
    rows.push(["المخزون السائب", "", totals.bulk, ""]);
    rows.push(["المخزون المعبأ", "", totals.packed, ""]);
    const csv = "\uFEFF" + rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "harvest-" + today() + ".csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  APP.markTaskPlace = function (taskId, hiveId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    if (!task || !navigator.geolocation) {
      this.toast("الموقع غير متاح، والتنفيذ لا يتوقف");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        task.hiveProof = task.hiveProof || {};
        task.hiveProof[hiveId] = Object.assign({}, task.hiveProof[hiveId], {
          lat: Math.round(position.coords.latitude * 100000) / 100000,
          lng: Math.round(position.coords.longitude * 100000) / 100000,
        });
        this.saveState();
        this.render();
        this.toast("سُجل الموقع لهذه الخلية فقط");
      },
      () => this.toast("لم يُؤخذ الموقع، والتنفيذ لا يتوقف"),
    );
  };

  APP.dismissAiSuggestion = function (id) {
    const item = (this.state.aiSuggestions || []).find((row) => row.id === id);
    if (!item) return;
    item.status = "reviewed";
    this.saveState();
    this.render();
  };

  const originalAccessSave = APP.saveWorkerAccess;
  if (typeof originalAccessSave === "function") {
    APP.saveWorkerAccess = function (workerId) {
      const result = originalAccessSave.apply(this, arguments);
      const user = (this.state.users || []).find((item) => item.id === workerId);
      note("edit", "task", "صلاحيات " + (user ? user.name : ""), "تحديث الصفحات والأعمال المسموحة");
      this.saveState();
      return result;
    };
  }

  function passHash(password) {
    return pinHash("pw:" + password);
  }

  APP.hashLoginPassword = function (password) {
    return passHash(password);
  };

  const LOGIN_DEFAULTS = [
    ["u_admin", "admin", "1234"],
    ["u_w1", "ibrahim", "1234"],
    ["u_w2", "salem", "1234"],
    ["u_w3", "abdu", "1234"],
  ];

  APP.ensureLogins = function () {
    let changed = false;
    LOGIN_DEFAULTS.forEach((row) => {
      const user = (this.state.users || []).find((item) => item.id === row[0]);
      if (!user) return;
      if (!user.loginName) {
        user.loginName = row[1];
        changed = true;
      }
      if (!user.passwordHash) {
        user.passwordHash = passHash(row[2]);
        changed = true;
      }
    });
    if (changed) this.saveState();
  };

  APP.submitLogin = function () {
    const nameEl = document.getElementById("loginUser");
    const passEl = document.getElementById("loginPass");
    const note = document.getElementById("loginNote");
    const button = document.getElementById("loginGo");
    const say = (text) => { if (note) note.textContent = text || ""; };
    const name = (nameEl && nameEl.value) || "";
    const password = (passEl && passEl.value) || "";
    if (!name.trim() || !password) {
      say("اكتب اسم المستخدم وكلمة المرور");
      return;
    }
    const auth = window.murabbiAuth;
    if (!auth || typeof auth.login !== "function") {
      say("تعذر التحقق. أغلق الصفحة وافتحها من جديد");
      return;
    }
    if (this._loginBusy) return;
    this._loginBusy = true;
    if (button) button.disabled = true;
    say("جارٍ التحقق…");
    const needle = name.trim().toLowerCase();
    const local = (this.state.users || []).find((item) => item && String(item.loginName || "").trim().toLowerCase() === needle);
    let profile = null;
    if (local && local.passwordHash && local.passwordHash !== "server-held" && passHash(password) === local.passwordHash) {
      profile = {
        id: local.id,
        name: local.name || "",
        role: local.role || "admin",
        loginName: local.loginName || name.trim(),
        scopeType: local.scopeType || "all",
        scopeValues: Array.isArray(local.scopeValues) ? local.scopeValues : [],
      };
    }
    let settled = false;
    const finish = (text) => {
      settled = true;
      this._loginBusy = false;
      if (button) button.disabled = false;
      say(text);
    };
    const localOk = !!(local && local.id && local.passwordHash && local.passwordHash !== "server-held" && passHash(password) === local.passwordHash);
    const enter = (actorId, cloudNote) => {
      settled = true;
      this._loginBusy = false;
      clearTimeout(timer);
      if (button) button.disabled = false;
      say(cloudNote || "تم الدخول");
      if (local && actorId === local.id && passHash(password) !== local.passwordHash) local.passwordHash = "server-held";
      try {
        localStorage.setItem("murabbi_session_actor", actorId);
        localStorage.setItem("murabbi_active_actor", actorId);
        sessionStorage.setItem("murabbi_session", actorId);
      } catch (error) {}
      this.state.currentUserId = actorId;
      const user = (this.state.users || []).find((item) => item.id === actorId);
      if (user && user.lang) this.state.lang = user.lang;
      const cover = document.getElementById("loginGate");
      if (cover) cover.remove();
      try { this.saveState(); } catch (error) {}
      if (window.MurabbiSync && typeof window.MurabbiSync.syncNow === "function") {
        window.MurabbiSync.syncNow();
      }
      if (typeof this.applyLanguage === "function") this.applyLanguage();
      if (typeof this.updateNavStyles === "function") this.updateNavStyles();
      this._userNav = true;
      try { this.render(); } catch (error) {}
      this.showDeviceLock();
    };
    const timer = setTimeout(() => { if (!settled) say("ما زال التحقق جارياً، انتظر قليلاً"); }, 4000);
    const attempt = auth.login(name.trim(), password, profile);
    const timeout = new Promise((resolve) => setTimeout(() => resolve({ ok: false, error: "timeout" }), 20000));
    Promise.race([attempt, timeout]).then((result) => {
      clearTimeout(timer);
      if (settled) return;
      if (!result || !result.ok || !result.actor) {
        if (result && result.error === "timeout" && localOk) {
          enter(local.id, "تم الدخول على هذا الجهاز");
          if (this.toast) this.toast("سيعاد الربط بالسحابة عند رجوع الاتصال");
          setTimeout(() => { auth.login(name.trim(), password, profile).catch(() => {}); }, 5000);
          return;
        }
        if (result && result.error === "shared_database_missing") {
          finish("تعذر فتح المزامنة: لم يتم ربط قاعدة بيانات مشتركة بعد");
          return;
        }
        if (result && result.error && result.error !== "sync_auth" && result.error !== "timeout") {
          finish("تعذر الدخول: " + String(result.error).slice(0, 80));
          return;
        }
        finish(result && result.error === "timeout" ? "تأخر التحقق. أعد الضغط على دخول" : "اسم المستخدم أو كلمة المرور غير صحيحة");
        return;
      }
      enter(result.actor.id, "تم الدخول");
    }).catch((error) => {
      clearTimeout(timer);
      if (settled) return;
      if (localOk) {
        enter(local.id, "تم الدخول على هذا الجهاز");
        if (this.toast) this.toast("تعذر الربط السحابي الآن. بيانات هذا الجهاز بقيت كما هي");
        setTimeout(() => { auth.login(name.trim(), password, profile).catch(() => {}); }, 5000);
        return;
      }
      const raw = error && error.message ? String(error.message) : "";
      if (!raw || /failed to fetch|networkerror|load failed|network/i.test(raw)) finish("تعذر الاتصال. تحقق من الشبكة ثم أعد المحاولة");
      else if (/forbidden/i.test(raw)) finish("رُفض الاتصال من هذه الصفحة. أعد تحميلها ثم حاول");
      else finish("تعذر الاتصال: " + raw.replace(/\s+/g, " ").slice(0, 80));
    });
  };

  APP.logout = function () {
    try {
      localStorage.removeItem("murabbi_session_actor");
      localStorage.removeItem("murabbi_active_actor");
    } catch (error) {}
    try { sessionStorage.removeItem("murabbi_session"); } catch (error) {}
    this.showLoginGate();
  };

  APP.showLoginGate = function () {
    let sessionId = "";
    try {
      sessionId = localStorage.getItem("murabbi_session_actor") || sessionStorage.getItem("murabbi_session") || localStorage.getItem("murabbi_active_actor") || "";
    } catch (error) {
      sessionId = "";
    }
    const known = sessionId && (this.state.users || []).some((item) => item && item.id === sessionId);
    if (known) {
      const changed = this.state.currentUserId !== sessionId;
      this.state.currentUserId = sessionId;
      try {
        localStorage.setItem("murabbi_session_actor", sessionId);
        localStorage.setItem("murabbi_active_actor", sessionId);
        sessionStorage.setItem("murabbi_session", sessionId);
      } catch (error) {}
      const cover = document.getElementById("loginGate");
      if (cover) cover.remove();
      if (changed) {
        try { this.saveState(); } catch (error) {}
        try { this.render(); } catch (error) {}
      }
      if (window.MurabbiSync && typeof window.MurabbiSync.syncNow === "function") {
        window.MurabbiSync.syncNow();
      }
      return;
    }
    if (document.getElementById("loginGate")) return;
    const cover = document.createElement("div");
    cover.id = "loginGate";
    cover.className = "fixed inset-0 z-[10001] bg-emerald-950 text-white flex items-center justify-center p-6";
    cover.innerHTML = '<style>#loginUser::placeholder,#loginPass::placeholder{color:#bbf7d0}</style><form onsubmit="APP.submitLogin(); return false" class="w-full max-w-xs space-y-3 text-center"><img src="/icon-192.png" alt="" width="88" height="88" style="width:88px;height:88px;margin:0 auto;border-radius:24px;background:#fff;object-fit:contain" /><h2 class="font-black text-xl">المربي الذكي</h2><p class="text-xs" style="color:#d1fae5">ادخل باسم المستخدم وكلمة المرور</p><input id="loginUser" autocomplete="username" placeholder="اسم المستخدم" style="width:100%;border-radius:12px;padding:12px;text-align:center;font-weight:800;background:#065f46;color:#f0fdf4;caret-color:#f0fdf4;border:1px solid #6ee7b7" /><input id="loginPass" type="password" autocomplete="current-password" placeholder="كلمة المرور" style="width:100%;border-radius:12px;padding:12px;text-align:center;font-weight:800;background:#065f46;color:#f0fdf4;caret-color:#f0fdf4;border:1px solid #6ee7b7" /><p id="loginNote" class="text-xs font-extrabold" style="color:#fde68a;min-height:1.25rem"></p><button id="loginGo" class="w-full py-3 rounded-xl bg-amber-400 text-emerald-950 font-extrabold">دخول</button></form>';
    document.body.appendChild(cover);
  };

  APP.toggleHiveTool = function (which) {
    if (!this.isAdmin()) return;
    this.state.settings = this.state.settings || {};
    const key = which === "move" ? "showHiveMove" : "showHiveCare";
    this.state.settings[key] = this.state.settings[key] === false;
    this.saveState();
    this.render();
  };

  APP.deleteHiveForever = function (hiveId) {
    if (!this.isAdmin()) return;
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    if (!hive) return;
    if (!window.confirm("حذف الخلية " + hive.code + " نهائياً مع كل صورها وفحوصاتها؟ لا يرجع هذا الحذف.")) return;
    const typed = window.prompt("اكتب رمز الخلية للتأكيد", "");
    if (String(typed || "").trim() !== String(hive.code || "").trim()) {
      this.toast("أُلغي الحذف");
      return;
    }
    const backup = JSON.parse(JSON.stringify(hive));
    const taskSnap = JSON.parse(JSON.stringify(this.state.tasks || []));
    const listSnap = {
      careLogs: this.state.careLogs,
      notices: this.state.notices,
      relocationEvents: this.state.relocationEvents,
    };
    const viewSnap = (this.viewStack || []).slice();
    const mediaIds = [];
    (hive.photos || []).forEach((photo) => {
      if (photo && photo.mediaId) mediaIds.push(photo.mediaId);
      if (photo && photo.id) mediaIds.push(photo.id);
    });
    this.state.settings = this.state.settings || {};
    this.state.settings.hiveListHealedV56 = true;
    this.state.settings.hiveAmnestyV58 = true;
    const red = Array.isArray(this.state.settings.redKilledV58) ? this.state.settings.redKilledV58.slice() : [];
    if (!red.includes(hiveId)) red.push(hiveId);
    this.state.settings.redKilledV58 = red;
    const killed = Array.isArray(this.state.settings.explicitKilledHiveIds) ? this.state.settings.explicitKilledHiveIds.slice() : [];
    if (!killed.includes(hiveId)) killed.push(hiveId);
    this.state.settings.explicitKilledHiveIds = killed;
    const tomb = Array.isArray(this.state.settings.deletedHiveIds) ? this.state.settings.deletedHiveIds.slice() : [];
    if (!tomb.includes(hiveId)) tomb.push(hiveId);
    this.state.settings.deletedHiveIds = tomb;
    const records = Array.isArray(this.state.settings.deletedRecords) ? this.state.settings.deletedRecords.slice() : [];
    const remember = (key) => { if (key && records.indexOf(key) < 0) records.push(key); };
    remember("hives:" + hiveId);
    (hive.inspections || []).forEach((item) => { if (item && item.id) remember("inspection:" + hiveId + ":" + item.id); });
    (hive.photos || []).forEach((item) => { if (item && item.id) remember("photo:" + hiveId + ":" + item.id); });
    (hive.transfers || []).forEach((item) => { if (item && item.id) remember("transfer:" + hiveId + ":" + item.id); });
    this.state.settings.deletedRecords = records;
    this.state.hives = (this.state.hives || []).filter((item) => item.id !== hiveId);
    (this.state.tasks || []).forEach((task) => {
      ["hiveIds", "completedHiveIds"].forEach((key) => {
        if (Array.isArray(task[key])) task[key] = task[key].filter((id) => id !== hiveId);
      });
      if (task.hiveDoneMeta) delete task.hiveDoneMeta[hiveId];
      if (task.hiveProof) delete task.hiveProof[hiveId];
    });
    ["careLogs", "notices", "relocationEvents"].forEach((key) => {
      if (Array.isArray(this.state[key])) this.state[key] = this.state[key].filter((item) => !item || item.hiveId !== hiveId);
    });
    this.viewStack = (this.viewStack || []).filter((view) => view.hiveId !== hiveId);
    if (!this.saveState()) {
      this.state.hives.push(backup);
      this.state.tasks = taskSnap;
      this.state.careLogs = listSnap.careLogs;
      this.state.notices = listSnap.notices;
      this.state.relocationEvents = listSnap.relocationEvents;
      this.viewStack = viewSnap;
      this.state.settings.deletedHiveIds = tomb.filter((id) => id !== hiveId);
      this.state.settings.explicitKilledHiveIds = killed.filter((id) => id !== hiveId);
      this.state.settings.redKilledV58 = red.filter((id) => id !== hiveId);
      this.state.settings.deletedRecords = records.filter((key) => key !== "hives:" + hiveId && key.indexOf(":" + hiveId + ":") < 0);
      this.toast("تعذر الحذف لأن التخزين ممتلئ");
      this.render();
      return;
    }
    openMediaDb().then((db) => {
      const tx = db.transaction("photos", "readwrite");
      const store = tx.objectStore("photos");
      mediaIds.forEach((id) => { try { store.delete(id); } catch (error) {} });
    }).catch(() => {});
    this._userNav = true;
    this.renderHeader();
    this.render();
    this.toast("حُذفت الخلية " + backup.code + " مع صورها");
  };

  APP.setUserCredentials = function (id) {
    if (!this.isAdmin()) return;
    const user = (this.state.users || []).find((item) => item.id === id);
    if (!user) return;
    const loginName = window.prompt("اسم الدخول", user.loginName || "");
    if (!loginName) return;
    const password = window.prompt("كلمة المرور الجديدة", "");
    if (!password || password.length < 4) {
      this.toast("كلمة المرور 4 أحرف على الأقل");
      return;
    }
    user.loginName = loginName.trim();
    const auth = window.murabbiAuth;
    if (!auth) {
      this.toast("تعذر حفظ كلمة المرور على الخادم");
      return;
    }
    auth.setPassword(user.id, password, user.loginName).then((result) => {
      if (!result || !result.ok) {
        this.toast("تعذر حفظ كلمة المرور على الخادم");
        return;
      }
      user.passwordHash = "server-held";
      note("edit", "task", "بيانات الدخول", user.name);
      this.saveState();
      this.render();
      this.toast("حُفظ اسم الدخول وكلمة المرور");
    }).catch(() => this.toast("تعذر حفظ كلمة المرور على الخادم"));
  };

  APP.changeOwnPassword = function () {
    const user = this.getCurrentUser();
    if (!user) return;
    if (user.lockedProfile) {
      this.toast("بيانات هذا الحساب مقفلة من المدير");
      return;
    }
    const password = window.prompt("كلمة المرور الجديدة", "");
    if (!password || password.length < 4) {
      this.toast("كلمة المرور 4 أحرف على الأقل");
      return;
    }
    const again = window.prompt("أعد كلمة المرور", "");
    if (again !== password) {
      this.toast("كلمتا المرور غير متطابقتين");
      return;
    }
    const auth = window.murabbiAuth;
    if (!auth) {
      this.toast("تعذر حفظ كلمة المرور على الخادم");
      return;
    }
    auth.setPassword(user.id, password).then((result) => {
      if (!result || !result.ok) {
        this.toast("تعذر حفظ كلمة المرور على الخادم");
        return;
      }
      user.passwordHash = "server-held";
      this.saveState();
      this.toast("تم تغيير الرقم السري");
    }).catch(() => this.toast("تعذر حفظ كلمة المرور على الخادم"));
  };

  APP.openCreateUser = function () {
    if (!this.isAdmin()) return;
    const modal = document.getElementById("modalContainer");
    modal.innerHTML =
      '<form onsubmit="return APP.createUser(event)" class="bg-white rounded-t-3xl max-w-md w-full p-5 space-y-3">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold">مستخدم جديد</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<input id="newUserName" required placeholder="الاسم الظاهر" class="w-full border rounded-2xl p-3 text-sm font-bold" />' +
      '<input id="newUserLogin" required placeholder="اسم الدخول" class="w-full border rounded-2xl p-3 text-sm font-bold" dir="ltr" />' +
      '<input id="newUserPass" required minlength="4" type="password" placeholder="كلمة المرور" class="w-full border rounded-2xl p-3 text-sm font-bold" dir="ltr" />' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<label class="rounded-2xl border p-3 text-center text-xs font-extrabold"><input type="radio" name="newUserRole" value="worker" checked class="accent-emerald-700" /> عامل</label>' +
      '<label class="rounded-2xl border p-3 text-center text-xs font-extrabold"><input type="radio" name="newUserRole" value="regional" class="accent-emerald-700" /> مدير نطاق</label></div>' +
      '<button class="w-full py-3 rounded-2xl bg-emerald-800 text-white font-extrabold">حفظ المستخدم</button></form>';
    modal.classList.remove("hidden");
  };

  APP.createUser = function (event) {
    event.preventDefault();
    if (!this.isAdmin()) return false;
    const name = document.getElementById("newUserName").value.trim();
    const loginName = document.getElementById("newUserLogin").value.trim();
    const password = document.getElementById("newUserPass").value;
    const role = document.querySelector("input[name='newUserRole']:checked")?.value || "worker";
    if (!name || !loginName || password.length < 4) {
      this.toast("أكمل الاسم واسم الدخول وكلمة من 4 أحرف");
      return false;
    }
    if ((this.state.users || []).some((user) => String(user.loginName || "").toLowerCase() === loginName.toLowerCase())) {
      this.toast("اسم الدخول مستخدم");
      return false;
    }
    const auth = window.murabbiAuth;
    if (!auth) {
      this.toast("تعذر حفظ المستخدم على الخادم");
      return false;
    }
    const draft = {
      id: "u_" + Date.now(),
      name,
      role,
      loginName,
      password,
      scopeType: "all",
      scopeValues: [],
    };
    auth.createUser(draft).then((result) => {
      if (!result || !result.ok) {
        this.toast("تعذر حفظ المستخدم على الخادم");
        return;
      }
      const user = {
        id: (result.actor && result.actor.id) || draft.id,
        name,
        role,
        loginName,
        passwordHash: "server-held",
        scopeType: "all",
        scopeValues: [],
        access: this.state.settings && this.state.settings.defaultWorkerAccess ? JSON.parse(JSON.stringify(this.state.settings.defaultWorkerAccess)) : undefined,
      };
      this.state.users.push(user);
      note("add", "task", "مستخدم جديد", name + " • " + loginName);
      this.saveState();
      this.forceCloseModal();
      this.render();
    }).catch(() => this.toast("تعذر حفظ المستخدم على الخادم"));
    return false;
  };

  APP.renderDailyFollow = function () {
    const hives = this.getAccessibleHives()
      .filter((hive) => (hive.inspections || []).length)
      .slice()
      .sort((a, b) => String((b.inspections[0] || {}).date || "").localeCompare(String((a.inspections[0] || {}).date || "")));
    const cards = hives.map((hive) => {
      const last = hive.inspections[0] || {};
      const light = this.getTrafficLight ? this.getTrafficLight(hive) : { dot: "" };
      return '<button type="button" onclick="APP.pushView({name:\'hive_detail\',hiveId:\'' + hive.id + '\'})" class="rounded-2xl border bg-white p-2 text-center shadow-sm"><div class="font-black text-sm">' + (light.dot || "") + " " + esc(hive.code) + '</div><div class="text-[10px] text-slate-500">' + esc(last.date || "") + '</div><div class="text-[10px] font-bold text-emerald-800">' + (hive.status === "active" ? (hive.score == null || hive.score === "" ? "لم تُفحص" : hive.score + "%") : "فارغة") + "</div></button>";
    }).join("");
    const stale = this.getAccessibleHives().filter((hive) => {
      if (hive.status !== "active") return false;
      const last = (hive.inspections || [])[0];
      const when = last && last.date ? new Date(last.date).getTime() : 0;
      return !when || when < Date.now() - 14 * 86400000;
    });
    const staleHtml = stale.map((hive) => '<button type="button" onclick="APP.pushView({name:\'hive_detail\',hiveId:\'' + hive.id + '\'})" class="w-full text-right text-[11px] font-bold text-rose-800 rounded-xl bg-rose-50 px-2 py-1.5">' + esc(hive.code) + " بلا فحص حديث</button>").join("");
    return '<div class="space-y-3 animate-fade-in"><div class="flex items-center gap-2"><button type="button" onclick="APP.triggerBack()" class="w-9 h-9 rounded-full bg-white border font-bold">→</button><div><h2 class="font-black text-lg">المتابعة اليومية</h2><p class="text-[11px] text-slate-500">' + hives.length + " خلية مفحوصة</p></div></div>" + (this.dailyFollowDetails || "") + (staleHtml ? '<div class="space-y-1">' + staleHtml + "</div>" : "") + (cards ? '<div class="grid grid-cols-3 sm:grid-cols-4 gap-2">' + cards + "</div>" : '<p class="text-xs text-slate-500">لا توجد خلايا مفحوصة بعد.</p>') + "</div>";
  };

  APP.armOpenForms = function () {
    if (typeof NAV_GUARD === "undefined") return;
    const top = (this.viewStack || []).slice(-1)[0];
    const readOnly = !top || top.name === "hive_detail" || top.name === "hive_timeline" || top.name === "daily_follow" || top.name === "smart_notices";
    if (readOnly) {
      NAV_GUARD.clear();
      return;
    }
    const live = document.querySelector("#appMain [data-live-inspection]");
    if (live) return;
    document.querySelectorAll("#appMain form").forEach((node) => {
      node.setAttribute("data-guard-form", "true");
    });
    const form = document.querySelector("#appMain [data-guard-form='true']");
    if (!form || (NAV_GUARD.isDirty && NAV_GUARD.saveCallback)) return;
    const label = form.getAttribute("data-guard-label") || "هذه الإضافة";
    NAV_GUARD.watchForm(label, function () {
      if (form.tagName === "FORM" && form.requestSubmit) {
        form.requestSubmit();
        return true;
      }
      const button = form.querySelector("button[type='submit']") || form.querySelector("button.w-full");
      if (button) button.click();
      return true;
    });
  };

  if (typeof NAV_GUARD !== "undefined" && !NAV_GUARD._discardWrapped) {
    const discardLeave = NAV_GUARD.handleDiscardAndLeave.bind(NAV_GUARD);
    NAV_GUARD.handleDiscardAndLeave = function () {
      if (window.APP) {
        const top = (APP.viewStack || []).slice(-1)[0];
        if (top && top.name === "inspection_form" && typeof APP.clearInspectionDraft === "function") APP.clearInspectionDraft(top.hiveId);
        try {
          sessionStorage.setItem("murabbi_left_inspection", "1");
          sessionStorage.removeItem("murabbi_live_inspection");
        } catch (error) {}
        APP._pendingInspectionPhotos = [];
      }
      return discardLeave();
    };
    NAV_GUARD._discardWrapped = true;
  }

  const originalInit = APP.init;
  APP.init = function () {
    const result = originalInit.apply(this, arguments);
    if (!this.state.settings.deviceId) this.state.settings.deviceId = rid("device");
    this.state.settings.dataVersion = 4;
    this.state.devices = this.state.devices || [];
    let device = this.state.devices.find((item) => item.id === this.state.settings.deviceId);
    if (!device) {
      device = { id: this.state.settings.deviceId, label: "هذا الجهاز" };
      this.state.devices.unshift(device);
    }
    device.lastSeen = new Date().toISOString();
    device.lastUser = who().name;
    this.saveState();
    this.ensureLogins();
    this.showLoginGate();
    if (sessionStorage.getItem("murabbi_session")) this.showDeviceLock();
    setTimeout(() => {
      if (typeof this.hydratePhotos === "function") this.hydratePhotos();
    }, 2500);
    if (!this._idleBound) {
      this._idleBound = true;
      this._lastInput = Date.now();
      const bump = () => {
        this._lastInput = Date.now();
      };
      document.addEventListener("pointerdown", bump, true);
      document.addEventListener("keydown", bump, true);
      document.addEventListener("input", bump, true);
      document.addEventListener("change", bump, true);
      document.addEventListener("focusin", bump, true);
      setInterval(() => {
        if (!this.state.settings.devicePinHash) return;
        if (Date.now() - this._lastInput < 10 * 60 * 1000) return;
        sessionStorage.removeItem("murabbi_pin_ok");
        this._lastInput = Date.now();
        this.showDeviceLock();
      }, 30000);
    }
    return result;
  };
})();
