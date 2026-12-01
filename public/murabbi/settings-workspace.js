/* صفحات الإعدادات، قاموس الترجمة، وصلاحيات العامل */
(function () {
  if (!window.APP || !window.MURABBI_I18N) return;

  const I18N = window.MURABBI_I18N;
  const PAGE_DEFS = [
    ["home", "الرئيسية"],
    ["hives", "الخلايا"],
    ["tasks", "المهام"],
    ["messages", "الرسائل"],
    ["expenses", "المصروفات"],
    ["reports", "التقارير"],
    ["settings", "الإعدادات والحساب"],
  ];
  const ACTION_GROUPS = [
    {
      id: "hives",
      title: "الخلايا",
      items: [
        ["hive_open", "فتح الخلية"],
        ["hive_inspect", "تسجيل فحص"],
        ["hive_boost", "دعم وسحب براويز"],
        ["hive_add", "إضافة خلية"],
        ["hive_edit", "تعديل بيانات الخلية"],
        ["hive_delete", "حذف الخلية نهائياً"],
        ["hive_migrate", "ترحيل"],
        ["hive_ocr", "قارئ الكاميرا"],
        ["hive_classify", "تعديل نوع الصندوق"],
        ["queen_ops", "فتح التقسيم والنقل"],
        ["line_split", "خيار التقسيم"],
        ["line_swarm", "خيار التطريد"],
        ["line_brood", "نقل حضنة"],
        ["line_cell", "نقل بيت ملكي"],
        ["line_virgin", "نقل ملكة عذراء"],
        ["line_mated", "نقل ملكة ملقحة"],
        ["hive_honey", "تقييم الملكة"],
        ["queen_mark_add", "إضافة بنود تقييم جديدة"],
      ],
    },
    {
      id: "transfer",
      title: "صفحة النقل",
      items: [
        ["xfer_boost", "دعم الخلية"],
        ["xfer_withdraw", "سحب من الخلية"],
        ["xfer_brood", "نقل حضنة"],
        ["xfer_honey", "نقل عسل"],
        ["xfer_bees", "نقل نحل"],
        ["xfer_comb", "نقل قرص بلدي"],
      ],
    },
    {
      id: "inspect",
      title: "خيارات الفحص",
      items: [
        ["inspect_queen", "حالة الملكة"],
        ["inspect_varroa", "علاج الفاروا"],
        ["inspect_voice", "ملاحظة صوتية"],
        ["inspect_photo", "صور الفحص"],
        ["inspect_notes", "ملاحظات الفحص"],
        ["inspect_edit", "تعديل الفحص"],
        ["inspect_delete", "حذف الفحص"],
        ["inspect_ai", "تقييم الذكاء الاصطناعي"],
        ["inspect_fill", "مليانة أو فارغة"],
        ["inspect_strength", "قوة الطائفة"],
        ["inspect_brood", "صف الحضنة"],
        ["inspect_bees", "تغطية النحل"],
        ["inspect_honey", "صف العسل"],
        ["inspect_pollen", "حبوب اللقاح"],
        ["inspect_precise", "التقييم الدقيق"],
        ["inspect_clock", "اختيار تاريخ ووقت الفحص"],
        ["hive_photo_before", "نوع الصورة وأزرار التصوير قبل الفحص"],
      ],
    },
    {
      id: "tasks",
      title: "المهام",
      items: [
        ["task_create", "إنشاء مهمة"],
        ["task_complete", "تعليم المهمة منجزة"],
        ["task_edit", "تعديل المهمة"],
        ["task_delete", "حذف المهمة"],
      ],
    },
    {
      id: "messages",
      title: "الرسائل",
      items: [
        ["msg_send", "إرسال رسالة"],
        ["msg_assignment", "تكليف ميداني"],
        ["msg_appreciation", "بطاقة شكر"],
        ["msg_alert", "تعميم"],
        ["msg_voice", "رسالة صوتية"],
        ["msg_templates", "قوالب الرسائل"],
      ],
    },
    {
      id: "money",
      title: "المال والتقارير",
      items: [
        ["expense_add", "إضافة مصروف أو دفعة"],
        ["expense_edit", "تعديل المصروف أو الدفعة"],
        ["expense_delete", "حذف المصروف أو الدفعة"],
        ["report_ai", "استوديو الذكاء"],
        ["prod_export", "تصدير كشف الشركاء"],
      ],
    },
  ];
  const ALL_ACTIONS = ACTION_GROUPS.flatMap((group) => group.items.map((item) => item[0]));
  const VIEW_GROUPS = [
    {
      id: "home_view",
      title: "ما يظهر في الرئيسية",
      items: [
        ["view_home_summary", "ملخص المنحل والإشارات"],
        ["view_home_varroa", "تنبيه الفاروا"],
        ["view_home_actions", "كل أزرار الرئيسية"],
        ["view_home_ocr", "قارئ الكاميرا"],
        ["view_home_boost", "دعم وسحب"],
        ["view_home_migrate", "ترحيل المنحل"],
        ["view_home_voice", "رسالة صوتية"],
        ["view_home_ai", "استوديو الذكاء"],
        ["view_home_legacy", "سحب القاعدة القديمة"],
        ["view_home_messages", "آخر الرسائل"],
        ["view_home_follow", "المتابعة اليومية"],
        ["view_home_notices", "المهام والإشعارات في الرئيسية"],
        ["view_home_thanks", "بطاقات الشكر في الرئيسية"],
      ],
    },
    {
      id: "hives_view",
      title: "ما يظهر في الخلايا",
      items: [
        ["view_hives_search", "البحث والفلتر"],
        ["view_hives_tools", "الترحيل وإضافة خلية"],
        ["view_hives_strength", "إظهار حالة قوة الخلية"],
        ["view_hives_counts", "أرقام النحل والحضنة والعسل"],
        ["view_hives_queen", "سطر الملكة على البطاقة"],
        ["view_hives_inspect", "زر الفحص على البطاقة"],
        ["view_hives_boost", "زر الدعم على البطاقة"],
      ],
    },
    {
      id: "trad_view",
      title: "وصف الخلية البلدية تحت التقييم",
      items: [
        ["view_trad_kind", "نوع الخلية مثل شمراني"],
        ["view_trad_entrance", "فتحة المدخل"],
        ["view_trad_length", "طول الجذع"],
        ["view_trad_cover", "غطاء الخلية"],
      ],
    },
    {
      id: "detail_view",
      title: "ما يظهر داخل الخلية",
      items: [
        ["view_detail_strength", "شارة قوة الخلية"],
        ["view_detail_eval", "تقييم آخر فحص"],
        ["view_detail_varroa", "آخر علاج فاروا"],
        ["view_detail_photos", "صور الخلية"],
        ["view_detail_history", "سجل الفحوصات"],
        ["view_detail_queen", "الملكة والنسب"],
        ["view_detail_actions", "أزرار الفحص والدعم والتصوير"],
      ],
    },
    {
      id: "tasks_view",
      title: "ما يظهر في المهام",
      items: [
        ["view_tasks_create", "زر مهمة جديدة"],
        ["view_tasks_list", "قائمة المهام"],
      ],
    },
    {
      id: "messages_view",
      title: "ما يظهر في الرسائل",
      items: [
        ["view_messages_compose", "أزرار إرسال الرسالة"],
        ["view_messages_send", "زر رسالة جديدة"],
        ["view_messages_filters", "تصفية أنواع الرسائل"],
        ["view_messages_list", "قائمة الرسائل"],
      ],
    },
  ];
  const VIEW_KEYS = VIEW_GROUPS.flatMap((group) => group.items.map((item) => item[0]));
  const FIELD_PAGES = ["home", "hives", "tasks", "messages", "expenses", "reports"];
  const FIELD_ACTIONS = [
    "hive_open", "hive_inspect", "hive_boost", "hive_ocr", "hive_add", "hive_edit", "hive_delete", "hive_migrate", "hive_classify",
    "inspect_edit", "inspect_delete", "task_create", "task_edit", "task_delete", "task_complete",
    "expense_add", "expense_edit", "expense_delete", "prod_export", "report_ai",
    "msg_send", "msg_assignment", "msg_voice",
    "inspect_queen", "inspect_varroa", "inspect_voice", "inspect_photo", "inspect_notes",
    "inspect_strength", "inspect_brood", "inspect_bees", "inspect_honey", "inspect_pollen", "inspect_fill",
    "inspect_clock", "hive_photo_before",
  ];
  const INSPECT_ACTIONS = ["hive_open", "hive_inspect", "inspect_notes", "inspect_photo", "inspect_queen", "inspect_strength", "inspect_fill", "inspect_brood", "inspect_bees", "inspect_honey", "inspect_pollen", "inspect_clock", "hive_photo_before"];

  const EXTRA = {
    set_appearance: ["المظهر", "Appearance", "ገጽታ"],
    set_users: ["المستخدمون", "Users", "ተጠቃሚዎች"],
    set_access: ["صلاحيات العمل", "Work permissions", "የሥራ ፈቃድ"],
    set_messages: ["الرسائل والقوالب", "Messages and templates", "መልዕክቶች እና ቅጾች"],
    set_lexicon: ["الترجمة واللغات", "Translation", "ትርጉም"],
    set_ai: ["الذكاء الاصطناعي", "Artificial intelligence", "አርቴፊሻል ኢንተለጀንስ"],
    set_backup: ["النسخ والسحابة", "Backup and cloud", "መጠባበቂያ"],
    set_install: ["تثبيت التطبيق", "Install the app", "መተግበሪያ ጫን"],
    set_back: ["رجوع للإعدادات", "Back to settings", "ወደ ቅንብር ተመለስ"],
    hive_letter: ["حرف المالك", "Owner letter", "የባለቤት ፊደል"],
    hive_serial: ["رقم التسلسل", "Serial number", "ተከታታይ ቁጥር"],
  };

  Object.keys(EXTRA).forEach((key) => {
    ["ar", "en", "am"].forEach((lang, index) => {
      if (!I18N[lang]) I18N[lang] = { dir: lang === "ar" ? "rtl" : "ltr" };
      if (!I18N[lang][key]) I18N[lang][key] = EXTRA[key][index];
    });
  });

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
      if (char === "&") return "&" + "amp;";
      if (char === "<") return "&" + "lt;";
      if (char === ">") return "&" + "gt;";
      if (char === '"') return "&" + "quot;";
      return "&" + "#39;";
    });
  }

  function ensureLexicon(state) {
    if (!state.i18nOverrides || typeof state.i18nOverrides !== "object") state.i18nOverrides = {};
    if (!Array.isArray(state.languages) || !state.languages.length) {
      state.languages = [
        { code: "ar", name: "العربية", dir: "rtl", builtin: true },
        { code: "en", name: "English", dir: "ltr", builtin: true },
        { code: "am", name: "አማርኛ", dir: "ltr", builtin: true },
        { code: "aa", name: "عفرية", dir: "ltr", builtin: true },
      ];
    }
  }

  APP.canPage = function (tab) {
    if (!tab || tab === "settings") return true;
    const user = this.getCurrentUser();
    if (!user || user.role === "admin") return true;
    if (user.access && user.access.pages) return user.access.pages[tab] === true;
    return FIELD_PAGES.includes(tab);
  };

  APP.canAction = function (key) {
    const user = this.getCurrentUser();
    if (!user || user.role === "admin") return true;
    if (user.access && user.access.actions) return user.access.actions[key] === true;
    return FIELD_ACTIONS.includes(key);
  };

  APP.settingsStack = APP.settingsStack || [];

  APP.openSettingsPage = function (id) {
    const adminOnly = ["users", "access", "messages", "lexicon", "ai", "backup", "kindops"];
    if (!this.isAdmin() && adminOnly.includes(id) && id !== "users") {
      this.toast("هذه الصفحة للمدير");
      return;
    }
    if (id === "users" && !this.isAdmin()) id = "account";
    this.settingsStack = this.settingsStack || [];
    this.settingsStack.push(id);
    this._userNav = true;
    this.renderHeader();
    this.render();
  };

  APP.closeSettingsPage = function () {
    if (this.settingsStack && this.settingsStack.length) this.settingsStack.pop();
    this._userNav = true;
    this.renderHeader();
    this.render();
  };

  APP.applyChrome = function () {
    const settings = this.state?.settings || {};
    document.documentElement.dataset.murabbiTheme = settings.theme || "field";
    document.documentElement.classList.toggle("hide-hints", settings.hidePageHints === true);
    if (!document.getElementById("hintStyle")) {
      const style = document.createElement("style");
      style.id = "hintStyle";
      document.head.appendChild(style);
    }
    document.getElementById("hintStyle").textContent = ".hide-hints .app-hint,.hide-hints .hint-mark{display:none!important}.hint-mark{display:inline-flex;align-items:center;justify-content:center;width:1.1rem;height:1.1rem;margin-inline-start:.35rem;border-radius:999px;background:#d97706;color:#fff;font-size:11px;font-weight:900;line-height:1;vertical-align:middle}.app-hint.hint-pop{display:none}.app-hint.hint-pop.hint-open{display:block}";
    if (!document.documentElement.dataset.hintWatch && document.getElementById("appMain")) {
      document.documentElement.dataset.hintWatch = "1";
      const run = () => {
        if (typeof this.tagPageHints === "function") this.tagPageHints();
      };
      new MutationObserver(run).observe(document.getElementById("appMain"), { childList: true, subtree: true });
      setTimeout(run, 0);
    }
    const scale = settings.fontScale === "large" ? "18px" : settings.fontScale === "xlarge" ? "20px" : "";
    document.documentElement.style.fontSize = scale;
    this.syncLangSwitcher();
  };

  APP.syncLangSwitcher = function () {
    const box = document.getElementById("langSwitcher");
    if (!box || !this.state) return;
    ensureLexicon(this.state);
    const current = this.state.lang || "ar";
    const langs = this.state.languages || [];
    if (box.tagName === "SELECT") {
      box.innerHTML = langs.map((lang) => `<option value="${lang.code}"${lang.code === current ? " selected" : ""}>${esc(lang.name || lang.code)}</option>`).join("");
      box.value = current;
      return;
    }
    box.innerHTML = langs
      .map((lang) => {
        const active = lang.code === current;
        const label = lang.code === "ar" ? "عربي" : lang.code === "en" ? "EN" : lang.code === "am" ? "አማ" : lang.code.toUpperCase();
        return `<button type="button" onclick="APP.setLang('${lang.code}')" data-lang-btn="${lang.code}" class="px-1.5 py-1 rounded-lg transition shrink-0 ${active ? "bg-amber-400 text-emerald-950 font-black" : "text-emerald-200"}">${label}</button>`;
      })
      .join("");
  };

  function blankAccess(flags) {
    const pages = {};
    PAGE_DEFS.forEach(([key]) => {
      pages[key] = flags.pages === "all" || (Array.isArray(flags.pages) && flags.pages.includes(key));
    });
    const actions = {};
    ALL_ACTIONS.forEach((key) => {
      actions[key] = flags.actions === "all" || (Array.isArray(flags.actions) && flags.actions.includes(key));
    });
    const views = {};
    VIEW_KEYS.forEach((key) => {
      views[key] = flags.views !== "none";
    });
    return { pages, actions, views };
  }

  APP.canSee = function (key) {
    const user = this.getCurrentUser();
    if (!user || user.role === "admin") return true;
    const views = user.access && user.access.views;
    if (!views) return true;
    const aliases = {
      view_hives_strength: ["view_hive_strength", "view_strength", "show_hive_strength"],
      view_detail_strength: ["view_hive_strength", "view_hives_strength"],
    };
    const names = [key].concat(aliases[key] || []);
    const known = names.find((name) => Object.prototype.hasOwnProperty.call(views, name));
    if (!known) return true;
    return views[known] === true;
  };

  APP.showHomeControl = function (viewKey, actionKey) {
    if (this.isAdmin && this.isAdmin()) return true;
    if (typeof this.canSee === "function" && !this.canSee("view_home_actions")) return false;
    if (viewKey && typeof this.canSee === "function" && !this.canSee(viewKey)) return false;
    if (actionKey && typeof this.canAction === "function" && !this.canAction(actionKey)) return false;
    if (viewKey === "view_home_voice" && typeof this.canAction === "function" && !this.canAction("msg_send")) return false;
    return true;
  };

  APP.commitAccessDraft = function (workerId) {
    const user = (this.state.users || []).find((item) => item.id === workerId);
    const draft = this._accessDraft && this._accessDraft[workerId];
    if (!user || !draft) return;
    const next = JSON.parse(JSON.stringify(draft));
    if (!next.pages || !Object.values(next.pages).some(Boolean)) {
      next.pages = next.pages || {};
      next.pages.home = true;
    }
    user.access = next;
    user.accessUpdatedAt = new Date().toISOString();
    user.updatedAt = user.accessUpdatedAt;
    this.saveState();
    if (window.MurabbiSync && typeof window.MurabbiSync.pushPending === "function") window.MurabbiSync.pushPending();
  };

  APP.stageWorkerAccess = function (workerId, preset) {
    const flags =
      preset === "all"
        ? { pages: "all", actions: "all" }
        : preset === "none"
          ? { pages: [], actions: [], views: "none" }
          : preset === "inspect"
            ? { pages: ["home", "hives"], actions: INSPECT_ACTIONS }
            : preset === "simple"
              ? { pages: ["home", "hives", "tasks"], actions: ["hive_open", "hive_inspect", "inspect_photo", "inspect_notes", "inspect_fill", "inspect_strength", "inspect_brood", "inspect_bees", "inspect_honey", "inspect_pollen", "hive_photo_before", "task_complete"] }
              : { pages: FIELD_PAGES, actions: FIELD_ACTIONS };
    this._accessDraft = this._accessDraft || {};
    this._accessDraft[workerId] = blankAccess(flags);
    this._accessDirty = this._accessDirty || {};
    this._accessDirty[workerId] = true;
    this.permissionUserId = workerId;
    this.commitAccessDraft(workerId);
    this.render();
  };

  APP.toggleAccessDraft = function (workerId, bucket, key, checked, hold) {
    const user = this.state.users.find((item) => item.id === workerId);
    if (!this._accessDraft) this._accessDraft = {};
    if (!this._accessDraft[workerId]) this._accessDraft[workerId] = user?.access ? JSON.parse(JSON.stringify(user.access)) : blankAccess({ pages: FIELD_PAGES, actions: FIELD_ACTIONS });
    if (!this._accessDraft[workerId].views) this._accessDraft[workerId].views = {};
    VIEW_KEYS.forEach((viewKey) => {
      if (!Object.prototype.hasOwnProperty.call(this._accessDraft[workerId].views, viewKey)) this._accessDraft[workerId].views[viewKey] = true;
    });
    if (!this._accessDraft[workerId][bucket]) this._accessDraft[workerId][bucket] = {};
    this._accessDraft[workerId][bucket][key] = checked;
    this._accessDirty = this._accessDirty || {};
    this._accessDirty[workerId] = true;
    if (!hold) this.commitAccessDraft(workerId);
  };

  APP.toggleAccessGroup = function (workerId, groupId, on) {
    const group = ACTION_GROUPS.concat(VIEW_GROUPS).find((item) => item.id === groupId);
    if (!group) return;
    const bucket = group.id.indexOf("_view") >= 0 || group.items[0][0].indexOf("view_") === 0 ? "views" : "actions";
    group.items.forEach(([itemKey]) => this.toggleAccessDraft(workerId, bucket, itemKey, on, true));
    this.commitAccessDraft(workerId);
    this.render();
  };

  APP.saveWorkerAccess = function (workerId) {
    const user = this.state.users.find((item) => item.id === workerId);
    if (!user) return;
    if (!this._accessDraft) this._accessDraft = {};
    if (!this._accessDraft[workerId]) this._accessDraft[workerId] = accessFor(this, user);
    const draft = JSON.parse(JSON.stringify(this._accessDraft[workerId]));
    if (!draft.pages) draft.pages = {};
    user.access = draft;
    user.accessUpdatedAt = new Date().toISOString();
    user.updatedAt = user.accessUpdatedAt;
    delete this._accessDraft[workerId];
    if (this._accessDirty) delete this._accessDirty[workerId];
    this.saveState();
    this.updateNavStyles();
    if (window.MurabbiSync && typeof window.MurabbiSync.pushPending === "function") window.MurabbiSync.pushPending();
    this.toast("حُفظت صلاحيات " + user.name.split(" ")[0] + " وستصل لحسابه");
    this.render();
  };

  function accessFor(app, worker) {
    const draft = app._accessDraft && app._accessDraft[worker.id];
    const stored = draft
      ? draft
      : worker.access && worker.access.pages && worker.access.actions
        ? JSON.parse(JSON.stringify(worker.access))
        : blankAccess({ pages: FIELD_PAGES, actions: FIELD_ACTIONS });
    if (!stored.views) stored.views = {};
    const coreInspect = ["inspect_fill", "inspect_strength", "inspect_brood", "inspect_bees", "inspect_honey", "inspect_pollen", "inspect_precise", "inspect_photo", "inspect_notes"];
    if (stored.actions) {
      const inspectOn = stored.actions.hive_inspect !== false;
      coreInspect.forEach((key) => {
        if (!Object.prototype.hasOwnProperty.call(stored.actions, key)) stored.actions[key] = inspectOn;
      });
      if (!Object.prototype.hasOwnProperty.call(stored.actions, "inspect_clock")) {
        stored.actions.inspect_clock = !(((app.state || {}).settings || {}).inspectionClock === "auto");
      }
      if (!Object.prototype.hasOwnProperty.call(stored.actions, "hive_photo_before")) {
        stored.actions.hive_photo_before = stored.actions.inspect_photo !== false;
      }
    }
    const aliases = { view_hives_strength: ["view_hive_strength", "view_strength", "show_hive_strength"] };
    VIEW_KEYS.forEach((key) => {
      if (Object.prototype.hasOwnProperty.call(stored.views, key)) return;
      const old = (aliases[key] || []).find((name) => Object.prototype.hasOwnProperty.call(stored.views, name));
      stored.views[key] = old ? stored.views[old] === true : true;
    });
    if (!draft) {
      app._accessDraft = app._accessDraft || {};
      app._accessDraft[worker.id] = stored;
    }
    return stored;
  }

  function checkRow(workerId, bucket, key, label, on) {
    return (
      `<label class="flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-bold ${on ? "border-emerald-300 bg-emerald-50 text-emerald-950" : "border-slate-200 bg-white text-slate-500"}">` +
      `<input type="checkbox" class="accent-emerald-700" ${on ? "checked" : ""} onchange="APP.toggleAccessDraft('${workerId}','${bucket}','${key}',this.checked)" />` +
      `<span>${esc(label)}</span></label>`
    );
  }

  function pageHead(title, hint) {
    return (
      `<div class="flex items-center gap-2 bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">` +
      `<button type="button" onclick="APP.closeSettingsPage()" class="px-3 py-2 rounded-xl bg-emerald-800 text-white text-xs font-extrabold shrink-0">→ ${esc(APP.t("set_back"))}</button>` +
      `<div class="min-w-0"><h2 class="font-black text-base text-slate-900 truncate">${esc(title)}</h2>` +
      `<p class="app-hint text-[11px] text-slate-500">${esc(hint || "")}</p></div></div>`
    );
  }

  function tile(id, icon, title, desc) {
    return (
      `<button type="button" onclick="APP.openSettingsPage('${id}')" class="w-full text-right bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm flex items-center gap-3">` +
      `<span class="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center text-xl shrink-0">${icon}</span>` +
      `<span class="min-w-0 flex-1"><span class="block font-extrabold text-sm text-slate-900">${esc(title)}</span>` +
      `<span class="app-hint block text-[11px] text-slate-500">${esc(desc)}</span></span>` +
      `<span class="text-slate-300 text-lg">‹</span></button>`
    );
  }

  function logoutTile() {
    return (
      `<button type="button" onclick="APP.logout()" class="w-full text-right bg-white border border-rose-200 rounded-2xl p-3.5 shadow-sm flex items-center gap-3">` +
      `<span class="w-11 h-11 rounded-xl bg-rose-50 flex items-center justify-center text-xl shrink-0">🚪</span>` +
      `<span class="min-w-0 flex-1"><span class="block font-extrabold text-sm text-rose-800">تسجيل الخروج</span>` +
      `<span class="block text-[11px] text-slate-500">الخروج من الحساب والعودة لشاشة الدخول</span></span></button>`
    );
  }

  function renderHub(app) {
    if (!app.isAdmin()) {
      return (
        `<div class="space-y-2.5 animate-fade-in"><div class="px-1"><h2 class="font-black text-lg text-slate-900">إعداداتي</h2><p class="text-[11px] text-slate-500">الثيم، اللغة، وتغيير كلمة المرور.</p></div>` +
        tile("appearance", "🎨", "المظهر واللغة", "ألوان الواجهة وحجم الخط ولغة العرض") +
        `<button type="button" onclick="APP.changeOwnPassword()" class="w-full text-right bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm flex items-center gap-3 ${app.getCurrentUser() && app.getCurrentUser().lockedProfile ? "hidden" : ""}">` +
        `<span class="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center text-xl shrink-0">🔒</span>` +
        `<span class="min-w-0 flex-1"><span class="block font-extrabold text-sm">تغيير كلمة المرور</span><span class="block text-[11px] text-slate-500">اسم الدخول والرقم السري لهذا الحساب</span></span></button>` +
        logoutTile() +
        `</div>`
      );
    }
    const tiles = [
      tile("appearance", "🎨", app.t("set_appearance"), "اللغة، ألوان الواجهة، وحجم الخط"),
      tile("activity", "📒", "سجل العمليات", "من أدخل أو عدّل الفحص والمصروف والرسالة والمهمة"),
      tile("users", "👤", app.t("set_users"), "تبديل الحساب ونطاق كل مستخدم"),
      tile("access", "👷", app.t("set_access"), "إظهار أو إخفاء الصفحات وخيارات العمل"),
      tile("messages", "💬", app.t("set_messages"), "قوالب الرسائل والمهام"),
      tile("lexicon", "🌐", app.t("set_lexicon"), "كل كلمات التطبيق وترجمتها"),
      tile("kindops", "🐝", "فحص ودعم حسب النوع", "نظام للحديثة وآخر للبلدي، ويمكن تعديله"),
      tile("ai", "🤖", app.t("set_ai"), "مفتاح التحليل والترجمة"),
      tile("backup", "☁️", app.t("set_backup"), "نسخة JSON والربط السحابي"),
      tile("desktop", "💻", "نسخة الكمبيوتر", "سحب البيانات والصور والصوت إلى مجلد ثابت"),
      tile("ops", "🍯", "التشغيل والإنتاج", "صحة، ملكات، جني، مخزون ومبيعات"),
      tile("roadmap", "✅", "خارطة التطوير", "ما اكتمل من المرجع وما لم يبدأ"),
      tile("install", "📲", app.t("set_install"), "تثبيت على أندرويد أو استخدام الكمبيوتر"),
    ].filter(Boolean);
    return `<div class="space-y-2.5 animate-fade-in"><div class="px-1"><h2 class="font-black text-lg text-slate-900">${esc(app.t("nav_settings"))}</h2><p class="app-hint text-[11px] text-slate-500">كل قسم في صفحة. زر الرجوع يعيدك إلى هذه القائمة ثم يخرج من الإعدادات.</p></div>${tiles.join("")}${logoutTile()}</div>`;
  }

  function renderAppearance(app) {
    const settings = app.state.settings;
    const themeBtn = (id, label) =>
      `<button type="button" onclick="APP.setAppearance('${id}', null, null)" class="py-3 rounded-xl border text-xs font-extrabold ${settings.theme === id ? "bg-emerald-800 text-white border-emerald-800" : "bg-white border-slate-200"}">${label}</button>`;
    const fontBtn = (id, label) =>
      `<button type="button" onclick="APP.setAppearance(null, '${id}', null)" class="py-3 rounded-xl border text-xs font-extrabold ${settings.fontScale === id ? "bg-emerald-800 text-white border-emerald-800" : "bg-white border-slate-200"}">${label}</button>`;
    const colBtn = (n) =>
      `<button type="button" onclick="APP.setAppearance(null, null, ${n})" class="py-3 rounded-xl border text-xs font-extrabold ${Number(settings.hivesGridCols || app.hivesGridCols) === n ? "bg-emerald-800 text-white border-emerald-800" : "bg-white border-slate-200"}">${n}</button>`;
    const langs = (app.state.languages || [])
      .filter((lang) => app.isAdmin() || lang.enabledForWorkers !== false)
      .map((lang) => `<button type="button" onclick="APP.setLang('${lang.code}')" class="py-2.5 rounded-xl border text-xs font-extrabold ${app.state.lang === lang.code ? "bg-amber-400 border-amber-500 text-emerald-950" : "bg-white border-slate-200"}">${esc(lang.name)}</button>`)
      .join("");
    const clock = settings.inspectionClock === "auto" ? "auto" : "manual";
    const hints = settings.hidePageHints === true;
    return (
      `<div class="space-y-3 animate-fade-in">${pageHead(app.t("set_appearance"), "يُحفظ المظهر على هذا الجهاز")}` +
      `<div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"><h3 class="font-extrabold text-sm">اللغة</h3><p class="app-hint text-[11px] text-slate-500">تتغير الكلمات فقط. ترتيب الصفحات يبقى كما في العربية من اليمين.</p><div class="grid grid-cols-3 gap-2">${langs}</div></div>` +
      `<div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"><h3 class="font-extrabold text-sm">الألوان</h3><div class="grid grid-cols-3 gap-2">${themeBtn("field", "نهاري")}${themeBtn("honey", "عسلي")}${themeBtn("night", "ليلي")}</div></div>` +
      `<div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"><h3 class="font-extrabold text-sm">حجم الخط</h3><div class="grid grid-cols-3 gap-2">${fontBtn("normal", "عادي")}${fontBtn("large", "كبير")}${fontBtn("xlarge", "أكبر")}</div></div>` +
      `<div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"><h3 class="font-extrabold text-sm">الخلايا في الصف</h3><p class="app-hint text-[11px] text-slate-500">عند أربع خلايا يظهر حرف المالك فوق رقم الخلية.</p><div class="grid grid-cols-3 gap-2">${colBtn(2)}${colBtn(3)}${colBtn(4)}</div></div>` +
      (app.isAdmin()
        ? `<div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"><h3 class="font-extrabold text-sm">وقت الفحص</h3><p class="app-hint text-[11px] text-slate-500">هذا الوضع العام. من صلاحيات العمل يمكن السماح لعامل بعينه باختيار التاريخ والوقت، وإلا يُسجَّل الوقت تلقائياً.</p><div class="grid grid-cols-2 gap-2">` +
          `<button type="button" onclick="APP.setInspectionClock('manual')" class="py-3 rounded-xl border text-xs font-extrabold ${clock === "manual" ? "bg-emerald-800 text-white" : "bg-white"}">العامل يعدّل التاريخ</button>` +
          `<button type="button" onclick="APP.setInspectionClock('auto')" class="py-3 rounded-xl border text-xs font-extrabold ${clock === "auto" ? "bg-emerald-800 text-white" : "bg-white"}">وقت فعلي إجباري</button></div></div>`
        : "") +
      `<button type="button" onclick="APP.setHideHints(${hints ? "false" : "true"})" class="w-full py-3 rounded-xl border text-xs font-extrabold ${hints ? "bg-slate-800 text-white" : "bg-white"}">${hints ? "الشروحات مخفية — إظهارها" : "إخفاء الشروحات في الصفحات"}</button></div>`
    );
  }

  APP.setAppearance = function (theme, font, cols) {
    const settings = this.state.settings;
    if (theme) settings.theme = theme;
    if (font) settings.fontScale = font;
    if (cols) {
      settings.hivesGridCols = cols;
      this.hivesGridCols = cols;
      this.hivesViewMode = "grid";
    }
    this.saveState();
    this.applyChrome();
    this.render();
  };

  APP.setInspectionClock = function (mode) {
    if (!this.isAdmin()) return;
    this.state.settings.inspectionClock = mode === "auto" ? "auto" : "manual";
    this.saveState();
    this.render();
    this.toast(mode === "auto" ? "وقت الفحص إجباري بساعة الجهاز للعامل" : "يمكن للعامل تعديل تاريخ الفحص ووقته");
  };

  APP.setHideHints = function (hide) {
    const off = hide === true || hide === "true";
    this.state.settings.hidePageHints = off;
    this.saveState();
    this.applyChrome();
    this.render();
  };

  APP.tagPageHints = function (root) {
    const scope = root && root.querySelectorAll ? root : document.getElementById("appMain");
    if (!scope) return;
    const hintRe = /أعلى المربع|أول خطوة|الاختيارات فارغة|يظهر آخر فحص|ما لا تختاره|يمكن الحفظ|التقييم السريع|كل قسم في صفحة|زر الرجوع يعيدك|تتغير الكلمات فقط|عند أربع خلايا|تُنجز كل خلية|تتحول شارة|لا تُسحب المفاتيح|كل نوع يحتفظ|نظام البلدي|اختر الخلايا|اختر كل خلايا|نوع الصندوق مستقل|الجني المتبقي|بانتظار الإرسال|العلامة تعني|يُحفظ النص|اضغط أي كلمة|الأساسية: العربية|قفل البيانات|أضف اللغة|المصروفات والتقارير|يُحفظ المظهر|شاشة محمية|ملصقات دائرية|تحديث فوري للخليتين|نقل خلايا لموقع|تسجيل صوتي وتكليف|صور هذا الفحص|يمكن إرفاق أكثر|الصورة تُحفظ|الوقت الفعلي|تاريخ الفحص السابق|منفصل عن توزيع|ما اكتمل من المرجع|الثيم، اللغة|اسم الدخول والرقم|إما يعدّل العامل|المدير يبقى/;
    scope.querySelectorAll("p, span, div").forEach((node) => {
      if (!node.classList || node.classList.contains("app-hint")) return;
      if (node.children && node.children.length) return;
      const text = (node.textContent || "").replace(/\s+/g, " ").trim();
      if (text.length < 16 || text.length > 320) return;
      if (!hintRe.test(text)) return;
      node.classList.add("app-hint");
    });
    if (typeof this.placeHintMarks === "function") this.placeHintMarks();
  };

  APP.placeHintMarks = function () {
    const scope = document.getElementById("appMain");
    if (!scope) return;
    scope.querySelectorAll(".app-hint").forEach((hint) => {
      if (hint.dataset.hintBound === "1") return;
      const text = (hint.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) return;
      hint.dataset.hintBound = "1";
      hint.classList.add("hint-pop");
      let anchor = hint.previousElementSibling;
      if (anchor && anchor.classList.contains("app-hint")) anchor = anchor.previousElementSibling;
      if (anchor && anchor.querySelector && !anchor.matches("h1,h2,h3,h4")) {
        const inner = anchor.querySelector("h1,h2,h3,h4");
        if (inner) anchor = inner;
      }
      if (!anchor || anchor.classList.contains("app-hint")) {
        const parent = hint.parentElement;
        anchor = parent ? parent.querySelector("h1,h2,h3,h4") : null;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hint-mark";
      btn.textContent = "!";
      btn.title = text;
      btn.setAttribute("aria-label", "توضيح");
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        hint.classList.toggle("hint-open");
      });
      if (anchor && anchor !== hint && !anchor.querySelector(".hint-mark")) anchor.appendChild(btn);
      else if (hint.parentElement) hint.parentElement.insertBefore(btn, hint);
    });
  };

  function renderUsers(app, accountOnly) {
    const langs = app.state.languages || [];
    const cards = app.state.users
      .map((user) => {
        const active = app.state.currentUserId === user.id;
        return (
          `<button type="button" onclick="APP.switchActiveUser('${user.id}')" class="w-full text-right p-3 rounded-xl border ${active ? "bg-emerald-50 border-emerald-500" : "bg-white border-slate-200"}">` +
          `<div class="font-extrabold text-sm">${esc(user.name)}</div>` +
          `<div class="text-[11px] text-slate-500">${user.role === "admin" ? "مدير" : user.role === "regional" ? "مدير نطاق" : "عامل • " + esc(user.scopeType)}${user.loginName ? " • " + esc(user.loginName) : ""}${user.lang ? " • " + esc(user.lang) : ""}</div></button>`
        );
      })
      .join("");
    const langOptions = (user) =>
      langs
        .map((lang) => `<option value="${esc(lang.code)}" ${user.lang === lang.code ? "selected" : ""}>${esc(lang.name)}</option>`)
        .join("");
    const workerLangs = langs
      .map((lang) => {
        const on = lang.enabledForWorkers !== false;
        return `<label class="flex items-center gap-2 rounded-xl border px-2 py-2 text-[11px] font-bold ${on ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}"><input type="checkbox" class="accent-emerald-700" ${on ? "checked" : ""} onchange="APP.toggleWorkerLanguage('${lang.code}', this.checked)" />${esc(lang.name)}</label>`;
      })
      .join("");
    const scopes = accountOnly
      ? ""
      : app.state.users
          .filter((user) => user.role !== "admin")
          .map((user) => {
            const locked = user.lockedProfile === true;
            return (
              `<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"><div class="flex items-center justify-between gap-2"><div class="min-w-0"><div class="text-xs font-extrabold">${esc(user.name)}</div><div class="text-[11px] text-emerald-800 truncate">${user.loginName ? "مستخدم: " + esc(user.loginName) + " • " : ""}${user.role === "regional" ? "مدير نطاق" : "عامل"}${locked ? " • البيانات مقفلة" : ""}</div></div></div>` +
              `<div class="flex flex-wrap gap-1"><button type="button" onclick="APP.renameUser('${user.id}')" class="px-2 py-1.5 rounded-lg bg-white border text-[10px] font-bold">الاسم</button><button type="button" onclick="APP.setUserCredentials('${user.id}')" class="px-2 py-1.5 rounded-lg bg-white border text-[10px] font-bold">الدخول</button><button type="button" onclick="APP.setAccountPin('${user.id}')" class="px-2 py-1.5 rounded-lg bg-white border text-[10px] font-bold">رمز</button><button type="button" onclick="APP.toggleUserLock('${user.id}')" class="px-2 py-1.5 rounded-lg ${locked ? "bg-rose-700 text-white" : "bg-white border"} text-[10px] font-bold">${locked ? "فك القفل" : "قفل البيانات"}</button><button type="button" onclick="APP.setUserRole('${user.id}','${user.role === "regional" ? "worker" : "regional"}')" class="px-2 py-1.5 rounded-lg bg-white border text-[10px] font-bold">${user.role === "regional" ? "اجعله عاملاً" : "مدير نطاق"}</button><button type="button" onclick="APP.openWorkerScopeModal('${user.id}')" class="px-2 py-1.5 rounded-lg bg-white border text-[10px] font-bold">نطاق الخلايا</button><button type="button" onclick="APP.deleteUser('${user.id}')" class="px-2 py-1.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-bold">حذف</button></div>` +
              `<label class="block text-[11px] font-bold text-slate-700">لغة هذا المستخدم<select onchange="APP.setUserLang('${user.id}', this.value)" class="mt-1 w-full border rounded-xl p-2 text-xs font-extrabold bg-white"><option value="">لغة الجهاز</option>${langOptions(user)}</select></label></div>`
            );
          })
          .join("");
    const admin = app.state.users.find((user) => user.role === "admin");
    const adminBox = admin
      ? `<div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><h3 class="font-extrabold text-sm">حساب المدير</h3><p class="app-hint text-[11px] text-slate-500">غيّر الاسم الظاهر واسم الدخول. اترك كلمة المرور فارغة إذا لم ترد تغييرها.</p><input id="adminDisplayName" value="${esc(admin.name || "")}" class="w-full border rounded-xl p-2.5 text-sm font-bold" placeholder="اسم المدير" /><input id="adminLoginName" value="${esc(admin.loginName || "")}" class="w-full border rounded-xl p-2.5 text-sm font-bold" dir="ltr" placeholder="اسم الدخول" /><input id="adminNewPass" type="password" class="w-full border rounded-xl p-2.5 text-sm font-bold" dir="ltr" placeholder="كلمة مرور جديدة اختيارية" autocomplete="new-password" /><button type="button" onclick="APP.saveAdminIdentity()" class="w-full py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-extrabold">حفظ اسم المدير وبيانات الدخول</button></div>`
      : "";
    return (
      `<div class="space-y-3 animate-fade-in">${pageHead(accountOnly ? "الحساب" : app.t("set_users"), "التبديل لا يحذف البيانات")}` +
      adminBox +
      `<div class="grid grid-cols-1 gap-2">${cards}</div>` +
      (accountOnly ? "" : `<button type="button" onclick="APP.openCreateUser()" class="w-full py-3 rounded-2xl bg-emerald-800 text-white text-sm font-extrabold">إضافة مستخدم</button>`) +
      `<button type="button" onclick="APP.setUserCredentials('${app.state.currentUserId}')" class="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold">اسم الدخول وكلمة المرور للحساب الحالي</button>` +
      (scopes
        ? `<div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><h3 class="font-extrabold text-sm">بيانات المستخدمين</h3><p class="text-[11px] text-slate-500">قفل البيانات يمنع المستخدم من تغيير اسمه أو دخوله أو كلمة مروره أو حذف حسابه. اللغة التي تحددها تُفعَّل له عند الدخول.</p>${scopes}</div>` +
          `<div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><h3 class="font-extrabold text-sm">اللغات المتاحة للعمال</h3><p class="text-[11px] text-slate-500">أضف اللغة من صفحة الترجمة، ثم فعّلها هنا لتظهر للمستخدمين الإضافيين.</p><div class="grid grid-cols-2 gap-1.5">${workerLangs}</div></div>`
        : "") +
      `</div>`
    );
  }

  APP.saveAdminIdentity = function () {
    if (!this.isAdmin()) return;
    const admin = (this.state.users || []).find((user) => user.role === "admin");
    if (!admin) return;
    const name = (document.getElementById("adminDisplayName")?.value || "").trim();
    const loginName = (document.getElementById("adminLoginName")?.value || "").trim();
    const password = document.getElementById("adminNewPass")?.value || "";
    if (!name || !loginName) {
      this.toast("اكتب الاسم واسم الدخول");
      return;
    }
    const taken = (this.state.users || []).some((user) => user.id !== admin.id && String(user.loginName || "").toLowerCase() === loginName.toLowerCase());
    if (taken) {
      this.toast("اسم الدخول مستخدم");
      return;
    }
    if (password && password.length < 4) {
      this.toast("كلمة المرور 4 أحرف على الأقل، أو اتركها فارغة");
      return;
    }
    if (password && typeof this.hashLoginPassword !== "function") {
      this.toast("تعذر حفظ كلمة المرور الآن");
      return;
    }
    admin.name = name;
    admin.loginName = loginName;
    admin.updatedAt = new Date().toISOString();
    if (password) admin.passwordHash = this.hashLoginPassword(password);
    this.saveState();
    this.renderHeader();
    this.render();
    this.toast(password ? "حُفظ الاسم واسم الدخول وكلمة المرور" : "حُفظ الاسم واسم الدخول");
  };

  APP.renameUser = function (id) {
    if (!this.isAdmin()) return;
    const user = (this.state.users || []).find((item) => item.id === id);
    if (!user) return;
    const name = window.prompt("الاسم الظاهر", user.name || "");
    if (!name || !name.trim()) return;
    user.name = name.trim();
    this.saveState();
    this.render();
    this.toast("تم تغيير الاسم");
  };

  APP.toggleUserLock = function (id) {
    if (!this.isAdmin()) return;
    const user = (this.state.users || []).find((item) => item.id === id);
    if (!user || user.role === "admin") return;
    user.lockedProfile = !user.lockedProfile;
    this.saveState();
    this.render();
    this.toast(user.lockedProfile ? "قُفلت بيانات " + user.name : "فُك قفل بيانات " + user.name);
  };

  APP.deleteUser = function (id) {
    if (!this.isAdmin()) return;
    const user = (this.state.users || []).find((item) => item.id === id);
    if (!user || user.role === "admin") {
      this.toast("لا يُحذف حساب المدير");
      return;
    }
    if (!window.confirm("حذف " + user.name + "؟ السجلات القديمة تبقى باسمه.")) return;
    this.state.users = this.state.users.filter((item) => item.id !== id);
    this.state.settings = this.state.settings || {};
    this.state.settings.deletedUserIds = Array.isArray(this.state.settings.deletedUserIds) ? this.state.settings.deletedUserIds : [];
    if (!this.state.settings.deletedUserIds.includes(id)) this.state.settings.deletedUserIds.push(id);
    if (this._accessDraft) delete this._accessDraft[id];
    if (this.state.currentUserId === id) this.state.currentUserId = (this.state.users.find((item) => item.role === "admin") || this.state.users[0] || {}).id;
    this.saveState();
    this.render();
    this.toast("حُذف المستخدم");
  };

  APP.setUserLang = function (id, code) {
    if (!this.isAdmin()) return;
    const user = (this.state.users || []).find((item) => item.id === id);
    if (!user) return;
    user.lang = code || "";
    user.langLocked = Boolean(code);
    if (this.state.currentUserId === id && code) this.setLang(code);
    else {
      this.saveState();
      this.render();
    }
    this.toast(code ? "لغة " + user.name + " أصبحت " + code : "لغة " + user.name + " تتبع الجهاز");
  };

  APP.toggleWorkerLanguage = function (code, on) {
    if (!this.isAdmin()) return;
    const lang = (this.state.languages || []).find((item) => item.code === code);
    if (!lang) return;
    lang.enabledForWorkers = on === true;
    this.saveState();
    this.render();
  };

  APP.saveDefaultAccess = function () {
    if (!this.isAdmin()) return;
    const id = this.permissionUserId;
    const draft = (this._accessDraft && this._accessDraft[id]) || ((this.state.users || []).find((user) => user.id === id) || {}).access;
    if (!draft) {
      this.toast("اختر عاملاً واضبط صلاحياته أولاً");
      return;
    }
    this.state.settings.defaultWorkerAccess = JSON.parse(JSON.stringify(draft));
    this.saveState();
    this.toast("حُفظت هذه الصلاحيات كافتراضي للعمال الجدد");
  };

  const originalSetLang = APP.setLang;
  APP.setLang = function (lang) {
    const user = this.getCurrentUser && this.getCurrentUser();
    if (user && user.langLocked && !this.isAdmin()) {
      this.toast("اللغة محددة من المدير");
      if (this.syncLangSwitcher) this.syncLangSwitcher();
      return;
    }
    const known = (this.state.languages || []).find((item) => item.code === lang);
    if (user && user.role !== "admin" && known && known.enabledForWorkers === false) {
      this.toast("هذه اللغة غير مفعّلة للعمال");
      if (this.syncLangSwitcher) this.syncLangSwitcher();
      return;
    }
    return originalSetLang.call(this, lang);
  };

  APP.applyDefaultAccess = function () {
    if (!this.isAdmin()) return;
    const preset = this.state.settings && this.state.settings.defaultWorkerAccess;
    if (!preset) {
      this.toast("لم تُحفظ صلاحيات افتراضية بعد");
      return;
    }
    (this.state.users || []).forEach((user) => {
      if (user.role === "admin") return;
      user.access = JSON.parse(JSON.stringify(preset));
      user.accessUpdatedAt = new Date().toISOString();
      user.updatedAt = user.accessUpdatedAt;
    });
    this._accessDraft = {};
    this.saveState();
    if (window.MurabbiSync && typeof window.MurabbiSync.pushPending === "function") window.MurabbiSync.pushPending();
    this.render();
    this.toast("طُبقت الصلاحيات الافتراضية على العمال");
  };

  APP.selectPermissionUser = function (id) {
    if (this.permissionUserId && this.permissionUserId !== id && this._accessDirty && this._accessDirty[this.permissionUserId]) {
      this.saveWorkerAccess(this.permissionUserId);
    }
    this.permissionUserId = id;
    this.render();
  };

  APP.switchActiveUser = function (id) {
    this.state.currentUserId = id;
    const user = this.getCurrentUser();
    if (user && user.lang) this.state.lang = user.lang;
    this.viewStack = [];
    this.settingsStack = [];
    this.activeTab = "home";
    this.saveState();
    if (typeof this.applyLanguage === "function") this.applyLanguage();
    this.updateNavStyles();
    this.renderHeader();
    this._userNav = true;
    this.render();
    this.toast("تم التبديل إلى " + (user ? user.name : "") + (user && user.role !== "admin" ? " بصلاحياته" : ""));
  };

  function renderAccess(app) {
    const workers = app.state.users.filter((user) => user.role !== "admin");
    const selected = workers.find((user) => user.id === app.permissionUserId) || workers[0];
    if (!selected) return `<div class="space-y-3">${pageHead(app.t("set_access"), "")}<p class="text-sm">لا يوجد عمال.</p></div>`;
    app.permissionUserId = selected.id;
    const access = accessFor(app, selected);
    const chips = workers
      .map((user) => {
        const saved = user.accessUpdatedAt ? "محفوظ" : "لم يُحفظ";
        const login = user.loginName ? " • " + user.loginName : "";
        return `<button type="button" onclick="APP.selectPermissionUser('${user.id}')" class="px-3 py-2 rounded-xl text-xs font-extrabold border ${user.id === selected.id ? "bg-emerald-800 text-white border-emerald-800" : "bg-white"}">${esc(user.name.split("-")[0].trim())}<span class="block text-[9px] font-bold opacity-80">${esc(saved + login)}</span></button>`;
      })
      .join("");
    const pages = PAGE_DEFS.map(([key, label]) => checkRow(selected.id, "pages", key, label, access.pages[key] === true)).join("");
    const viewBlocks = VIEW_GROUPS.map((group) => {
      const rows = group.items.map(([key, label]) => checkRow(selected.id, "views", key, label, access.views[key] !== false)).join("");
      return (
        `<div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><div class="flex items-center justify-between gap-2"><h3 class="font-extrabold text-sm">${esc(group.title)}</h3>` +
        `<div class="flex gap-1"><button type="button" onclick="APP.toggleAccessGroup('${selected.id}','${group.id}',true)" class="px-2 py-1 rounded-lg bg-emerald-50 text-[10px] font-bold">إظهار الكل</button>` +
        `<button type="button" onclick="APP.toggleAccessGroup('${selected.id}','${group.id}',false)" class="px-2 py-1 rounded-lg bg-slate-100 text-[10px] font-bold">إخفاء</button></div></div>` +
        `<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${rows}</div></div>`
      );
    }).join("");
    const groups = ACTION_GROUPS.map((group) => {
      const rows = group.items.map(([key, label]) => checkRow(selected.id, "actions", key, label, access.actions[key] === true)).join("");
      return (
        `<div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><div class="flex items-center justify-between gap-2"><h3 class="font-extrabold text-sm">${esc(group.title)}</h3>` +
        `<div class="flex gap-1"><button type="button" onclick="APP.toggleAccessGroup('${selected.id}','${group.id}',true)" class="px-2 py-1 rounded-lg bg-emerald-50 text-[10px] font-bold">تحديد الكل</button>` +
        `<button type="button" onclick="APP.toggleAccessGroup('${selected.id}','${group.id}',false)" class="px-2 py-1 rounded-lg bg-slate-100 text-[10px] font-bold">إلغاء</button></div></div>` +
        `<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${rows}</div>` +
        (group.id === "inspect" ? `<p class="text-[11px] text-slate-500">نفس البطاقات تظهر في الحديثة والبلدية. اختيار التاريخ يفتح تعديل الوقت، وإزالته يجعل الوقت تلقائياً. نوع الصورة وأزرار التصوير تُخفى من فتح الخلية إذا أُزيلت علامتها.</p>` : "") +
        `</div>`
      );
    }).join("");
    const cameraOn = access.actions.hive_ocr === true;
    return (
      `<div class="space-y-3 animate-fade-in">${pageHead("صلاحيات " + selected.name.split("-")[0].trim(), "إزالة العلامة تُحفظ فوراً. الرئيسية: دعم وسحب والمتابعة اليومية والتنبيه لكل واحد مفتاح. العامل لا يراها إذا أُزيلت.")}` +
      `<div class="flex gap-1.5 overflow-x-auto">${chips}</div>` +
      `<button type="button" onclick="APP.toggleAccessDraft('${selected.id}','actions','hive_ocr', ${cameraOn ? "false" : "true"}); APP.render()" class="w-full rounded-2xl border p-3 flex items-center justify-between ${cameraOn ? "bg-emerald-50 border-emerald-300" : "bg-rose-50 border-rose-200"}">` +
      `<span class="text-sm font-extrabold">قارئ الكاميرا لرقم الخلية</span>` +
      `<span class="text-xs font-black ${cameraOn ? "text-emerald-800" : "text-rose-700"}">${cameraOn ? "مسموح" : "ممنوع"}</span></button>` +
      `<div class="grid grid-cols-2 gap-2">` +
      `<button type="button" onclick="APP.stageWorkerAccess('${selected.id}','all')" class="py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">إظهار الكل</button>` +
      `<button type="button" onclick="APP.stageWorkerAccess('${selected.id}','none')" class="py-2.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-extrabold">إلغاء الكل</button>` +
      `<button type="button" onclick="APP.stageWorkerAccess('${selected.id}','field')" class="py-2.5 rounded-xl bg-amber-100 text-amber-950 text-xs font-extrabold">عامل ميداني</button>` +
      `<button type="button" onclick="APP.stageWorkerAccess('${selected.id}','inspect')" class="py-2.5 rounded-xl bg-sky-100 text-sky-950 text-xs font-extrabold">فحص فقط</button>` +
      `<button type="button" onclick="APP.stageWorkerAccess('${selected.id}','simple')" class="col-span-2 py-2.5 rounded-xl bg-white border text-xs font-extrabold">أزرار قليلة على الخلية فقط</button>` +
      `<button type="button" onclick="APP.saveDefaultAccess()" class="py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold">احفظ كصلاحيات افتراضية</button>` +
      `<button type="button" onclick="APP.applyDefaultAccess()" class="py-2.5 rounded-xl bg-white border text-xs font-extrabold">طبّق الافتراضي على كل العمال</button></div>` +
      `<div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">الصفحات</h3><span class="text-[10px] text-slate-400">الإعدادات تبقى ظاهرة</span></div><p class="text-[11px] text-slate-500">المصروفات والتقارير زر صفحة كاملة. لا تظهر للعامل إلا إذا فعّلتها هنا، ولا تُقسّم من داخل الصفحة.</p><div class="grid grid-cols-2 gap-1.5">${pages}</div>` +
      `<button type="button" onclick="APP.openWorkerScopeModal('${selected.id}')" class="w-full py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-extrabold text-emerald-900">تحديد الخلايا أو الموقع الذي يراه</button></div>` +
      viewBlocks +
      groups +
      `<button type="button" onclick="APP.saveWorkerAccess('${selected.id}')" class="w-full py-3 rounded-xl bg-emerald-800 text-white font-extrabold">حفظ صلاحيات هذا العامل</button></div>`
    );
  }

  function templateRows(kind) {
    const list = kind === "task" ? APP.state.taskTemplates : APP.state.messageTemplates;
    if (!list || !list.length) return `<p class="text-[11px] text-slate-400">لا توجد قوالب.</p>`;
    return list
      .map((item) => {
        const action = item.approved
          ? `<span class="text-[10px] font-bold text-emerald-700">جاهز</span>`
          : `<button type="button" onclick="APP.approveTemplate('${kind}','${item.id}')" class="px-2 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold">اعتماد</button>`;
        return `<div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border"><div class="min-w-0"><div class="text-xs font-extrabold truncate">${esc(item.name)}</div><div class="text-[10px] text-slate-500 truncate">${esc(item.ar)}</div></div>${action}</div>`;
      })
      .join("");
  }

  function renderMessages(app) {
    return (
      `<div class="space-y-3 animate-fade-in">${pageHead(app.t("set_messages"), "اكتب العربية ثم ترجم القالب قبل الاعتماد")}` +
      `<div class="grid grid-cols-2 gap-2"><button type="button" onclick="APP.openTemplateEditor('message')" class="py-3 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">+ قالب رسالة</button>` +
      `<button type="button" onclick="APP.openTemplateEditor('task')" class="py-3 rounded-xl bg-amber-500 text-emerald-950 text-xs font-extrabold">+ قالب مهمة</button></div>` +
      `<div class="bg-white rounded-2xl border p-3 space-y-1.5"><h3 class="font-extrabold text-sm">الرسائل</h3>${templateRows("message")}</div>` +
      `<div class="bg-white rounded-2xl border p-3 space-y-1.5"><h3 class="font-extrabold text-sm">المهام</h3>${templateRows("task")}</div></div>`
    );
  }

  function lexiconKeys() {
    const keys = new Set(Object.keys(I18N.ar || {}));
    Object.values(APP.state.i18nOverrides || {}).forEach((map) => {
      Object.keys(map || {}).forEach((key) => keys.add(key));
    });
    return [...keys];
  }

  function lexiconText(lang, key) {
    const custom = APP.state.i18nOverrides?.[lang]?.[key];
    if (custom) return custom;
    return (I18N[lang] && I18N[lang][key]) || "";
  }

  function renderLexicon(app) {
    ensureLexicon(app.state);
    const q = (app.lexiconQuery || "").trim();
    const missingOnly = app.lexiconMissingOnly === true;
    const langs = app.state.languages;
    const target = langs.some((lang) => lang.code === app.lexiconTarget) ? app.lexiconTarget : langs.find((lang) => lang.code !== "ar")?.code || "en";
    app.lexiconTarget = target;
    const keys = lexiconKeys().filter((key) => {
      const ar = lexiconText("ar", key);
      if (q && !ar.includes(q) && !key.includes(q)) return false;
      if (!missingOnly) return true;
      return langs.some((lang) => lang.code !== "ar" && !String(lexiconText(lang.code, key)).trim());
    });
    const counts = langs
      .filter((lang) => lang.code !== "ar")
      .map((lang) => {
        const total = lexiconKeys().length;
        const done = lexiconKeys().filter((key) => String(lexiconText(lang.code, key)).trim()).length;
        return `${esc(lang.name)} ${done}/${total}`;
      })
      .join(" • ");
    const rows = keys
      .slice(0, app.lexiconLimit || 160)
      .map((key) => {
        const ar = lexiconText("ar", key) || key;
        const gaps = langs.filter((lang) => lang.code !== "ar" && !String(lexiconText(lang.code, key)).trim()).length;
        const lines = langs
          .filter((lang) => lang.code !== "ar")
          .map((lang) => `<div class="text-[11px] leading-5 text-slate-700 whitespace-normal break-words"><b>${esc(lang.name)}:</b> ${esc(lexiconText(lang.code, key) || "— غير مترجمة")}</div>`)
          .join("");
        return `<button type="button" onclick="APP.openLexiconEditor('${key}')" class="w-full text-right p-2.5 rounded-xl border ${gaps ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"}"><div class="text-xs font-extrabold whitespace-normal break-words">${esc(ar)}</div>${lines}</button>`;
      })
      .join("");
    const langButtons = langs
      .filter((lang) => lang.code !== "ar")
      .map((lang) => `<button type="button" onclick="APP.lexiconTarget='${lang.code}'; APP.render()" class="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold border ${target === lang.code ? "bg-emerald-800 text-white" : "bg-white"}">${esc(lang.name)}</button>`)
      .join("");
    return (
      `<div class="space-y-3 animate-fade-in">${pageHead("ترجمة كلمات التطبيق", counts)}` +
      `<div class="bg-white rounded-2xl border p-3 space-y-2"><p class="text-[11px] text-slate-500">اضغط أي كلمة لتعديل ترجمتها. أضف لغة ثم اطلب من الذكاء ترجمة كل الناقص دفعة واحدة.</p>` +
      `<div class="flex gap-2"><input id="lexiconSearch" value="${esc(q)}" oninput="APP.lexiconQuery=this.value" placeholder="بحث في الكلمات" class="flex-1 border rounded-xl p-2.5 text-xs font-bold" />` +
      `<button type="button" onclick="APP.lexiconQuery=document.getElementById('lexiconSearch').value; APP.render()" class="px-3 rounded-xl bg-slate-800 text-white text-xs font-extrabold">بحث</button></div>` +
      `<label class="flex items-center gap-2 text-xs font-bold"><input type="checkbox" class="accent-emerald-700" ${missingOnly ? "checked" : ""} onchange="APP.lexiconMissingOnly=this.checked; APP.render()" /> إظهار غير المكتمل فقط</label>` +
      `<div class="flex gap-1.5 overflow-x-auto">${langButtons}</div>` +
      `<div class="grid grid-cols-2 gap-2"><button type="button" onclick="APP.translateLexicon(false)" class="py-2.5 rounded-xl bg-sky-700 text-white text-xs font-extrabold">ترجمة الناقص</button>` +
      `<button type="button" onclick="APP.translateLexicon(true)" class="py-2.5 rounded-xl bg-white border text-xs font-extrabold">إعادة ترجمة اللغة</button>` +
      `<button type="button" onclick="APP.translateAllLanguages()" class="col-span-2 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">ترجمة كل اللغات وتأكيدها</button></div>` +
      `<div id="lexiconStatus" class="text-[11px] font-bold text-sky-900"></div></div>` +
      `<form onsubmit="APP.addLanguage(event)" class="bg-white rounded-2xl border p-3 space-y-2"><h3 class="font-extrabold text-sm">ابحث وأضف لغة</h3>` +
      `<p class="text-[11px] text-slate-500">الأساسية: العربية والإنجليزية والأمهرية. اكتب اسم اللغة ليُبحث عنها في الإنترنت ثم أضفها. عند اختيارها تُترجم صفحات التطبيق.</p>` +
      `<div class="flex gap-2"><input id="langCatalogQuery" oninput="APP.filterLanguageCatalog(this.value)" placeholder="مثال: أورومو، فرنسية، Oromo" class="flex-1 border rounded-xl p-2.5 text-xs font-bold" />` +
      `<button type="button" onclick="APP.searchLanguageOnline(document.getElementById('langCatalogQuery').value, true)" class="px-3 rounded-xl bg-sky-700 text-white text-xs font-extrabold">بحث</button></div>` +
      `<div id="langCatalogHits" class="space-y-1"></div>` +
      `<div class="grid grid-cols-2 gap-2"><input id="newLangCode" placeholder="رمز مثل fr" class="border rounded-xl p-2 text-xs font-bold" dir="ltr" /><input id="newLangName" placeholder="اسم اللغة" class="border rounded-xl p-2 text-xs font-bold" /></div>` +
      `<select id="newLangDir" class="w-full border rounded-xl p-2 text-xs font-bold"><option value="ltr">لغة تُكتب من اليسار، والواجهة تبقى عربية</option><option value="rtl">لغة تُكتب من اليمين، والواجهة تبقى عربية</option></select>` +
      `<button class="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold" type="submit">إضافة اللغة التي اخترتها</button></form>` +
      `<form onsubmit="APP.addLexiconWord(event)" class="bg-white rounded-2xl border p-3 space-y-2"><h3 class="font-extrabold text-sm">كلمة جديدة</h3><input id="newWordAr" placeholder="الكلمة بالعربية" class="w-full border rounded-xl p-2 text-xs font-bold" /><button class="w-full py-2 rounded-xl border text-xs font-extrabold" type="submit">أضفها إلى القاموس</button></form>` +
      `<div class="space-y-1.5">${rows || `<p class="text-xs text-slate-400">لا توجد كلمات مطابقة.</p>`}${keys.length > (app.lexiconLimit || 160) ? `<button type="button" onclick="APP.lexiconLimit=(APP.lexiconLimit||160)+160; APP.render()" class="w-full py-2 rounded-xl bg-white border text-xs font-extrabold">عرض بقية الكلمات</button>` : ""}</div>` +
      (langs.some((lang) => !lang.builtin) ? `<div class="space-y-1">${langs.filter((lang) => !lang.builtin).map((lang) => `<button type="button" onclick="APP.removeLanguage('${lang.code}')" class="w-full py-2 rounded-xl bg-rose-50 text-rose-800 text-xs font-bold">حذف لغة ${esc(lang.name)}</button>`).join("")}</div>` : "") +
      `</div>`
    );
  }

  APP.openLexiconEditor = function (key) {
    ensureLexicon(this.state);
    const modal = document.getElementById("modalContainer");
    const fields = this.state.languages
      .map((lang) => {
        const value = lexiconText(lang.code, key);
        return `<label class="block text-[11px] font-bold text-slate-600">${esc(lang.name)}</label><textarea id="lex_${lang.code}" rows="2" dir="${lang.dir}" class="w-full border rounded-xl p-2 text-xs mb-2">${esc(value)}</textarea>`;
      })
      .join("");
    modal.innerHTML =
      `<div class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-2 max-h-[90vh] overflow-y-auto"><div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">ترجمة الكلمة</h3><button type="button" onclick="APP.forceCloseModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>` +
      fields +
      `<button type="button" onclick="APP.aiTranslateOne('${key}')" class="w-full py-2.5 rounded-xl bg-sky-700 text-white text-xs font-extrabold">ترجمة هذه الكلمة بالذكاء</button>` +
      `<button type="button" onclick="APP.saveLexiconEntry('${key}')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">حفظ الترجمة</button></div>`;
    modal.classList.remove("hidden");
  };

  APP.saveLexiconEntry = function (key) {
    ensureLexicon(this.state);
    this.state.languages.forEach((lang) => {
      const input = document.getElementById("lex_" + lang.code);
      if (!input) return;
      if (!this.state.i18nOverrides[lang.code]) this.state.i18nOverrides[lang.code] = {};
      this.state.i18nOverrides[lang.code][key] = input.value.trim();
    });
    this.saveState();
    this.applyLanguage();
    this.forceCloseModal();
    this.render();
    this.toast("حُفظت ترجمة الكلمة");
  };

  function parseJsonObject(text) {
    const cleaned = String(text || "").replace(/```json|```/gi, "").trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    try {
      const obj = JSON.parse(cleaned.slice(start, end + 1));
      return obj && typeof obj === "object" ? obj : null;
    } catch (error) {
      return null;
    }
  }

  async function translateBatch(app, lang, pairs) {
    const meta = app.state.languages.find((item) => item.code === lang);
    const prompt =
      "Translate these Arabic beekeeping app labels into " +
      (meta ? meta.name : lang) +
      ". Return ONLY a JSON object mapping the same keys to translated strings. Keys:\n" +
      JSON.stringify(Object.fromEntries(pairs));
    const result = await app.askAi({ mode: "chat", prompt });
    if (!result || !result.ok) return null;
    return parseJsonObject(result.text);
  }

  APP.aiTranslateOne = async function (key) {
    const ar = (document.getElementById("lex_ar")?.value || lexiconText("ar", key)).trim();
    if (!ar) return;
    this.toast("جارٍ ترجمة الكلمة…");
    const langs = this.state.languages.filter((lang) => lang.code !== "ar");
    for (const lang of langs) {
      const translated = await translateBatch(this, lang.code, [[key, ar]]);
      const field = document.getElementById("lex_" + lang.code);
      if (field && translated && translated[key]) field.value = String(translated[key]);
    }
    this.toast("راجِع الترجمة ثم احفظ");
  };

  APP.translateAllLanguages = async function () {
    const langs = (this.state.languages || []).filter((lang) => lang.code !== "ar");
    if (!langs.length) {
      this.toast("لا توجد لغات غير العربية");
      return;
    }
    if (!window.confirm("ترجمة كل الكلمات إلى " + langs.length + " لغات؟ قد تستغرق العملية وقتاً.")) return;
    for (const lang of langs) {
      this.lexiconTarget = lang.code;
      await this.translateLexicon(true);
    }
    this.toast("تمت ترجمة كل اللغات المتاحة");
  };

  APP.translateLexicon = async function (overwrite) {
    if (this._lexiconBusy) return;
    if (!window.confirm(overwrite ? "إعادة ترجمة كل الكلمات لهذه اللغة؟" : "ترجمة الكلمات الناقصة لهذه اللغة؟")) return;
    ensureLexicon(this.state);
    const lang = this.lexiconTarget || "en";
    if (lang === "ar") return;
    const pending = lexiconKeys().filter((key) => {
      const ar = String(lexiconText("ar", key)).trim();
      if (!ar) return false;
      if (overwrite) return true;
      return !String(lexiconText(lang, key)).trim();
    });
    const status = document.getElementById("lexiconStatus");
    if (!pending.length) {
      if (status) status.textContent = "هذه اللغة مكتملة.";
      return;
    }
    this._lexiconBusy = true;
    if (!this.state.i18nOverrides[lang]) this.state.i18nOverrides[lang] = {};
    let done = 0;
    for (let index = 0; index < pending.length; index += 12) {
      const slice = pending.slice(index, index + 12);
      if (status) status.textContent = "ترجمة " + Math.min(index + slice.length, pending.length) + " من " + pending.length + "…";
      const pairs = slice.map((key) => [key, lexiconText("ar", key)]);
      const translated = await translateBatch(this, lang, pairs);
      if (!translated) {
        this._lexiconBusy = false;
        if (status) status.textContent = "توقفت الترجمة. تحقق من مفتاح الذكاء ثم أكمل الناقص.";
        this.saveState();
        return;
      }
      slice.forEach((key) => {
        if (translated[key]) {
          this.state.i18nOverrides[lang][key] = String(translated[key]).slice(0, 500);
          done += 1;
        }
      });
      this.saveState();
    }
    this._lexiconBusy = false;
    this.applyLanguage();
    this.render();
    this.toast("تُرجمت " + done + " كلمة");
  };

  APP.langCatalog = [
    ["fr", "Français", "ltr", "الفرنسية"],
    ["ur", "اردو", "rtl", "الأردية"],
    ["hi", "हिन्दी", "ltr", "الهندية"],
    ["bn", "বাংলা", "ltr", "البنغالية"],
    ["ne", "नेपाली", "ltr", "النيبالية"],
    ["aa", "عفرية", "ltr", "العفرية"],
    ["so", "Soomaali", "ltr", "الصومالية"],
    ["fil", "Filipino", "ltr", "الفلبينية"],
    ["id", "Indonesia", "ltr", "الإندونيسية"],
    ["tr", "Türkçe", "ltr", "التركية"],
    ["fa", "فارسی", "rtl", "الفارسية"],
    ["ps", "پښتو", "rtl", "البشتو"],
    ["om", "Oromoo", "ltr", "الأورومية"],
    ["ti", "ትግርኛ", "ltr", "التغرينية"],
    ["sw", "Kiswahili", "ltr", "السواحيلية"],
    ["ha", "Hausa", "ltr", "الهوسا"],
    ["es", "Español", "ltr", "الإسبانية"],
    ["ru", "Русский", "ltr", "الروسية"],
    ["zh", "中文", "ltr", "الصينية"],
  ];

  APP.renderLanguageHits = function (query, remote) {
    const box = document.getElementById("langCatalogHits");
    if (!box) return;
    const q = String(query || "").trim().toLowerCase();
    const have = new Set((this.state.languages || []).map((lang) => lang.code));
    const local = this.langCatalog
      .filter((item) => {
        if (have.has(item[0])) return false;
        if (!q) return true;
        return item[0].includes(q) || item[1].toLowerCase().includes(q) || item[3].includes(query || "");
      })
      .slice(0, 6);
    const localHtml = local
      .map(
        (item) =>
          '<button type="button" onclick="APP.addInternetLanguage(\'' +
          item[0] +
          "','" +
          String(item[3]).replace(/'/g, "") +
          "','" +
          item[2] +
          '\')" class="w-full text-right px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold">' +
          item[3] +
          " — " +
          item[1] +
          "</button>",
      )
      .join("");
    const remoteHits = (remote || []).filter((item) => item && item.code && !have.has(item.code));
    this._langHits = remoteHits;
    const remoteHtml = remoteHits
      .map(
        (item, index) =>
          '<button type="button" onclick="APP.addInternetLanguage(APP._langHits[' +
          index +
          "].code, APP._langHits[" +
          index +
          "].name, APP._langHits[" +
          index +
          '].dir)" class="w-full text-right px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 text-xs font-bold"><span class="text-sky-800">من الإنترنت</span> · ' +
          (item.name || item.native) +
          " · " +
          item.code +
          (item.description ? '<span class="block text-[10px] font-normal text-slate-500">' + String(item.description).replace(/[&<>]/g, "") + "</span>" : "") +
          "</button>",
      )
      .join("");
    box.innerHTML = localHtml + remoteHtml || '<p class="text-[11px] text-slate-400">لا توجد لغة مطابقة. جرّب اسماً آخر أو اكتب الرمز بالأسفل.</p>';
  };

  APP.filterLanguageCatalog = function (query) {
    clearTimeout(this._langSearchTimer);
    this.renderLanguageHits(query, []);
    const q = String(query || "").trim();
    if (q.length < 2) return;
    this._langSearchTimer = setTimeout(() => this.searchLanguageOnline(q, false), 500);
  };

  APP.searchLanguageOnline = async function (query, manual) {
    const q = String(query || "").trim();
    const box = document.getElementById("langCatalogHits");
    if (q.length < 2) {
      this.renderLanguageHits("", []);
      return;
    }
    if (box) box.insertAdjacentHTML("afterbegin", '<p id="langSearchWait" class="text-[11px] font-bold text-sky-800">جارٍ البحث في الإنترنت…</p>');
    let items = [];
    try {
      if (typeof window.murabbiLookupLanguage === "function") {
        const result = await window.murabbiLookupLanguage({ query: q });
        if (result && result.ok && Array.isArray(result.items)) items = result.items;
      }
    } catch (error) {
      items = [];
    }
    if ((document.getElementById("langCatalogQuery")?.value || "").trim() !== q) return;
    this.renderLanguageHits(q, items);
    if (manual && !items.length) this.toast("لم يُعثر على لغة بهذا الاسم في الإنترنت");
  };

  APP.addInternetLanguage = function (code, name, dir) {
    const clean = String(code || "")
      .toLowerCase()
      .replace(/[^a-z]/g, "")
      .slice(0, 3);
    const label = String(name || clean).trim().slice(0, 40);
    if (clean.length < 2 || !label) {
      this.toast("هذه النتيجة ليست لغة يمكن إضافتها");
      return;
    }
    if (this.state.languages.some((lang) => lang.code === clean)) {
      this.setLang(clean);
      this.toast("اللغة مضافة، وتم التبديل إليها");
      return;
    }
    this.state.languages.push({ code: clean, name: label, dir: dir === "rtl" ? "rtl" : "ltr", builtin: false });
    if (!window.MURABBI_I18N[clean]) window.MURABBI_I18N[clean] = { dir: dir === "rtl" ? "rtl" : "ltr" };
    this.saveState();
    this.setLang(clean);
    this.toast("أُضيفت " + label + ". تُترجم الصفحة الآن، وبقية الصفحات عند فتحها.");
  };

  APP.pickCatalogLanguage = function (code) {
    const item = this.langCatalog.find((lang) => lang[0] === code);
    if (!item) return;
    const codeInput = document.getElementById("newLangCode");
    const nameInput = document.getElementById("newLangName");
    const dirInput = document.getElementById("newLangDir");
    if (codeInput) codeInput.value = item[0];
    if (nameInput) nameInput.value = item[1];
    if (dirInput) dirInput.value = item[2];
    this.toast("تم اختيار " + item[3] + ". اضغط إضافة اللغة");
  };

  APP.addLanguage = async function (event) {
    event.preventDefault();
    ensureLexicon(this.state);
    const code = String(document.getElementById("newLangCode")?.value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z]/g, "")
      .slice(0, 8);
    const name = String(document.getElementById("newLangName")?.value || "").trim().slice(0, 40);
    const dir = document.getElementById("newLangDir")?.value === "rtl" ? "rtl" : "ltr";
    if (code.length < 2 || !name) {
      this.toast("اكتب رمزاً من حرفين واسم اللغة");
      return;
    }
    if (this.state.languages.some((lang) => lang.code === code)) {
      this.toast("هذه اللغة مضافة");
      return;
    }
    this.state.languages.push({ code, name, dir, builtin: false });
    if (!I18N[code]) I18N[code] = { dir };
    this.saveState();
    this.lexiconTarget = code;
    this.toast("أُضيفت اللغة. اضغط «ترجمة الناقص» ليترجم الذكاء كلمات الصفحات.");
    this.render();
  };

  APP.removeLanguage = function (code) {
    this.state.languages = this.state.languages.filter((lang) => lang.builtin || lang.code !== code);
    if (this.state.i18nOverrides) delete this.state.i18nOverrides[code];
    if (this.state.lang === code) this.state.lang = "ar";
    this.saveState();
    this.applyLanguage();
    this.render();
  };

  APP.addLexiconWord = function (event) {
    event.preventDefault();
    const ar = String(document.getElementById("newWordAr")?.value || "").trim();
    if (!ar) return;
    ensureLexicon(this.state);
    const key = "custom_" + Date.now();
    if (!this.state.i18nOverrides.ar) this.state.i18nOverrides.ar = {};
    this.state.i18nOverrides.ar[key] = ar;
    this.saveState();
    this.openLexiconEditor(key);
  };

  function renderAi(app) {
    const panel = typeof app.aiKeyPanelHtml === "function" ? app.aiKeyPanelHtml() : "<p>مفتاح الذكاء غير متاح.</p>";
    return `<div class="space-y-3 animate-fade-in">${pageHead(app.t("set_ai"), "المفتاح يبقى على هذا الجهاز ويُستخدم للتحليل وترجمة الكلمات")}${panel}</div>`;
  }

  function renderBackup(app) {
    const settings = app.state.settings || {};
    return (
      `<div class="space-y-3 animate-fade-in">${pageHead(app.t("set_backup"), "صدّر نسخة قبل تغيير الجهاز")}` +
      `<div class="bg-white rounded-2xl border p-4 space-y-2 text-xs"><label class="font-bold">Supabase URL</label><input value="${esc(settings.supabaseUrl || "")}" onchange="APP.state.settings.supabaseUrl=this.value.trim(); APP.saveState(); APP.updateSyncBadge();" class="w-full border rounded-xl p-2.5" dir="ltr" />` +
      `<label class="font-bold">Supabase Key</label><input type="password" value="${esc(settings.supabaseKey || "")}" onchange="APP.state.settings.supabaseKey=this.value.trim(); APP.saveState(); APP.updateSyncBadge();" class="w-full border rounded-xl p-2.5" dir="ltr" />` +
      `<div class="grid grid-cols-2 gap-2 pt-1"><button type="button" onclick="APP.pushStateToSupabase()" class="py-2.5 rounded-xl bg-indigo-50 border font-extrabold">رفع</button><button type="button" onclick="APP.pullStateFromSupabase()" class="py-2.5 rounded-xl bg-teal-50 border font-extrabold">جلب</button></div>` +
      `<div class="grid grid-cols-2 gap-2"><button type="button" onclick="APP.exportJsonBackup()" class="py-2.5 rounded-xl bg-emerald-50 border font-extrabold">تصدير JSON</button>` +
      `<label class="py-2.5 rounded-xl bg-amber-50 border font-extrabold text-center">استيراد JSON<input type="file" accept=".json,application/json" class="hidden" onchange="APP.importJsonBackup(event)" /></label></div>` +
      `<button type="button" onclick="APP.openLegacyMigrationModal()" class="w-full py-3 rounded-xl bg-sky-50 border font-extrabold">سحب القاعدة القديمة</button>` +
      `<button type="button" onclick="APP.openResetConfirmModal()" class="w-full py-2.5 rounded-xl bg-rose-50 border text-rose-700 font-bold">استعادة البيانات الافتراضية</button></div></div>`
    );
  }

  function renderInstall() {
    return (
      `<div class="space-y-3 animate-fade-in">${pageHead("تثبيت التطبيق", "نفس الرابط يعمل على الكمبيوتر وعلى أندرويد")}` +
      `<div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2 text-xs text-emerald-950"><p>من الكمبيوتر افتح الموقع مباشرة في المتصفح.</p><p>على أندرويد افتح Chrome ثم القائمة ⋮ واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>` +
      `<button type="button" onclick="installMurabbiPwa()" class="w-full py-3 rounded-xl bg-emerald-800 text-white font-extrabold">تثبيت الآن إن كان المتصفح جاهزاً</button></div></div>`
    );
  }

  APP.renderSettingsTab = function () {
    ensureLexicon(this.state);
    if (!this.state.settings.fontScale) this.state.settings.fontScale = "normal";
    if (!this.state.settings.theme) this.state.settings.theme = "field";
    const page = (this.settingsStack || [])[this.settingsStack.length - 1];
    if (!page) return renderHub(this);
    if (page === "appearance") return renderAppearance(this);
    if (page === "users") return renderUsers(this, false);
    if (page === "account") return renderUsers(this, true);
    if (page === "access") return this.isAdmin() ? renderAccess(this) : renderHub(this);
    if (page === "messages") return this.isAdmin() ? renderMessages(this) : renderHub(this);
    if (page === "lexicon") return this.isAdmin() ? renderLexicon(this) : renderHub(this);
    if (page === "kindops" && this.isAdmin() && typeof this.renderKindOpsPage === "function") return this.renderKindOpsPage();
    if (page === "ai") return this.isAdmin() ? renderAi(this) : renderHub(this);
    if (page === "backup") return this.isAdmin() ? renderBackup(this) : renderHub(this);
    if (page === "desktop") return this.isAdmin() ? renderDesktop(this) : renderHub(this);
    if (page === "install") return renderInstall();
    if (page === "activity" && typeof this.renderActivityPage === "function") return this.renderActivityPage();
    if (page === "ops" && this.isAdmin() && typeof this.renderOpsPage === "function") return this.renderOpsPage();
    if (page === "roadmap" && typeof this.renderRoadmapPage === "function") return this.renderRoadmapPage();
    return renderHub(this);
  };

  const originalBack = APP.handleHardwareBack;
  APP.handleHardwareBack = function () {
    if ((this.viewStack || []).length) return originalBack.call(this);
    if (this.activeTab === "settings" && this.settingsStack && this.settingsStack.length) {
      this.settingsStack.pop();
      this._userNav = true;
      this.renderHeader();
      this.render();
      window.scrollTo(0, 0);
      return;
    }
    return originalBack.call(this);
  };

  const originalSwitch = APP.switchTab;
  APP.switchTab = function (tab) {
    if (tab !== "settings" && !this.canPage(tab)) {
      this.toast("هذه الصفحة غير ظاهرة لهذا الحساب");
      return;
    }
    this.settingsStack = [];
    return originalSwitch.call(this, tab);
  };

  const originalNav = APP.updateNavStyles;
  APP.updateNavStyles = function () {
    originalNav.call(this);
    const buttons = [...document.querySelectorAll(".nav-btn")];
    let visible = 0;
    buttons.forEach((btn) => {
      const show = this.canPage(btn.dataset.nav);
      btn.classList.toggle("hidden", !show);
      if (show) visible += 1;
    });
    const grid = document.querySelector("nav .grid");
    if (grid && visible) grid.style.gridTemplateColumns = "repeat(" + visible + ", minmax(0, 1fr))";
  };

  const originalRender = APP.render;
  APP.render = function () {
    if (this.activeTab !== "settings" && !this.canPage(this.activeTab)) this.activeTab = "home";
    this.applyChrome();
    const html = originalRender.call(this);
    this.updateNavStyles();
    const page = (this.settingsStack || [])[this.settingsStack.length - 1];
    if (page === "lexicon") setTimeout(() => this.filterLanguageCatalog(document.getElementById("langCatalogQuery")?.value || ""), 0);
    return html;
  };

  const originalInit = APP.init;
  APP.init = function () {
    originalInit.call(this);
    const cols = Number(this.state?.settings?.hivesGridCols);
    if (cols === 2 || cols === 3 || cols === 4) this.hivesGridCols = cols;
    this.applyChrome();
    this.updateNavStyles();
    this.render();
  };

  const originalPush = APP.pushView;
  APP.pushView = function (view) {
    if (view && view.name === "inspection_form" && !this.canAction("hive_inspect")) {
      this.toast("الفحص غير متاح لهذا الحساب");
      return;
    }
    if (view && view.name === "hive_detail" && !this.canAction("hive_open")) {
      this.toast("فتح الخلية غير متاح لهذا الحساب");
      return;
    }
    return originalPush.call(this, view);
  };

  function guard(name, key) {
    const original = APP[name];
    if (typeof original !== "function") return;
    APP[name] = function () {
      if (!this.canAction(key)) {
        this.toast("هذا الخيار غير متاح لهذا الحساب");
        return;
      }
      return original.apply(this, arguments);
    };
  }

  guard("openOcrScannerModal", "hive_ocr");
  guard("openBoostWithdrawModal", "hive_boost");
  guard("openAddHiveModal", "hive_add");
  guard("saveNewHive", "hive_add");
  guard("deleteHiveForever", "hive_delete");
  guard("saveHiveClassification", "hive_classify");
  guard("saveInspectionForm", "hive_inspect");
  guard("openCreateTaskModal", "task_create");
  guard("openAddExpenseModal", "expense_add");
  guard("openAddPaymentModal", "expense_add");
  guard("openMigrationWizardModal", "hive_migrate");
  guard("openCreateTaskModal", "task_create");
  guard("markTaskHiveExecuted", "task_complete");
  guard("openAddExpenseModal", "expense_add");
  guard("openAddPaymentModal", "expense_add");
  guard("runAiHiveEvaluation", "inspect_ai");

  const originalMessage = APP.openNewMessageModal;
  if (typeof originalMessage === "function") {
    APP.openNewMessageModal = function (type) {
      const kind = type || "assignment";
      if (!this.canAction("msg_send") || !this.canAction("msg_" + kind)) {
        this.toast("هذا النوع من الرسائل غير متاح لهذا الحساب");
        return;
      }
      return originalMessage.apply(this, arguments);
    };
  }

  function stripPerm(html) {
    let next = html;
    ["inspect_queen", "inspect_varroa", "inspect_voice", "inspect_photo", "inspect_notes", "inspect_ai"].forEach((key) => {
      if (APP.canAction(key)) return;
      next = next.replace(new RegExp("<!--perm:" + key + "-->[\\s\\S]*?<!--/perm:" + key + "-->", "g"), "");
    });
    if (!APP.canAction("inspect_photo")) {
      next = next.replace(/<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">[\s\S]*?<\/div><\/div>/, "");
    }
    return next;
  }

  const originalInspection = APP.renderInspectionFormView;
  APP.renderInspectionFormView = function (hiveId) {
    return stripPerm(originalInspection.call(this, hiveId));
  };

  function hideButtons(html, pattern) {
    return html.replace(pattern, "");
  }

  const originalHome = APP.renderHomeTab;
  APP.renderHomeTab = function () {
    let html = originalHome.call(this);
    if (!this.canAction("hive_ocr")) html = hideButtons(html, /<button onclick="APP\.openOcrScannerModal\(\)"[\s\S]*?<\/button>/);
    if (!this.canAction("hive_boost")) html = hideButtons(html, /<button onclick="APP\.openBoostWithdrawModal\([^"]*\)"[\s\S]*?<\/button>/);
    if (!this.canAction("hive_migrate")) html = hideButtons(html, /<button onclick="APP\.openMigrationWizardModal\(\)"[\s\S]*?<\/button>/);
    if (!this.canAction("msg_send") || !this.canAction("msg_voice")) html = hideButtons(html, /<button onclick="APP\.openNewMessageModal\('voice'\)"[\s\S]*?<\/button>/);
    if (!this.canAction("report_ai")) html = hideButtons(html, /<button onclick="APP\.reportsSubTab='ai_studio';[\s\S]*?<\/button>/);
    return html;
  };

  const originalTasks = APP.renderTasksTab;
  APP.renderTasksTab = function () {
    let html = originalTasks.call(this);
    if (!this.canAction("task_create")) {
      html = hideButtons(html, /<button onclick="APP\.openCreateTaskModal\(\)"[\s\S]*?<\/button>/);
      html = hideButtons(html, /<button type="button" onclick="APP\.composeFromTemplate\('task'[\s\S]*?<\/button>/g);
    }
    if (!this.canAction("task_complete")) {
      html = hideButtons(html, /<button type="button" onclick="APP\.markTaskHiveExecuted\([\s\S]*?<\/button>/g);
      html = hideButtons(html, /<button type="button" onclick="APP\.undoTaskHive\([\s\S]*?<\/button>/g);
    }
    return html;
  };

  const originalMessages = APP.renderMessagesTab;
  APP.renderMessagesTab = function () {
    let html = originalMessages.call(this);
    ["assignment", "appreciation", "alert", "voice"].forEach((type) => {
      if (!this.canAction("msg_send") || !this.canAction("msg_" + type)) {
        html = hideButtons(html, new RegExp('<button onclick="APP\\.openNewMessageModal\\(\'' + type + "'\\)\"[\\s\\S]*?<\\/button>", "g"));
      }
    });
    if (!this.canAction("msg_send")) html = hideButtons(html, /<button type="button" onclick="APP\.composeFromTemplate\([\s\S]*?<\/button>/g);
    return html;
  };

  const originalExpenses = APP.renderExpensesTab;
  if (typeof originalExpenses === "function") {
    APP.renderExpensesTab = function () {
      let html = originalExpenses.call(this);
      if (!this.canAction("expense_add")) {
        html = hideButtons(html, /<button onclick="APP\.openAddExpenseModal\(\)"[\s\S]*?<\/button>/);
        html = hideButtons(html, /<button onclick="APP\.openAddPaymentModal\(\)"[\s\S]*?<\/button>/);
      }
      return html;
    };
  }

  function archiveDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("no-idb"));
        return;
      }
      const request = window.indexedDB.open("murabbi-desktop", 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains("kv")) request.result.createObjectStore("kv");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function archivePut(key, value) {
    return archiveDb().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction("kv", "readwrite");
      tx.objectStore("kv").put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    }));
  }

  function archiveGet(key) {
    return archiveDb().then((db) => new Promise((resolve) => {
      const request = db.transaction("kv", "readonly").objectStore("kv").get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    })).catch(() => null);
  }

  function safeFileName(value) {
    return String(value || "ملف").replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 90) || "ملف";
  }

  function fileExt(dataUrl, fallback) {
    const mime = (String(dataUrl).match(/^data:([^;,]+)/) || [])[1] || "";
    if (mime.indexOf("png") >= 0) return "png";
    if (mime.indexOf("webp") >= 0) return "webp";
    if (mime.indexOf("webm") >= 0) return "webm";
    if (mime.indexOf("mp4") >= 0 || mime.indexOf("m4a") >= 0) return "m4a";
    if (mime.indexOf("mpeg") >= 0) return "mp3";
    if (mime.indexOf("ogg") >= 0) return "ogg";
    if (mime.indexOf("wav") >= 0) return "wav";
    if (mime.indexOf("jpeg") >= 0 || mime.indexOf("jpg") >= 0) return "jpg";
    return fallback;
  }

  function dataUrlToBlob(dataUrl) {
    const comma = String(dataUrl).indexOf(",");
    const mime = (String(dataUrl).match(/^data:([^;,]+)/) || [])[1] || "application/octet-stream";
    const binary = atob(String(dataUrl).slice(comma + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  async function writeBlob(dir, name, blob) {
    const handle = await dir.getFileHandle(name, { create: true });
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
  }

  async function ensureMedia(app) {
    if (typeof app.hydratePhotos === "function") {
      try { await app.hydratePhotos(); } catch (error) { /* تبقى الملفات الموجودة */ }
    }
    const cloud = window.murabbiCloud;
    if (typeof cloud !== "function") return;
    const photos = [];
    (app.state.hives || []).forEach((hive) => (hive.photos || []).forEach((photo) => photos.push(photo)));
    for (let i = 0; i < photos.length; i += 1) {
      const photo = photos[i];
      if (photo.dataUrl || !photo.cloud) continue;
      const id = photo.mediaId || photo.id;
      if (!id) continue;
      const got = await cloud({ action: "getMedia", id });
      if (got && got.ok && got.dataUrl) photo.dataUrl = got.dataUrl;
    }
    const clips = [];
    (app.state.hives || []).forEach((hive) => (hive.inspections || []).forEach((item) => clips.push(item)));
    (app.state.messages || []).forEach((item) => clips.push(item));
    for (let i = 0; i < clips.length; i += 1) {
      const clip = clips[i];
      if (clip.audioDataUrl || !clip.audioCloud || !clip.audioId) continue;
      const got = await cloud({ action: "getMedia", id: clip.audioId });
      if (got && got.ok && got.dataUrl) clip.audioDataUrl = got.dataUrl;
    }
  }

  function catalogHtml(photos, audios, when) {
    const cards = photos.map((item) => (
      "<figure><img src=\"" + item.file + "\" alt=\"\"><figcaption>" + item.title + "</figcaption></figure>"
    )).join("");
    const sounds = audios.map((item) => (
      "<article><p>" + item.title + "</p><audio controls src=\"" + item.file + "\"></audio></article>"
    )).join("");
    return "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>نسخة المربي الذكي</title>" +
      "<style>body{font-family:Tahoma,sans-serif;margin:0;background:#f4f7f5;color:#122}header,main{padding:16px}h1{margin:0 0 6px}figure,article{background:#fff;border-radius:14px;padding:10px;margin:0 0 12px}img{width:100%;border-radius:10px}figcaption,p{font-size:14px;font-weight:700}audio{width:100%}</style></head><body>" +
      "<header><h1>نسخة المربي الذكي على الكمبيوتر</h1><p>آخر سحب: " + when + " — الصور " + photos.length + " — الصوت " + audios.length + "</p></header><main><h2>الصور</h2>" +
      (cards || "<p>لا توجد صور.</p>") + "<h2>الصوت</h2>" + (sounds || "<p>لا توجد تسجيلات.</p>") + "</main></body></html>";
  }

  function hivePlace(hive) {
    const letter = String(hive.partner || "").trim() || String(hive.code || "X").split(/[-_\s]/)[0] || "X";
    const fromCode = String(hive.code || "").replace(/^[A-Za-z\u0600-\u06FF]+[-_\s]*/, "");
    const num = String(hive.num || "").replace(/\D/g, "") || fromCode.replace(/\D/g, "");
    const folder = letter + (num || safeFileName(hive.code || hive.id || "خلية"));
    return { letter: safeFileName(letter), folder: safeFileName(folder) };
  }

  async function childDir(dir, name) {
    return dir.getDirectoryHandle(safeFileName(name), { create: true });
  }

  function dataUrlBytes(dataUrl) {
    const comma = String(dataUrl).indexOf(",");
    const binary = atob(String(dataUrl).slice(comma + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc ^= bytes[i];
      for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
    return (~crc) >>> 0;
  }

  function buildZip(files) {
    const encoder = new TextEncoder();
    const now = new Date();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const locals = [];
    const central = [];
    let offset = 0;
    files.forEach((file) => {
      const name = encoder.encode(file.name);
      const crc = crc32(file.bytes);
      const local = new Uint8Array(30 + name.length);
      const view = new DataView(local.buffer);
      view.setUint32(0, 0x04034b50, true);
      view.setUint16(4, 20, true);
      view.setUint16(10, time, true);
      view.setUint16(12, date, true);
      view.setUint32(14, crc, true);
      view.setUint32(18, file.bytes.length, true);
      view.setUint32(22, file.bytes.length, true);
      view.setUint16(26, name.length, true);
      local.set(name, 30);
      locals.push(local, file.bytes);
      const row = new Uint8Array(46 + name.length);
      const rowView = new DataView(row.buffer);
      rowView.setUint32(0, 0x02014b50, true);
      rowView.setUint16(4, 20, true);
      rowView.setUint16(6, 20, true);
      rowView.setUint16(12, time, true);
      rowView.setUint16(14, date, true);
      rowView.setUint32(16, crc, true);
      rowView.setUint32(20, file.bytes.length, true);
      rowView.setUint32(24, file.bytes.length, true);
      rowView.setUint16(28, name.length, true);
      rowView.setUint32(42, offset, true);
      row.set(name, 46);
      central.push(row);
      offset += local.length + file.bytes.length;
    });
    const centralSize = central.reduce((sum, row) => sum + row.length, 0);
    const end = new Uint8Array(22);
    const endView = new DataView(end.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(8, files.length, true);
    endView.setUint16(10, files.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, offset, true);
    return new Blob(locals.concat(central, [end]), { type: "application/zip" });
  }

  function collectHivePhotos(app, hiveId) {
    const files = [];
    const listed = [];
    const hives = (app.state.hives || []).filter((hive) => !hiveId || hive.id === hiveId);
    hives.forEach((hive) => {
      const place = hivePlace(hive);
      const used = {};
      (hive.photos || []).forEach((photo, index) => {
        if (!photo.dataUrl || photo.dataUrl.indexOf("data:") !== 0) return;
        const ext = fileExt(photo.dataUrl, "jpg");
        let name = safeFileName((photo.date || photo.createdAt || index) + "-" + (photo.side || "صورة") + "." + ext);
        if (used[name]) {
          used[name] += 1;
          name = name.replace(/(\.[^.]+)$/, "-" + used[name] + "$1");
        } else used[name] = 1;
        const path = "صور/" + place.letter + "/" + place.folder + "/" + name;
        files.push({ name: path, bytes: dataUrlBytes(photo.dataUrl), hive, place });
        listed.push({ file: path.split("/").map(encodeURIComponent).join("/"), title: esc(place.folder + " • " + (photo.side || "صورة")) });
      });
    });
    return { files, listed };
  }

  APP.downloadPhotoArchive = async function (hiveId) {
    this.toast("جارٍ جمع الصور من الموقع…");
    try {
      await ensureMedia(this);
      const packed = collectHivePhotos(this, hiveId || "");
      if (!packed.files.length) {
        this.toast("لا توجد صور محفوظة لهذه الخلية");
        return;
      }
      const blob = buildZip(packed.files);
      const place = hiveId ? hivePlace((this.state.hives || []).find((hive) => hive.id === hiveId) || {}) : null;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = place ? place.folder + ".zip" : "صور-المنحل.zip";
      document.body.appendChild(link);
      link.click();
      link.remove();
      this.toast("بدأ تنزيل " + packed.files.length + " صورة");
    } catch (error) {
      this.toast("تعذر تجهيز ملف الصور");
    }
  };

  function renderDesktop(app) {
    const settings = app.state.settings || {};
    const folder = settings.desktopArchiveFolder || "لم يُختر مجلد بعد";
    const when = settings.desktopArchiveAt ? new Date(settings.desktopArchiveAt).toLocaleString("ar") : "لم يُسحب بعد";
    const on = !!settings.desktopArchiveOnOpen;
    return (
      "<div class=\"space-y-3 animate-fade-in\">" + pageHead("نسخة الكمبيوتر", "مجلد ثابت عندك فيه البيانات والصور والصوت") +
      "<div class=\"bg-white rounded-2xl border border-slate-200 p-4 space-y-2 text-xs text-slate-700\">" +
      "<p>الصور لا تنزل كل صورة وحدها. مجلد <b>صور</b>، ثم مجلد حرف الشريك مثل <b>T</b>، ثم مجلد الخلية والحرف ملاصق للرقم مثل <b>T101</b>، وداخله كل صور تلك الخلية.</p>" +
      "<p>المجلد الحالي: <b>" + esc(folder) + "</b></p><p>آخر سحب: " + esc(when) + "</p>" +
      "<p>المتصفح لا يعمل وحده مع تشغيل ويندوز. ثبّت الموقع، ثم ضع اختصاره في مجلد بدء التشغيل <span dir=\"ltr\">shell:startup</span>. إذا كان السحب التلقائي شغّالاً والإذن ممنوحاً، تتحدث النسخة عند الفتح.</p></div>" +
      "<button type=\"button\" onclick=\"APP.pickDesktopFolder()\" class=\"w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-extrabold\">اختيار مجلد الحفظ</button>" +
      "<button type=\"button\" onclick=\"APP.downloadPhotoArchive()\" class=\"w-full py-3 rounded-xl bg-sky-800 text-white text-sm font-extrabold\">تنزيل كل الصور في ملف واحد</button>" +
      "<button type=\"button\" onclick=\"APP.pullDesktopArchive()\" class=\"w-full py-3 rounded-xl bg-emerald-800 text-white text-sm font-extrabold\">حفظ الصور في المجلد حسب الخلية</button>" +
      "<button type=\"button\" onclick=\"APP.setDesktopArchiveOnOpen(" + (on ? "false" : "true") + ")\" class=\"w-full py-3 rounded-xl border text-sm font-extrabold " + (on ? "bg-emerald-50 border-emerald-400" : "bg-white border-slate-200") + "\">" + (on ? "السحب عند فتح التطبيق: شغّال" : "السحب عند فتح التطبيق: متوقف") + "</button>" +
      "<div id=\"desktopArchiveStatus\" class=\"text-[11px] font-bold text-emerald-900\"></div></div>"
    );
  }

  APP.pickDesktopFolder = async function () {
    if (typeof window.showDirectoryPicker !== "function") {
      this.toast("افتح الموقع في Chrome أو Edge على الكمبيوتر");
      return;
    }
    try {
      const handle = await window.showDirectoryPicker({ mode: "readwrite", id: "murabbi-archive" });
      await archivePut("folder", handle);
      this.state.settings.desktopArchiveFolder = handle.name;
      this.saveState();
      this.toast("تم اختيار المجلد");
      this.render();
    } catch (error) {
      if (error && error.name !== "AbortError") this.toast("تعذر اختيار المجلد");
    }
  };

  APP.setDesktopArchiveOnOpen = function (on) {
    this.state.settings.desktopArchiveOnOpen = !!on;
    this.saveState();
    this.render();
  };

  APP.pullDesktopArchive = async function (silent) {
    const status = document.getElementById("desktopArchiveStatus");
    const say = (text) => { if (status) status.textContent = text; };
    const handle = await archiveGet("folder");
    if (!handle) {
      if (!silent) this.toast("اختر مجلد الحفظ أولاً");
      return;
    }
    const options = { mode: "readwrite" };
    let allowed = false;
    try {
      allowed = (await handle.queryPermission(options)) === "granted";
      if (!allowed && !silent) allowed = (await handle.requestPermission(options)) === "granted";
    } catch (error) {
      allowed = false;
    }
    if (!allowed) {
      say("المجلد معروف، لكن المتصفح يطلب الإذن. اضغط سحب الآن وأنت في الصفحة.");
      return;
    }
    say("جارٍ سحب البيانات والصور والصوت…");
    try {
      await ensureMedia(this);
      const photosRoot = await handle.getDirectoryHandle("صور", { create: true });
      const audioRoot = await handle.getDirectoryHandle("صوت", { create: true });
      const photos = [];
      const audios = [];
      const hives = this.state.hives || [];
      for (let h = 0; h < hives.length; h += 1) {
        const hive = hives[h];
        const place = hivePlace(hive);
        const photoDir = await childDir(await childDir(photosRoot, place.letter), place.folder);
        const soundDir = await childDir(await childDir(audioRoot, place.letter), place.folder);
        const used = {};
        const unique = (name) => {
          const clean = safeFileName(name);
          if (!used[clean]) {
            used[clean] = 1;
            return clean;
          }
          used[clean] += 1;
          const dot = clean.lastIndexOf(".");
          const stem = dot > 0 ? clean.slice(0, dot) : clean;
          const ext = dot > 0 ? clean.slice(dot) : "";
          return stem + "-" + used[clean] + ext;
        };
        const list = hive.photos || [];
        for (let i = 0; i < list.length; i += 1) {
          const photo = list[i];
          if (!photo.dataUrl || photo.dataUrl.indexOf("data:") !== 0) continue;
          const ext = fileExt(photo.dataUrl, "jpg");
          const name = unique((photo.date || photo.createdAt || i) + "-" + (photo.side || "صورة") + "." + ext);
          await writeBlob(photoDir, name, dataUrlToBlob(photo.dataUrl));
          photos.push({ file: ["صور", place.letter, place.folder, name].map(encodeURIComponent).join("/"), title: esc(place.folder + " • " + (photo.side || "صورة")) });
        }
        const inspections = hive.inspections || [];
        for (let i = 0; i < inspections.length; i += 1) {
          const item = inspections[i];
          if (!item.audioDataUrl || item.audioDataUrl.indexOf("data:") !== 0) continue;
          const ext = fileExt(item.audioDataUrl, "webm");
          const name = unique("فحص-" + (item.date || item.createdAt || i) + "." + ext);
          await writeBlob(soundDir, name, dataUrlToBlob(item.audioDataUrl));
          audios.push({ file: ["صوت", place.letter, place.folder, name].map(encodeURIComponent).join("/"), title: esc("فحص " + place.folder) });
        }
      }
      const messages = this.state.messages || [];
      const messageDir = await childDir(audioRoot, "رسائل");
      const messageNames = {};
      for (let i = 0; i < messages.length; i += 1) {
        const item = messages[i];
        if (!item.audioDataUrl || item.audioDataUrl.indexOf("data:") !== 0) continue;
        const ext = fileExt(item.audioDataUrl, "webm");
        let name = safeFileName("رسالة-" + (item.date || i) + "." + ext);
        if (messageNames[name]) {
          messageNames[name] += 1;
          name = name.replace(/(\.[^.]+)$/, "-" + messageNames[name] + "$1");
        } else messageNames[name] = 1;
        await writeBlob(messageDir, name, dataUrlToBlob(item.audioDataUrl));
        audios.push({ file: ["صوت", "رسائل", name].map(encodeURIComponent).join("/"), title: "رسالة صوتية" });
      }
      const when = new Date().toLocaleString("ar");
      const slim = JSON.parse(JSON.stringify(this.state, (key, value) => (key === "dataUrl" || key === "audioDataUrl" ? undefined : value)));
      await writeBlob(handle, "البيانات.json", new Blob([JSON.stringify(slim)], { type: "application/json" }));
      await writeBlob(handle, "فهرس.html", new Blob([catalogHtml(photos, audios, when)], { type: "text/html" }));
      this.state.settings.desktopArchiveAt = new Date().toISOString();
      this.state.settings.desktopArchiveFolder = handle.name;
      this.saveState();
      say("تم الحفظ في المجلد: " + photos.length + " صورة و " + audios.length + " تسجيلاً. افتح فهرس.html داخل المجلد.");
      if (!silent) this.toast("اكتمل سحب نسخة الكمبيوتر");
    } catch (error) {
      say("تعذر إكمال السحب. تأكد أن المجلد ما زال موجوداً ثم أعد المحاولة.");
    }
  };

  const previousBoot = window.bootMurabbi;
  if (typeof previousBoot === "function") {
    window.bootMurabbi = function () {
      previousBoot();
      setTimeout(() => {
        const settings = window.APP && window.APP.state && window.APP.state.settings;
        if (settings && settings.desktopArchiveOnOpen && window.APP.isAdmin && window.APP.isAdmin()) {
          window.APP.pullDesktopArchive(true);
        }
      }, 2000);
    };
  }
})();
