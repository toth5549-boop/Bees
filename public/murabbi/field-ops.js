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
    if (!state) return;
    state.settings = state.settings || {};
    state.settings.deletedUserIds = Array.isArray(state.settings.deletedUserIds) ? state.settings.deletedUserIds : [];
    let tombstone = false;
    DEMO_IDS.users.forEach((id) => {
      if (!state.settings.deletedUserIds.includes(id)) {
        state.settings.deletedUserIds.push(id);
        tombstone = true;
      }
    });
    if (state.settings.purgedDemoV1) {
      if (tombstone) this.saveState();
      return;
    }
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
    state.settings.deletedUserIds = Array.isArray(state.settings.deletedUserIds) ? state.settings.deletedUserIds : [];
    DEMO_IDS.users.forEach((id) => {
      if (!state.settings.deletedUserIds.includes(id)) state.settings.deletedUserIds.push(id);
    });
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
    const same = input.value === item.value;
    input.value = same ? "" : item.value;
    button.parentElement.querySelectorAll("[data-pick='" + id + "']").forEach((node) => {
      node.style.boxShadow = "none";
      node.style.borderColor = node.style.backgroundColor || "#e2e8f0";
    });
    if (!same) {
      button.style.borderColor = "#0f172a";
      button.style.boxShadow = "inset 0 0 0 3px #fff";
    }
    if (typeof NAV_GUARD !== "undefined") NAV_GUARD.markDirty();
    const top = (this.viewStack || []).slice(-1)[0];
    if (top && top.name === "inspection_form" && typeof this.persistInspectionDraft === "function") this.persistInspectionDraft(top.hiveId);
  };

  function visualChoices(id, value, items, cols) {
    APP._pickLists = APP._pickLists || {};
    APP._pickLists[id] = items;
    const many = items.length > 5;
    const columns = many ? (cols || 3) : items.length;
    const ink = (bg) => (bg === "#d4a017" || bg === "#f8fafc" || bg === "#f1f5f9" || bg === "#e2e8f0" || bg === "#fef3c7" || bg === "#d1fae5" || bg === "#dbeafe" || bg === "#fce7f3" || bg === "#ffedd5" || bg === "#e0e7ff" ? "#1c1917" : "#ffffff");
    return '<input type="hidden" id="' + id + '" value="' + esc(value) + '" />' +
      '<div class="grid gap-2" style="grid-template-columns:repeat(' + Math.max(1, columns) + ',minmax(0,1fr))">' +
      items.map((item, index) => {
        const on = item.value === value;
        const color = ink(item.bg);
        return '<button type="button" data-pick="' + id + '" data-index="' + index + '" onclick="APP.pickVisual(this)" class="rounded-2xl border-2 px-2 py-3 text-center" style="background:' + item.bg + ";color:" + color + ";border-color:" + (on ? "#0f172a" : item.bg) + ";box-shadow:" + (on ? "inset 0 0 0 3px #fff" : "none") + '"><span class="block text-sm font-black" style="color:' + color + '">' + esc(item.title) + "</span></button>";
      }).join("") +
      "</div>";
  }

  function visualRow(id, value, items, cols, count) {
    const choices = visualChoices(id, value, items, cols);
    if (!count) return choices;
    const current = count.value == null || count.value === "" ? "" : count.value;
    return '<div class="flex items-stretch gap-2">' +
      '<div class="flex-1 min-w-0">' + choices + "</div>" +
      '<label class="w-[4.5rem] shrink-0 rounded-2xl border-2 border-emerald-200 bg-white px-1 py-2 text-center flex flex-col justify-center">' +
      '<span class="block text-[10px] font-extrabold text-emerald-800">' + esc(count.unit) + "</span>" +
      '<input id="' + count.id + '" type="number" min="0" max="20" inputmode="numeric" value="' + esc(current) + '" placeholder="—" class="w-full bg-transparent text-center font-black text-xl text-slate-900" />' +
      "</label></div>";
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

  function clockEditable() {
    if (APP.isAdmin && APP.isAdmin()) return true;
    const user = APP.getCurrentUser && APP.getCurrentUser();
    const actions = user && user.access && user.access.actions;
    if (actions && Object.prototype.hasOwnProperty.call(actions, "inspect_clock")) return actions.inspect_clock === true;
    return !(APP.state && APP.state.settings && APP.state.settings.inspectionClock === "auto");
  }

  APP.hivePhotoToolsOn = function () {
    if (this.isAdmin && this.isAdmin()) return true;
    const user = this.getCurrentUser && this.getCurrentUser();
    const actions = user && user.access && user.access.actions;
    if (actions && Object.prototype.hasOwnProperty.call(actions, "hive_photo_before")) return actions.hive_photo_before === true;
    return !!(this.canAction && this.canAction("inspect_photo"));
  };

  function cardAllowed(key) {
    if (APP.isAdmin && APP.isAdmin()) return true;
    const user = APP.getCurrentUser && APP.getCurrentUser();
    const actions = user && user.access && user.access.actions;
    if (actions && Object.prototype.hasOwnProperty.call(actions, key)) return actions[key] === true;
    if (actions && actions.hive_inspect === false) return false;
    return !APP.canAction || APP.canAction("hive_inspect");
  }

  function extraAllowed(key) {
    if (APP.isAdmin && APP.isAdmin()) return true;
    return !!(APP.canAction && APP.canAction(key));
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
    const hiveEarly = this.state.hives.find((item) => item.id === hiveId);
    const filters = hiveEarly && hiveEarly.hiveCategory === "traditional"
      ? [["all", "الكل"], ["front", "أمام"], ["back", "خلف"]]
      : [["all", "الكل"], ["hive", "الخلية"], ["frame", "براويز"]];
    if (hiveEarly && !filters.some(([id]) => id === (this.photoSideFilter || "all"))) this.photoSideFilter = "all";
    let html = originalDetail.apply(this, arguments);
    const hive = hiveEarly;
    if (!hive) return html;
    html = html.replace(/(<div class="flex items-center gap-1">)([\s\S]*?)(<\/div>)/g, function (all, open, inner, close) {
      if (inner.indexOf("photoSideFilter") < 0) return all;
      const chosen = APP.photoSideFilter || "all";
      return open + filters.map(([id, label]) => '<button type="button" onclick="APP.photoSideFilter=\'' + id + '\'; APP.render()" class="px-2 py-1 rounded-lg text-[10px] font-extrabold ' + (chosen === id ? "bg-emerald-800 text-white" : "bg-slate-100 text-slate-700") + '">' + label + "</button>").join("") + close;
    });
    html = html.replace(/<button onclick="APP\.generateDemoPhotoForHive[\s\S]*?<\/button>/g, "");
    const quality = this.queenQuality(hive);
    const lines = (this.state.queenLine || []).filter((item) => item.hiveId === hive.id || item.otherId === hive.id).slice(0, 6);
    const panel =
      '<!--view:detail_queen--><div class="bg-white rounded-2xl border p-3 space-y-2"><div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">الملكة والنسب</h3><span class="text-[11px] font-bold text-slate-500">' + quality.label + "</span></div>" +
      '<p class="text-[11px] text-slate-500">لون الخلية أعلاه من آخر فحص فقط. المتوسط لا يغيّر اللون.</p>' +
      treatmentBanner(hive) +
      lines.map((item) => '<p class="text-[11px] text-slate-700">' + esc(item.date) + " • " + esc(item.kind) + " • " + esc(item.hiveCode) + (item.otherCode ? " → " + esc(item.otherCode) : "") + " " + esc(item.noteRole || item.notes || "") + "</p>").join("") +
      "</div><!--/view:detail_queen-->";
    html = html.replace("📜 سجل الفحوصات السابقة", panel + "<h3 class=\"font-extrabold text-sm text-slate-800\">📜 سجل الفحوصات السابقة");
    const evalStart = html.indexOf("<!-- عدادات البراويز -->");
    const evalMark = html.indexOf("الملكة</div></div>");
    if (evalStart >= 0 && evalMark > evalStart) {
      let evalEnd = evalMark + "الملكة</div></div>".length;
      const closer = html.slice(evalEnd).match(/^\s*<\/div>/);
      if (closer) evalEnd += closer[0].length;
      html = html.slice(0, evalStart) + hiveEvaluationBlock(hive) + html.slice(evalEnd);
    }
    const simple = !this.isAdmin();
    if (simple) {
      html = html.replace(/<button onclick="APP\.generateDemoPhotoForHive[\s\S]*?<\/button>/g, "");
    }
    const rows = hive.inspections || [];
    for (let index = 0; index < rows.length - 1; index += 1) {
      const word = trendWord(rows[index], rows[index + 1]);
      const badge = trendBadge(word);
      if (!badge) continue;
      const marker = "<!--act:inspection:" + rows[index + 1].id + ":" + hive.id + "-->";
      const at = html.indexOf(marker);
      const start = at >= 0 ? html.lastIndexOf('<div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">', at) : -1;
      if (start >= 0) html = html.slice(0, start) + badge + html.slice(start);
    }
    html = html.replace("</h2>", "</h2><button type=\"button\" onclick=\"APP.downloadPhotoArchive('" + hive.id + "')\" class=\"mt-2 px-3 py-1.5 rounded-lg bg-sky-800 text-white text-[11px] font-extrabold\">تنزيل صور هذه الخلية</button>");
    return html;
  };

  const VISUAL_TEXT = {
    strength: { strong: "قوية", mid: "متوسطة", weak: "ضعيفة" },
    brood: { great: "ممتازة", mid: "وسط", weak: "ضعيفة", none: "لا توجد" },
    bees: { full: "كاملة", half: "نصف", low: "قليلة", none: "لا نحل" },
    honey: { high: "كثير", mid: "متوسط", low: "قليل", none: "لا يوجد" },
    pollen: { high: "جيد", mid: "قليل", none: "لا يوجد" },
  };
  const VISUAL_SCORE = {
    strength: { strong: 90, mid: 68, weak: 40 },
    brood: { great: 92, mid: 68, weak: 42, none: 18 },
    bees: { full: 90, half: 62, low: 38, none: 12 },
    honey: { high: 86, mid: 66, low: 44, none: 25 },
    pollen: { high: 80, mid: 58, none: 30 },
  };
  const EVAL_KEYS = ["strength", "brood", "bees", "honey", "pollen"];

  function faceOf(hive) {
    const latest = (((hive && hive.inspections) || [])[0] || {}).visual || {};
    const stored = (hive && hive.evaluation) || {};
    const out = {};
    EVAL_KEYS.forEach((key) => {
      out[key] = latest[key] || stored[key] || "";
    });
    return out;
  }

  function evaluationOf(hive) {
    return faceOf(hive);
  }

  function scoreOfEvaluation(ev) {
    const parts = [];
    EVAL_KEYS.forEach((key) => {
      if (ev[key] && VISUAL_SCORE[key][ev[key]] != null) parts.push(VISUAL_SCORE[key][ev[key]]);
    });
    if (!parts.length) return null;
    return Math.round(parts.reduce((sum, item) => sum + item, 0) / parts.length);
  }

  function projectEvaluation(hive, visual) {
    const current = hive.evaluation || {};
    const next = {};
    EVAL_KEYS.forEach((key) => {
      next[key] = (visual && visual[key]) || current[key] || "";
    });
    hive.evaluation = next;
    if (next.strength === "strong") hive.score = 90;
    else if (next.strength === "mid") hive.score = 68;
    else if (next.strength === "weak") hive.score = 40;
    else if (!(visual && visual.precise)) {
      const score = scoreOfEvaluation(next);
      if (score != null) hive.score = score;
    }
    const latest = (hive.inspections || [])[0];
    if (latest && latest.score == null && hive.score != null) latest.score = hive.score;
  }

  function latestInspection(hive) {
    return ((hive && hive.inspections) || [])[0] || null;
  }

  function frameCountOf(inspection, key) {
    if (!inspection) return "";
    const frames = (inspection.visual && inspection.visual.frames) || {};
    if (frames[key] != null && frames[key] !== "") return frames[key];
    const metric = { bees: inspection.framesBees, brood: inspection.framesBrood, honey: inspection.framesHoney, pollen: inspection.framesPollen }[key];
    if (key !== "strength" && metric != null && metric !== "") return metric;
    return "";
  }

  function levelPair(newer, older) {
    const strengthRank = { weak: 1, mid: 2, strong: 3 };
    const rank = (inspection) => {
      const value = inspection && inspection.visual && inspection.visual.strength;
      return strengthRank[value] || null;
    };
    const sum = (inspection) => {
      if (!inspection) return null;
      const values = ["bees", "brood", "honey", "pollen"].map((key) => frameCountOf(inspection, key)).filter((value) => value !== "").map(Number);
      return values.length ? values.reduce((total, value) => total + value, 0) : null;
    };
    const score = (inspection) => (inspection && inspection.score != null && inspection.score !== "" ? Number(inspection.score) : null);
    const leftRank = rank(newer);
    const rightRank = rank(older);
    if (leftRank != null && rightRank != null) return [leftRank, rightRank];
    const leftSum = sum(newer);
    const rightSum = sum(older);
    if (leftSum != null && rightSum != null) return [leftSum, rightSum];
    const leftScore = score(newer);
    const rightScore = score(older);
    if (leftScore != null && rightScore != null) return [leftScore, rightScore];
    return null;
  }

  function trendWord(newer, older) {
    if (!newer || !older) return "";
    if (newer.id && newer.id === older.id) return "نفس مستواها";
    const pair = levelPair(newer, older);
    if (!pair) return "";
    if (pair[0] > pair[1]) return "تطور";
    if (pair[0] < pair[1]) return "تضعف";
    return "نفس مستواها";
  }

  function trendBadge(word) {
    if (!word) return "";
    const color = word === "تطور" ? "#047857" : word === "تضعف" ? "#b91c1c" : "#b45309";
    return '<div class="my-1 rounded-full px-3 py-1 text-center text-[11px] font-black text-white" style="background:' + color + '">' + word + "</div>";
  }

  function hiveEvaluationBlock(hive) {
    const modern = hive.hiveCategory === "modern";
    const inspection = latestInspection(hive);
    const ev = faceOf(hive);
    const tone = {
      strong: "#047857", mid: "#d4a017", weak: "#b91c1c",
      great: "#047857", full: "#047857", high: "#047857",
      half: "#d4a017", low: "#ea580c", none: "#b91c1c",
    };
    const cards = [
      ["strength", "قوة الخلية"],
      ["brood", "الحضنة"],
      ["bees", "تغطية النحل"],
      ["honey", "العسل"],
      ["pollen", "حبوب اللقاح"],
    ].map(([key, title]) => {
      let word = (VISUAL_TEXT[key] && VISUAL_TEXT[key][ev[key]]) || "";
      if (!word && key === "strength" && APP.hiveStrengthWord) word = APP.hiveStrengthWord(hive);
      const number = frameCountOf(inspection, key);
      if (!word && number === "") return "";
      const colored = !!(word && tone[ev[key]]);
      const bg = colored ? tone[ev[key]] : "#f8fafc";
      const color = colored ? "#ffffff" : "#0f172a";
      const muted = colored ? "rgba(255,255,255,.86)" : "#64748b";
      const amount = number === "" ? (modern ? "بدون عدد" : "") : esc(number) + (modern || key !== "strength" ? " براويز" : "");
      return '<div class="rounded-2xl px-2 py-2 text-center" style="background:' + bg + ";color:" + color + '">' +
        '<div class="text-[10px] font-extrabold" style="color:' + muted + '">' + title + "</div>" +
        '<div class="text-base font-black leading-6">' + esc(word || "—") + "</div>" +
        (amount ? '<div class="text-[11px] font-black">' + amount + "</div>" : "") +
        "</div>";
    }).join("");
    const line = cards
      ? '<div class="grid grid-cols-2 gap-2">' + cards + "</div>"
      : '<p class="text-[11px] text-slate-400">لا تقييم بعد. آخر فحص هو الذي يلوّن الخلية.</p>';
    return '<!-- عدادات البراويز --><p class="text-[11px] font-extrabold text-slate-500">تقييم الخلية من آخر فحص</p>' + line + traditionalDescription(hive);
  }

  function traditionalDescription(hive) {
    return "";
    if (!hive || hive.hiveCategory === "modern") return "";
    const see = (key) => (typeof APP.canSee === "function" ? APP.canSee(key) : true);
    const latest = latestInspection(hive);
    const state = Object.assign({}, (latest && latest.kindData) || {}, hive.kindState || {});
    const entrance = { tight: "ضيقة", normal: "طبيعية", wide: "واسعة" };
    const cover = { sound: "سليم", cracked: "متشقق", open: "مفتوح" };
    const rows = [];
    if (see("view_trad_kind")) rows.push(["نوع الخلية", APP.getHiveTypeLabel ? APP.getHiveTypeLabel(hive) : (hive.type || "بلدية")]);
    if (see("view_trad_entrance")) rows.push(["فتحة المدخل", entrance[state.entrance] || "—"]);
    if (see("view_trad_length")) rows.push(["طول الجذع", state.logLength ? state.logLength + " سم" : "—"]);
    if (see("view_trad_cover")) rows.push(["غطاء الخلية", cover[state.cover] || "—"]);
    if (!rows.length) return "";
    return '<div class="mt-2 rounded-2xl border border-amber-200 bg-amber-50 p-2 space-y-1">' +
      rows.map((row) => '<div class="flex items-center justify-between gap-2 text-[11px]"><span class="font-bold text-slate-500">' + row[0] + '</span><b class="text-slate-900">' + esc(row[1]) + "</b></div>").join("") +
      "</div>";
  }

  APP.hiveFace = function (hive, key) {
    const ev = evaluationOf(hive);
    const text = VISUAL_TEXT[key] && VISUAL_TEXT[key][ev[key]];
    if (text) return text;
    const value = key === "bees" ? hive.framesBees : key === "brood" ? hive.framesBrood : key === "honey" ? hive.framesHoney : hive.framesPollen;
    return value == null || value === "" ? "—" : value;
  };

  APP.inspectionVisualLine = function (inspection) {
    const visual = (inspection && inspection.visual) || {};
    const names = { strength: "قوة الخلية", brood: "الحضنة", bees: "تغطية النحل", honey: "العسل", pollen: "حبوب اللقاح" };
    const cards = EVAL_KEYS.map((key) => {
      const word = visual[key] && VISUAL_TEXT[key][visual[key]];
      const number = frameCountOf(inspection, key);
      if (!word && number === "") return "";
      return '<div class="rounded-xl bg-white border border-emerald-100 px-2 py-1">' +
        '<div class="text-[10px] font-bold text-slate-500">' + names[key] + "</div>" +
        '<div class="font-black text-emerald-900">' + esc(word || "—") + "</div>" +
        (number === "" ? "" : '<div class="text-[10px] font-extrabold text-slate-700">' + esc(number) + " براويز</div>") +
        "</div>";
    }).join("");
    if (!cards) return "";
    return '<div class="grid grid-cols-2 gap-1">' + cards + "</div>";
  };

  APP.hiveStrengthWord = function (hive) {
    const value = faceOf(hive).strength;
    if (value && VISUAL_TEXT.strength[value]) return VISUAL_TEXT.strength[value];
    if (hive && hive.score != null && hive.score !== "") return hive.score + "%";
    return "لم تُفحص";
  };

  APP.hiveTrendArrow = function (hive) {
    const list = ((hive && hive.inspections) || []).slice().sort((a, b) => ((b.date || "") + " " + (b.time || "") + " " + (b.id || "")).localeCompare((a.date || "") + " " + (a.time || "") + " " + (a.id || "")));
    if (list.length < 2) return "";
    const word = trendWord(list[0], list[1]);
    if (word === "تطور") return '<span title="أفضل من السابق" style="color:#047857;background:#fff;border-radius:999px;padding:0 4px;font-weight:900;font-size:13px;line-height:1.1">↑</span>';
    if (word === "تضعف") return '<span title="أقل من السابق" style="color:#b91c1c;background:#fff;border-radius:999px;padding:0 4px;font-weight:900;font-size:13px;line-height:1.1">↓</span>';
    return "";
  };

  APP.openInspectionEditor = function (hiveId, insId) {
    this._editInspection = { hiveId, id: insId };
    this.pushView({ name: "inspection_form", hiveId, inspectionId: insId });
  };

  function editBanner(record) {
    if (!record) return "";
    const nowDate = today();
    const nowTime = new Date().toTimeString().slice(0, 5);
    return (
      '<div class="rounded-2xl border-2 border-sky-400 bg-sky-50 p-3 space-y-2">' +
      '<div class="text-sm font-black text-sky-950">تعديل فحص موجود — ليس فحصاً جديداً</div>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<div class="rounded-xl bg-white border border-slate-200 p-2"><div class="text-[10px] font-bold text-slate-500">تاريخ الفحص السابق</div><div class="text-sm font-black text-slate-900">' + esc(record.date || "—") + (record.time ? " • " + esc(record.time) : "") + "</div></div>" +
      '<div class="rounded-xl bg-amber-100 border border-amber-300 p-2"><div class="text-[10px] font-bold text-amber-800">تاريخ التعديل</div><div class="text-sm font-black text-amber-950">' + esc(nowDate) + " • " + esc(nowTime) + "</div></div>" +
      "</div>" +
      (record.modifiedDate ? '<p class="text-[10px] font-bold text-slate-500">آخر حفظ للتعديل: ' + esc(record.modifiedDate) + (record.modifiedTime ? " " + esc(record.modifiedTime) : "") + (record.modifiedBy ? " • " + esc(record.modifiedBy) : "") + "</p>" : "") +
      "</div>"
    );
  }

  function sideLabel(side) {
    if (side === "front") return "أمام";
    if (side === "back") return "خلف";
    if (side === "hive") return "الخلية";
    return "براويز";
  }

  function photoTiles(hive, record) {
    if (!hive || !record) return "";
    const ids = [].concat(record.frontPhotoIds || [], record.backPhotoIds || [], record.photoIds || []);
    const tiles = ids.map((id) => {
      const photo = (hive.photos || []).find((item) => item.id === id);
      if (!photo) return "";
      const side = sideLabel(photo.side);
      return '<div class="relative"><button type="button" onclick="APP.openInspectionPhoto(\'' + hive.id + "','" + id + '\')" class="block w-full aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100"><img data-photo="' + id + '" src="' + (photo.dataUrl || "") + '" class="w-full h-full object-cover" alt="" /><span class="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1 rounded">' + side + '</span></button><button type="button" onclick="APP.deleteInspectionPhoto(\'' + hive.id + "','" + id + '\')" class="absolute top-1 left-1 z-10 bg-white/90 text-rose-700 text-[9px] font-extrabold px-1 rounded">حذف</button></div>';
    }).join("");
    return tiles ? '<div class="grid grid-cols-4 gap-1.5">' + tiles + "</div><p class=\"app-hint text-[10px] text-slate-500\">اضغط الصورة لتكبيرها.</p>" : "";
  }

  function nativeCameraButton(hiveId, side, label, color) {
    return '<label class="h-11 rounded-xl text-center cursor-pointer text-white flex items-center justify-center gap-1 px-2" style="background:' + color + '"><span class="text-xs font-black">' + label + '</span><input type="file" accept="image/*" capture="environment" multiple data-side="' + side + '" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, \'' + hiveId + "')\" /></label>";
  }

  APP.toggleHiveWebp = function (hiveId) {
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    if (!hive) return;
    hive.webpCapture = hive.webpCapture === false;
    this.saveState();
    this.render();
    this.toast(hive.webpCapture === false ? "أُوقف التقاط ورفع صورة WebP لهذه الخلية" : "فُعّل التقاط ورفع صورة WebP");
  };

  function photoLead(hive, record) {
    if (!hive || hive.webpCapture === false) return "";
    if (!cardAllowed("inspect_photo")) return photoTiles(hive, record);
    const hint = '<p class="app-hint text-[11px] text-sky-900">صوّر أولاً. الصورة تُحفظ على الجهاز حتى تضغط حفظ الفحص.</p><div id="pendingPhotoStrip" class="flex gap-1 overflow-x-auto"></div>';
    const tiles = photoTiles(hive, record);
    if (hive.hiveCategory === "traditional") {
      return '<div class="rounded-2xl border border-amber-300 bg-amber-50 p-3 space-y-2"><div class="text-sm font-black text-amber-950">تصوير الخلية البلدية</div>' + hint +
        '<div class="grid grid-cols-2 gap-2">' + nativeCameraButton(hive.id, "front", "تصوير الأمام", "#0369a1") + nativeCameraButton(hive.id, "back", "تصوير الخلف", "#c2410c") + "</div>" + tiles + "</div>";
    }
    return '<div class="rounded-2xl border border-emerald-300 bg-emerald-50 p-3 space-y-2"><div class="text-sm font-black text-emerald-950">تصوير الخلية الحديثة</div>' + hint +
      '<div class="grid grid-cols-2 gap-2">' + nativeCameraButton(hive.id, "hive", "تصوير الخلية", "#0369a1") + nativeCameraButton(hive.id, "frame", "تصوير البراويز", "#047857") + "</div>" +
      tiles + "</div>";
  }

  const originalInspection = APP.renderInspectionFormView;
  APP.renderInspectionFormView = function (hiveId) {
    const html = originalInspection.apply(this, arguments);
    const topView = (this.viewStack || [])[this.viewStack.length - 1];
    const stackedId = topView && topView.name === "inspection_form" && topView.hiveId === hiveId ? topView.inspectionId : "";
    const edit = stackedId ? { hiveId, id: stackedId } : null;
    const hive = this.state.hives.find((item) => item.id === hiveId);
    const record = edit && hive ? (hive.inspections || []).find((item) => item.id === edit.id) : null;
    if (record && record.audioDataUrl) this.recordedAudioUrl = record.audioDataUrl;
    const clockLocked = !clockEditable();
    const date = record?.date || today();
    const dateValue = clockLocked && !record ? today() : date;
    const timeValue = clockLocked && !record ? new Date().toTimeString().slice(0, 5) : (record?.time || new Date().toTimeString().slice(0, 5));
    const block =
      '<input id="insEditId" type="hidden" value="' + esc(record?.id || "") + '" />' +
      '<label class="block text-[11px] font-bold text-slate-600">' + (record ? "تاريخ الفحص السابق يبقى كما هو" : clockLocked ? "الوقت الفعلي يُسجَّل تلقائياً ولا يُعدَّل" : "تاريخ الفحص ووقته") + "</label>" +
      '<div class="grid grid-cols-2 gap-2 mb-2">' +
      '<input id="insDate" type="date" value="' + esc(dateValue) + '"' + (clockLocked ? ' readonly disabled tabindex="-1"' : "") + ' class="w-full border rounded-xl p-2 text-xs font-bold' + (clockLocked ? " bg-slate-100" : "") + '" />' +
      '<input id="insTime" type="time" value="' + esc(timeValue) + '"' + (clockLocked ? ' readonly disabled tabindex="-1"' : "") + ' class="w-full border rounded-xl p-2 text-xs font-bold' + (clockLocked ? " bg-slate-100" : "") + '" />' +
      "</div>";
    const last = hive && (hive.inspections || [])[0];
    const prefill = !record && this.state.settings && this.state.settings.prefillLastInspection && last;
    const source = record || (prefill ? last : null);
    const visualOf = source && source.visual ? source.visual : {};
    const pick = (key) => (visualOf[key] != null ? visualOf[key] : "");
    const filled = (record && record.status ? record.status : hive && hive.status) !== "empty";
    const preciseOn = !!(visualOf.precise || (record && [record.framesBees, record.framesBrood, record.framesHoney, record.framesPollen].some((value) => value != null && value !== "")));
    const useSlot = html.indexOf("<!--visual-inspect-slot-->") >= 0;
    let next = useSlot
      ? html
      : html.replace(
          'class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center"',
          'id="preciseFrameBox" class="' + (preciseOn ? "" : "hidden ") + 'grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center"',
        );
    const framesOf = (visualOf && visualOf.frames) || {};
    const metricOf = {
      brood: source ? source.framesBrood : "",
      bees: source ? source.framesBees : "",
      honey: source ? source.framesHoney : "",
      pollen: source ? source.framesPollen : "",
    };
    const shownFrame = (key) => {
      if (!source) return "";
      if (framesOf[key] != null && framesOf[key] !== "") return framesOf[key];
      const metric = metricOf[key];
      return metric == null || metric === "" ? "" : metric;
    };
    const withFrames = !!(hive && hive.hiveCategory === "modern");
    const frameBox = (id, key) => (withFrames ? { id, value: shownFrame(key), unit: "برواز" } : null);
    const top =
      '<div data-visual-inspect="1" class="space-y-2">' +
      '<div class="flex gap-2">' +
      (cardAllowed("inspect_fill") ? '<button type="button" id="fillToggle" data-fill="' + (filled ? "active" : "empty") + '" onclick="APP.toggleHiveFill()" class="flex-1 py-4 rounded-2xl text-white font-black" style="background:' + (filled ? "#047857" : "#ea580c") + '">' + (filled ? "مليانة" : "فارغة") + "</button>" : '<input type="hidden" id="fillToggle" data-fill="' + (filled ? "active" : "empty") + '" />') +
      (withFrames && cardAllowed("inspect_precise") ? '<button type="button" id="preciseToggle" data-on="' + (preciseOn ? "1" : "0") + '" onclick="APP.togglePreciseInspect()" class="px-3 rounded-2xl bg-slate-900 text-white text-xs font-extrabold">تقييم دقيق</button>' : "") +
      "</div>" +
      treatmentBanner(hive || {}) +
      '<input type="hidden" id="insStatus" value="' + (filled ? "active" : "empty") + '" />' +
      '<p class="app-hint text-[11px] text-slate-500">' + (prefill ? "يظهر آخر فحص. غيّر ما تغيّر فقط. الضغط على البطاقة نفسها يزيل الاختيار." : "الاختيارات فارغة. ما لا تختاره لا يُحسب مفحوصاً. يمكن الحفظ بصورة أو ملاحظة فقط.") + "</p>" +
      (withFrames ? '<p class="app-hint text-[11px] font-bold text-emerald-800">التقييم السريع بالبطاقة، والرقم بجانبها عدد البراويز. مثال: متوسط 5 يعني خمسة براويز.</p>' : "") +
      (cardAllowed("inspect_strength") ? '<p class="text-[11px] font-extrabold text-slate-500">قوة الطائفة</p>' + visualRow("visStrength", pick("strength"), [
        { value: "strong", title: "قوية", mark: "●", bg: "#047857" },
        { value: "mid", title: "متوسطة", mark: "▲", bg: "#d4a017" },
        { value: "weak", title: "ضعيفة", mark: "■", bg: "#b91c1c" },
      ], 3, frameBox("visStrengthCount", "strength")) : "") +
      (cardAllowed("inspect_brood") ? '<p class="text-[11px] font-extrabold text-slate-500">الحضنة</p>' + visualRow("visBrood", pick("brood"), [
        { value: "great", title: "ممتازة", mark: "●", bg: "#047857" },
        { value: "mid", title: "وسط", mark: "▲", bg: "#d4a017" },
        { value: "weak", title: "ضعيفة", mark: "◆", bg: "#b91c1c" },
        { value: "none", title: "لا توجد", mark: "○", bg: "#b91c1c" },
      ], 4, frameBox("visBroodCount", "brood")) : "") +
      (cardAllowed("inspect_bees") ? '<p class="text-[11px] font-extrabold text-slate-500">تغطية النحل</p>' + visualRow("visBees", pick("bees"), [
        { value: "full", title: "كاملة", mark: "●", bg: "#047857" },
        { value: "half", title: "نصف", mark: "◐", bg: "#d4a017" },
        { value: "low", title: "قليلة", mark: "◦", bg: "#ea580c" },
        { value: "none", title: "لا نحل", mark: "○", bg: "#b91c1c" },
      ], 4, frameBox("visBeesCount", "bees")) : "") +
      (cardAllowed("inspect_honey") ? '<p class="text-[11px] font-extrabold text-slate-500">العسل</p>' + visualRow("visHoney", pick("honey"), [
        { value: "high", title: "كثير", mark: "●", bg: "#047857" },
        { value: "mid", title: "متوسط", mark: "▲", bg: "#d4a017" },
        { value: "low", title: "قليل", mark: "◆", bg: "#ea580c" },
        { value: "none", title: "لا يوجد", mark: "○", bg: "#0369a1" },
      ], 4, frameBox("visHoneyCount", "honey")) : "") +
      (cardAllowed("inspect_pollen") ? '<p class="text-[11px] font-extrabold text-slate-500">حبوب اللقاح</p>' + visualRow("visPollen", pick("pollen"), [
        { value: "high", title: "جيد", mark: "●", bg: "#047857" },
        { value: "mid", title: "قليل", mark: "▲", bg: "#d4a017" },
        { value: "none", title: "لا يوجد", mark: "○", bg: "#b91c1c" },
      ], 3, frameBox("visPollenCount", "pollen")) : "") +
      "</div>";
    if (useSlot) next = next.replace("<!--visual-inspect-slot-->", top);
    else next = next.replace('<div id="preciseFrameBox"', top + '<div id="preciseFrameBox"');
    if (next.indexOf("data-visual-inspect") < 0 && next.indexOf("<!--/kind-panel-->") >= 0) {
      next = next.replace("<!--/kind-panel-->", "<!--/kind-panel-->" + top);
    }
    const lead = editBanner(record) + block + photoLead(hive, record);
    if (!next.replace(/(<button type="button" onclick="APP\.triggerBack\(\)"[\s\S]*?<\/button>\s*<\/div>)/, "$1" + lead).includes("insEditId") && next.indexOf("insEditId") < 0) {
      next = next.replace('<button type="button" onclick="APP.saveInspectionForm', lead + '<button type="button" onclick="APP.saveInspectionForm');
    } else {
      next = next.replace(/(<button type="button" onclick="APP\.triggerBack\(\)"[\s\S]*?<\/button>\s*<\/div>)/, "$1" + lead);
    }
    if (record) {
      next = next.replace(/<h2 class="text-xl font-black text-slate-900">[\s\S]*?<\/h2>/, '<h2 class="text-xl font-black text-slate-900">تعديل فحص الخلية ' + esc(hive.code) + "</h2>");
      next = next.replace("💾 حفظ الفحص واعتماد الإشارة الضوئية والمهام", "💾 حفظ التعديل مع بقاء تاريخ الفحص");
    }
    next = next.replace(/<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2"><div class="text-xs font-extrabold text-amber-950">صور الخلية البلدية[\s\S]*?<\/label><\/div><\/div>/, "");
    if ((hive && hive.webpCapture === false) || !cardAllowed("inspect_photo")) {
      next = next.replace(/<!--perm:inspect_photo-->[\s\S]*?<!--\/perm:inspect_photo-->/g, "");
    }
    if (!extraAllowed("inspect_varroa")) {
      next = next.replace(/<!--perm:inspect_varroa-->[\s\S]*?<!--\/perm:inspect_varroa-->/g, "");
    }
    if (!extraAllowed("inspect_queen")) {
      next = next.replace(/<!--perm:inspect_queen-->[\s\S]*?<!--\/perm:inspect_queen-->/g, "");
    }
    if (!cardAllowed("inspect_notes")) {
      next = next.replace(/<!--perm:inspect_notes-->[\s\S]*?<!--\/perm:inspect_notes-->/g, "");
    }
    if (!extraAllowed("inspect_voice")) {
      next = next.replace(/<!--perm:inspect_voice-->[\s\S]*?<!--\/perm:inspect_voice-->/g, "");
    }
    if (!extraAllowed("inspect_ai")) {
      next = next.replace(/<!--perm:inspect_ai-->[\s\S]*?<!--\/perm:inspect_ai-->/g, "");
    }
    next = next.replace(/<span class="app-hint text-\[11px\] font-extrabold text-emerald-700">🛡️[^<]*<\/span>/, "");
    next = next.replace(/<div class="rounded-xl bg-slate-50 border p-2 text-\[11px\]">تكوين الخلية ثابت:[\s\S]*?<\/div>/, "");
    if (!preciseOn) next = next.replace('id="preciseFrameBox" class="hidden ', 'id="preciseFrameBox" style="display:none" class="');
    if (!(hive && hive.hiveCategory === "traditional") && !preciseOn) next = next.replace('data-kind-panel="1"', 'id="kindInspectExtra" style="display:none" data-kind-panel="1"');
    else next = next.replace('data-kind-panel="1"', 'id="kindInspectExtra" data-kind-panel="1"');
    if (next.indexOf('id="fillToggle"') >= 0) {
      next = next.replace(/<label class="block text-xs font-bold text-slate-600 mb-1">حالة الخلية<\/label>\s*<select id="insStatus"[\s\S]*?<\/select>/, "");
    }
    if (next.indexOf("pendingPhotoStrip") >= 0) {
      next = next.replace(/<!--perm:inspect_photo-->[\s\S]*?<!--\/perm:inspect_photo-->/g, "");
    }
    const extras = [];
    ["inspect_queen", "inspect_varroa", "inspect_voice", "inspect_ai"].forEach((key) => {
      const found = next.match(new RegExp("<!--perm:" + key + "-->[\\s\\S]*?<!--\\/perm:" + key + "-->"));
      if (!found) return;
      extras.push(found[0]);
      next = next.replace(found[0], "");
    });
    if (extras.length) {
      const box = '<details class="rounded-2xl border border-slate-200 bg-slate-50 p-2"><summary class="text-xs font-extrabold text-slate-700">خيارات إضافية: الملكة والعلاج والصوت</summary><div class="pt-2 space-y-2">' + extras.join("") + "</div></details>";
      next = next.replace('<button type="button" id="inspectionSaveBar"', box + '<button type="button" id="inspectionSaveBar"');
    }
    if (next.indexOf("data-visual-inspect") < 0) {
      next = next.replace(
        '<button type="button" id="inspectionSaveBar"',
        top + '<button type="button" id="inspectionSaveBar"',
      );
    }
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
        if (record.audioDataUrl) {
          APP.recordedAudioUrl = record.audioDataUrl;
          const box = document.getElementById("audioPreviewBox");
          if (box) {
            box.classList.remove("hidden");
            box.innerHTML = '<audio controls src="' + record.audioDataUrl + '" class="w-full"></audio>';
          }
        }
        const visual = record.visual || {};
        ["visStrength", "visBrood", "visBees", "visHoney", "visPollen"].forEach((id) => {
          const key = id.replace("vis", "").toLowerCase();
          const value = visual[key] || visual[id.replace("vis", "").charAt(0).toLowerCase() + id.slice(4)];
          if (value) set(id, value);
        });
        if (visual.strength) set("visStrength", visual.strength);
        if (visual.brood) set("visBrood", visual.brood);
        if (visual.bees) set("visBees", visual.bees);
        if (visual.honey) set("visHoney", visual.honey);
        if (visual.pollen) set("visPollen", visual.pollen);
        const frames = visual.frames || {};
        set("visStrengthCount", frames.strength);
        set("visBroodCount", frames.brood != null && frames.brood !== "" ? frames.brood : record.framesBrood);
        set("visBeesCount", frames.bees != null && frames.bees !== "" ? frames.bees : record.framesBees);
        set("visHoneyCount", frames.honey != null && frames.honey !== "" ? frames.honey : record.framesHoney);
        set("visPollenCount", frames.pollen != null && frames.pollen !== "" ? frames.pollen : record.framesPollen);
      }, 0);
    }
    return next;
  };

  function editMediaBlock(hive, record) {
    const ids = [].concat(record.frontPhotoIds || [], record.backPhotoIds || [], record.photoIds || []);
    const tiles = ids.map((id) => {
      const photo = (hive.photos || []).find((item) => item.id === id);
      if (!photo) return "";
      const side = sideLabel(photo.side);
      return '<div class="relative"><button type="button" onclick="APP.openInspectionPhoto(\'' + hive.id + "','" + id + '\')" class="block w-full aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100"><img data-photo="' + id + '" src="' + (photo.dataUrl || "") + '" class="w-full h-full object-cover" alt="" /><span class="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1 rounded">' + side + '</span></button><button type="button" onclick="APP.deleteInspectionPhoto(\'' + hive.id + "','" + id + '\')" class="absolute top-1 left-1 z-10 bg-white/90 text-rose-700 text-[9px] font-extrabold px-1 rounded">حذف</button></div>';
    }).join("");
    const add = (side, label, color) => '<label class="py-3 rounded-xl text-white text-center text-[11px] font-extrabold cursor-pointer" style="background:' + color + '">' + label + '<input type="file" accept="image/*" capture="environment" class="hidden" data-side="' + side + '" onchange="APP.handleHivePhotoWebpLocalSave(event, \'' + hive.id + '\')" /></label>';
    const shots = hive.hiveCategory === "traditional"
      ? add("front", "صورة أمام", "#0284c7") + add("back", "صورة خلف", "#d97706")
      : add("hive", "صورة الخلية", "#0284c7") + add("frame", "براويز", "#047857");
    return '<div class="rounded-2xl border border-sky-200 bg-sky-50 p-3 space-y-2 mb-2"><div class="text-xs font-extrabold text-sky-950">صوت وصور هذا الفحص</div>' +
      (record.audioDataUrl ? '<audio controls src="' + record.audioDataUrl + '" class="w-full"></audio><p class="text-[10px] text-slate-500">التسجيل الجديد من زر التسجيل يستبدل هذا الصوت عند الحفظ.</p>' : '<p class="text-[11px] text-slate-600">لا يوجد صوت. استخدم زر التسجيل داخل الفحص.</p>') +
      '<div class="grid grid-cols-3 gap-2">' + tiles + "</div>" +
      '<div class="grid grid-cols-2 gap-2">' + shots + "</div></div>";
  }

  APP.deleteInspectionPhoto = function (hiveId, photoId) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return;
    const removed = (hive.photos || []).find((photo) => photo.id === photoId);
    hive.photos = (hive.photos || []).filter((photo) => photo.id !== photoId);
    (hive.inspections || []).forEach((inspection) => {
      ["photoIds", "frontPhotoIds", "backPhotoIds"].forEach((key) => {
        if (Array.isArray(inspection[key])) inspection[key] = inspection[key].filter((id) => id !== photoId);
      });
    });
    this.saveState();
    const mediaId = removed && (removed.mediaId || removed.id);
    if (mediaId && window.MurabbiSync && typeof window.MurabbiSync.deleteMedia === "function") window.MurabbiSync.deleteMedia(mediaId);
    this._repaintInspection = true;
    this.render();
  };

  function stripInspectionPhotos(html) {
    return html
      .replace(/<div data-inspection-photos><!--perm:inspect_photo-->[\s\S]*?<!--\/perm:inspect_photo--><\/div>/g, '<p class="text-[11px] font-bold text-slate-500">إضافة الصور عند تعديل الفحص أو الفحص القديم للمدير فقط.</p>')
      .replace(/<div data-inspection-photos class="p-3 rounded-xl bg-amber-50[\s\S]*?<\/label><\/div><\/div>/g, "");
  }

  APP.guardInspectionPhotos = function () {};

  APP.toggleHiveFill = function () {
    const button = document.getElementById("fillToggle");
    const input = document.getElementById("insStatus");
    if (!button || !input) return;
    const filled = button.getAttribute("data-fill") !== "active";
    button.setAttribute("data-fill", filled ? "active" : "empty");
    input.value = filled ? "active" : "empty";
    button.textContent = APP.uiText(filled ? "مليانة" : "فارغة");
    button.style.background = filled ? "#16a34a" : "#f97316";
    if (typeof NAV_GUARD !== "undefined") NAV_GUARD.markDirty();
  };

  APP.togglePreciseInspect = function () {
    const button = document.getElementById("preciseToggle");
    const box = document.getElementById("preciseFrameBox");
    const extra = document.getElementById("kindInspectExtra");
    if (!button || !box) return;
    const on = button.getAttribute("data-on") !== "1";
    button.setAttribute("data-on", on ? "1" : "0");
    box.style.display = on ? "" : "none";
    box.classList.toggle("hidden", !on);
    const traditional = extra && /logs|shamrani|muhayli|jizani/.test(extra.getAttribute("data-kind-key") || "");
    if (extra && !traditional) extra.style.display = on ? "" : "none";
    button.style.background = on ? "#0369a1" : "";
    button.style.color = on ? "#ffffff" : "";
  };

  APP.syncVisualFrames = function () {
    const copy = (from, to) => {
      const source = document.getElementById(from);
      const target = document.getElementById(to);
      if (!source || !target) return;
      const raw = String(source.value ?? "").trim();
      if (raw !== "") target.value = raw;
    };
    copy("visBroodCount", "insFramesBrood");
    copy("visHoneyCount", "insFramesHoney");
    copy("visPollenCount", "insFramesPollen");
    copy("visBeesCount", "insFramesBees");
    const bees = document.getElementById("visBeesCount");
    const strength = document.getElementById("visStrengthCount");
    const target = document.getElementById("insFramesBees");
    if (target && strength && String(strength.value ?? "").trim() !== "" && (!bees || String(bees.value ?? "").trim() === "")) {
      target.value = String(strength.value).trim();
    }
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
      if (this.canSee && !this.canSee("view_home_thanks")) return html;
      return html + '<section class="space-y-2">' + done.map((task) => thanksBar("task", task.id, task.title || "")).join("") + "</section>";
    };
  }

  const originalSave = APP.saveInspectionForm;
  APP.saveInspectionForm = function (hiveId) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    const before = hive ? { framesBees: hive.framesBees, framesBrood: hive.framesBrood, framesHoney: hive.framesHoney, framesPollen: hive.framesPollen, status: hive.status, score: hive.score, notes: hive.notes, lastVarroaTreatment: hive.lastVarroaTreatment, lastVarroaDate: hive.lastVarroaDate, evaluation: hive.evaluation ? Object.assign({}, hive.evaluation) : null } : null;
    const topView = (this.viewStack || [])[this.viewStack.length - 1];
    const stackedId = topView && topView.name === "inspection_form" && topView.hiveId === hiveId ? topView.inspectionId || "" : "";
    const remembered = this._editInspection && this._editInspection.hiveId === hiveId ? this._editInspection.id : "";
    const editId = document.getElementById("insEditId")?.value || stackedId || remembered || "";
    const chosen = document.getElementById("insDate")?.value || "";
    const clock = document.getElementById("insTime")?.value || "";
    if (!this.isAdmin() && (editId || (chosen && chosen !== today()))) {
      this._pendingInspectionPhotos = (this._pendingInspectionPhotos || []).filter((item) => item.hiveId !== hiveId);
    }
    if (typeof this.syncVisualFrames === "function") this.syncVisualFrames();
    const precise = document.getElementById("preciseToggle")?.getAttribute("data-on") === "1";
    if (!editId && !precise) {
      const pairs = [["visBees", "insFramesBees"], ["visBrood", "insFramesBrood"], ["visHoney", "insFramesHoney"], ["visPollen", "insFramesPollen"]];
      pairs.forEach(([vis, ins]) => {
        const chosen = document.getElementById(vis)?.value || "";
        const node = document.getElementById(ins);
        if (node && !chosen) node.value = "";
      });
    }
    const readCount = (id) => {
      const node = document.getElementById(id);
      if (!node) return "";
      return String(node.value ?? "").trim();
    };
    const visual = {
      precise: document.getElementById("preciseToggle")?.getAttribute("data-on") === "1",
      strength: document.getElementById("visStrength")?.value || "",
      brood: document.getElementById("visBrood")?.value || "",
      bees: document.getElementById("visBees")?.value || "",
      honey: document.getElementById("visHoney")?.value || "",
      pollen: document.getElementById("visPollen")?.value || "",
      frames: {
        strength: readCount("visStrengthCount"),
        brood: readCount("visBroodCount"),
        bees: readCount("visBeesCount"),
        honey: readCount("visHoneyCount"),
        pollen: readCount("visPollenCount"),
      },
    };
    if (Object.values(visual.frames).some((value) => value !== "")) visual.precise = true;
    const ok = originalSave.apply(this, arguments);
    if (!ok || !hive) return ok;
    const created = (hive.inspections || [])[0];
    if (created) created.visual = visual;
    const old = editId ? (hive.inspections || []).find((item) => item.id === editId) : null;
    if (created && !clockEditable()) {
      if (!editId) {
        created.date = today();
        created.time = new Date().toTimeString().slice(0, 5);
      } else if (old) {
        created.date = old.date;
        created.time = old.time || created.time;
      }
    } else {
      if (created && chosen) created.date = chosen;
      else if (created && old) created.date = old.date;
      if (created && clock) created.time = clock;
      else if (created && old && old.time) created.time = old.time;
    }
    if (editId && created && created.id !== editId) {
      if (old && old !== created) {
        created.createdById = old.createdById;
        created.createdByName = old.createdByName;
        created.createdAt = old.createdAt;
        const mergeIds = (left, right) => Array.from(new Set([].concat(left || [], right || []).filter(Boolean)));
        created.frontPhotoIds = mergeIds(old.frontPhotoIds, created.frontPhotoIds);
        created.backPhotoIds = mergeIds(old.backPhotoIds, created.backPhotoIds);
        created.photoIds = mergeIds(old.photoIds, created.photoIds);
        if (!created.audioDataUrl && old.audioDataUrl) created.audioDataUrl = old.audioDataUrl;
        created.revisions = (old.revisions || []).slice();
      }
      const modifiedDate = today();
      const modifiedTime = new Date().toTimeString().slice(0, 5);
      const modifiedBy = (this.getCurrentUser && this.getCurrentUser() && this.getCurrentUser().name) || "";
      created.modifiedDate = modifiedDate;
      created.modifiedTime = modifiedTime;
      created.modifiedAt = new Date().toISOString();
      created.modifiedBy = modifiedBy;
      created.revisions = (created.revisions || []).concat([{ at: created.modifiedAt, date: modifiedDate, time: modifiedTime, by: modifiedBy }]);
      const oldAt = hive.inspections.findIndex((item) => item.id === editId);
      created.id = editId;
      if (oldAt > 0) hive.inspections.splice(oldAt, 1);
      const activity = this.state.activity || [];
      if (activity[0] && activity[0].action === "create" && activity[0].kind === "inspection") activity.shift();
      if (typeof this.logActivity === "function") this.logActivity({ action: "edit", kind: "inspection", targetId: editId, summary: "تعديل فحص " + hive.code, detail: "تاريخ الفحص " + (created.date || "") + " • عُدّل " + modifiedDate + " " + modifiedTime });
    }
    hive.inspections.sort((a, b) => (String(b.date || "") + " " + String(b.time || "")).localeCompare(String(a.date || "") + " " + String(a.time || "")));
    const latest = hive.inspections[0];
    if (before && latest && created && latest.id !== created.id) Object.assign(hive, before);
    if (latest) projectEvaluation(hive, latest.id === created.id ? visual : (latest.visual || {}));
    this._editInspection = null;
    this.saveState();
    if (editId) {
      this.render();
      this.toast("تم تعديل الفحص. بقي تاريخ الفحص السابق، وسُجّل تاريخ التعديل في الأعلى");
    }
    return ok;
  };

  function imagePayload(photo) {
    const match = String(photo.dataUrl || "").match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return null;
    return { mime: match[1], data: match[2].slice(0, 900000) };
  }

  APP.analyzeRealHivePhotos = async function (hiveId, side) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return;
    const photos = (hive.photos || []).filter((photo) => {
      if (side === "front") return photo.side === "front";
      if (side === "back") return photo.side === "back";
      return true;
    }).slice(0, 4);
    for (let i = 0; i < photos.length; i += 1) {
      if (!photos[i].dataUrl && photos[i].mediaId && typeof this.hydratePhotos === "function") await this.hydratePhotos();
    }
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
          const wanted = Number(this._inspectZoom) || 3;
          hardware = Math.max(Number(caps.zoom.min) || 1, Math.min(wanted, Number(caps.zoom.max) || wanted));
          track.applyConstraints({ advanced: [{ zoom: hardware }] }).catch(() => {});
        }
        if (typeof this.setInspectionCameraZoom === "function") this.setInspectionCameraZoom(this._inspectZoom || 3);
        else if (video) video.style.transform = "scale(" + Math.max(1, 3 / hardware) + ")";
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
        lineAllowed("xfer_comb", "hive_boost") ? { value: "comb", title: "قرص", mark: "▣", bg: "#7c2d12" } : null,
      ].filter(Boolean);
      const opSelect = modal.querySelector("#bwOp");
      if (opSelect) {
        const allow = { brood: "xfer_brood", honey: "xfer_honey", bees: "xfer_bees", pollen: "xfer_honey", comb: "xfer_comb", disc: "xfer_comb" };
        Array.from(opSelect.options).forEach((opt) => {
          if (!lineAllowed(allow[opt.value] || "hive_boost", "hive_boost")) opt.remove();
        });
      }
      if (!dirs.length || (!frames.length && !(opSelect && opSelect.options.length))) {
        this.toast("خيارات النقل غير ظاهرة لهذا الحساب");
        this.forceCloseModal();
        return;
      }
      modal.innerHTML = modal.innerHTML
        .replace(/<select id="bwDirection"[\s\S]*?<\/select>/, visualChoices("bwDirection", dirs[0].value, dirs))
        .replace(/<select id="bwFrameType"[\s\S]*?<\/select>/, frames.length ? visualChoices("bwFrameType", frames[0].value, frames, frames.length) : "$&")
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

  function photoMatches(photo, filter) {
    if (filter === "front") return photo.side === "front";
    if (filter === "back") return photo.side === "back";
    if (filter === "hive") return photo.side === "hive";
    if (filter === "frame") return photo.side === "frame" || (!photo.side && photo.kind !== "entrance");
    return true;
  }

  function inspectionOfPhoto(hive, photo) {
    const rows = hive.inspections || [];
    return rows.find((item) => ["frontPhotoIds", "backPhotoIds", "photoIds"].some((key) => (item[key] || []).includes(photo.id)))
      || rows.find((item) => item.date && item.date === photo.date)
      || null;
  }

  function toneColor(key, value) {
    const score = value && VISUAL_SCORE[key] ? VISUAL_SCORE[key][value] : null;
    if (score == null) return "#e2e8f0";
    if (score >= 80) return "#4ade80";
    if (score >= 55) return "#fdba74";
    return "#fca5a5";
  }

  function inspectionBrief(inspection) {
    if (!inspection) return "";
    const visual = inspection.visual || {};
    const short = { strength: "قوة", brood: "حضنة", bees: "نحل", honey: "عسل", pollen: "لقاح" };
    return EVAL_KEYS.map((key) => {
      const word = visual[key] && VISUAL_TEXT[key][visual[key]];
      const number = frameCountOf(inspection, key);
      if (!word && number === "") return "";
      const text = short[key] + " " + (word || "").trim() + (number === "" ? "" : " " + number);
      return '<span style="color:' + toneColor(key, visual[key]) + '">' + esc(text) + "</span>";
    }).filter(Boolean).join('<span style="color:rgba(255,255,255,.45)"> • </span>');
  }

  APP.openPhotoTimelineViewer = function (hiveId, startIndex) {
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    const photo = hive && (hive.photos || [])[Math.max(0, startIndex || 0)];
    if (photo) this.openInspectionPhoto(hiveId, photo.id);
  };

  if (!APP._photoCloseWrapped && typeof APP.forceCloseModal === "function") {
    APP._photoCloseWrapped = true;
    const closeModal = APP.forceCloseModal;
    APP.forceCloseModal = function () {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      const modal = document.getElementById("modalContainer");
      if (modal) {
        modal.style.padding = "";
        modal.style.alignItems = "";
        modal.style.justifyContent = "";
      }
      return closeModal.apply(this, arguments);
    };
  }

  APP.zoomPendingPhoto = function (hiveId) {
    const pending = (this._pendingInspectionPhotos || []).filter((item) => item.hiveId === hiveId);
    const last = pending.length ? (pending[pending.length - 1].photo || pending[pending.length - 1]) : null;
    if (last && last.id && (this.state.hives || []).some((hive) => (hive.photos || []).some((photo) => photo.id === last.id))) {
      this.openInspectionPhoto(hiveId, last.id);
      return;
    }
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    const photo = hive && (hive.photos || []).slice().reverse().find((item) => item.dataUrl);
    if (photo) this.openInspectionPhoto(hiveId, photo.id);
  };

  APP.openInspectionPhoto = function (hiveId, photoId) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return;
    const opened = (hive.photos || []).find((item) => item.id === photoId);
    let filter = this.photoSideFilter || "all";
    if (opened && !photoMatches(opened, filter)) {
      filter = opened.side === "front" || opened.side === "back" || opened.side === "hive" ? opened.side : "frame";
    }
    const list = (hive.photos || [])
      .filter((photo) => photoMatches(photo, filter))
      .slice()
      .sort((a, b) => (String(b.date || "") + " " + String(b.time || "")).localeCompare(String(a.date || "") + " " + String(a.time || "")));
    const index = Math.max(0, list.findIndex((photo) => photo.id === photoId));
    const photo = list[index];
    if (!photo) return;
    const newer = list[index - 1];
    const older = list[index + 1];
    const currentInspection = inspectionOfPhoto(hive, photo);
    const olderInspection = older ? inspectionOfPhoto(hive, older) : null;
    const word = older ? trendWord(currentInspection || photo, olderInspection || older) : "";
    const side = sideLabel(photo.side);
    const brief = inspectionBrief(currentInspection);
    const trendColor = word === "تطور" ? "#34d399" : word === "تضعف" ? "#fb7185" : "#fbbf24";
    const modal = document.getElementById("modalContainer");
    modal.style.padding = "0";
    modal.style.alignItems = "stretch";
    modal.style.justifyContent = "stretch";
    modal.innerHTML =
      '<div style="position:fixed;inset:0;z-index:80;width:100vw;height:100dvh;background:#000;color:#fff;display:flex;flex-direction:column">' +
      '<div style="flex:0 0 auto;max-height:5.6rem;padding:4px 8px;display:flex;gap:8px;align-items:flex-start">' +
      '<div style="min-width:0;flex:1;font-size:12px;font-weight:700;line-height:1.35">' +
      '<p>' + esc([hive.code, side, (photo.date || "") + (photo.time ? " " + photo.time : "")].filter(Boolean).join(" • ")) + "</p>" +
      (brief || word ? '<p style="font-weight:800">' + brief + (word ? (brief ? ' <span style="color:rgba(255,255,255,.45)">•</span> ' : "") + '<span style="color:' + trendColor + '">' + esc(word) + "</span>" : "") + "</p>" : "") +
      "</div>" +
      '<button type="button" onclick="APP.forceCloseModal()" style="width:32px;height:32px;border-radius:999px;background:rgba(255,255,255,.15);font-weight:700;flex:0 0 auto">✕</button></div>' +
      '<div style="position:relative;flex:1 1 auto;min-height:0">' +
      (newer ? '<button type="button" onclick="APP.openInspectionPhoto(\'' + hiveId + "','" + newer.id + '\')" style="position:absolute;left:4px;top:50%;transform:translateY(-50%);z-index:10;width:40px;height:56px;border-radius:12px;background:rgba(0,0,0,.35);font-weight:900;font-size:24px">‹</button>' : "") +
      (older ? '<button type="button" onclick="APP.openInspectionPhoto(\'' + hiveId + "','" + older.id + '\')" style="position:absolute;right:4px;top:50%;transform:translateY(-50%);z-index:10;width:40px;height:56px;border-radius:12px;background:rgba(0,0,0,.35);font-weight:900;font-size:24px">›</button>' : "") +
      '<div id="photoStage" style="position:absolute;inset:0;overflow:hidden;touch-action:none;background:#000">' +
      '<img id="photoZoom" src="' + (photo.dataUrl || "") + '" alt="" draggable="false" style="position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;touch-action:none;user-select:none;-webkit-user-drag:none" />' +
      "</div>" +
      '<div style="position:absolute;bottom:12px;left:50%;transform:translateX(-50%);z-index:12;display:flex;gap:8px">' +
      '<button type="button" id="photoZoomOut" style="width:46px;height:46px;border-radius:999px;background:rgba(255,255,255,.18);font-size:28px;font-weight:900">−</button>' +
      '<button type="button" id="photoZoomIn" style="width:46px;height:46px;border-radius:999px;background:rgba(255,255,255,.18);font-size:28px;font-weight:900">+</button>' +
      "</div></div></div>";
    modal.classList.remove("hidden");
    const goNewer = newer ? newer.id : "";
    const goOlder = older ? older.id : "";
    setTimeout(function () {
      const stage = document.getElementById("photoStage");
      const image = document.getElementById("photoZoom");
      if (!stage || !image) return;
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      let base = 1;
      let scale = 1;
      let x = 0;
      let y = 0;
      const pointers = new Map();
      let startDist = 0;
      let startScale = 1;
      let originX = 0;
      let originY = 0;
      let panX = 0;
      let panY = 0;
      let lastTap = 0;
      let moved = false;
      const paint = function () {
        const sw = stage.clientWidth;
        const sh = stage.clientHeight;
        const width = (image.naturalWidth || 1) * base * scale;
        const height = (image.naturalHeight || 1) * base * scale;
        if (width <= sw) x = (sw - width) / 2;
        else x = Math.min(0, Math.max(sw - width, x));
        if (height <= sh) y = (sh - height) / 2;
        else y = Math.min(0, Math.max(sh - height, y));
        image.style.transform = "translate(" + x + "px," + y + "px) scale(" + (base * scale) + ")";
      };
      const zoomAt = function (next, cx, cy) {
        next = Math.min(6, Math.max(1, next));
        const ratio = next / scale;
        x = cx - (cx - x) * ratio;
        y = cy - (cy - y) * ratio;
        scale = next;
        paint();
      };
      const fit = function () {
        const sw = stage.clientWidth || 1;
        const sh = stage.clientHeight || 1;
        const iw = image.naturalWidth || sw;
        const ih = image.naturalHeight || sh;
        image.style.width = iw + "px";
        image.style.height = ih + "px";
        base = Math.min(sw / iw, sh / ih);
        scale = 1;
        x = 0;
        y = 0;
        paint();
      };
      if (image.complete && image.naturalWidth) fit();
      else image.addEventListener("load", fit);
      stage.addEventListener("pointerdown", function (event) {
        event.preventDefault();
        try { stage.setPointerCapture(event.pointerId); } catch (error) { /* يبقى السحب على الصورة */ }
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        moved = false;
        if (pointers.size === 1) {
          panX = event.clientX;
          panY = event.clientY;
          originX = x;
          originY = y;
        }
        if (pointers.size === 2) {
          const pair = Array.from(pointers.values());
          startDist = Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y) || 1;
          startScale = scale;
        }
      }, { passive: false });
      stage.addEventListener("pointermove", function (event) {
        if (!pointers.has(event.pointerId)) return;
        event.preventDefault();
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.size >= 2) {
          const pair = Array.from(pointers.values());
          const dist = Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y) || 1;
          const rect = stage.getBoundingClientRect();
          zoomAt(startScale * (dist / startDist), ((pair[0].x + pair[1].x) / 2) - rect.left, ((pair[0].y + pair[1].y) / 2) - rect.top);
          moved = true;
        } else if (scale > 1.02) {
          const dx = event.clientX - panX;
          const dy = event.clientY - panY;
          if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
          x = originX + dx;
          y = originY + dy;
          paint();
        }
      }, { passive: false });
      const finish = function (event) {
        const start = pointers.get(event.pointerId);
        pointers.delete(event.pointerId);
        if (!start || pointers.size) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && !moved) {
          const now = Date.now();
          if (now - lastTap < 280) {
            const rect = stage.getBoundingClientRect();
            if (scale > 1.05) zoomAt(1, rect.width / 2, rect.height / 2);
            else zoomAt(2.6, event.clientX - rect.left, event.clientY - rect.top);
            lastTap = 0;
          } else lastTap = now;
          return;
        }
        if (scale > 1.02) return;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          const target = dx < 0 ? goOlder : goNewer;
          if (target) APP.openInspectionPhoto(hiveId, target);
        }
      };
      stage.addEventListener("pointerup", finish);
      stage.addEventListener("pointercancel", finish);
      stage.addEventListener("wheel", function (event) {
        event.preventDefault();
        const rect = stage.getBoundingClientRect();
        zoomAt(scale * (event.deltaY < 0 ? 1.16 : 0.86), event.clientX - rect.left, event.clientY - rect.top);
      }, { passive: false });
      const bigger = document.getElementById("photoZoomIn");
      const smaller = document.getElementById("photoZoomOut");
      if (bigger) bigger.addEventListener("click", function (event) {
        event.stopPropagation();
        zoomAt(scale * 1.35, stage.clientWidth / 2, stage.clientHeight / 2);
      });
      if (smaller) smaller.addEventListener("click", function (event) {
        event.stopPropagation();
        zoomAt(scale / 1.35, stage.clientWidth / 2, stage.clientHeight / 2);
      });
    }, 0);
  };

  function hideMarked(html) {
    return String(html || "").replace(/<!--view:([a-z0-9_]+)-->[\s\S]*?<!--\/view:\1-->/g, (block, name) => {
      if (typeof APP.canSee === "function" && APP.canSee("view_" + name)) return block;
      return "";
    });
  }

  ["renderHomeTab", "renderHivesTab", "renderTasksTab", "renderMessagesTab", "renderHiveDetailView"].forEach((name) => {
    const original = APP[name];
    if (typeof original !== "function") return;
    APP[name] = function () {
      return hideMarked(original.apply(this, arguments));
    };
  });

  APP.renderDailyFollow = function () {
    const span = this.followSpan || "today";
    const seen = this.followSeen === "missed" ? "missed" : "done";
    const days = Math.max(1, Number(this.followDays) || 90);
    const end = new Date().toISOString().slice(0, 10);
    const startDate = new Date();
    if (span === "week") startDate.setDate(startDate.getDate() - 6);
    else if (span === "month") startDate.setDate(1);
    else if (span === "half") startDate.setDate(startDate.getDate() - 182);
    else if (span === "custom") startDate.setDate(startDate.getDate() - (days - 1));
    const start = span === "today" ? end : startDate.toISOString().slice(0, 10);
    const long = span === "month" || span === "half" || span === "custom";
    const rows = this.getAccessibleHives().map((hive) => {
      const hits = (hive.inspections || []).filter((item) => item.date && item.date >= start && item.date <= end);
      const latest = hits.slice().sort((a, b) => (String(b.date || "") + " " + String(b.time || "")).localeCompare(String(a.date || "") + " " + String(a.time || "")))[0];
      return { hive, hits, latest };
    }).filter((row) => (seen === "missed" ? row.hits.length === 0 : row.hits.length > 0));
    rows.sort((a, b) => {
      if (seen === "done") return (String((b.latest || {}).date || "") + " " + String((b.latest || {}).time || "")).localeCompare(String((a.latest || {}).date || "") + " " + String((a.latest || {}).time || ""));
      return String(a.hive.code || "").localeCompare(String(b.hive.code || ""), "ar");
    });
    const chip = (id, label) => '<button type="button" onclick="APP.followSpan=\'' + id + '\'; APP.render()" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold shrink-0 ' + (span === id ? "bg-emerald-800 text-white" : "bg-white border") + '">' + label + "</button>";
    const mode = (id, label) => '<button type="button" onclick="APP.followSeen=\'' + id + '\'; APP.render()" class="flex-1 py-2 rounded-xl text-xs font-extrabold ' + (seen === id ? "bg-slate-900 text-white" : "bg-white border") + '">' + label + "</button>";
    const cards = rows.map((row) => '<button type="button" onclick="APP.pushView({name:\'hive_detail\',hiveId:\'' + row.hive.id + '\'})" class="rounded-2xl border bg-white py-3 px-1 text-center shadow-sm"><div class="font-black text-base">' + esc(row.hive.code) + "</div>" + (long ? '<div class="text-[10px] font-bold text-emerald-800">' + row.hits.length + " فحص</div>" : "") + "</button>").join("");
    return '<div class="space-y-3 animate-fade-in"><div class="flex items-center gap-2"><button type="button" onclick="APP.triggerBack()" class="px-3 h-9 rounded-full bg-white border text-xs font-extrabold shrink-0">خروج</button><div><h2 class="font-black text-lg">المتابعة اليومية</h2><p class="text-[11px] text-slate-500">' + rows.length + " خلية • من " + esc(start) + "</p></div></div>" +
      '<div class="flex gap-1.5 overflow-x-auto">' + chip("today", "اليوم") + chip("week", "الأسبوع") + chip("month", "الشهر") + chip("half", "6 أشهر") + chip("custom", "مدة") + "</div>" +
      (span === "custom" ? '<label class="block text-[11px] font-bold">عدد الأيام<input type="number" min="1" value="' + days + '" onchange="APP.followDays=Math.max(1, Number(this.value)||90); APP.render()" class="mt-1 w-full border rounded-xl p-2 text-sm font-black" /></label>' : "") +
      '<div class="flex gap-2">' + mode("done", "فُحصت") + mode("missed", "لم تُفحص") + "</div>" +
      (cards ? '<div class="grid grid-cols-3 gap-2">' + cards + "</div>" : '<p class="text-xs text-slate-500">لا خلايا في هذا الاختيار.</p>') + "</div>";
  };
})();
