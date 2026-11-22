/* قوالب معتمدة يدوياً، ورسائل/مهام لعدة عمال وخلايا */
(function () {
  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
      if (char === "&") return "&" + "amp;";
      if (char === "<") return "&" + "lt;";
      if (char === ">") return "&" + "gt;";
      if (char === '"') return "&" + "quot;";
      return "&" + "#39;";
    });
  }

  function approvedTemplates(kind) {
    const list = kind === "task" ? APP.state.taskTemplates : APP.state.messageTemplates;
    return (list || []).filter((item) => item.approved);
  }

  APP.applyApprovedTemplate = function (kind, selectId, fieldId) {
    const id = document.getElementById(selectId)?.value;
    if (!id) return;
    const template = approvedTemplates(kind).find((item) => item.id === id);
    if (!template) return;
    const lang = APP.state.lang || "ar";
    const text = String(template[lang] || "").trim();
    if (!text) {
      APP.toast("⚠️ لا يوجد نص لهذا القالب باللغة الحالية. اكتب الترجمة يدوياً ثم اعتمده.");
      return;
    }
    const field = document.getElementById(fieldId);
    if (field) {
      field.value = text;
      NAV_GUARD.markDirty();
    }
  };

  function templateOptions(kind) {
    const options = approvedTemplates(kind)
      .map((item) => '<option value="' + esc(item.id) + '">' + esc(item.name) + "</option>")
      .join("");
    if (!options) return "";
    const selectId = kind === "task" ? "taskTemplateId" : "msgTemplateId";
    const fieldId = kind === "task" ? "taskTitle" : "msgText";
    return (
      '<label class="block text-[11px] font-bold text-slate-600">قالب معتمد (' +
      (APP.state.lang || "ar") +
      ")</label>" +
      '<select id="' + selectId + '" onchange="APP.applyApprovedTemplate(\'' + kind + "','" + selectId + "','" + fieldId + '\')" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">' +
      '<option value="">بدون قالب</option>' + options + "</select>"
    );
  }

  const originalOpenMessage = APP.openNewMessageModal;
  APP.openNewMessageModal = function (defaultType) {
    originalOpenMessage.call(this, defaultType);
    const form = document.querySelector("#modalContainer [data-guard-form]");
    if (!form) return;
    const workers = this.state.users.filter((user) => user.role !== "admin");
    const hives = this.getAccessibleHives();
    const extra = document.createElement("div");
    extra.className = "space-y-2";
    extra.innerHTML =
      templateOptions("message") +
      '<div><div class="text-[11px] font-bold text-slate-700 mb-1">المستلمون (يمكن اختيار أكثر من عامل)</div>' +
      '<div class="grid grid-cols-1 gap-1 max-h-28 overflow-y-auto">' +
      workers
        .map(
          (user) =>
            '<label class="flex items-center gap-2 text-xs font-bold border border-slate-200 rounded-lg p-2"><input type="checkbox" name="msgRecipientCb" value="' +
            esc(user.id) +
            '" data-name="' +
            esc(user.name) +
            '" class="accent-emerald-700" /><span>' +
            esc(user.name) +
            "</span></label>",
        )
        .join("") +
      "</div></div>" +
      '<div><div class="text-[11px] font-bold text-slate-700 mb-1">الخلايا المرتبطة</div>' +
      '<div class="grid grid-cols-3 gap-1 max-h-28 overflow-y-auto">' +
      hives
        .map(
          (hive) =>
            '<label class="flex items-center gap-1 text-[11px] font-bold border border-slate-200 rounded-lg p-1.5"><input type="checkbox" name="msgHiveCb" value="' +
            esc(hive.id) +
            '" class="accent-emerald-700" /><span>' +
            esc(hive.code) +
            "</span></label>",
        )
        .join("") +
      "</div></div>";
    const anchor = form.querySelector("textarea");
    if (anchor) form.insertBefore(extra, anchor);
  };

  const originalSaveMessage = APP.saveNewMessageCard;
  APP.saveNewMessageCard = function () {
    const recipients = Array.from(document.querySelectorAll('input[name="msgRecipientCb"]:checked'));
    const hiveIds = Array.from(document.querySelectorAll('input[name="msgHiveCb"]:checked')).map((box) => box.value);
    const templateId = document.getElementById("msgTemplateId")?.value || "";
    const list = this.state.messages;
    const originalUnshift = list.unshift.bind(list);
    list.unshift = function (message) {
      if (recipients.length) {
        message.toIds = recipients.map((box) => box.value);
        message.to = recipients.map((box) => box.dataset.name).join("، ");
      }
      if (hiveIds.length) message.hiveIds = hiveIds;
      if (templateId) message.templateId = templateId;
      list.unshift = originalUnshift;
      return originalUnshift(message);
    };
    const ok = originalSaveMessage.call(this);
    list.unshift = originalUnshift;
    return ok;
  };

  const originalCard = APP.renderMessageCard;
  APP.renderMessageCard = function (message) {
    let html = originalCard.call(this, message);
    if (!message.hiveIds || !message.hiveIds.length) return html;
    const codes = message.hiveIds
      .map((id) => this.state.hives.find((hive) => hive.id === id)?.code || id)
      .join("، ");
    return html.replace(
      '<div class="pt-2 border-t border-slate-200/70',
      '<div class="text-[11px] font-bold text-teal-800">الخلايا: ' + esc(codes) + '</div><div class="pt-2 border-t border-slate-200/70',
    );
  };

  const originalOpenTask = APP.openCreateTaskModal;
  APP.openCreateTaskModal = function () {
    originalOpenTask.call(this);
    const form = document.querySelector("#modalContainer [data-guard-form]");
    if (!form) return;
    const workers = this.state.users.filter((user) => user.role !== "admin");
    const extra = document.createElement("div");
    extra.className = "space-y-2";
    extra.innerHTML =
      templateOptions("task") +
      '<div><div class="text-[11px] font-bold text-slate-700 mb-1">العمال المكلّفون (المتابعة تبقى على الخلايا)</div>' +
      '<div class="grid grid-cols-1 gap-1">' +
      workers
        .map(
          (user) =>
            '<label class="flex items-center gap-2 text-xs font-bold border border-slate-200 rounded-lg p-2"><input type="checkbox" name="taskWorkerCb" value="' +
            esc(user.id) +
            '" data-name="' +
            esc(user.name) +
            '" class="accent-emerald-700" /><span>' +
            esc(user.name) +
            "</span></label>",
        )
        .join("") +
      "</div></div>";
    const title = document.getElementById("taskTitle");
    if (title) form.insertBefore(extra, title);
  };

  const originalSaveTask = APP.saveNewTask;
  APP.saveNewTask = function () {
    const workers = Array.from(document.querySelectorAll('input[name="taskWorkerCb"]:checked'));
    const templateId = document.getElementById("taskTemplateId")?.value || "";
    const list = this.state.tasks;
    const originalUnshift = list.unshift.bind(list);
    list.unshift = function (task) {
      if (workers.length) {
        task.assignedToIds = workers.map((box) => box.value);
        task.assignedTo = workers[0].value;
        task.assigneeNames = workers.map((box) => box.dataset.name);
      }
      if (templateId) task.templateId = templateId;
      list.unshift = originalUnshift;
      return originalUnshift(task);
    };
    const ok = originalSaveTask.call(this);
    list.unshift = originalUnshift;
    return ok;
  };

  const originalTasks = APP.renderTasksTab;
  APP.renderTasksTab = function () {
    let html = originalTasks.call(this);
    (this.state.tasks || []).forEach((task) => {
      const ids = Array.isArray(task.assignedToIds) && task.assignedToIds.length ? task.assignedToIds : [task.assignedTo];
      if (ids.length < 2 && !task.assigneeNames) return;
      const names = (task.assigneeNames && task.assigneeNames.length
        ? task.assigneeNames
        : ids.map((id) => this.state.users.find((user) => user.id === id)?.name || id)
      ).join("، ");
      const single = this.state.users.find((user) => user.id === task.assignedTo)?.name || "غير محدد";
      html = html.replace(
        "المكلّف: <b>" + single + "</b> • الموعد: " + task.dueDate,
        "المكلّفون: <b>" + esc(names) + "</b> • الموعد: " + task.dueDate,
      );
    });
    return html;
  };

  function renderTemplateRows(kind) {
    const list = kind === "task" ? APP.state.taskTemplates : APP.state.messageTemplates;
    if (!list.length) return '<p class="text-[11px] text-slate-400">لا توجد قوالب بعد.</p>';
    return list
      .map(
        (item) =>
          '<div class="p-2 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">' +
          '<div class="min-w-0"><div class="text-xs font-extrabold truncate">' +
          esc(item.name) +
          "</div><div class=\"text-[10px] text-slate-500\">" +
          (item.approved ? "معتمد" : "بانتظار الاعتماد اليدوي") +
          "</div></div>" +
          (item.approved
            ? '<span class="text-[10px] font-bold text-emerald-700">جاهز</span>'
            : '<button type="button" onclick="APP.approveTemplate(\'' + kind + "','" + item.id + '\')" class="px-2 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold">اعتماد</button>') +
          "</div>",
      )
      .join("");
  }

  APP.approveTemplate = function (kind, id) {
    if (!this.isAdmin()) return;
    const list = kind === "task" ? this.state.taskTemplates : this.state.messageTemplates;
    const item = (list || []).find((template) => template.id === id);
    if (!item) return;
    if (!String(item.ar).trim() || !String(item.en).trim() || !String(item.am).trim()) {
      this.toast("⚠️ اكتب النص بالعربية والإنجليزية والأمهرية قبل الاعتماد");
      return;
    }
    item.approved = true;
    this.saveState();
    this.render();
    this.toast("✅ تم اعتماد القالب يدوياً");
  };

  APP.openTemplateEditor = function (kind) {
    if (!this.isAdmin()) return;
    const modal = document.getElementById("modalContainer");
    NAV_GUARD.watchForm(kind === "task" ? "قالب مهمة" : "قالب رسالة", () => APP.saveTemplateDraft(kind));
    NAV_GUARD.pushHistoryState("modal_template");
    modal.innerHTML =
      '<div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-2 animate-fade-in">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-base">' +
      (kind === "task" ? "قالب مهمة جديد" : "قالب رسالة جديد") +
      '</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<p class="text-[11px] text-slate-500">اكتب الترجمات الثلاث بنفسك. الحفظ لا يترجم ولا يعتمد القالب تلقائياً.</p>' +
      '<input id="tplName" type="text" placeholder="اسم القالب" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />' +
      '<textarea id="tplAr" rows="2" placeholder="النص العربي" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs"></textarea>' +
      '<textarea id="tplEn" rows="2" placeholder="English text" dir="ltr" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs"></textarea>' +
      '<textarea id="tplAm" rows="2" placeholder="የአማርኛ ጽሑፍ" dir="ltr" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs"></textarea>' +
      '<button type="button" onclick="APP.saveTemplateDraft(\'' + kind + '\')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">حفظ المسودة</button></div>';
    modal.classList.remove("hidden");
  };

  APP.saveTemplateDraft = function (kind) {
    const name = (document.getElementById("tplName")?.value || "").trim();
    const ar = (document.getElementById("tplAr")?.value || "").trim();
    const en = (document.getElementById("tplEn")?.value || "").trim();
    const am = (document.getElementById("tplAm")?.value || "").trim();
    if (!name || !ar || !en || !am) {
      this.toast("⚠️ الاسم والنصوص الثلاث مطلوبة قبل حفظ المسودة");
      return false;
    }
    const draft = { id: "tpl_" + Date.now(), name, ar, en, am, approved: false };
    if (kind === "task") this.state.taskTemplates.unshift(draft);
    else this.state.messageTemplates.unshift(draft);
    if (!this.saveState()) return false;
    this.forceCloseModal();
    this.render();
    this.toast("تم حفظ المسودة. اعتمدها يدوياً قبل استخدامها.");
    return true;
  };

  const originalSettings = APP.renderSettingsTab;
  APP.renderSettingsTab = function () {
    const html = originalSettings.call(this);
    if (!this.isAdmin()) return html;
    const card =
      '<div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">' +
      '<h3 class="font-extrabold text-sm text-slate-900">قوالب الرسائل والمهام</h3>' +
      '<p class="text-[11px] text-slate-500">كل قالب يُكتب بالعربية والإنجليزية والأمهرية ثم يُعتمد يدوياً. النصوص الحرة لا تُترجم آلياً.</p>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<button type="button" onclick="APP.openTemplateEditor(\'message\')" class="py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-extrabold">+ قالب رسالة</button>' +
      '<button type="button" onclick="APP.openTemplateEditor(\'task\')" class="py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-extrabold">+ قالب مهمة</button></div>' +
      '<div class="space-y-1"><div class="text-[11px] font-bold text-slate-600">الرسائل</div>' +
      renderTemplateRows("message") +
      '</div><div class="space-y-1"><div class="text-[11px] font-bold text-slate-600">المهام</div>' +
      renderTemplateRows("task") +
      "</div></div>";
    return html.replace('<div class="space-y-4 animate-fade-in">', '<div class="space-y-4 animate-fade-in">' + card);
  };
})();
