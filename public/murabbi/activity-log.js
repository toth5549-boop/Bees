/* سجل العمليات: إنشاء، تعديل، وحذف الفحص والمصروف والسداد والرسالة والمهمة */
(function () {
  if (!window.APP) return;

  const LABELS = {
    inspection: "فحص",
    expense: "مصروف",
    payment: "سداد",
    message: "رسالة",
    task: "مهمة",
  };

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&" + "amp;")
      .replace(/</g, "&" + "lt;")
      .replace(/>/g, "&" + "gt;")
      .replace(/"/g, "&" + "quot;");
  }

  function actor() {
    const user = APP.getCurrentUser ? APP.getCurrentUser() : null;
    return user || { id: "", name: "غير معروف", role: "" };
  }

  function when(value) {
    const date = new Date(value || Date.now());
    if (Number.isNaN(date.getTime())) return String(value || "");
    return date.toLocaleString("en-GB", { hour12: false });
  }

  function claim(record, name) {
    if (!record || record.createdById || !name) return;
    const match = (APP.state.users || []).find((user) => user.name === name);
    if (!match) return;
    record.createdById = match.id;
    record.createdByName = match.name;
  }

  APP.ownsRecord = function (record) {
    if (!record) return false;
    claim(record, record.by || record.from || record.createdByName);
    const user = actor();
    return Boolean(record.createdById && record.createdById === user.id);
  };

  APP.canEditRecord = function (record) {
    if (!record) return false;
    if (this.isAdmin && this.isAdmin()) return true;
    return this.ownsRecord(record);
  };

  APP.canDeleteRecord = function (record) {
    return Boolean(record && this.isAdmin && this.isAdmin());
  };

  APP.logActivity = function (entry) {
    this.state.activity = Array.isArray(this.state.activity) ? this.state.activity : [];
    const who = actor();
    this.state.activity.unshift({
      id: "log_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      at: new Date().toISOString(),
      byId: who.id,
      byName: who.name,
      action: entry.action,
      kind: entry.kind,
      targetId: entry.targetId || "",
      summary: entry.summary || "",
      detail: entry.detail || "",
    });
    if (this.state.activity.length > 500) this.state.activity.length = 500;
  };

  function stampNew(record) {
    if (!record || record.createdById) return;
    const who = actor();
    record.createdById = who.id;
    record.createdByName = who.name;
    record.createdAt = new Date().toISOString();
    record.revisions = [];
  }

  function noteRevision(record, detail) {
    const who = actor();
    record.revisions = Array.isArray(record.revisions) ? record.revisions : [];
    record.revisions.unshift({ at: new Date().toISOString(), byId: who.id, byName: who.name, detail });
    record.updatedAt = new Date().toISOString();
  }

  function locate(kind, id, hiveId) {
    const state = APP.state;
    if (kind === "inspection" || kind === "photo" || kind === "transfer") {
      const hives = hiveId ? (state.hives || []).filter((hive) => hive.id === hiveId) : state.hives || [];
      const bucket = kind === "inspection" ? "inspections" : kind === "photo" ? "photos" : "transfers";
      for (const hive of hives) {
        const record = (hive[bucket] || []).find((item) => item.id === id || (kind === "photo" && item.mediaId === id));
        if (record) return { record, hive };
      }
      return {};
    }
    const list = kind === "expense" ? state.expenses : kind === "payment" ? state.payments : kind === "message" ? state.messages : kind === "notice" ? state.notices : state.tasks;
    return { record: (list || []).find((item) => item.id === id) };
  }

  function summaryOf(kind, record, hive) {
    if (!record) return LABELS[kind] || kind;
    if (kind === "inspection") return "فحص " + ((hive && hive.code) || record.hiveCode || "") + " • " + (record.date || "");
    if (kind === "expense") return record.title + " • " + record.amount;
    if (kind === "payment") return "سداد " + record.partnerCode + " • " + record.amount;
    if (kind === "message") return (record.text || "رسالة").slice(0, 80);
    return record.title || "مهمة";
  }

  function rememberCreate(kind, record, hive) {
    stampNew(record);
    if (hive) record.hiveCode = hive.code;
    APP.logActivity({ action: "create", kind, targetId: record.id, summary: summaryOf(kind, record, hive) });
  }

  function wrapCreate(name, read) {
    const original = APP[name];
    if (typeof original !== "function") return;
    APP[name] = async function () {
      const result = await original.apply(this, arguments);
      if (result === false) return result;
      const found = read(this, arguments);
      if (found && found.record && !found.record.createdAt) {
        rememberCreate(found.kind, found.record, found.hive);
        this.saveState();
      }
      return result;
    };
  }

  wrapCreate("saveInspectionForm", (app, args) => {
    const hive = app.state.hives.find((item) => item.id === args[0]);
    const record = hive && hive.inspections && hive.inspections[0];
    return record ? { kind: "inspection", record, hive } : null;
  });
  wrapCreate("saveNewExpense", (app) => {
    const record = app.state.expenses && app.state.expenses[0];
    return record ? { kind: "expense", record } : null;
  });
  wrapCreate("saveNewPayment", (app) => {
    const record = app.state.payments && app.state.payments[0];
    return record ? { kind: "payment", record } : null;
  });
  wrapCreate("saveNewMessageCard", (app) => {
    const record = app.state.messages && app.state.messages[0];
    return record ? { kind: "message", record } : null;
  });
  wrapCreate("saveNewTask", (app) => {
    const record = app.state.tasks && app.state.tasks[0];
    return record ? { kind: "task", record } : null;
  });

  function buttons(kind, id, hiveId, record) {
    if (!APP.canEditRecord(record) && !APP.canDeleteRecord(record)) return "";
    const hive = hiveId ? "'" + hiveId + "'" : "''";
    let html = '<div class="flex gap-1.5 pt-1">';
    if (APP.canEditRecord(record)) {
      if (kind === "inspection" && hiveId) {
        html += '<button type="button" onclick="APP.openInspectionEditor(\'' + hiveId + "','" + id + '\')" class="px-2 py-1 rounded-lg bg-sky-50 text-sky-900 text-[10px] font-extrabold">تعديل</button>';
      } else {
        html += '<button type="button" onclick="APP.openReviseModal(\'' + kind + "','" + id + "'," + hive + ')" class="px-2 py-1 rounded-lg bg-sky-50 text-sky-900 text-[10px] font-extrabold">تعديل</button>';
      }
    }
    return html + "</div>";
  }

  function decorate(html) {
    return String(html || "").replace(/<!--act:([a-z]+):([^:]+):([^>]*)-->/g, (all, kind, id, hiveId) => {
      const found = locate(kind, id, hiveId);
      if (!found.record) return "";
      return buttons(kind, id, hiveId, found.record);
    });
  }

  ["renderHiveDetailView", "renderTasksTab", "renderMessageCard", "renderExpensesListSubTab", "renderPaymentsSubTab"].forEach((name) => {
    const original = APP[name];
    if (typeof original !== "function") return;
    APP[name] = function () {
      return decorate(original.apply(this, arguments));
    };
  });

  function field(label, id, value, type) {
    return (
      '<label class="block text-[11px] font-bold text-slate-500">' +
      esc(label) +
      '</label><input id="' +
      id +
      '" type="' +
      (type || "text") +
      '" value="' +
      esc(value) +
      '" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold mb-2" />'
    );
  }

  APP.openReviseModal = function (kind, id, hiveId) {
    const found = locate(kind, id, hiveId);
    const record = found.record;
    if (!record || !this.canEditRecord(record)) {
      this.toast("لا يمكنك تعديل هذا الإدخال");
      return;
    }
    if (kind === "inspection" && hiveId && typeof APP.openInspectionEditor === "function") {
      this.forceCloseModal();
      APP.openInspectionEditor(hiveId, id);
      return;
    }
    const modal = document.getElementById("modalContainer");
    let body = "";
    if (kind === "inspection") {
      body =
        field("التاريخ", "revDate", record.date, "date") +
        field("نحل", "revBees", record.framesBees, "number") +
        field("حضنة", "revBrood", record.framesBrood, "number") +
        field("عسل", "revHoney", record.framesHoney, "number") +
        field("حبوب لقاح", "revPollen", record.framesPollen, "number") +
        field("ملاحظة", "revNotes", record.notes || "");
    } else if (kind === "expense") {
      body = field("البيان", "revTitle", record.title) + field("المبلغ", "revAmount", record.amount, "number") + field("ملاحظة", "revNotes", record.notes || "");
    } else if (kind === "payment") {
      body = field("المبلغ", "revAmount", record.amount, "number") + field("طريقة السداد", "revMethod", record.method || "") + field("ملاحظة", "revNotes", record.notes || "");
    } else if (kind === "message") {
      body = field("إلى", "revTo", record.to || "") + '<label class="block text-[11px] font-bold text-slate-500">النص</label><textarea id="revText" class="w-full border rounded-xl p-2.5 text-xs h-28">' + esc(record.text || "") + "</textarea>";
    } else {
      body = field("العنوان", "revTitle", record.title) + field("الموعد", "revDue", record.dueDate, "date") + field("ملاحظة", "revNotes", record.notes || "");
    }
    modal.innerHTML =
      '<div class="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-2 max-h-[90vh] overflow-y-auto">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold">تعديل ' +
      LABELS[kind] +
      '</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<p class="text-[11px] text-slate-500">أدخله ' +
      esc(record.createdByName || record.by || record.from || "غير معروف") +
      "</p>" +
      body +
      '<button type="button" onclick="APP.saveRevision(\'' +
      kind +
      "','" +
      id +
      "','" +
      (hiveId || "") +
      '\')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold">حفظ التعديل</button></div>';
    modal.classList.remove("hidden");
  };

  APP.saveRevision = function (kind, id, hiveId) {
    const found = locate(kind, id, hiveId);
    const record = found.record;
    if (!record || !this.canEditRecord(record)) return;
    const read = (key) => (document.getElementById(key) ? document.getElementById(key).value : "");
    const changes = [];
    const set = (prop, next, label) => {
      const previous = record[prop];
      if (String(previous ?? "") === String(next ?? "")) return;
      changes.push(label + " من «" + (previous ?? "—") + "» إلى «" + next + "»");
      record[prop] = next;
    };
    if (kind === "inspection") {
      set("date", read("revDate"), "التاريخ");
      set("framesBees", Number(read("revBees") || 0), "النحل");
      set("framesBrood", Number(read("revBrood") || 0), "الحضنة");
      set("framesHoney", Number(read("revHoney") || 0), "العسل");
      set("framesPollen", Number(read("revPollen") || 0), "حبوب اللقاح");
      set("notes", read("revNotes").trim(), "الملاحظة");
      if (found.hive && found.hive.inspections[0] === record) {
        found.hive.framesBees = record.framesBees;
        found.hive.framesBrood = record.framesBrood;
        found.hive.framesHoney = record.framesHoney;
        found.hive.framesPollen = record.framesPollen;
        found.hive.notes = record.notes;
      }
    } else if (kind === "expense") {
      set("title", read("revTitle").trim(), "البيان");
      set("amount", Number(read("revAmount") || 0), "المبلغ");
      set("notes", read("revNotes").trim(), "الملاحظة");
    } else if (kind === "payment") {
      set("amount", Number(read("revAmount") || 0), "المبلغ");
      set("method", read("revMethod").trim(), "الطريقة");
      set("notes", read("revNotes").trim(), "الملاحظة");
    } else if (kind === "message") {
      set("to", read("revTo").trim(), "المستلم");
      set("text", read("revText").trim(), "النص");
    } else {
      set("title", read("revTitle").trim(), "العنوان");
      set("dueDate", read("revDue"), "الموعد");
      set("notes", read("revNotes").trim(), "الملاحظة");
    }
    if (!changes.length) {
      this.toast("لا يوجد تغيير");
      return;
    }
    const detail = changes.join("، ");
    noteRevision(record, detail);
    this.logActivity({ action: "edit", kind, targetId: record.id, summary: summaryOf(kind, record, found.hive), detail });
    this.saveState();
    this.forceCloseModal();
    this.render();
    this.toast("حُفظ التعديل في السجل");
  };

  function tombstone(kind, id, hiveId) {
    const settings = APP.state.settings || (APP.state.settings = {});
    const records = Array.isArray(settings.deletedRecords) ? settings.deletedRecords.slice() : [];
    const key = kind === "inspection" || kind === "photo" || kind === "transfer" ? kind + ":" + hiveId + ":" + id : kind + "s:" + id;
    if (key && records.indexOf(key) < 0) records.push(key);
    settings.deletedRecords = records;
  }

  APP.deleteRecord = function (kind, id, hiveId) {
    const found = locate(kind, id, hiveId);
    const ownInspection = kind === "inspection" && found.record && this.ownsRecord(found.record);
    if (!found.record || !(this.isAdmin() || ownInspection)) {
      this.toast(kind === "inspection" ? "إلغاء الفحص للمدير أو لمن سجّله" : "الحذف للمدير فقط");
      return;
    }
    const label = kind === "inspection" ? "إلغاء هذا الفحص؟ لن يعود في السجل على الجوالات الأخرى." : "حذف هذا الإدخال؟ لن يعود على الجوالات الأخرى.";
    if (!window.confirm(label)) return;
    const summary = summaryOf(kind, found.record, found.hive);
    tombstone(kind, id, hiveId || (found.hive && found.hive.id) || "");
    if (kind === "inspection" && found.hive) {
      const wasLatest = found.hive.inspections[0] && found.hive.inspections[0].id === id;
      found.hive.inspections = found.hive.inspections.filter((item) => item.id !== id);
      if (wasLatest && found.hive.inspections[0]) {
        const next = found.hive.inspections[0];
        ["framesBees", "framesBrood", "framesHoney", "framesPollen", "notes", "score"].forEach((key) => {
          if (next[key] != null && next[key] !== "") found.hive[key] = next[key];
        });
      }
    } else if (kind === "photo" && found.hive) {
      found.hive.photos = (found.hive.photos || []).filter((item) => item.id !== id && item.mediaId !== id);
    } else if (kind === "transfer" && found.hive) {
      found.hive.transfers = (found.hive.transfers || []).filter((item) => item.id !== id);
    } else if (kind === "expense") {
      this.state.expenses = this.state.expenses.filter((item) => item.id !== id);
    } else if (kind === "payment") {
      this.state.payments = this.state.payments.filter((item) => item.id !== id);
    } else if (kind === "message") {
      this.state.messages = this.state.messages.filter((item) => item.id !== id);
    } else if (kind === "notice") {
      this.state.notices = (this.state.notices || []).filter((item) => item.id !== id);
    } else {
      this.state.tasks = (this.state.tasks || []).filter((item) => item.id !== id);
      this.state.notices = (this.state.notices || []).filter((item) => item.taskId !== id);
    }
    this.logActivity({ action: "delete", kind, targetId: id, summary, detail: "حُذف السجل" });
    this.saveState();
    this.render();
    this.toast(kind === "inspection" ? "أُلغي الفحص" : "حُذف الإدخال");
  };

  APP.activityFilter = APP.activityFilter || "all";

  APP.renderActivityPage = function () {
    const actions = { create: "إضافة", edit: "تعديل", delete: "حذف" };
    const filter = this.activityFilter || "all";
    const rows = (this.state.activity || []).filter((item) => filter === "all" || item.kind === filter);
    const chip = (id, label) =>
      '<button type="button" onclick="APP.activityFilter=\'' +
      id +
      '\'; APP.render()" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border ' +
      (filter === id ? "bg-emerald-800 text-white border-emerald-800" : "bg-white") +
      '">' +
      label +
      "</button>";
    const cards = rows.length
      ? rows
          .map((item) => {
            return (
              '<article class="bg-white rounded-2xl border border-slate-200 p-3 space-y-1">' +
              '<div class="flex items-center justify-between gap-2"><b class="text-sm">' +
              esc(actions[item.action] || item.action) +
              " " +
              esc(LABELS[item.kind] || item.kind) +
              '</b><span class="text-[10px] text-slate-400" dir="ltr">' +
              esc(when(item.at)) +
              "</span></div>" +
              '<div class="text-[11px] text-slate-700">' +
              esc(item.summary) +
              "</div>" +
              (item.detail ? '<div class="text-[11px] text-sky-900 bg-sky-50 rounded-lg p-2">التعديل: ' + esc(item.detail) + "</div>" : "") +
              '<div class="text-[10px] font-bold text-slate-500">بواسطة: ' +
              esc(item.byName || "غير معروف") +
              "</div></article>"
            );
          })
          .join("")
      : '<p class="text-xs text-slate-500 bg-white rounded-2xl border p-4">لا توجد عمليات بعد. تظهر هنا الإضافات والتعديلات والحذف القادمة.</p>';
    return (
      '<div class="space-y-3 animate-fade-in"><div class="flex items-center gap-2"><button type="button" onclick="APP.closeSettingsPage()" class="w-9 h-9 rounded-full bg-white border font-bold">→</button><div><h2 class="font-black text-lg">سجل العمليات</h2><p class="text-[11px] text-slate-500">كل إضافة أو تعديل أو حذف، مع الاسم والوقت</p></div></div>' +
      '<div class="flex gap-1.5 overflow-x-auto">' +
      chip("all", "الكل") +
      chip("inspection", "الفحوصات") +
      chip("expense", "المصروفات") +
      chip("payment", "السداد") +
      chip("message", "الرسائل") +
      chip("task", "المهام") +
      "</div>" +
      cards +
      "</div>"
    );
  };

  APP.renderHomeWork = function () {
    if (this.canSee && !this.canSee("view_home_notices")) return "";
    const userId = this.state.currentUserId;
    const tasks = (this.state.tasks || []).filter((task) => {
      const ids = Array.isArray(task.assignedToIds) && task.assignedToIds.length ? task.assignedToIds : [task.assignedTo];
      return this.isAdmin() || ids.includes(userId);
    }).slice(0, 4);
    const notices = (this.state.notices || []).filter((notice) => (notice.userIds || []).includes(userId)).slice(0, 6);
    const unread = (this.state.notices || []).filter((notice) => (notice.userIds || []).includes(userId) && !(notice.read && notice.read[userId])).length;
    const tones = { task: "مهمة", late: "متأخر", message: "رسالة", inspect: "فحص", weak: "ضعيفة", care: "علاج" };
    const taskCards = tasks.map((task) => {
      const waiting = this.taskWaitingLabel(task);
      const ticks = this.taskReceiptBits(task)
        .map((bit) => '<span class="' + bit.cls + ' font-black" dir="ltr" title="' + bit.title + '">' + bit.marks + "</span>")
        .join(" ");
      return (
        '<button type="button" onclick="APP.markTaskRead(\'' + task.id + '\')" class="w-full text-right bg-white rounded-2xl border border-slate-200 p-3 space-y-1">' +
        '<div class="flex items-center justify-between gap-2"><b class="text-sm text-slate-900">' + esc(task.title || "مهمة") + "</b>" +
        '<span class="text-[11px] font-extrabold ' + (waiting === "اكتملت" || waiting === "نُفذت" ? "text-emerald-700" : "text-amber-800") + '">' + waiting + "</span></div>" +
        '<div class="text-[11px] text-slate-500">اضغط للمهمة والاطلاع ' + ticks + "</div></button>"
      );
    }).join("");
    const noticeCards = notices.map((notice) => {
      const taskOpen = notice.tone === "task" || notice.tone === "late" || notice.go === "task";
      const seen = !taskOpen && notice.read && notice.read[userId];
      return (
        '<button type="button" onclick="APP.openWorkNotice(\'' + notice.id + '\')" class="w-full text-right rounded-xl border px-3 py-2 ' + (seen ? "bg-slate-50 border-slate-200" : "bg-sky-50 border-sky-200") + '">' +
        '<div class="text-xs font-extrabold">' + esc(tones[notice.tone] || (notice.kind === "task" ? "مهمة جديدة" : notice.kind === "smart" ? "تنبيه" : "تكليف جديد")) + "</div>" +
        '<div class="text-[11px] text-slate-600 truncate">' + esc(notice.title) + "</div></button>"
      );
    }).join("");
    return (
      '<!--view:home_notices--><section class="space-y-2">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-sm text-slate-800">المهام والإشعارات' +
      (unread ? ' <span class="inline-flex min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] items-center justify-center">' + unread + "</span>" : "") +
      '</h3><button type="button" onclick="APP.openSmartNotices()" class="text-[11px] font-bold text-emerald-700">كل التنبيهات</button></div>' +
      (noticeCards || '<p class="text-[11px] text-slate-400">لا توجد إشعارات جديدة.</p>') +
      (taskCards || '<p class="text-[11px] text-slate-400">لا توجد مهام ظاهرة.</p>') +
      "</section><!--/view:home_notices-->"
    );
  };

  APP.openWorkNotice = function (id) {
    const notice = (this.state.notices || []).find((item) => item.id === id);
    if (!notice) return;
    const userId = this.state.currentUserId;
    notice.read = notice.read || {};
    notice.read[userId] = new Date().toISOString();
    this.saveState();
    if (typeof this.paintSmartBell === "function") this.paintSmartBell();
    if (notice.go === "follow") {
      this.followSpan = "custom";
      this.followDays = 14;
      this.followSeen = "missed";
      this.pushView({ name: "daily_follow" });
      return;
    }
    if (notice.go === "weak") {
      this.filters = this.filters || {};
      this.filters.status = "active";
      this.filters.light = "weak";
      this.switchTab("hives");
      return;
    }
    if (notice.go === "care") {
      this.toast(notice.title || "راجع سجل الصحة");
      return;
    }
    if (notice.go === "message") {
      this.switchTab("messages");
      return;
    }
    if (notice.taskId) this.markTaskRead(notice.taskId);
    else this.switchTab("messages");
  };

  const originalHome = APP.renderHomeTab;
  if (typeof originalHome === "function") {
    APP.renderHomeTab = function () {
      const html = originalHome.apply(this, arguments);
      const block = this.renderHomeWork();
      if (html.indexOf("<!--slot:notices-->") >= 0) return html.replace("<!--slot:notices-->", block);
      return html + block;
    };
  }

  const originalRender = APP.render;
  APP.render = function () {
    if (typeof this.touchTaskReceipts === "function") this.touchTaskReceipts();
    return originalRender.apply(this, arguments);
  };
})();
