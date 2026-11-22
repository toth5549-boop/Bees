/* نسب الملكات، المصروف الشهري لكل خلية، فحص بتاريخ سابق، وتحليل الصور الحقيقية */
(function () {
  if (!window.APP) return;

  const DEMO_HIVES = ["h1", "h2", "h3", "h4", "h5", "h6"];
  const DEMO_IDS = {
    expenses: ["e1", "e2", "e3"],
    payments: ["pay1", "pay2"],
    tasks: ["t1", "t2"],
    messages: ["m1", "m2", "m3"],
    users: ["u_w1", "u_w2", "u_w3"],
    transfers: ["tr_1"],
    grafts: ["gb_1", "gb_2"],
  };

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&" + "amp;")
      .replace(/</g, "&" + "lt;")
      .replace(/>/g, "&" + "gt;")
      .replace(/"/g, "&" + "quot;");
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function monthNow() {
    return today().slice(0, 7);
  }

  APP.purgeDemoData = function () {
    const state = this.state;
    if (!state || state.settings?.purgedDemoV1) return;
    state.hives = (state.hives || []).filter((hive) => !DEMO_HIVES.includes(hive.id));
    state.expenses = (state.expenses || []).filter((item) => !DEMO_IDS.expenses.includes(item.id));
    state.payments = (state.payments || []).filter((item) => !DEMO_IDS.payments.includes(item.id));
    state.tasks = (state.tasks || []).filter((item) => !DEMO_IDS.tasks.includes(item.id));
    state.messages = (state.messages || []).filter((item) => !DEMO_IDS.messages.includes(item.id));
    state.users = (state.users || []).filter((item) => !DEMO_IDS.users.includes(item.id));
    state.frameTransfersLog = (state.frameTransfersLog || []).filter((item) => !DEMO_IDS.transfers.includes(item.id));
    state.graftingBatches = (state.graftingBatches || []).filter((item) => !DEMO_IDS.grafts.includes(item.id));
    if (!state.users.some((item) => item.id === state.currentUserId)) state.currentUserId = "u_admin";
    state.settings = state.settings || {};
    state.settings.purgedDemoV1 = true;
    this.saveState();
  };

  const originalInit = APP.init;
  APP.init = function () {
    const result = originalInit.apply(this, arguments);
    this.purgeDemoData();
    return result;
  };

  APP.pickVisual = function (button) {
    const id = button.getAttribute("data-pick");
    const list = (this._pickLists && this._pickLists[id]) || [];
    const item = list[Number(button.getAttribute("data-index"))];
    const input = document.getElementById(id);
    if (!input || !item) return;
    input.value = item.value;
    button.parentElement.querySelectorAll("[data-pick='" + id + "']").forEach((node) => {
      node.style.borderColor = "#e2e8f0";
      node.style.boxShadow = "none";
    });
    button.style.borderColor = "#065f46";
    button.style.boxShadow = "inset 0 -3px 0 #d4a017";
  };

  function visualChoices(id, value, items, cols) {
    APP._pickLists = APP._pickLists || {};
    APP._pickLists[id] = items;
    const many = items.length > 5;
    const columns = many ? (cols || 3) : items.length;
    return '<input type="hidden" id="' + id + '" value="' + esc(value) + '" />' +
      '<div class="grid gap-2" style="grid-template-columns:repeat(' + Math.max(1, columns) + ',minmax(0,1fr))">' +
      items.map((item, index) => {
        const on = item.value === value;
        return '<button type="button" data-pick="' + id + '" data-index="' + index + '" onclick="APP.pickVisual(this)" class="rounded-2xl border bg-white px-2 py-3 text-center shadow-sm" style="border-color:' + (on ? "#065f46" : "#e2e8f0") + ";box-shadow:" + (on ? "inset 0 -3px 0 #d4a017" : "none") + '"><span class="mx-auto mb-1 block h-2 w-8 rounded-full" style="background:' + item.bg + '"></span><span class="block text-sm font-black text-slate-900">' + esc(item.title) + "</span></button>";
      }).join("") +
      "</div>";
  }

  function hiveTiles(id, selected, extra, excludeId) {
    const hives = ((APP.getAccessibleHives ? APP.getAccessibleHives() : APP.state.hives) || []).filter((hive) => hive.id !== excludeId);
    const palette = ["#fef3c7", "#d1fae5", "#dbeafe", "#fce7f3", "#ffedd5", "#e0e7ff"];
    const items = hives.map((hive, index) => ({
      value: hive.id,
      title: hive.code,
      mark: hive.partner || "🐝",
      bg: palette[index % palette.length],
    }));
    if (extra === "outside") items.unshift({ value: "", title: "منحل آخر", mark: "↗", bg: "#e2e8f0" });
    if (extra === "none") items.unshift({ value: "", title: "بدون", mark: "—", bg: "#f8fafc" });
    if (!items.length) items.push({ value: "", title: "لا خلايا", mark: "•", bg: "#f1f5f9" });
    const value = items.some((item) => item.value === selected) ? selected : items[0].value;
    return visualChoices(id, value, items, 3);
  }

  APP.queenQuality = function (hive) {
    const rows = hive.inspections || [];
    if (!rows.length) return { avg: 0, label: "لا فحص بعد" };
    const avg = Math.round(rows.reduce((sum, item) => sum + Number(item.score || 0), 0) / rows.length);
    return { avg, label: avg >= 85 ? "جودة عالية" : avg >= 65 ? "جودة متوسطة" : "جودة ضعيفة" };
  };

  function lineageRecord(partial) {
    const record = Object.assign({
      id: "qe_" + Date.now(),
      date: today(),
      by: APP.getCurrentUser()?.name || "",
    }, partial);
    APP.state.queenLine = APP.state.queenLine || [];
    APP.state.queenLine.unshift(record);
    return record;
  }

  APP.openLineageHub = function (mode, hiveId) {
    if (this.canAction && !this.canAction("queen_ops") && !this.isAdmin()) return;
    const step = "kind";
    this._line = { mode: mode || "", hiveId: hiveId || "", step: step, history: [] };
    this.renderLineWizard();
  };

  APP.lineGo = function (key, value, step) {
    const line = this._line || { history: [] };
    line.history = line.history || [];
    line.history.push(line.step);
    if (key) line[key] = value;
    if (step === "giveTo" && line.hiveId && !line.from) line.from = line.hiveId;
    line.step = step;
    this._line = line;
    this.renderLineWizard();
  };

  APP.commitSwarmDate = function (n) {
    const value = document.getElementById("swarmDatePick")?.value || "";
    const line = this._line || {};
    if (!value) {
      this.toast("حدد التاريخ");
      return;
    }
    if (n > 1) {
      const prev = line["d" + (n - 1)];
      if (!prev || value <= prev) {
        this.toast("لا يخرج طردان في اليوم نفسه");
        return;
      }
      const span = (new Date(value) - new Date(line.d1)) / 86400000;
      if (span >= 30) {
        this.toast("بعد شهر لا يُحسب الطرد من السلسلة نفسها");
        return;
      }
    }
    this.lineGo("d" + n, value, "swarmHive" + n);
  };

  APP.lineBack = function () {
    const line = this._line;
    if (!line || !line.history || !line.history.length) {
      this.forceCloseModal();
      return;
    }
    line.step = line.history.pop();
    this.renderLineWizard();
  };

  function lineHiveButtons(key, nextStep, extra, exclude) {
    const blocked = Array.isArray(exclude) ? exclude : [exclude];
    const hives = ((APP.getAccessibleHives ? APP.getAccessibleHives() : APP.state.hives) || []).filter((hive) => blocked.indexOf(hive.id) < 0);
    const palette = ["#fef3c7", "#d1fae5", "#dbeafe", "#fce7f3", "#ffedd5", "#e0e7ff"];
    let html = hives.map((hive, index) => '<button type="button" onclick="APP.lineGo(\'' + key + "','" + hive.id + "','" + nextStep + '\')" class="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm"><div class="mx-auto mb-1 h-2 w-8 rounded-full" style="background:' + palette[index % palette.length] + '"></div><div class="text-base font-black text-slate-900">' + esc(hive.code) + '</div><div class="text-[10px] text-slate-500">' + esc(hive.partner || "") + "</div></button>").join("");
    if (extra === "outside") html = '<button type="button" onclick="APP.lineGo(\'' + key + '\',\'\',\'giveOutside\')" class="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm"><div class="text-base font-black">منحل آخر</div><div class="text-[10px] text-slate-500">اكتب اسمه في الخطوة التالية</div></button>' + html;
    if (extra === "none") html = '<button type="button" onclick="APP.lineGo(\'' + key + '\',\'\',\'' + nextStep + '\')" class="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm"><div class="text-base font-black">بدون</div></button>' + html;
    return '<div class="grid grid-cols-2 gap-2">' + html + "</div>";
  }

  function lineCard(onclick, title, note, tone) {
    const tones = { gold: "#d4a017", green: "#047857", blue: "#0369a1", red: "#b91c1c" };
    return '<button type="button" onclick="' + onclick + '" class="w-full text-right bg-white border border-slate-200 rounded-2xl p-3 shadow-sm flex items-center gap-3"><span class="w-1.5 self-stretch rounded-full" style="background:' + (tones[tone] || tones.green) + '"></span><span><span class="block text-sm font-black text-slate-900">' + title + '</span><span class="block text-[11px] text-slate-500">' + note + "</span></span></button>";
  }

  function lineAllowed(key, parent) {
    if (APP.isAdmin && APP.isAdmin()) return true;
    const user = APP.getCurrentUser && APP.getCurrentUser();
    const actions = user && user.access && user.access.actions;
    if (actions && Object.prototype.hasOwnProperty.call(actions, key)) return actions[key] === true;
    return !APP.canAction || APP.canAction(parent || "queen_ops");
  }

  APP.renderLineWizard = function () {
    const line = this._line || { step: "kind" };
    const hiveName = (id) => ((this.state.hives || []).find((item) => item.id === id) || {}).code || "";
    let title = "عملية جديدة";
    let body = "";
    if (line.step === "kind") {
      title = "تقسيم أو تطريد أو نقل";
      const nextGive = line.hiveId ? "giveTo" : "giveFrom";
      const cards = [
        lineAllowed("line_split") ? lineCard("APP.lineGo('mode','split','splitCount')", "تقسيم", "قسمان أو ثلاثة، وتحدد أين تبقى الملكة", "gold") : "",
        lineAllowed("line_swarm") ? lineCard("APP.lineGo('mode','swarm','swarmFrom')", "تطريد", "الطرد الأمي ثم الثنو بنت الأم", "blue") : "",
        lineAllowed("line_brood") ? lineCard("APP.lineGo('material','brood','" + nextGive + "')", "نقل حضنة", "من خلية أو منحل آخر إلى خلية", "green") : "",
        lineAllowed("line_cell") ? lineCard("APP.lineGo('material','cell','" + nextGive + "')", "بيت ملكي", "يُنسب للخلية الأم", "gold") : "",
        lineAllowed("line_virgin") ? lineCard("APP.lineGo('material','virgin','" + nextGive + "')", "ملكة عذراء", "من المنحل أو من خارجه", "red") : "",
        lineAllowed("line_mated") ? lineCard("APP.lineGo('material','mated','" + nextGive + "')", "ملكة ملقحة", "من المنحل أو من خارجه", "green") : "",
      ].filter(Boolean);
      body = '<div class="space-y-2">' + (cards.join("") || '<p class="text-sm">لا توجد خيارات ظاهرة لهذا الحساب.</p>') + "</div>";
    } else if (line.step === "splitCount") {
      title = "كم قسماً؟";
      body = '<div class="space-y-2">' + lineCard("APP.lineGo('count','2','splitFrom')", "قسمان", "خلية أم وخلية بنت", "gold") + lineCard("APP.lineGo('count','3','splitFrom')", "ثلاثة أقسام", "خلية أم وبنتان", "blue") + "</div>";
    } else if (line.step === "splitFrom") {
      title = "الخلية الأم التي تُقسَّم";
      body = lineHiveButtons("part1", "splitTo2");
    } else if (line.step === "splitTo2") {
      title = "الخلية الثانية";
      body = lineHiveButtons("part2", line.count === "3" ? "splitTo3" : "queenStay", "", line.part1);
    } else if (line.step === "splitTo3") {
      title = "الخلية الثالثة";
      body = lineHiveButtons("part3", "queenStay", "", [line.part1, line.part2]);
    } else if (line.step === "queenStay") {
      title = "أين تبقى الملكة؟";
      const ids = [line.part1, line.part2, line.part3].filter(Boolean);
      body = '<div class="space-y-2">' + ids.map((id) => lineCard("APP.lineGo('queenStay','" + id + "','splitGift')", hiveName(id), "تبقى فيها الملكة الحالية", "gold")).join("") + "</div>";
    } else if (line.step === "splitGift") {
      title = "ماذا وُضع في باقي الأقسام؟";
      body = '<div class="space-y-2">' +
        (lineAllowed("line_virgin") ? lineCard("APP.lineGo('gift','virgin','review')", "ملكة عذراء", "من المنحل", "red") : "") +
        (lineAllowed("line_mated") ? lineCard("APP.lineGo('gift','mated_in','review')", "ملكة ملقحة من المنحل", "نسبها يبقى داخلياً", "green") : "") +
        (lineAllowed("line_mated") ? lineCard("APP.lineGo('gift','mated_out','splitOutside')", "ملكة ملقحة من خارج", "يُكتب اسم المنحل", "blue") : "") +
        (lineAllowed("line_cell") ? lineCard("APP.lineGo('gift','cell','review')", "بيت ملكي", "من الخلية الأم", "gold") : "") +
        (lineAllowed("line_brood") ? lineCard("APP.lineGo('gift','brood','review')", "حضنة", "لإنتاج الملكة", "green") : "") +
        "</div>";
    } else if (line.step === "splitOutside" || line.step === "giveOutside") {
      title = "اسم المنحل الآخر";
      const next = line.step === "giveOutside" ? "giveTo" : "review";
      body = '<input id="outsideName" class="w-full border rounded-2xl p-3 text-sm font-bold" placeholder="اكتب اسم المنحل" />' +
        '<button type="button" onclick="APP.lineGo(\'outside\', document.getElementById(\'outsideName\').value, \'' + next + '\')" class="w-full py-3 rounded-2xl bg-emerald-700 text-white font-extrabold">التالي</button>';
    } else if (line.step === "swarmFrom") {
      title = "الخلية التي طردت";
      body = lineHiveButtons("from", "swarmStrength");
    } else if (line.step === "swarmStrength") {
      title = "قوة الخلية خلال شهر";
      body = '<p class="text-[11px] text-slate-500">البكر يخرج أولاً ومعه الملكة الأم. الثنو بعده بعدة أيام. الثالث والرابع حسب القوة، ولا يخرج طردان في اليوم نفسه، ولا يُحسب ما بعد شهر.</p><div class="space-y-2">' +
        lineCard("APP.lineGo('max','2','swarmDate1')", "ضعيفة", "البكر ثم الثنو فقط", "red") +
        lineCard("APP.lineGo('max','3','swarmDate1')", "متوسطة", "حتى الطرد الثالث", "gold") +
        lineCard("APP.lineGo('max','4','swarmDate1')", "قوية", "حتى الطرد الرابع", "green") +
        "</div>";
    } else if (line.step === "swarmDate1" || line.step === "swarmDate2" || line.step === "swarmDate3" || line.step === "swarmDate4") {
      const n = Number(line.step.slice(-1));
      const names = ["", "البكر مع الملكة الأم", "الثنو بنت الأم", "الطرد الثالث", "الطرد الرابع"];
      title = "تاريخ " + names[n];
      const prev = line["d" + (n - 1)];
      const suggested = prev ? new Date(new Date(prev).getTime() + 4 * 86400000).toISOString().slice(0, 10) : today();
      body = '<input id="swarmDatePick" type="date" value="' + suggested + '" class="w-full border rounded-2xl p-3 text-sm font-bold" />' +
        '<button type="button" onclick="APP.commitSwarmDate(' + n + ')" class="w-full py-3 rounded-2xl bg-emerald-800 text-white font-extrabold">التالي</button>';
    } else if (line.step === "swarmHive1") {
      title = "خلية البكر — معه الملكة الأم";
      body = lineHiveButtons("s1", "swarmDate2", "", line.from);
    } else if (line.step === "swarmHive2") {
      title = "خلية الثنو";
      body = lineHiveButtons("s2", line.max === "2" ? "review" : "swarmAsk3", "", [line.from, line.s1]);
    } else if (line.step === "swarmAsk3") {
      title = "هل خرج طرد ثالث؟";
      body = '<div class="space-y-2">' + lineCard("APP.lineGo('','','swarmDate3')", "نعم", "في يوم لاحق وخلال الشهر", "blue") + lineCard("APP.lineGo('s3','','review')", "لا", "اكتفت الخلية بالبكر والثنو", "green") + "</div>";
    } else if (line.step === "swarmHive3") {
      title = "خلية الطرد الثالث";
      body = lineHiveButtons("s3", line.max === "4" ? "swarmAsk4" : "review", "", [line.from, line.s1, line.s2]);
    } else if (line.step === "swarmAsk4") {
      title = "هل خرج طرد رابع؟";
      body = '<div class="space-y-2">' + lineCard("APP.lineGo('','','swarmDate4')", "نعم", "الخلية قوية وما زلنا داخل الشهر", "blue") + lineCard("APP.lineGo('s4','','review')", "لا", "انتهت السلسلة", "green") + "</div>";
    } else if (line.step === "swarmHive4") {
      title = "خلية الطرد الرابع";
      body = lineHiveButtons("s4", "review", "", [line.from, line.s1, line.s2, line.s3]);
    } else if (line.step === "giveMaterial") {
      title = "ماذا أُخذ؟";
      const next = line.hiveId ? "giveTo" : "giveFrom";
      body = '<div class="space-y-2">' +
        (lineAllowed("line_brood") ? lineCard("APP.lineGo('material','brood','" + next + "')", "حضنة", "لإنتاج ملكة في الخلية الجديدة", "green") : "") +
        (lineAllowed("line_cell") ? lineCard("APP.lineGo('material','cell','" + next + "')", "بيت ملكي", "يُنسب للخلية المصدر", "gold") : "") +
        (lineAllowed("line_virgin") ? lineCard("APP.lineGo('material','virgin','" + next + "')", "ملكة عذراء", "قبل التلقيح", "red") : "") +
        (lineAllowed("line_mated") ? lineCard("APP.lineGo('material','mated','" + next + "')", "ملكة ملقحة", "تضع البيض", "green") : "") +
        "</div>";
    } else if (line.step === "giveFrom") {
      title = "من أي خلية؟";
      body = lineHiveButtons("from", "giveTo", "outside");
    } else if (line.step === "giveTo") {
      title = "إلى أي خلية؟";
      body = lineHiveButtons("to", "review", "", line.from);
    } else {
      title = "تأكيد ثم حفظ";
      const names = { brood: "حضنة", cell: "بيت ملكي", virgin: "ملكة عذراء", mated: "ملكة ملقحة", mated_in: "ملكة ملقحة من المنحل", mated_out: "ملكة ملقحة من خارج المنحل" };
      let summary = "";
      if (line.mode === "swarm" || line.step && line.from && line.s1) {
        summary = "تطريد من " + hiveName(line.from) + " إلى " + hiveName(line.s1) + " و " + hiveName(line.s2) + (line.s3 ? " و " + hiveName(line.s3) : "");
      } else if (line.part1) {
        summary = "تقسيم من " + hiveName(line.part1) + " • الملكة في " + hiveName(line.queenStay) + " • " + (names[line.gift] || "");
      } else {
        summary = (names[line.material] || "نقل") + " من " + (hiveName(line.from) || line.outside || "منحل آخر") + " إلى " + hiveName(line.to);
      }
      body = '<p class="text-sm font-extrabold leading-7">' + esc(summary) + "</p>" +
        '<button type="button" onclick="APP.saveLineage()" class="w-full py-3 rounded-2xl bg-emerald-700 text-white font-extrabold">حفظ</button>';
    }
    const modal = document.getElementById("modalContainer");
    modal.innerHTML =
      '<div class="bg-white rounded-t-3xl max-w-md w-full max-h-[92vh] overflow-y-auto p-4 space-y-3 shadow-xl">' +
      '<div class="flex items-center justify-between"><button type="button" onclick="APP.lineBack()" class="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-900 text-xs font-extrabold">رجوع</button><h3 class="font-black text-sm text-slate-900">' + title + '</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      body + "</div>";
    modal.classList.remove("hidden");
  };

  APP.saveLineage = function (event) {
    if (event && event.preventDefault) event.preventDefault();
    const line = this._line || {};
    const date = today();
    const hiveBy = (id) => (this.state.hives || []).find((item) => item.id === id);
    const materials = { brood: "حضنة", cell: "بيت ملكي", virgin: "ملكة عذراء", mated: "ملكة ملقحة", mated_in: "ملكة ملقحة من المنحل", mated_out: "ملكة ملقحة من خارج المنحل" };
    const mode = line.mode === "swarm" || line.s1 ? "swarm" : line.part1 ? "split" : "give";
    if (mode === "give") {
      const to = hiveBy(line.to);
      const from = hiveBy(line.from);
      const outside = line.outside || "";
      if (!to || (!from && !outside)) {
        this.toast("حدد المصدر والخلية المستقبلة");
        return false;
      }
      const sourceName = from ? from.code : outside;
      to.pedigree = to.pedigree || {};
      to.pedigree.role = "daughter";
      to.pedigree.motherHiveCode = sourceName;
      to.pedigree.introduced = materials[line.material] || line.material;
      if (from) {
        from.pedigree = from.pedigree || {};
        from.pedigree.role = from.pedigree.role || "mother";
      }
      lineageRecord({ date, kind: "give", hiveId: to.id, hiveCode: to.code, otherId: from ? from.id : "", otherCode: sourceName, notes: (materials[line.material] || "") + " من " + sourceName + " إلى " + to.code, noteRole: materials[line.material] });
    } else if (mode === "swarm") {
      const from = hiveBy(line.from);
      const slots = [null, hiveBy(line.s1), hiveBy(line.s2), hiveBy(line.s3), hiveBy(line.s4)];
      const dates = [null, line.d1, line.d2, line.d3, line.d4];
      if (!from || !slots[1] || !slots[2] || !dates[1] || !dates[2] || dates[2] <= dates[1]) {
        this.toast("البكر والثنو بتاريخين مختلفين");
        return false;
      }
      const motherHive = slots[1];
      motherHive.pedigree = Object.assign({}, from.pedigree || {}, { role: "mother", movedFrom: from.code, queenCode: (from.pedigree || {}).queenCode || "", swarmRole: "prime", leftAt: dates[1] });
      slots.forEach((hive, index) => {
        if (!hive || hive === motherHive) return;
        hive.pedigree = hive.pedigree || {};
        hive.pedigree.role = "daughter";
        hive.pedigree.motherHiveCode = from.code;
        hive.pedigree.swarmRole = index === 2 ? "secondary" : index === 3 ? "third" : "fourth";
        hive.pedigree.leftAt = dates[index] || "";
      });
      from.pedigree = from.pedigree || {};
      from.pedigree.role = "daughter";
      from.pedigree.motherQueenMovedTo = motherHive.code;
      const chain = slots.map((hive, index) => hive ? hive.code + " " + (dates[index] || "") : "").filter(Boolean).join(" • ");
      lineageRecord({ date: dates[1], kind: "swarm", hiveId: from.id, hiveCode: from.code, otherCode: slots.filter(Boolean).map((hive) => hive.code).join(" ، "), notes: "البكر مع الأم في " + motherHive.code + " بتاريخ " + dates[1] + " • الثنو بنت الأم في " + slots[2].code + " بتاريخ " + dates[2] + " • " + chain });
    } else {
      const parts = [hiveBy(line.part1), hiveBy(line.part2), line.count === "3" ? hiveBy(line.part3) : null];
      const keeper = hiveBy(line.queenStay) || parts[0];
      if (!parts[0] || !parts[1] || (line.count === "3" && !parts[2]) || !keeper) {
        this.toast("أكمل خطوات التقسيم");
        return false;
      }
      keeper.pedigree = keeper.pedigree || {};
      keeper.pedigree.role = "mother";
      parts.forEach((hive) => {
        if (!hive || hive === keeper) return;
        hive.pedigree = hive.pedigree || {};
        hive.pedigree.role = "daughter";
        hive.pedigree.motherHiveCode = keeper.code;
        hive.pedigree.introduced = (materials[line.gift] || line.gift || "") + (line.outside ? " • " + line.outside : "");
      });
      lineageRecord({ date, kind: "split", hiveId: keeper.id, hiveCode: keeper.code, otherCode: parts.filter((hive) => hive && hive !== keeper).map((hive) => hive.code).join(" ، "), notes: "تقسيم • الملكة بقيت في " + keeper.code + " • الباقي: " + (materials[line.gift] || "") + (line.outside ? " من " + line.outside : "") });
    }
    this.saveState();
    this.forceCloseModal();
    this.render();
    this.toast("حُفظت العملية");
    return false;
  };

  APP.openQueenOp = function (hiveId) {
    this.openLineageHub("", hiveId);
  };

  APP.openQueenOp = function (hiveId) {
    this.openLineageHub("give", hiveId);
  };

  APP.ensureQueenMarks = function () {
    if (!Array.isArray(this.state.queenMarkDefs) || !this.state.queenMarkDefs.length) {
      this.state.queenMarkDefs = [
        { id: "honey", label: "عاسلة" },
        { id: "resist", label: "مقاومة للمرض" },
        { id: "clean", label: "نظيفة" },
        { id: "strong", label: "قوية" },
        { id: "tight", label: "متماسكة" },
        { id: "propolis", label: "بروبوليس جيد" },
      ];
    }
  };

  APP.openQueenMarks = function (markId) {
    if (this.canAction && !this.canAction("hive_honey") && !this.canAction("queen_ops") && !this.isAdmin()) return;
    this.ensureQueenMarks();
    const current = this.state.queenMarkDefs.find((item) => item.id === markId) || this.state.queenMarkDefs[0];
    this._queenMarkId = current.id;
    const hives = this.getAccessibleHives();
    const chips = this.state.queenMarkDefs.map((item) => '<button type="button" onclick="APP.openQueenMarks(\'' + item.id + '\')" class="px-2 py-1 rounded-full text-[11px] font-extrabold border ' + (item.id === current.id ? "bg-purple-800 text-white" : "bg-white") + '">' + esc(item.label) + "</button>").join("");
    const checks = hives.map((hive) => '<label class="flex items-center gap-2 rounded-xl border px-2 py-1.5 text-xs font-bold"><input type="checkbox" class="queen-mark-hive accent-purple-700" value="' + hive.id + '"' + (hive.queenMarks && hive.queenMarks[current.id] ? " checked" : "") + " /> " + esc(hive.code) + "</label>").join("");
    const canAdd = this.isAdmin() || (this.canAction && this.canAction("queen_mark_add"));
    const modal = document.getElementById("modalContainer");
    modal.innerHTML =
      '<div class="bg-white rounded-t-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-4 space-y-2">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">تقييم الملكة</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<p class="text-[11px] text-slate-500">اختر البند، عدّل اسمه أو احذفه، ثم حدّد الخلايا واحفظ.</p>' +
      '<div class="flex gap-1 flex-wrap">' + chips + "</div>" +
      (canAdd ? '<div class="flex gap-1"><input id="editQueenMark" value="' + esc(current.label) + '" class="flex-1 border rounded-xl p-2 text-xs font-bold" /><button type="button" onclick="APP.renameQueenMark()" class="px-3 rounded-xl bg-white border text-[11px] font-extrabold">تعديل</button><button type="button" onclick="APP.deleteQueenMark()" class="px-3 rounded-xl bg-rose-50 text-rose-800 text-[11px] font-extrabold">حذف</button></div>' : "") +
      (canAdd ? '<div class="flex gap-1"><input id="newQueenMark" placeholder="بند جديد، مثل عاسلة قوية" class="flex-1 border rounded-xl p-2 text-xs font-bold" /><button type="button" onclick="APP.addQueenMarkDef()" class="px-3 rounded-xl bg-slate-900 text-white text-[11px] font-extrabold">إضافة</button></div>' : "") +
      '<div class="grid grid-cols-2 gap-1">' + checks + "</div>" +
      '<button type="button" onclick="APP.saveQueenMarks()" class="w-full py-3 rounded-xl bg-purple-800 text-white text-sm font-extrabold">حفظ الخلايا المحددة</button></div>';
    modal.classList.remove("hidden");
  };

  APP.renameQueenMark = function () {
    if (!this.isAdmin() && this.canAction && !this.canAction("queen_mark_add")) return;
    const label = document.getElementById("editQueenMark")?.value.trim();
    const item = (this.state.queenMarkDefs || []).find((mark) => mark.id === this._queenMarkId);
    if (!item || !label) return;
    item.label = label;
    this.saveState();
    this.openQueenMarks(item.id);
    this.toast("عُدّل اسم التقييم");
  };

  APP.deleteQueenMark = function () {
    if (!this.isAdmin() && this.canAction && !this.canAction("queen_mark_add")) return;
    const id = this._queenMarkId;
    const item = (this.state.queenMarkDefs || []).find((mark) => mark.id === id);
    if (!item) return;
    if (!window.confirm("حذف تقييم «" + item.label + "» من كل الخلايا؟")) return;
    this.state.queenMarkDefs = this.state.queenMarkDefs.filter((mark) => mark.id !== id);
    (this.state.hives || []).forEach((hive) => {
      if (hive.queenMarks) delete hive.queenMarks[id];
      if (id === "honey") hive.honeyHive = false;
    });
    this.saveState();
    this.openQueenMarks((this.state.queenMarkDefs[0] || {}).id);
    this.toast("حُذف التقييم");
  };

  APP.addQueenMarkDef = function () {
    if (!this.isAdmin() && this.canAction && !this.canAction("queen_mark_add")) return;
    const label = document.getElementById("newQueenMark")?.value.trim();
    if (!label) return;
    this.ensureQueenMarks();
    const id = "qm_" + Date.now();
    this.state.queenMarkDefs.push({ id, label });
    this.saveState();
    this.openQueenMarks(id);
  };

  APP.saveQueenMarks = function () {
    const id = this._queenMarkId;
    if (!id) return;
    const chosen = new Set(Array.from(document.querySelectorAll(".queen-mark-hive:checked")).map((node) => node.value));
    this.getAccessibleHives().forEach((hive) => {
      hive.queenMarks = hive.queenMarks || {};
      hive.queenMarks[id] = chosen.has(hive.id);
      if (id === "honey") hive.honeyHive = chosen.has(hive.id);
    });
    this.saveState();
    this.forceCloseModal();
    this.render();
    this.toast("حُفظ تقييم الخلايا المحددة");
  };

  const originalHivesTab = APP.renderHivesTab;
  if (typeof originalHivesTab === "function") {
    APP.renderHivesTab = function () {
      const html = originalHivesTab.apply(this, arguments);
      const line = this.isAdmin() || !this.canAction || this.canAction("queen_ops");
      const mark = this.isAdmin() || !this.canAction || this.canAction("hive_honey") || this.canAction("queen_ops");
      const buttons =
        (line ? '<button type="button" onclick="APP.openLineageHub()" class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-950 border border-amber-200 text-xs font-bold">تقسيم ونقل</button>' : "") +
        (mark ? '<button type="button" onclick="APP.openQueenMarks()" class="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-900 border border-purple-200 text-xs font-bold">تقييم الملكة</button>' : "");
      return html.replace(/(openAddHiveModal\(\)"[\s\S]*?\+ خلية\s*<\/button>)/, "$1" + buttons);
    };
  }

  APP.toggleHoneyHive = function (hiveId) {
    if (this.canAction && !this.canAction("hive_honey") && !this.isAdmin()) return;
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return;
    hive.honeyHive = !hive.honeyHive;
    hive.honeyMarkedAt = today();
    this.saveState();
    this.render();
  };

  APP.applyMonthlyHiveFee = function () {
    if (!this.isAdmin()) return;
    const amount = Number(document.getElementById("feePerHive")?.value || 0);
    const month = document.getElementById("feeMonth")?.value || monthNow();
    const activeOnly = document.getElementById("feeActiveOnly")?.checked !== false;
    if (!amount || amount <= 0) {
      this.toast("اكتب مبلغ الخلية");
      return;
    }
    this.state.expenses = this.state.expenses || [];
    if (this.state.expenses.some((item) => item.feeMonth === month || (item.perHive && String(item.date || "").slice(0, 7) === month))) {
      this.toast("لا يمكن تسجيل المبلغ الثابت أكثر من مرة في الشهر");
      return;
    }
    const hives = (this.state.hives || []).filter((hive) => !activeOnly || hive.status === "active");
    const byPartner = {};
    hives.forEach((hive) => {
      const code = hive.partner || "—";
      byPartner[code] = (byPartner[code] || 0) + amount;
    });
    this.state.expenses.unshift({
      id: "fee_" + Date.now(),
      title: "مبلغ ثابت لكل خلية — " + month,
      amount: amount * hives.length,
      rule: "equal_split",
      allocations: Object.keys(byPartner).map((partnerCode) => ({ partnerCode, amount: byPartner[partnerCode] })),
      date: month + "-01",
      feeMonth: month,
      perHive: amount,
      notes: amount + " ر.س × " + hives.length + " خلية" + (activeOnly ? " عامرة" : ""),
    });
    this.saveState();
    this.render();
    this.toast("أُضيف المبلغ أمام كل شريك حسب عدد خلاياه");
  };

  const originalExpenses = APP.renderExpensesListSubTab;
  APP.renderExpensesListSubTab = function () {
    const base = originalExpenses.apply(this, arguments);
    if (!this.isAdmin()) return base;
    const card =
      '<div class="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-2"><div class="font-extrabold text-sm">مبلغ شهري ثابت لكل خلية</div>' +
      '<p class="text-[11px] text-amber-950">مرة واحدة فقط في الشهر. إن كان الشهر مسجلاً يُرفض التسجيل الثاني.</p>' +
      '<div class="grid grid-cols-2 gap-2"><input id="feePerHive" type="number" min="1" placeholder="ريال للخلية" class="border rounded-xl p-2 text-xs font-bold" />' +
      '<input id="feeMonth" type="month" value="' + monthNow() + '" class="border rounded-xl p-2 text-xs font-bold" /></div>' +
      '<label class="flex items-center gap-2 text-[11px] font-bold"><input id="feeActiveOnly" type="checkbox" checked class="accent-emerald-700" /> الخلايا العامرة فقط</label>' +
      '<button type="button" onclick="APP.applyMonthlyHiveFee()" class="w-full py-2.5 rounded-xl bg-amber-500 text-emerald-950 text-xs font-extrabold">تسجيل الشهر</button></div>';
    return card + base;
  };

  function treatmentBanner(hive) {
    const today = new Date().toISOString().slice(0, 10);
    const rows = (hive.treatments || []).filter((item) => String(item.until || "") >= today);
    if (!rows.length) return "";
    return '<div class="rounded-2xl border border-sky-200 bg-sky-50 p-2 space-y-1">' + rows.map((item) => '<p class="text-[11px] font-extrabold text-sky-950">تحت العلاج: ' + esc(item.name) + " • أُعطي " + esc(item.givenAt) + " • حتى " + esc(item.until) + "</p><p class=\"text-[10px] text-sky-900\">" + esc(item.note || "") + "</p>").join("") + "</div>";
  }

  function strengthBars(hive) {
    const rows = (hive.inspections || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(-8);
    if (!rows.length) return "";
    return '<div class="space-y-1">' + rows.map((item) => '<div class="flex items-center gap-2 text-[10px]"><span class="w-16 shrink-0">' + esc(item.date) + '</span><div class="flex-1 h-2 bg-slate-100 rounded-full"><div class="h-2 rounded-full bg-emerald-600" style="width:' + Math.max(4, Number(item.score || 0)) + '%"></div></div><b>' + (item.score || 0) + "</b></div>").join("") + "</div>";
  }

  const originalDetail = APP.renderHiveDetailView;
  APP.renderHiveDetailView = function (hiveId) {
    let html = originalDetail.apply(this, arguments);
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return html;
    html = html.replace(/<button onclick="APP\.generateDemoPhotoForHive[\s\S]*?<\/button>/g, "");
    const quality = this.queenQuality(hive);
    const lines = (this.state.queenLine || []).filter((item) => item.hiveId === hive.id || item.otherId === hive.id).slice(0, 6);
    const panel =
      '<div class="bg-white rounded-2xl border p-3 space-y-2"><div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">الملكة والقوة</h3><span class="text-[11px] font-bold text-emerald-800">' + quality.label + " • " + quality.avg + "%</span></div>" +
      '<p class="text-[11px] text-slate-500">القوة تُحسب من الفحوصات. علامة العاسلة تُدخل يدوياً.</p>' +
      strengthBars(hive) +
      treatmentBanner(hive) +
      lines.map((item) => '<p class="text-[11px] text-slate-700">' + esc(item.date) + " • " + esc(item.kind) + " • " + esc(item.hiveCode) + (item.otherCode ? " → " + esc(item.otherCode) : "") + " " + esc(item.noteRole || item.notes || "") + "</p>").join("") +
      "</div>";
    html = html.replace("📜 سجل الفحوصات السابقة", panel + "<h3 class=\"font-extrabold text-sm text-slate-800\">📜 سجل الفحوصات السابقة");
    html = html.replace(/<!--act:inspection:([^:]+):([^:-]+)-->/g, function (mark, insId, id) {
      return mark + '<button type="button" onclick="APP.openInspectionEditor(\'' + id + "','" + insId + '\')" class="mt-1 text-[11px] font-extrabold text-sky-800">تعديل هذا الفحص أو تاريخه</button>';
    });
    const simple = !this.isAdmin();
    if (simple) {
      html = html.replace(/<button onclick="APP\.generateDemoPhotoForHive[\s\S]*?<\/button>/g, "");
    }
    return html;
  };

  APP.openInspectionEditor = function (hiveId, insId) {
    this._editInspection = { hiveId, id: insId };
    this.pushView({ name: "inspection_form", hiveId });
  };

  const originalInspection = APP.renderInspectionFormView;
  APP.renderInspectionFormView = function (hiveId) {
    const html = originalInspection.apply(this, arguments);
    const edit = this._editInspection && this._editInspection.hiveId === hiveId ? this._editInspection : null;
    const hive = this.state.hives.find((item) => item.id === hiveId);
    const record = edit && hive ? (hive.inspections || []).find((item) => item.id === edit.id) : null;
    const date = record?.date || today();
    const block =
      '<input id="insEditId" type="hidden" value="' + esc(record?.id || "") + '" />' +
      '<label class="block text-[11px] font-bold text-slate-600">تاريخ الفحص</label>' +
      '<input id="insDate" type="date" value="' + esc(date) + '" onchange="APP.guardInspectionPhotos()" class="w-full border rounded-xl p-2 text-xs font-bold mb-2" />';
    let next = html.replace(
      'class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center"',
      'id="preciseFrameBox" class="hidden grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center"',
    );
    const filled = (record && record.status ? record.status : hive && hive.status) !== "empty";
    const top =
      '<div class="flex gap-2">' +
      (lineAllowed("inspect_fill", "hive_inspect") ? '<button type="button" id="fillToggle" data-fill="' + (filled ? "active" : "empty") + '" onclick="APP.toggleHiveFill()" class="flex-1 py-4 rounded-2xl text-white font-black" style="background:' + (filled ? "#047857" : "#ea580c") + '">' + (filled ? "مليانة" : "فارغة") + "</button>" : '<input type="hidden" id="fillToggle" data-fill="' + (filled ? "active" : "empty") + '" />') +
      (lineAllowed("inspect_precise", "hive_inspect") ? '<button type="button" id="preciseToggle" data-on="0" onclick="APP.togglePreciseInspect()" class="px-3 rounded-2xl bg-slate-900 text-white text-xs font-extrabold">تقييم دقيق</button>' : "") +
      "</div>" +
      treatmentBanner(hive || {}) +
      '<input type="hidden" id="insStatus" value="' + (filled ? "active" : "empty") + '" />' +
      (lineAllowed("inspect_strength", "hive_inspect") ? '<p class="text-[11px] font-extrabold text-slate-500">قوة الطائفة</p>' + visualChoices("visStrength", "mid", [
        { value: "strong", title: "قوية", mark: "●", bg: "#047857" },
        { value: "mid", title: "متوسطة", mark: "▲", bg: "#d4a017" },
        { value: "weak", title: "ضعيفة", mark: "■", bg: "#b91c1c" },
      ], 3) : "") +
      (lineAllowed("inspect_brood", "hive_inspect") ? '<p class="text-[11px] font-extrabold text-slate-500">الحضنة</p>' + visualChoices("visBrood", "mid", [
        { value: "great", title: "ممتازة", mark: "●", bg: "#047857" },
        { value: "mid", title: "وسط", mark: "▲", bg: "#d4a017" },
        { value: "weak", title: "ضعيفة", mark: "◆", bg: "#ea580c" },
        { value: "none", title: "لا توجد", mark: "○", bg: "#b91c1c" },
      ], 4) : "") +
      (lineAllowed("inspect_bees", "hive_inspect") ? '<p class="text-[11px] font-extrabold text-slate-500">تغطية النحل</p>' + visualChoices("visBees", "half", [
        { value: "full", title: "كاملة", mark: "●", bg: "#047857" },
        { value: "half", title: "نصف", mark: "◐", bg: "#d4a017" },
        { value: "low", title: "قليلة", mark: "◦", bg: "#ea580c" },
        { value: "none", title: "لا نحل", mark: "○", bg: "#b91c1c" },
      ], 4) : "") +
      (lineAllowed("inspect_honey", "hive_inspect") ? '<p class="text-[11px] font-extrabold text-slate-500">العسل</p>' + visualChoices("visHoney", "mid", [
        { value: "high", title: "كثير", mark: "●", bg: "#047857" },
        { value: "mid", title: "متوسط", mark: "▲", bg: "#d4a017" },
        { value: "low", title: "قليل", mark: "◆", bg: "#ea580c" },
        { value: "none", title: "لا يوجد", mark: "○", bg: "#0369a1" },
      ], 4) : "") +
      (lineAllowed("inspect_pollen", "hive_inspect") ? '<p class="text-[11px] font-extrabold text-slate-500">حبوب اللقاح</p>' + visualChoices("visPollen", "mid", [
        { value: "high", title: "جيد", mark: "●", bg: "#047857" },
        { value: "mid", title: "قليل", mark: "▲", bg: "#d4a017" },
        { value: "none", title: "لا يوجد", mark: "○", bg: "#b91c1c" },
      ], 3) : "");
    next = next.replace('<div id="preciseFrameBox"', block + top + '<div id="preciseFrameBox"');
    next = next.replace(/<div class="grid grid-cols-2 gap-3">[\s\S]*?<!--\/perm:inspect_queen-->\s*<\/div>/, "");
    next = next.replace("<!--perm:inspect_photo-->", '<div data-inspection-photos><!--perm:inspect_photo-->').replace("<!--/perm:inspect_photo-->", "<!--/perm:inspect_photo--></div>");
    next = next.replace(
      '<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">',
      '<div data-inspection-photos class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">',
    );
    if (!this.isAdmin() && record) next = stripInspectionPhotos(next);
    next = next.replace(/<!--perm:inspect_varroa-->[\s\S]*?<!--\/perm:inspect_varroa-->/, "");
    if (record) {
      setTimeout(function () {
        const set = (id, value) => {
          const node = document.getElementById(id);
          if (node && value != null) node.value = value;
        };
        set("insFramesBees", record.framesBees);
        set("insFramesBrood", record.framesBrood);
        set("insFramesHoney", record.framesHoney);
        set("insFramesPollen", record.framesPollen);
        set("insNotes", record.notes || "");
        if (record.queenStatus) set("insQueenStatus", record.queenStatus);
        APP.guardInspectionPhotos();
      }, 0);
    } else if (!this.isAdmin()) {
      setTimeout(function () { APP.guardInspectionPhotos(); }, 0);
    }
    return next;
  };

  function stripInspectionPhotos(html) {
    return html
      .replace(/<div data-inspection-photos><!--perm:inspect_photo-->[\s\S]*?<!--\/perm:inspect_photo--><\/div>/g, '<p class="text-[11px] font-bold text-slate-500">إضافة الصور عند تعديل الفحص أو الفحص القديم للمدير فقط.</p>')
      .replace(/<div data-inspection-photos class="p-3 rounded-xl bg-amber-50[\s\S]*?<\/label><\/div><\/div>/g, "");
  }

  APP.guardInspectionPhotos = function () {
    if (this.isAdmin()) return;
    const editing = !!document.getElementById("insEditId")?.value;
    const chosen = document.getElementById("insDate")?.value || "";
    const hide = editing || (chosen && chosen !== today());
    document.querySelectorAll("[data-inspection-photos]").forEach((node) => {
      node.style.display = hide ? "none" : "";
    });
    let note = document.getElementById("oldPhotoNote");
    if (hide) {
      if (!note) {
        note = document.createElement("p");
        note.id = "oldPhotoNote";
        note.className = "text-[11px] font-bold text-slate-500";
        note.textContent = "إضافة الصور عند تعديل الفحص أو الفحص القديم للمدير فقط.";
        document.getElementById("insDate")?.insertAdjacentElement("afterend", note);
      }
    } else if (note) note.remove();
  };

  APP.toggleHiveFill = function () {
    const button = document.getElementById("fillToggle");
    const input = document.getElementById("insStatus");
    if (!button || !input) return;
    const filled = button.getAttribute("data-fill") !== "active";
    button.setAttribute("data-fill", filled ? "active" : "empty");
    input.value = filled ? "active" : "empty";
    button.textContent = filled ? "✓ مليانة" : "فارغة";
    button.style.background = filled ? "#16a34a" : "#f97316";
  };

  APP.togglePreciseInspect = function () {
    const button = document.getElementById("preciseToggle");
    const box = document.getElementById("preciseFrameBox");
    if (!button || !box) return;
    const on = button.getAttribute("data-on") !== "1";
    button.setAttribute("data-on", on ? "1" : "0");
    box.classList.toggle("hidden", !on);
    button.style.background = on ? "#0369a1" : "";
    button.style.color = on ? "#ffffff" : "";
  };

  APP.syncVisualFrames = function () {
    const precise = document.getElementById("preciseToggle")?.getAttribute("data-on") === "1";
    if (precise) return;
    const read = (id) => document.getElementById(id)?.value || "";
    const bees = { full: 8, half: 5, low: 2, none: 0 };
    const brood = { great: 6, mid: 3, weak: 1, none: 0 };
    const honey = { high: 4, mid: 2, low: 1, none: 0 };
    const pollen = { high: 2, mid: 1, none: 0 };
    const set = (id, value) => {
      const node = document.getElementById(id);
      if (node) node.value = String(value);
    };
    set("insFramesBees", bees[read("visBees")] ?? 4);
    set("insFramesBrood", brood[read("visBrood")] ?? 2);
    set("insFramesHoney", honey[read("visHoney")] ?? 1);
    set("insFramesPollen", pollen[read("visPollen")] ?? 0);
  };

  APP.sendThanksCard = function (kind, id) {
    if (!this.isAdmin() && this.canAction && !this.canAction("msg_appreciation")) return;
    const key = kind + ":" + id;
    this.state.messages = this.state.messages || [];
    if (this.state.messages.some((item) => item.thanksFor === key)) {
      this.toast("بطاقة الشكر أُرسلت من قبل");
      return;
    }
    let title = "العمل";
    let to = "الجميع";
    if (kind === "task") {
      const task = (this.state.tasks || []).find((item) => item.id === id);
      if (!task) return;
      title = task.title || "المهمة";
      const ids = task.assignedToIds && task.assignedToIds.length ? task.assignedToIds : [task.assignedTo];
      to = ids.map((userId) => (this.state.users || []).find((user) => user.id === userId)?.name || "").filter(Boolean).join("، ") || "المكلّف";
      task.thankedAt = today();
    } else {
      const message = (this.state.messages || []).find((item) => item.id === id);
      if (!message) return;
      title = (message.text || "الرسالة").slice(0, 80);
      to = message.from || "المرسل";
    }
    const user = this.getCurrentUser();
    this.state.messages.unshift({
      id: "m_" + Date.now(),
      type: "appreciation",
      from: user ? user.name : "المدير",
      to,
      text: "شكراً على الإتمام: " + title,
      audioDataUrl: "",
      duration: "",
      date: today(),
      thanksFor: key,
      readReceipts: user ? [{ userId: user.id, userName: user.name.split(" ")[0], time: "الآن" }] : [],
    });
    this.saveState();
    this.toast("أُرسلت بطاقة الشكر");
    this.render();
  };

  function thanksBar(kind, id, label) {
    const sent = (APP.state.messages || []).some((item) => item.thanksFor === kind + ":" + id);
    const canSend = APP.isAdmin() || (APP.canAction && APP.canAction("msg_appreciation"));
    return '<div class="rounded-xl bg-emerald-50 border border-emerald-200 p-2 flex items-center justify-between gap-2"><span class="text-[11px] font-extrabold text-emerald-900">شكراً على الإتمام' + (label ? " • " + esc(label) : "") + "</span>" +
      (canSend ? '<button type="button" onclick="APP.sendThanksCard(\'' + kind + "','" + id + '\')" class="px-2 py-1 rounded-lg bg-purple-700 text-white text-[10px] font-extrabold shrink-0">' + (sent ? "أُرسل الشكر" : "بطاقة شكر") + "</button>" : "") + "</div>";
  }

  const originalTasksTab = APP.renderTasksTab;
  if (typeof originalTasksTab === "function") {
    APP.renderTasksTab = function () {
      let html = originalTasksTab.apply(this, arguments);
      html = html.replace("text-emerald-800\">نُفذت</div>", 'text-emerald-800">نُفذت</div><div class="text-[10px] font-bold text-emerald-700">شكراً على الإتمام</div>');
      html = html.replace(/<!--act:task:([^:]+):-->/g, function (mark, id) {
        const task = (APP.state.tasks || []).find((item) => item.id === id);
        const waiting = task && APP.taskWaitingLabel ? APP.taskWaitingLabel(task) : "";
        if (waiting !== "اكتملت" && waiting !== "نُفذت") return mark;
        return thanksBar("task", id, "") + mark;
      });
      return html;
    };
  }

  const originalMessageCard = APP.renderMessageCard;
  if (typeof originalMessageCard === "function") {
    APP.renderMessageCard = function (message) {
      let html = originalMessageCard.apply(this, arguments);
      const receipts = message.readReceipts || [];
      const linked = (this.state.tasks || []).find((task) => task.id === message.taskId);
      const taskDone = linked && this.taskWaitingLabel && (this.taskWaitingLabel(linked) === "اكتملت" || this.taskWaitingLabel(linked) === "نُفذت");
      const read = receipts.length > 0;
      if ((message.type === "assignment" && read) || taskDone) {
        html = html.replace("<!--act:message:" + message.id, thanksBar(taskDone ? "task" : "message", taskDone ? linked.id : message.id, "") + "<!--act:message:" + message.id);
      }
      return html;
    };
  }

  const originalHomeThanks = APP.renderHomeTab;
  if (typeof originalHomeThanks === "function") {
    APP.renderHomeTab = function () {
      const html = originalHomeThanks.apply(this, arguments);
      const done = (this.state.tasks || []).filter((task) => {
        const waiting = this.taskWaitingLabel ? this.taskWaitingLabel(task) : "";
        return waiting === "اكتملت" || waiting === "نُفذت";
      }).slice(0, 4);
      if (!done.length) return html;
      return html + '<section class="space-y-2">' + done.map((task) => thanksBar("task", task.id, task.title || "")).join("") + "</section>";
    };
  }

  const originalSave = APP.saveInspectionForm;
  APP.saveInspectionForm = function (hiveId) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    const before = hive ? { framesBees: hive.framesBees, framesBrood: hive.framesBrood, framesHoney: hive.framesHoney, framesPollen: hive.framesPollen, status: hive.status, score: hive.score, notes: hive.notes, lastVarroaTreatment: hive.lastVarroaTreatment, lastVarroaDate: hive.lastVarroaDate } : null;
    const editId = document.getElementById("insEditId")?.value || "";
    const chosen = document.getElementById("insDate")?.value || "";
    if (!this.isAdmin() && (editId || (chosen && chosen !== today()))) {
      this._pendingInspectionPhotos = (this._pendingInspectionPhotos || []).filter((item) => item.hiveId !== hiveId);
    }
    if (typeof this.syncVisualFrames === "function") this.syncVisualFrames();
    const visual = {
      precise: document.getElementById("preciseToggle")?.getAttribute("data-on") === "1",
      strength: document.getElementById("visStrength")?.value || "",
      brood: document.getElementById("visBrood")?.value || "",
      bees: document.getElementById("visBees")?.value || "",
      honey: document.getElementById("visHoney")?.value || "",
      pollen: document.getElementById("visPollen")?.value || "",
    };
    const ok = originalSave.apply(this, arguments);
    if (!ok || !hive) return ok;
    const created = (hive.inspections || [])[0];
    if (created) created.visual = visual;
    if (created && chosen) created.date = chosen;
    if (editId && created && created.id !== editId) {
      const oldAt = hive.inspections.findIndex((item) => item.id === editId);
      created.id = editId;
      if (oldAt > 0) hive.inspections.splice(oldAt, 1);
    }
    hive.inspections.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    if (before && hive.inspections[0] && created && hive.inspections[0].id !== created.id) Object.assign(hive, before);
    this._editInspection = null;
    this.saveState();
    return ok;
  };

  function imagePayload(photo) {
    const match = String(photo.dataUrl || "").match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return null;
    return { mime: match[1], data: match[2].slice(0, 500000) };
  }

  APP.analyzeRealHivePhotos = async function (hiveId, side) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return;
    const photos = (hive.photos || []).filter((photo) => {
      if (side === "front") return photo.side === "front";
      if (side === "back") return photo.side === "back";
      return true;
    }).slice(0, 4);
    const images = photos.map(imagePayload).filter(Boolean);
    const box = document.getElementById("hiveVisionBox");
    if (!images.length) {
      if (box) box.textContent = "لا توجد صور حقيقية لهذا الجانب.";
      return;
    }
    if (box) box.textContent = "يجري تحليل الصور الحقيقية…";
    const history = (hive.inspections || []).slice(0, 8).map((item) => item.date + " قوة " + (item.score || 0) + " نحل " + item.framesBees + " حضنة " + item.framesBrood + " عسل " + item.framesHoney).join("\n");
    const result = await this.askAi({
      mode: "vision",
      images,
      prompt: "حلّل صور خلية نحل حقيقية فقط. الجانب: " + side + ". صف ما يظهر، ثم تطور الصور من الأقدم إلى الأحدث إن اختلفت. لا تخترع أرقاماً غير ظاهرة. تاريخ الفحص:\n" + history,
    });
    const text = result && result.ok ? result.text : "تعذر التحليل. تأكد من مفتاح الذكاء في الإعدادات.";
    hive.visionNotes = hive.visionNotes || {};
    hive.visionNotes[side] = { at: today(), text };
    this.saveState();
    if (box) box.textContent = text;
  };

  const originalAi = APP.renderAiStudioSubTab;
  if (typeof originalAi === "function") {
    APP.renderAiStudioSubTab = function () {
      let html = originalAi.apply(this, arguments);
      html = html.replace(/<button onclick="APP\.generateDemoPhotoForHive[\s\S]*?<\/button>/g, "");
      const hiveId = this.aiSelectedHiveId;
      if (!hiveId || hiveId === "all") return html;
      const tools =
        '<div class="grid grid-cols-3 gap-1"><button type="button" onclick="APP.analyzeRealHivePhotos(\'' + hiveId + '\',\'front\')" class="py-2 rounded-xl bg-purple-800 text-white text-[10px] font-extrabold">تحليل الأمام</button>' +
        '<button type="button" onclick="APP.analyzeRealHivePhotos(\'' + hiveId + '\',\'back\')" class="py-2 rounded-xl bg-purple-800 text-white text-[10px] font-extrabold">تحليل الخلف</button>' +
        '<button type="button" onclick="APP.analyzeRealHivePhotos(\'' + hiveId + '\',\'all\')" class="py-2 rounded-xl bg-slate-800 text-white text-[10px] font-extrabold">تحليل الكل</button></div>' +
        '<div id="hiveVisionBox" class="text-xs leading-6 whitespace-pre-line bg-purple-50 border border-purple-100 rounded-xl p-2"></div>';
      return html + tools;
    };
  }

  const originalCamera = APP.openInspectionCamera;
  if (typeof originalCamera === "function") {
    APP.openInspectionCamera = function (hiveId) {
      originalCamera.apply(this, arguments);
      const apply = () => {
        const video = document.getElementById("inspectCameraVideo");
        const track = this._inspectCameraStream?.getVideoTracks?.()[0];
        const caps = track?.getCapabilities?.() || {};
        let hardware = 1;
        if (track && caps.zoom) {
          hardware = Math.max(Number(caps.zoom.min) || 1, Math.min(3, Number(caps.zoom.max) || 3));
          track.applyConstraints({ advanced: [{ zoom: hardware }] }).catch(() => {});
        }
        if (video) video.style.transform = "scale(" + Math.max(1, 3 / hardware) + ")";
      };
      setTimeout(apply, 400);
    };
  }
  const originalBoost = APP.openBoostWithdrawModal;
  if (typeof originalBoost === "function") {
    APP.openBoostWithdrawModal = function (hiveId) {
      originalBoost.apply(this, arguments);
      const modal = document.getElementById("modalContainer");
      if (!modal) return;
      const dirs = [
        lineAllowed("xfer_boost", "hive_boost") ? { value: "boost", title: "دعم", mark: "↓", bg: "#047857" } : null,
        lineAllowed("xfer_withdraw", "hive_boost") ? { value: "withdraw", title: "سحب", mark: "↑", bg: "#d4a017" } : null,
      ].filter(Boolean);
      const frames = [
        lineAllowed("xfer_brood", "hive_boost") ? { value: "brood", title: "حضنة", mark: "●", bg: "#047857" } : null,
        lineAllowed("xfer_honey", "hive_boost") ? { value: "honey", title: "عسل", mark: "▲", bg: "#d4a017" } : null,
        lineAllowed("xfer_bees", "hive_boost") ? { value: "bees", title: "نحل", mark: "◆", bg: "#0369a1" } : null,
      ].filter(Boolean);
      if (!dirs.length || !frames.length) {
        this.toast("خيارات النقل غير ظاهرة لهذا الحساب");
        this.forceCloseModal();
        return;
      }
      modal.innerHTML = modal.innerHTML
        .replace(/<select id="bwDirection"[\s\S]*?<\/select>/, visualChoices("bwDirection", dirs[0].value, dirs))
        .replace(/<select id="bwFrameType"[\s\S]*?<\/select>/, visualChoices("bwFrameType", frames[0].value, frames, frames.length))
        .replace(/<select id="bwOtherHive"[\s\S]*?<\/select>/, hiveTiles("bwOtherHive", "", "", hiveId));
    };
  }
  const originalTaskOpen = APP.openCreateTaskModal;
  if (typeof originalTaskOpen === "function") {
    APP.openCreateTaskModal = function () {
      originalTaskOpen.apply(this, arguments);
      const notes = document.getElementById("taskNotes");
      if (!notes) return;
      const box = document.createElement("div");
      box.className = "space-y-2";
      box.innerHTML =
        '<label class="flex items-center gap-2 text-xs font-extrabold"><input id="taskIsTreatment" type="checkbox" class="accent-emerald-700" onchange="document.getElementById(\'taskTreatBox\').classList.toggle(\'hidden\', !this.checked)" /> هذه المهمة علاج</label>' +
        '<div id="taskTreatBox" class="hidden space-y-2"><input id="taskTreatName" placeholder="اسم العلاج" class="w-full border rounded-xl p-2 text-xs font-bold" />' +
        '<input id="taskTreatDays" type="number" min="1" value="21" class="w-full border rounded-xl p-2 text-xs font-bold" placeholder="مدة العلاج بالأيام" />' +
        '<p class="text-[11px] text-slate-500">عند تنفيذ المهمة على الخلية تُسجل ملاحظة العلاج وتبقى ظاهرة طوال المدة.</p></div>';
      notes.insertAdjacentElement("beforebegin", box);
    };
  }

  const originalTaskSave = APP.saveNewTask;
  if (typeof originalTaskSave === "function") {
    APP.saveNewTask = function () {
      const isTreatment = !!document.getElementById("taskIsTreatment")?.checked;
      const treatmentName = document.getElementById("taskTreatName")?.value.trim() || "";
      const treatmentDays = Math.max(1, Number(document.getElementById("taskTreatDays")?.value || 21));
      const ok = originalTaskSave.apply(this, arguments);
      if (ok === false || !isTreatment) return ok;
      const task = (this.state.tasks || [])[0];
      if (task) {
        task.treatment = true;
        task.treatmentName = treatmentName || task.title;
        task.treatmentDays = treatmentDays;
        this.saveState();
      }
      return ok;
    };
  }

  function recordTreatment(task, hiveId) {
    if (!task || !task.treatment || !(task.completedHiveIds || []).includes(hiveId)) return;
    const hive = (APP.state.hives || []).find((item) => item.id === hiveId);
    if (!hive) return;
    hive.treatments = hive.treatments || [];
    if (hive.treatments.some((item) => item.taskId === task.id)) return;
    const given = new Date();
    const until = new Date(given.getTime() + Number(task.treatmentDays || 21) * 86400000);
    const givenAt = given.toISOString().slice(0, 10);
    const untilAt = until.toISOString().slice(0, 10);
    const name = task.treatmentName || task.title;
    const note = "أُعطي " + name + " في " + givenAt + " ويستمر حتى " + untilAt;
    hive.treatments.unshift({ id: "tr_" + Date.now(), taskId: task.id, name, givenAt, until: untilAt, note, by: APP.getCurrentUser()?.name || "" });
    hive.lastVarroaTreatment = name;
    hive.lastVarroaDate = givenAt;
    hive.notes = note + (hive.notes ? " • " + hive.notes : "");
    APP.saveState();
  }

  const originalExecuted = APP.markTaskHiveExecuted;
  if (typeof originalExecuted === "function") {
    APP.markTaskHiveExecuted = function (taskId, hiveId) {
      const task = (this.state.tasks || []).find((item) => item.id === taskId);
      const result = originalExecuted.apply(this, arguments);
      recordTreatment(task, hiveId);
      return result;
    };
  }
})();
