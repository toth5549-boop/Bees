/* مفاتيح الذكاء، لغات العمال، وفحص/دعم منفصل للحديث والبلدي */
(function () {
  if (!window.APP) return;

  const DEFAULTS = {
    modern: {
      inspect: { frames: true, supers: true, pattern: true, feed: true, queen: true, varroa: true },
      ops: [
        { id: "brood", label: "برواز حضنة مغلقة", unit: "برواز", stock: "framesBrood" },
        { id: "honey", label: "برواز عسل", unit: "برواز", stock: "framesHoney" },
        { id: "bees", label: "برواز نحل حاضن", unit: "برواز", stock: "framesBees" },
        { id: "pollen", label: "برواز حبوب لقاح", unit: "برواز", stock: "framesPollen" },
      ],
    },
    logs: {
      inspect: { strength: true, brood: true, honey: true, entrance: true, cover: true, length: true, queen: true, varroa: false },
      ops: [
        { id: "bees", label: "نقل نحل بالدخان", unit: "دفعة", stock: "beeLoads" },
        { id: "comb", label: "قص قرص من الجذع", unit: "قرص", stock: "combCount" },
      ],
    },
    shamrani: {
      inspect: { strength: true, brood: true, honey: true, discs: true, queen: true, varroa: false },
      ops: [
        { id: "disc", label: "نقل قرص شمراني", unit: "قرص", stock: "discCount" },
        { id: "bees", label: "ضم نحل", unit: "دفعة", stock: "beeLoads" },
      ],
    },
    muhayli: {
      inspect: { strength: true, brood: true, honey: true, box: true, queen: true, varroa: false },
      ops: [
        { id: "comb", label: "نقل قرص محايل", unit: "قرص", stock: "combCount" },
        { id: "bees", label: "نقل نحل", unit: "دفعة", stock: "beeLoads" },
      ],
    },
    jizani: {
      inspect: { strength: true, brood: true, honey: true, mouth: true, queen: true, varroa: false },
      ops: [
        { id: "bees", label: "نقل نحل من الفوهة", unit: "دفعة", stock: "beeLoads" },
        { id: "comb", label: "نقل قرص جيزاني", unit: "قرص", stock: "combCount" },
      ],
    },
  };

  const KIND_LABELS = {
    modern: "خلية حديثة",
    logs: "بلدي — جذوع شجر",
    shamrani: "بلدي — شمراني",
    muhayli: "بلدي — محايل",
    jizani: "بلدي — جيزاني",
  };

  const INSPECT_LABELS = {
    frames: "براويز النحل والحضنة والعسل",
    supers: "عدد العاسلات",
    pattern: "انتظام الحضنة",
    feed: "التغذية",
    queen: "حالة الملكة",
    varroa: "علاج الفاروا",
    strength: "قوة الطائفة",
    brood: "مستوى الحضنة",
    honey: "مخزون العسل",
    entrance: "فتحة المدخل",
    cover: "سلامة غطاء الجذع",
    length: "طول الجذع",
    discs: "عدد أقراص الشمراني",
    box: "حجم صندوق المحايل",
    mouth: "كثافة النحل على الفوهة",
  };

  const LANG_PACKS = [
    { code: "ur", name: "اردو", dir: "rtl", phrases: { nav_home: "مرکزی", nav_hives: "چھتے", nav_tasks: "کام", nav_messages: "پیغامات", nav_expenses: "اخراجات", nav_reports: "رپورٹس", nav_settings: "ترتیبات", light_strong: "عمدہ", light_medium: "درمیانی", light_weak: "مدد درکار", light_empty: "خالی", status_done: "مکمل", status_pending: "جاری", new_inspection: "نیا معائنہ", boost_withdraw: "منتقل", set_appearance: "ظاہری شکل", set_back: "واپس" } },
    { code: "bn", name: "বাংলা", dir: "ltr", phrases: { nav_home: "হোম", nav_hives: "মৌচাক", nav_tasks: "কাজ", nav_messages: "বার্তা", nav_expenses: "খরচ", nav_reports: "প্রতিবেদন", nav_settings: "সেটিংস", light_strong: "চমৎকার", light_medium: "মাঝারি", light_weak: "সহায়তা লাগবে", light_empty: "খালি", status_done: "সম্পন্ন", status_pending: "চলছে", new_inspection: "নতুন পরিদর্শন", boost_withdraw: "ফ্রেম স্থানান্তর", set_appearance: "চেহারা", set_back: "ফিরে যান" } },
    { code: "hi", name: "हिन्दी", dir: "ltr", phrases: { nav_home: "होम", nav_hives: "छत्ते", nav_tasks: "कार्य", nav_messages: "संदेश", nav_expenses: "खर्च", nav_reports: "रिपोर्ट", nav_settings: "सेटिंग्स", light_strong: "उत्तम", light_medium: "मध्यम", light_weak: "सहायता चाहिए", light_empty: "खाली", status_done: "पूर्ण", status_pending: "जारी", new_inspection: "नई जाँच", boost_withdraw: "फ्रेम स्थानांतरण", set_appearance: "रूप", set_back: "वापस" } },
    { code: "ne", name: "नेपाली", dir: "ltr", phrases: { nav_home: "गृह", nav_hives: "घार", nav_tasks: "कार्य", nav_messages: "सन्देश", nav_expenses: "खर्च", nav_reports: "प्रतिवेदन", nav_settings: "सेटिङ", light_strong: "उत्कृष्ट", light_medium: "मध्यम", light_weak: "सहयोग चाहिन्छ", light_empty: "खाली", status_done: "सकियो", status_pending: "जारी", new_inspection: "नयाँ जाँच", boost_withdraw: "फ्रेम सार्ने", set_appearance: "रूप", set_back: "पछाडि" } },
    { code: "so", name: "Soomaali", dir: "ltr", phrases: { nav_home: "Bogga hore", nav_hives: "Shinnida", nav_tasks: "Hawlaha", nav_messages: "Farriimaha", nav_expenses: "Kharashaadka", nav_reports: "Warbixinaha", nav_settings: "Dejinta", light_strong: "Wanaagsan", light_medium: "Dhexdhexaad", light_weak: "Taageero", light_empty: "Madhan", status_done: "Dhamaaday", status_pending: "Socda", new_inspection: "Baaritaan cusub", boost_withdraw: "Wareejin", set_appearance: "Muuqaal", set_back: "Dib u noqo" } },
    { code: "fil", name: "Filipino", dir: "ltr", phrases: { nav_home: "Tahanan", nav_hives: "Mga pukyutan", nav_tasks: "Mga gawain", nav_messages: "Mensahe", nav_expenses: "Gastos", nav_reports: "Ulat", nav_settings: "Mga setting", light_strong: "Napakahusay", light_medium: "Katamtaman", light_weak: "Kailangan tulong", light_empty: "Walang laman", status_done: "Tapos na", status_pending: "Isinasagawa", new_inspection: "Bagong inspeksyon", boost_withdraw: "Paglipat ng frame", set_appearance: "Anyo", set_back: "Bumalik" } },
    { code: "id", name: "Indonesia", dir: "ltr", phrases: { nav_home: "Beranda", nav_hives: "Sarang", nav_tasks: "Tugas", nav_messages: "Pesan", nav_expenses: "Biaya", nav_reports: "Laporan", nav_settings: "Pengaturan", light_strong: "Sangat baik", light_medium: "Sedang", light_weak: "Perlu bantuan", light_empty: "Kosong", status_done: "Selesai", status_pending: "Berjalan", new_inspection: "Inspeksi baru", boost_withdraw: "Pindah sisiran", set_appearance: "Tampilan", set_back: "Kembali" } },
    { code: "fr", name: "Français", dir: "ltr", phrases: { nav_home: "Accueil", nav_hives: "Ruches", nav_tasks: "Tâches", nav_messages: "Messages", nav_expenses: "Dépenses", nav_reports: "Rapports", nav_settings: "Réglages", light_strong: "Forte", light_medium: "Moyenne", light_weak: "À soutenir", light_empty: "Vide", status_done: "Terminé", status_pending: "En cours", new_inspection: "Nouvelle visite", boost_withdraw: "Transfert de cadres", set_appearance: "Apparence", set_back: "Retour" } },
  ];

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
      if (char === "&") return "&" + "amp;";
      if (char === "<") return "&" + "lt;";
      if (char === ">") return "&" + "gt;";
      if (char === '"') return "&" + "quot;";
      return "&" + "#39;";
    });
  }

  function kindKey(hive) {
    if (!hive || hive.hiveCategory !== "traditional") return "modern";
    const sub = hive.traditionalSubtype;
    return DEFAULTS[sub] ? sub : "logs";
  }

  APP.ensureKindProfiles = function () {
    const settings = this.state.settings || (this.state.settings = {});
    if (!settings.kindOps) settings.kindOps = {};
    Object.keys(DEFAULTS).forEach((key) => {
      if (!settings.kindOps[key]) {
        settings.kindOps[key] = JSON.parse(JSON.stringify(DEFAULTS[key]));
        return;
      }
      settings.kindOps[key].inspect = Object.assign({}, DEFAULTS[key].inspect, settings.kindOps[key].inspect || {});
      if (!Array.isArray(settings.kindOps[key].ops) || !settings.kindOps[key].ops.length) {
        settings.kindOps[key].ops = JSON.parse(JSON.stringify(DEFAULTS[key].ops));
      }
    });
  };

  APP.ensureBaseLanguages = function () {
    if (!this.state) return;
    if (!Array.isArray(this.state.languages)) this.state.languages = [];
    const before = this.state.languages.length;
    this.state.languages = this.state.languages.filter((lang) => !lang.auto);
    const removedAuto = before !== this.state.languages.length;
    const base = [
      { code: "ar", name: "العربية", dir: "rtl", builtin: true },
      { code: "en", name: "English", dir: "ltr", builtin: true },
      { code: "am", name: "አማርኛ", dir: "ltr", builtin: true },
      { code: "aa", name: "عفرية", dir: "ltr", builtin: true },
    ];
    base.forEach((item) => {
      if (!this.state.languages.some((lang) => lang.code === item.code)) this.state.languages.push(item);
    });
    const codes = new Set(this.state.languages.map((lang) => lang.code));
    if (!codes.has(this.state.lang)) this.state.lang = "ar";
    this.registerUiPhrases();
    if (removedAuto || this.state.baseLangV !== 3) {
      this.state.baseLangV = 3;
      this.saveState();
      if (typeof this.applyLanguage === "function") this.applyLanguage();
    }
  };

  APP.ensureAutoLanguages = function () {
    this.ensureBaseLanguages();
  };

  APP.detectAndStoreAiKey = function (raw) {
    const key = String(raw || "").trim().replace(/\s+/g, "");
    if (key.length < 16) return "";
    let provider = "";
    if (key.indexOf("gsk_") === 0) provider = "groq";
    else if (key.indexOf("AIza") === 0) provider = "gemini";
    else if (key.indexOf("xai-") === 0) provider = "xai";
    else if (key.indexOf("sk-or-") === 0) provider = "openrouter";
    else if (key.indexOf("sk-") === 0) provider = "openai";
    else return "";
    const settings = this.state.settings;
    if (provider === "gemini") settings.geminiApiKey = key;
    if (provider === "xai") settings.xaiApiKey = key;
    if (provider === "openai") settings.openaiApiKey = key;
    if (provider === "openrouter") settings.openrouterApiKey = key;
    if (provider === "groq") settings.groqApiKey = key;
    settings.aiProvider = provider;
    this.saveState();
    return provider;
  };

  APP.autoBindAi = async function () {
    if (this._aiAutoTried || !this.state) return;
    this._aiAutoTried = true;
    const settings = this.state.settings || (this.state.settings = {});
    if (!settings.aiProvider) settings.aiProvider = "builtin";
    if (settings.aiProvider === "builtin") {
      if (settings.groqApiKey) settings.aiProvider = "groq";
      else if (settings.openrouterApiKey) settings.aiProvider = "openrouter";
      else if (settings.geminiApiKey) settings.aiProvider = "gemini";
      else if (settings.xaiApiKey) settings.aiProvider = "xai";
      else if (settings.openaiApiKey) settings.aiProvider = "openai";
    }
    if (typeof this.askAi !== "function") {
      this.saveState();
      return;
    }
    const ping = await this.askAi({ mode: "ping", provider: "builtin", prompt: "ping" });
    settings.aiBuiltinReady = !!(ping && ping.ok);
    if (settings.aiBuiltinReady && !settings.geminiApiKey && !settings.xaiApiKey && !settings.openaiApiKey && !settings.openrouterApiKey && !settings.groqApiKey) {
      settings.aiProvider = "builtin";
    }
    this.saveState();
  };

  APP.commitPastedAiKey = function (value) {
    const provider = this.detectAndStoreAiKey(value);
    if (!provider) {
      this.toast("لم يُعرف المفتاح. الصق مفتاح Groq الذي يبدأ بـ gsk_");
      return;
    }
    this.toast("حُفظ مفتاح " + provider + " على هذا الجهاز");
    this.render();
  };

  APP.pasteAiKeyFromClipboard = async function () {
    let text = "";
    try {
      text = await navigator.clipboard.readText();
    } catch (error) {
      this.toast("اسمح بقراءة الحافظة أو الصق المفتاح في الحقل");
      return;
    }
    const provider = this.detectAndStoreAiKey(text);
    if (!provider) {
      this.toast("لم يُعثر في الحافظة على مفتاح Groq أو OpenRouter");
      return;
    }
    this.toast("حُفظ مفتاح " + provider + " تلقائياً");
    this.render();
  };

  const originalPanel = APP.aiKeyPanelHtml;
  if (typeof originalPanel === "function") {
    APP.aiKeyPanelHtml = function () {
      const ready = this.state.settings && this.state.settings.aiBuiltinReady;
      return (
        originalPanel.call(this) +
        '<div class="rounded-2xl border border-slate-200 bg-white p-3 space-y-2">' +
        '<div class="font-extrabold text-sm text-slate-900">حفظ المفتاح تلقائياً</div>' +
        '<p class="text-[11px] text-slate-500">لا تُسحب المفاتيح من الإنترنت. الصق مفتاحك هنا فيُعرف نوعه ويُحفظ على هذا الجهاز. Grok المدمج ' +
        (ready ? "جاهز على الخادم." : "يُجرَّب تلقائياً عند فتح التطبيق.") +
        "</p>" +
        '<input id="aiKeyCatch" type="password" placeholder="الصق gsk_… أو sk-or-…" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs" onchange="APP.commitPastedAiKey(this.value)" />' +
        '<button type="button" onclick="APP.pasteAiKeyFromClipboard()" class="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold">قراءة الحافظة وحفظ المفتاح</button></div>'
      );
    };
  }

  function select(id, label, options, current) {
    const opts = [["", "لم يُفحص"]].concat(options);
    const cur = current == null ? "" : String(current);
    return (
      '<label class="block text-[11px] font-bold text-slate-600">' + esc(label) + "</label>" +
      '<select id="' + id + '" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold mb-2">' +
      opts.map((opt) => '<option value="' + esc(opt[0]) + '"' + (cur === opt[0] ? " selected" : "") + ">" + esc(opt[1]) + "</option>").join("") +
      "</select>"
    );
  }

  function numField(id, label, value) {
    return (
      '<label class="block text-[11px] font-bold text-slate-600">' + esc(label) + "</label>" +
      '<input id="' + id + '" type="number" min="0" max="40" value="' + esc(value ?? "") + '" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-black text-center mb-2" />'
    );
  }

  function workerAllows(action) {
    if (typeof APP.isAdmin === "function" && APP.isAdmin()) return true;
    if (typeof APP.canAction !== "function") return true;
    return APP.canAction(action);
  }

  function kindPanel(hive, inspect) {
    const state = hive.kindState || {};
    const bits = [];
    const traditional = kindKey(hive) !== "modern";
    if (!traditional) {
      if (inspect.supers && workerAllows("inspect_precise")) bits.push(numField("insSupers", "عدد العاسلات", hive.supers || 0));
      if (inspect.pattern && workerAllows("inspect_brood")) bits.push(select("insPattern", "انتظام الحضنة", [["even", "منتظمة"], ["spotty", "متقطعة"], ["drone", "ذكرية"]], ""));
      if (inspect.feed && workerAllows("inspect_notes")) bits.push(select("insFeed", "التغذية", [["none", "لا توجد"], ["sugar", "محلول سكري"], ["protein", "تغذية بروتين"]], ""));
    } else if (workerAllows("hive_inspect")) {
      if (inspect.entrance && workerAllows("inspect_notes")) bits.push(select("insEntrance", "فتحة المدخل", [["tight", "ضيقة"], ["normal", "طبيعية"], ["wide", "واسعة"]], ""));
      if (inspect.length && workerAllows("inspect_notes")) bits.push(numField("insLogLength", "طول الجذع بالتقريب (سم)", ""));
      if (inspect.cover && workerAllows("inspect_notes")) bits.push(select("insCover", "غطاء الجذع", [["sound", "سليم"], ["cracked", "متشقق"], ["open", "مفتوح"]], ""));
      if (inspect.discs && workerAllows("inspect_precise")) bits.push(numField("insDiscCount", "عدد أقراص الشمراني", ""));
      if (inspect.box && workerAllows("inspect_notes")) bits.push(select("insBoxSize", "حجم صندوق المحايل", [["small", "صغير"], ["medium", "وسط"], ["large", "كبير"]], ""));
      if (inspect.mouth && workerAllows("inspect_bees")) bits.push(select("insMouth", "النحل على فوهة الجيزاني", [["low", "قليل"], ["mid", "متوسط"], ["high", "كثيف"]], ""));
    }
    if (!bits.length) return "";
    return '<div data-kind-panel="1" data-kind-key="' + esc(kindKey(hive)) + '" class="rounded-2xl border border-amber-200 bg-amber-50 p-3 space-y-1"><div class="text-xs font-extrabold text-amber-950">' + esc(KIND_LABELS[kindKey(hive)] || "") + "</div>" + bits.join("") + "</div><!--/kind-panel-->";
  }

  function hiddenFrames() {
    return (
      '<input type="hidden" id="insFramesBees" value="" />' +
      '<input type="hidden" id="insFramesBrood" value="" />' +
      '<input type="hidden" id="insFramesHoney" value="" />' +
      '<input type="hidden" id="insFramesPollen" value="" />'
    );
  }

  const originalInspection = APP.renderInspectionFormView;
  APP.renderInspectionFormView = function (hiveId) {
    let html = originalInspection.call(this, hiveId);
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return html;
    this.ensureKindProfiles();
    const key = kindKey(hive);
    const inspect = this.state.settings.kindOps[key].inspect;
    const panel = kindPanel(hive, inspect);
    const frameAnchor = '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">';
    const statusAnchor = '<div class="grid grid-cols-2 gap-3">';
    if (key !== "modern" || inspect.frames === false) {
      const start = html.indexOf(frameAnchor);
      const statusAt = html.indexOf(statusAnchor, start + 1);
      if (start >= 0 && statusAt > start) html = html.slice(0, start) + hiddenFrames() + panel + html.slice(statusAt);
    } else {
      const statusAt = html.indexOf(statusAnchor);
      if (statusAt >= 0) html = html.slice(0, statusAt) + panel + html.slice(statusAt);
    }
    if (inspect.queen === false) html = html.replace(/<!--perm:inspect_queen-->[\s\S]*?<!--\/perm:inspect_queen-->/, "");
    if (inspect.varroa === false) html = html.replace(/<!--perm:inspect_varroa-->[\s\S]*?<!--\/perm:inspect_varroa-->/, "");
    html = html.replace("تسجيل فحص الخلية " + hive.code, "فحص " + (KIND_LABELS[key] || "") + " • " + hive.code);
    return html;
  };

  const originalSaveInspection = APP.saveInspectionForm;
  APP.saveInspectionForm = function (hiveId) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    const read = (id) => document.getElementById(id);
    const data = {};
    ["insSupers", "insPattern", "insFeed", "insStrength", "insBroodLevel", "insHoneyStore", "insEntrance", "insLogLength", "insCover", "insDiscCount", "insBoxSize", "insMouth"].forEach((id) => {
      if (read(id)) data[id] = read(id).value;
    });
    const ok = originalSaveInspection.call(this, hiveId);
    if (ok === false || !hive) return ok;
    const kind = kindKey(hive);
    hive.kindState = hive.kindState || {};
    if (data.insSupers != null) hive.supers = Number(data.insSupers || 0);
    if (data.insPattern) hive.kindState.pattern = data.insPattern;
    if (data.insFeed) hive.kindState.feed = data.insFeed;
    if (data.insStrength) hive.kindState.strength = data.insStrength;
    if (data.insBroodLevel) hive.kindState.brood = data.insBroodLevel;
    if (data.insHoneyStore) hive.kindState.honey = data.insHoneyStore;
    if (data.insEntrance) hive.kindState.entrance = data.insEntrance;
    if (data.insLogLength) hive.kindState.logLength = Number(data.insLogLength || 0);
    if (data.insCover) hive.kindState.cover = data.insCover;
    if (data.insDiscCount) hive.kindState.discCount = Number(data.insDiscCount || 0);
    if (data.insBoxSize) hive.kindState.boxSize = data.insBoxSize;
    if (data.insMouth) hive.kindState.mouth = data.insMouth;
    if (kind !== "modern" && data.insStrength) {
      const scores = { weak: 42, medium: 68, strong: 90, swarm: 35 };
      hive.score = scores[data.insStrength] || hive.score;
    }
    const latest = (hive.inspections || [])[0];
    if (latest) {
      latest.kind = kind;
      latest.kindData = Object.assign({}, hive.kindState, { supers: hive.supers || 0 });
    }
    this.saveState();
    return ok;
  };

  function stockValue(hive, stock) {
    if (!hive) return 0;
    if (stock.indexOf("frames") === 0 || stock === "supers") return Number(hive[stock] || 0);
    return Number((hive.kindState || {})[stock] || 0);
  }

  function applyStock(hive, stock, delta) {
    if (stock.indexOf("frames") === 0 || stock === "supers") {
      hive[stock] = Math.max(0, Number(hive[stock] || 0) + delta);
      return;
    }
    hive.kindState = hive.kindState || {};
    hive.kindState[stock] = Math.max(0, Number(hive.kindState[stock] || 0) + delta);
  }

  APP.openBoostWithdrawModal = function (hiveId) {
    if (!this.canAction("hive_boost")) {
      this.toast("هذا الخيار غير متاح لهذا الحساب");
      return;
    }
    const hive = this.state.hives.find((item) => item.id === hiveId) || this.state.hives[0];
    if (!hive) return;
    this.ensureKindProfiles();
    const key = kindKey(hive);
    const ops = (this.state.settings.kindOps[key].ops || []).filter((op) => {
      const action = { brood: "xfer_brood", honey: "xfer_honey", bees: "xfer_bees", pollen: "xfer_honey", comb: "xfer_comb", disc: "xfer_comb" }[op.id] || "hive_boost";
      return workerAllows(action);
    });
    if (!ops.length) {
      this.toast("خيارات النقل غير ظاهرة لهذا الحساب");
      return;
    }
    const same = this.state.hives.filter((item) => item.id !== hive.id && kindKey(item) === key);
    const others = same.length ? same : this.state.hives.filter((item) => item.id !== hive.id);
    const modal = document.getElementById("modalContainer");
    NAV_GUARD.watchForm("دعم " + hive.code, () => APP.executeBoostWithdraw(hive.id));
    NAV_GUARD.pushHistoryState("modal_boost_kind");
    modal.innerHTML =
      '<div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-base text-amber-950">دعم وسحب — ' + esc(KIND_LABELS[key]) + " " + esc(hive.code) +
      '</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<p class="app-hint text-[11px] text-slate-500">' + (key === "modern" ? "النقل بالبراويز بين الخلايا الحديثة فقط." : "نظام البلدي لا يستخدم براويز الخلايا الحديثة. النقل حسب نوع الصندوق.") + "</p>" +
      '<label class="font-bold text-xs text-slate-700">العملية</label>' +
      '<select id="bwOp" class="w-full border rounded-xl p-2.5 text-xs font-bold">' +
      ops.map((op) => '<option value="' + esc(op.id) + '">' + esc(op.label) + " (" + esc(op.unit) + ") — الرصيد " + stockValue(hive, op.stock) + "</option>").join("") +
      "</select>" +
      '<label class="font-bold text-xs text-slate-700">الاتجاه</label>' +
      '<select id="bwDirection" class="w-full border rounded-xl p-2.5 text-xs font-bold"><option value="boost">دعم ' + esc(hive.code) + " من خلية أخرى</option><option value=\"withdraw\">سحب من " + esc(hive.code) + " إلى خلية أخرى</option></select>" +
      '<label class="font-bold text-xs text-slate-700">الخلية الأخرى من نفس النوع</label>' +
      '<select id="bwOtherHive" class="w-full border rounded-xl p-2.5 text-xs font-bold">' +
      others.map((item) => '<option value="' + item.id + '">' + esc(item.code) + " • " + esc(KIND_LABELS[kindKey(item)] || "") + "</option>").join("") +
      "</select>" +
      '<label class="font-bold text-xs text-slate-700">العدد</label><input id="bwCount" type="number" min="1" max="8" value="1" class="w-full border rounded-xl p-2 text-center font-black" />' +
      '<input id="bwNotes" type="text" placeholder="ملاحظة" class="w-full border rounded-xl p-2 text-xs" />' +
      (this.isAdmin() ? '<button type="button" onclick="APP.openKindOpsSettings(\'' + key + '\')" class="w-full py-2 rounded-xl border border-amber-300 text-xs font-extrabold text-amber-950">تعديل نظام هذا النوع</button>' : "") +
      '<button type="button" onclick="APP.executeBoostWithdraw(\'' + hive.id + '\')" class="w-full py-3 rounded-xl bg-amber-500 text-emerald-950 font-extrabold">اعتماد النقل</button></div>';
    modal.classList.remove("hidden");
  };

  APP.executeBoostWithdraw = function (hiveId) {
    if (!this.canAction("hive_boost")) return false;
    const hive = this.state.hives.find((item) => item.id === hiveId);
    const other = this.state.hives.find((item) => item.id === document.getElementById("bwOtherHive")?.value);
    if (!hive || !other) return false;
    this.ensureKindProfiles();
    const key = kindKey(hive);
    if (kindKey(other) !== key) {
      this.toast("لا يُنقل بين الحديث والبلدي أو بين نوعين بلديين مختلفين");
      return false;
    }
    const op = (this.state.settings.kindOps[key].ops || []).find((item) => item.id === document.getElementById("bwOp")?.value) || this.state.settings.kindOps[key].ops[0];
    const dir = document.getElementById("bwDirection")?.value || "boost";
    const count = Math.max(1, parseInt(document.getElementById("bwCount")?.value || "1", 10));
    const notes = (document.getElementById("bwNotes")?.value || "").trim();
    const donor = dir === "boost" ? other : hive;
    const receiver = dir === "boost" ? hive : other;
    if (stockValue(donor, op.stock) < count && (op.stock.indexOf("frames") === 0 || op.stock === "supers")) {
      this.toast("رصيد الخلية المانحة لا يكفي");
      return false;
    }
    applyStock(donor, op.stock, -count);
    applyStock(receiver, op.stock, count);
    if (key === "modern") {
      receiver.status = "active";
      if (receiver.score != null && receiver.score !== "") receiver.score = Math.min(100, Number(receiver.score) + count * 6);
      if (donor.score != null && donor.score !== "") donor.score = Math.max(35, Number(donor.score) - count * 3);
    } else {
      receiver.status = "active";
      if (receiver.score != null && receiver.score !== "") receiver.score = Math.min(100, Number(receiver.score) + 8);
    }
    const today = new Date().toISOString().slice(0, 10);
    this.state.frameTransfersLog = this.state.frameTransfersLog || [];
    this.state.frameTransfersLog.unshift({
      id: "tr_" + Date.now(),
      date: today,
      donorCode: donor.code,
      recipientCode: receiver.code,
      frameType: op.label,
      unit: op.unit,
      system: key,
      count,
      by: this.getCurrentUser().name,
      notes,
    });
    this.markHiveCompletedInTasks(receiver.id);
    this.saveState();
    this.forceCloseModal();
    this.render();
    this.toast("تم نقل " + count + " " + op.unit + " من " + donor.code + " إلى " + receiver.code);
    return true;
  };

  APP.openKindOpsSettings = function (kind) {
    this.kindOpsTab = kind && DEFAULTS[kind] ? kind : "modern";
    this.forceCloseModal();
    this.activeTab = "settings";
    this.viewStack = [];
    this.settingsStack = ["kindops"];
    this.updateNavStyles();
    this.renderHeader();
    this.render();
  };

  APP.renderKindOpsPage = function () {
    this.ensureKindProfiles();
    const current = DEFAULTS[this.kindOpsTab] ? this.kindOpsTab : "modern";
    this.kindOpsTab = current;
    const profile = this.state.settings.kindOps[current];
    const tabs = Object.keys(KIND_LABELS)
      .map((key) => '<button type="button" onclick="APP.kindOpsTab=\'' + key + '\'; APP.render()" class="px-2.5 py-2 rounded-xl text-[11px] font-extrabold border shrink-0 ' + (key === current ? "bg-emerald-800 text-white border-emerald-800" : "bg-white") + '">' + esc(KIND_LABELS[key]) + "</button>")
      .join("");
    const checks = Object.keys(profile.inspect)
      .map((flag) => '<label class="flex items-center gap-2 rounded-xl border px-2 py-2 text-xs font-bold ' + (profile.inspect[flag] ? "border-emerald-300 bg-emerald-50" : "border-slate-200") + '"><input data-inspect-flag="' + flag + '" type="checkbox" class="accent-emerald-700" ' + (profile.inspect[flag] ? "checked" : "") + " />" + esc(INSPECT_LABELS[flag] || flag) + "</label>")
      .join("");
    const ops = profile.ops
      .map(
        (op, index) =>
          '<div data-op-row="' + index + '" class="grid grid-cols-[1fr_88px_auto] gap-1">' +
          '<input data-op-label value="' + esc(op.label) + '" class="border rounded-xl p-2 text-xs font-bold" />' +
          '<input data-op-unit value="' + esc(op.unit) + '" class="border rounded-xl p-2 text-xs" />' +
          '<button type="button" onclick="APP.removeKindOp(' + index + ')" class="px-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">حذف</button></div>',
      )
      .join("");
    const prefill = !!this.state.settings.prefillLastInspection;
    return (
      '<div class="space-y-3 animate-fade-in">' +
      '<div class="flex items-center gap-2 bg-white rounded-2xl border p-3"><button type="button" onclick="APP.closeSettingsPage()" class="px-3 py-2 rounded-xl bg-emerald-800 text-white text-xs font-extrabold">→ رجوع</button><div><h2 class="font-black text-base">فحص ودعم حسب النوع</h2><p class="text-[11px] text-slate-500">كل نوع يحتفظ بحقوله وعمليات النقل الخاصة به.</p></div></div>' +
      '<button type="button" onclick="APP.state.settings.prefillLastInspection=!APP.state.settings.prefillLastInspection; APP.saveState(); APP.render()" class="w-full text-right rounded-2xl border p-3 ' + (prefill ? "bg-emerald-50 border-emerald-300" : "bg-white border-slate-200") + '"><span class="block font-extrabold text-sm">' + (prefill ? "مفعّل: الفحص الجديد يظهر آخر فحص" : "الفحص الجديد يبدأ فارغاً") + "</span><span class=\"block text-[11px] text-slate-500\">اضغط للتبديل. الفارغ يحفظ ما يُختار فقط، ويمكن الحفظ بصورة أو ملاحظة دون تقييم.</span></button>" +
      '<div class="flex gap-1.5 overflow-x-auto">' + tabs + "</div>" +
      '<div class="bg-white rounded-2xl border p-3 space-y-2"><h3 class="font-extrabold text-sm">حقول الفحص</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">' + checks + "</div></div>" +
      '<div class="bg-white rounded-2xl border p-3 space-y-2"><h3 class="font-extrabold text-sm">عمليات الدعم والسحب</h3><p class="text-[11px] text-slate-500">الاسم ووحدة العد. الحذف يوقف العملية من نافذة النقل.</p>' + ops +
      '<button type="button" onclick="APP.addKindOp()" class="w-full py-2 rounded-xl border text-xs font-extrabold">+ عملية</button></div>' +
      '<button type="button" onclick="APP.saveKindOpsForm()" class="w-full py-3 rounded-xl bg-emerald-800 text-white font-extrabold">حفظ نظام ' + esc(KIND_LABELS[current]) + "</button></div>"
    );
  };

  APP.saveKindOpsForm = function () {
    this.ensureKindProfiles();
    const current = this.kindOpsTab || "modern";
    const profile = this.state.settings.kindOps[current];
    document.querySelectorAll("[data-inspect-flag]").forEach((input) => {
      profile.inspect[input.dataset.inspectFlag] = input.checked;
    });
    document.querySelectorAll("[data-op-row]").forEach((row) => {
      const index = Number(row.dataset.opRow);
      if (!profile.ops[index]) return;
      profile.ops[index].label = row.querySelector("[data-op-label]").value.trim() || profile.ops[index].label;
      profile.ops[index].unit = row.querySelector("[data-op-unit]").value.trim() || profile.ops[index].unit;
    });
    this.saveState();
    this.toast("حُفظ نظام " + (KIND_LABELS[current] || ""));
    this.render();
  };

  APP.addKindOp = function () {
    this.saveKindOpsForm();
    const current = this.kindOpsTab || "modern";
    const stock = current === "modern" ? "framesBrood" : "beeLoads";
    this.state.settings.kindOps[current].ops.push({ id: "op_" + Date.now(), label: "عملية جديدة", unit: current === "modern" ? "برواز" : "دفعة", stock });
    this.saveState();
    this.render();
  };

  APP.removeKindOp = function (index) {
    this.saveKindOpsForm();
    const ops = this.state.settings.kindOps[this.kindOpsTab || "modern"].ops;
    if (ops.length < 2) {
      this.toast("أبقِ عملية واحدة على الأقل");
      return;
    }
    ops.splice(index, 1);
    this.saveState();
    this.render();
  };

  const UI_PHRASES = [
    ["مرحباً،", "Hello,", "ሰላም,"],
    ["ملخص المنحل والإشارات الضوئية", "Apiary summary and signals", "የንብ ማጠቃለያ"],
    ["صلاحية المدير الكاملة", "Full manager access", "ሙሉ የአስተዳዳሪ ፈቃድ"],
    ["نطاق عامل مخصص", "Limited worker scope", "የሰራተኛ ወሰን"],
    ["برنامج علاج الفاروا المعتمد (أوكساليك + زيوت عطرية)", "Varroa program (oxalic + oils)", "የቫሮአ ሕክምና"],
    ["المهام ←", "Tasks", "ተግባራት"],
    ["ترحيل منحل / موقع جديد", "Move apiary / new site", "የንብ ቦታ ማዛወር"],
    ["نقل خلايا لموقع أو دفاية", "Move hives to a site", "ቀፎዎችን ማዛወር"],
    ["ملصقات دائرية مثل 423", "Round tags such as 423", "ክብ መለያ"],
    ["تحديث فوري للخليتين", "Updates both hives", "ሁለቱንም ያዘምናል"],
    ["آخر التوجيهات والبطاقات الميدانية", "Latest field notes", "የመስክ መልዕክቶች"],
    ["عرض الكل ←", "See all", "ሁሉንም እይ"],
    ["في الصف:", "Per row:", "በረድፍ:"],
    ["شجرة", "Tree", "ዛፍ"],
    ["ترحيل", "Move", "አዛውር"],
    ["خلية", "Hive", "ቀፎ"],
    ["فحص", "Inspect", "ምርመራ"],
    ["دعم", "Boost", "ድጋፍ"],
    ["فلتر", "Filter", "ማጣሪያ"],
    ["إخفاء", "Hide", "ደብቅ"],
    ["لا توجد خلايا مطابقة لخيارات البحث أو الفلترة الحالية.", "No hives match this filter.", "ምንም ቀፎ አልተገኘም"],
    ["المهام والتكليفات متعددة الخلايا", "Multi-hive tasks", "የብዙ ቀፎ ተግባራት"],
    ["مهمة جديدة", "New task", "አዲስ ተግባር"],
    ["لا توجد مهام مسجلة في نطاقك حالياً.", "No tasks in your scope.", "ምንም ተግባር የለም"],
    ["تم التنفيذ", "Done", "ተጠናቋል"],
    ["الرسائل والتوجيهات الصوتية والبطاقات", "Messages and voice notes", "መልዕክቶች"],
    ["رسالة / بطاقة", "Message", "መልዕክት"],
    ["تكليف ميداني", "Field task", "የመስክ ሥራ"],
    ["بطاقة شكر", "Thank-you card", "የምስጋና ካርድ"],
    ["تعميم", "Notice", "ማስታወቂያ"],
    ["صوتية", "Voice", "ድምፅ"],
    ["الكل", "All", "ሁሉ"],
    ["المصروفات", "Expenses", "ወጪዎች"],
    ["التقارير", "Reports", "ሪፖርቶች"],
    ["الإعدادات", "Settings", "ቅንብሮች"],
    ["كل قسم في صفحة. زر الرجوع يعيدك إلى هذه القائمة ثم يخرج من الإعدادات.", "Each section is a page. Back returns here, then leaves settings.", "እያንዳንዱ ክፍል ገጽ ነው"],
    ["المظهر", "Appearance", "ገጽታ"],
    ["اللغة، ألوان الواجهة، وحجم الخط", "Language, colors, and text size", "ቋንቋ፣ ቀለም እና ፊደል"],
    ["المستخدمون", "Users", "ተጠቃሚዎች"],
    ["صلاحيات العمل", "Work permissions", "የሥራ ፈቃድ"],
    ["الرسائل والقوالب", "Messages and templates", "መልዕክቶች እና ቅጾች"],
    ["الترجمة واللغات", "Translation", "ትርጉም"],
    ["الذكاء الاصطناعي", "Artificial intelligence", "አርቴፊሻል ኢንተለጀንስ"],
    ["النسخ والسحابة", "Backup and cloud", "መጠባበቂያ"],
    ["تثبيت التطبيق", "Install the app", "መተግበሪያ ጫን"],
    ["فحص ودعم حسب النوع", "Inspection by hive type", "ምርመራ በቀፎ ዓይነት"],
    ["نظام للحديثة وآخر للبلدي، ويمكن تعديله", "Separate modern and traditional systems", "ዘመናዊ እና ባህላዊ"],
    ["رجوع للإعدادات", "Back to settings", "ወደ ቅንብር"],
    ["بحث برقم الخلية (101, 423) أو الموقع...", "Search hive number or site...", "ቁጥር ወይም ቦታ ፈልግ..."],
    ["اكتب نص التكليف أو بطاقة الشكر أو التعميم هنا...", "Write the message here...", "መልዕክቱን እዚህ ጻፍ..."],
    ["تسجيل فحص جديد", "New inspection", "አዲስ ምርመራ"],
    ["حفظ الفحص واعتماد الإشارة الضوئية والمهام", "Save inspection", "ምርመራውን አስቀምጥ"],
    ["خلايا عامرة", "Active hives", "ንብ ያላቸው"],
    ["صناديق فارغة", "Empty boxes", "ባዶ ቀፎዎች"],
    ["متوسط القوة", "Average strength", "አማካይ ጥንካሬ"],
    ["مليانة", "Full", "ሙሉ"],
  ];

  APP.registerUiPhrases = function () {
    const dict = window.MURABBI_I18N;
    if (!dict) return;
    const rows = UI_PHRASES.concat(window.MURABBI_UI_LEXICON || []);
    rows.forEach((row, index) => {
      const key = "ui_" + index;
      if (!dict.ar) dict.ar = {};
      if (!dict.en) dict.en = { dir: "ltr" };
      if (!dict.am) dict.am = { dir: "ltr" };
      if (!dict.ar[key]) dict.ar[key] = row[0];
      if (!dict.en[key]) dict.en[key] = row[1];
      if (!dict.am[key]) dict.am[key] = row[2];
    });
  };

  const AFAR = {
    "الرئيسية": "Buxa",
    "الخلايا": "Oggoyta",
    "المهام": "Hoya",
    "الرسائل": "Faxe",
    "المصروفات": "Gubat",
    "التقارير": "Gabbaqis",
    "الإعدادات": "Qadoyta",
    "فارغة": "Kamil",
    "مليانة": "Qari",
    "قوية": "Kaxxan",
    "متوسطة": "Duma",
    "ضعيفة": "Kassisa",
    "ممتازة": "Kaxxan",
    "وسط": "Duma",
    "لا توجد": "Ma kinnim",
    "كاملة": "Qari",
    "نصف": "Duma",
    "قليلة": "Kassisa",
    "لا نحل": "Kimbir ma kinnim",
    "كثير": "Qari",
    "متوسط": "Duma",
    "قليل": "Kassisa",
    "لا يوجد": "Ma kinnim",
    "جيد": "Qari",
    "حفظ": "Diggos",
    "رجوع": "Sarra",
    "فحص": "Qoki",
    "خلية": "Oggoytu",
    "تسجيل فحص جديد": "Cusub qoki",
    "تقييم دقيق": "Qoki kaxxan",
    "قوة الطائفة": "Kimbir kaxxan",
    "الحضنة": "Kulul",
    "تغطية النحل": "Kimbir qari",
    "العسل": "Malab",
    "حبوب اللقاح": "Kaxxa",
    "صورة الخلية": "Oggoytu taswir",
    "براويز": "Farim",
    "صورة أمام": "Kabxah taswir",
    "صورة خلف": "Rorrah taswir",
    "الملكة": "Gabbala",
    "اليوم": "Asaaku",
    "الأسبوع": "Ayro",
    "الشهر": "Alsa",
  };

  APP.uiText = function (arabic) {
    const lang = this.state?.lang || "ar";
    const text = String(arabic || "");
    if (!text || lang === "ar") return text;
    const map = this.phraseMapFor ? this.phraseMapFor(lang) : null;
    if (map && map.has(text)) return map.get(text);
    const bare = text.replace(/^[^\u0600-\u06FF]+/, "").replace(/[^\u0600-\u06FF]+$/g, "").trim();
    if (map && bare && map.has(bare)) return text.replace(bare, map.get(bare));
    return text;
  };

  APP.phraseMapFor = function (lang) {
    const map = new Map();
    const rows = UI_PHRASES.concat(window.MURABBI_UI_LEXICON || []);
    rows.forEach((row, index) => {
      const key = "ui_" + index;
      const custom = this.state?.i18nOverrides?.[lang]?.[key];
      const builtin = window.MURABBI_I18N?.[lang]?.[key];
      const value = custom || builtin || (lang === "en" ? row[1] : lang === "am" ? row[2] : "");
      if (row[0] && value) map.set(row[0], value);
    });
    const arabic = window.MURABBI_I18N?.ar || {};
    Object.keys(arabic).forEach((key) => {
      const source = this.state?.i18nOverrides?.ar?.[key] || arabic[key];
      const value = this.state?.i18nOverrides?.[lang]?.[key] || window.MURABBI_I18N?.[lang]?.[key];
      if (source && value && source !== value) map.set(source, value);
    });
    const cached = this.state?.pageI18n?.[lang] || {};
    Object.keys(cached).forEach((source) => {
      if (source && cached[source]) map.set(source, cached[source]);
    });
    if (lang === "aa") Object.keys(AFAR).forEach((source) => { if (!map.has(source)) map.set(source, AFAR[source]); });
    return map;
  };

  APP.collectPageRoots = function () {
    return ["appMain", "modalContainer", "headerTitle", "headerSubtitle", "toastBanner", "unsavedGuardModal"]
      .map((id) => document.getElementById(id))
      .concat([document.querySelector("nav")])
      .filter(Boolean);
  };

  APP.translateUiText = function (text, map, keys) {
    const arabicChar = /[\u0600-\u06FF]/;
    const raw = String(text ?? "");
    const trimmed = raw.trim();
    if (!trimmed || !arabicChar.test(trimmed)) return raw;
    const dict = map || this.phraseMapFor(this.state?.lang || "ar");
    const ordered = keys || [...dict.keys()].sort((a, b) => b.length - a.length);
    if (dict.has(trimmed)) return raw.replace(trimmed, dict.get(trimmed));
    const bare = trimmed.replace(/^[^\u0600-\u06FF]+/, "").replace(/[^\u0600-\u06FF]+$/g, "").trim();
    if (bare && bare !== trimmed && dict.has(bare)) return raw.replace(bare, dict.get(bare));
    const replaceBounded = (source, key, value) => {
      let out = "";
      let index = 0;
      while (index < source.length) {
        const at = source.indexOf(key, index);
        if (at < 0) {
          out += source.slice(index);
          break;
        }
        const before = at > 0 ? source[at - 1] : "";
        const after = source[at + key.length] || "";
        if ((before && arabicChar.test(before)) || (after && arabicChar.test(after))) {
          out += source.slice(index, at + key.length);
          index = at + key.length;
          continue;
        }
        out += source.slice(index, at) + value;
        index = at + key.length;
      }
      return out;
    };
    let next = raw;
    ordered.forEach((source) => {
      if (!next.includes(source)) return;
      const letters = (source.match(arabicChar) || []).length;
      if (letters < 3) return;
      next = replaceBounded(next, source, dict.get(source));
    });
    return next;
  };

  APP.translateVisiblePage = function () {
    const lang = this.state?.lang || "ar";
    if (lang === "ar") return;
    const roots = this.collectPageRoots();
    if (!roots.length) return;
    const map = this.phraseMapFor(lang);
    const keys = [...map.keys()].sort((a, b) => b.length - a.length);
    const translate = (text) => this.translateUiText(text, map, keys);
    const missing = [];
    const seen = new Set();
    const remember = (text) => {
      const trimmed = String(text || "").trim();
      if (!trimmed || trimmed.length < 2 || trimmed.length > 220 || seen.has(trimmed) || map.has(trimmed)) return;
      if (!/[\u0600-\u06FF]/.test(trimmed)) return;
      const letters = (trimmed.match(/[\u0600-\u06FF]/g) || []).length;
      if (letters < 2) return;
      if (this._pageMissed && this._pageMissed.has(lang + "|" + trimmed)) return;
      seen.add(trimmed);
      if (missing.length < 40) missing.push(trimmed);
    };
    roots.forEach((root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "INPUT") return NodeFilter.FILTER_REJECT;
          if (parent.closest && parent.closest("#langSwitcher")) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const updated = translate(node.nodeValue);
        if (updated !== node.nodeValue) node.nodeValue = updated;
        if (/[\u0600-\u06FF]/.test(updated || "")) remember(updated);
      });
      root.querySelectorAll("[placeholder], [title], [aria-label]").forEach((field) => {
        ["placeholder", "title", "aria-label"].forEach((attr) => {
          const current = field.getAttribute(attr);
          if (!current) return;
          const updated = translate(current);
          if (updated !== current) field.setAttribute(attr, updated);
          if (/[\u0600-\u06FF]/.test(updated)) remember(updated);
        });
      });
    });
    if (missing.length) this.fillMissingPageTranslations(lang, missing);
  };

  async function webTranslate(text, lang) {
    const target = lang === "am" ? "am" : lang === "en" ? "en" : lang;
    try {
      const response = await fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(String(text).slice(0, 400)) + "&langpair=ar|" + encodeURIComponent(target));
      if (!response.ok) return "";
      const data = await response.json();
      const value = data && data.responseData && data.responseData.translatedText;
      if (!value || /MYMEMORY WARNING|QUERY LENGTH/i.test(value)) return "";
      return String(value).trim().slice(0, 500);
    } catch (error) {
      return "";
    }
  }

  APP.webTranslate = webTranslate;

  APP.fillMissingPageTranslations = async function (lang, missing) {
    if (!missing.length || this._pageTrBusy || lang === "ar") return;
    if (this._pageBatchLang !== lang || this._pageBatchTab !== this.activeTab) {
      this._pageBatchLang = lang;
      this._pageBatchTab = this.activeTab;
      this._pageBatches = 0;
    }
    if (this._pageBatches >= 12) return;
    const meta = (this.state.languages || []).find((item) => item.code === lang);
    this._pageTrBusy = true;
    this._pageBatches += 1;
    if (this._pageBatches === 1) this.toast("تُترجم بقية هذه الصفحة…");
    const result = typeof this.askAi === "function"
      ? await this.askAi({
      mode: "chat",
      prompt:
        "Translate these Arabic beekeeping-app interface strings into " +
        (meta ? meta.name : lang) +
        ". Keep numbers, emoji, and hive codes unchanged. Do not translate personal names. Return ONLY a JSON object whose keys are the original Arabic strings.\n" +
        JSON.stringify(missing),
    })
      : null;
    this._pageTrBusy = false;
    if (!this.state || this.state.lang !== lang) return;
    if (!this.state.pageI18n) this.state.pageI18n = {};
    if (!this.state.pageI18n[lang]) this.state.pageI18n[lang] = {};
    if (!this._pageMissed) this._pageMissed = new Set();
    const found = (result && result.ok && readJsonObject(result.text)) || {};
    let added = 0;
    const leftover = [];
    missing.forEach((source) => {
      const value = found[source] ? String(found[source]).trim().slice(0, 500) : "";
      if (!value || value === source) {
        leftover.push(source);
        return;
      }
      this.state.pageI18n[lang][source] = value;
      added += 1;
    });
    for (let index = 0; index < leftover.length && index < 20; index += 1) {
      const source = leftover[index];
      const web = await webTranslate(source, lang);
      if (!web || web === source) {
        this._pageMissed.add(lang + "|" + source);
        continue;
      }
      this.state.pageI18n[lang][source] = web;
      added += 1;
    }
    leftover.slice(20).forEach((source) => this._pageMissed.add(lang + "|" + source));
    const keys = Object.keys(this.state.pageI18n[lang]);
    if (keys.length > 2000) keys.slice(0, keys.length - 2000).forEach((key) => delete this.state.pageI18n[lang][key]);
    if (added) {
      this.saveState();
      this.translateVisiblePage();
    }
  };

  function readJsonObject(text) {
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

  APP.translateForWorkers = async function (text) {
    const source = String(text || "").trim();
    const base = typeof this.translateArabic === "function" ? await this.translateArabic(source) : { en: source, am: source, via: "local" };
    const pack = { ar: source, en: base.en || source, am: base.am || source, via: base.via || "ai" };
    const extras = (this.state.languages || []).map((lang) => lang.code).filter((code) => code !== "ar" && code !== "en" && code !== "am");
    if (extras.length && typeof this.askAi === "function") {
      const names = extras.map((code) => {
        const meta = this.state.languages.find((lang) => lang.code === code);
        return code + " (" + (meta ? meta.name : code) + ")";
      }).join(", ");
      const result = await this.askAi({
        mode: "chat",
        prompt: "Translate this Arabic beekeeper message. Return ONLY a JSON object whose keys are: " + extras.join(", ") + ". Languages: " + names + ".\nArabic:\n" + source,
      });
      const obj = result && result.ok ? readJsonObject(result.text) : null;
      if (obj) extras.forEach((code) => {
        if (obj[code]) pack[code] = String(obj[code]).slice(0, 2000);
      });
    }
    return pack;
  };

  APP.previewMessageTranslation = async function () {
    const text = (document.getElementById("msgText")?.value || "").trim();
    if (!text) {
      this.toast("اكتب الرسالة أولاً");
      return;
    }
    const en = document.getElementById("msgPreviewEn");
    const am = document.getElementById("msgPreviewAm");
    if (en) en.textContent = "English: …";
    if (am) am.textContent = "አማርኛ: …";
    const pack = await this.translateForWorkers(text);
    this._pendingWorkerI18n = pack;
    if (en) en.textContent = "English: " + (pack.en || "—");
    if (am) am.textContent = "አማርኛ: " + (pack.am || "—");
    this.toast(pack.via === "ai" ? "تُرجمت الرسالة. راجعها ثم أرسل." : "تُرجمت بالعبارات المعروفة. راجعها ثم أرسل.");
  };

  const originalOpenMessage = APP.openNewMessageModal;
  if (typeof originalOpenMessage === "function") {
    APP.openNewMessageModal = function (type) {
      originalOpenMessage.call(this, type);
      const area = document.getElementById("msgText");
      if (!area || document.getElementById("msgTranslateBox")) return;
      const box = document.createElement("div");
      box.id = "msgTranslateBox";
      box.className = "space-y-1 rounded-xl border border-sky-200 bg-sky-50 p-2";
      box.innerHTML = '<div class="text-[11px] font-extrabold text-sky-950">تُترجم الرسالة ثم تُرسل للعمال</div><div id="msgPreviewEn" class="text-[11px] text-slate-700" dir="ltr">English: —</div><div id="msgPreviewAm" class="text-[11px] text-slate-700" dir="ltr">አማርኛ: —</div><button type="button" class="w-full py-2 rounded-xl bg-sky-700 text-white text-xs font-extrabold" onclick="APP.previewMessageTranslation()">ترجمة الآن</button>';
      area.insertAdjacentElement("afterend", box);
      const send = document.querySelector('#modalContainer button[onclick*="saveNewMessageCard"]');
      if (send) send.textContent = "ترجمة ثم إرسال";
    };
  }

  const originalFill = APP.fillI18n;
  if (typeof originalFill === "function") {
    APP.fillI18n = function (record, typed, templateId) {
      if (this._skipFillI18n) return;
      return originalFill.call(this, record, typed, templateId);
    };
  }

  const originalSaveMessage = APP.saveNewMessageCard;
  if (typeof originalSaveMessage === "function") {
    APP.saveNewMessageCard = async function () {
      const text = (document.getElementById("msgText")?.value || "").trim();
      if (text && (!this._pendingWorkerI18n || this._pendingWorkerI18n.ar !== text)) {
        this.toast("جارٍ ترجمة الرسالة ثم إرسالها…");
        const button = document.querySelector('#modalContainer button[onclick*="saveNewMessageCard"]');
        if (button) button.disabled = true;
        this._pendingWorkerI18n = await this.translateForWorkers(text);
        if (button) button.disabled = false;
      }
      this._skipFillI18n = true;
      const ok = originalSaveMessage.call(this);
      this._skipFillI18n = false;
      if (ok === false) return false;
      const message = (this.state.messages || [])[0];
      if (message && text && this._pendingWorkerI18n && this._pendingWorkerI18n.ar === text) {
        message.i18n = this._pendingWorkerI18n;
        this._pendingWorkerI18n = null;
        this.saveState();
        this.render();
      }
      return ok;
    };
  }

  const originalCard = APP.renderMessageCard;
  if (typeof originalCard === "function") {
    APP.renderMessageCard = function (message) {
      let html = originalCard.call(this, message);
      const pack = message && message.i18n;
      if (!pack) return html;
      const lang = this.state?.lang || "ar";
      const lines = [];
      if (lang !== "en" && pack.en) lines.push("EN: " + pack.en);
      if (lang !== "am" && pack.am) lines.push("AM: " + pack.am);
      Object.keys(pack).forEach((code) => {
        if (code === "ar" || code === "en" || code === "am" || code === "via") return;
        if (code !== lang && pack[code]) lines.push(code.toUpperCase() + ": " + pack[code]);
      });
      if (!lines.length) return html;
      const extra = '<div class="text-[10px] leading-relaxed text-sky-900" dir="ltr">' + lines.map((line) => "<div>" + esc(line) + "</div>").join("") + "</div>";
      return html.replace(/<p class="text-xs text-slate-800 leading-relaxed">[\s\S]*?<\/p>/, (block) => block + extra);
    };
  }

  APP.westernizeDigits = function () {
    const eastern = "٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹";
    const western = "01234567890123456789";
    const convert = (value) => String(value || "").replace(/[٠-٩۰-۹]/g, (digit) => western[eastern.indexOf(digit)] || digit);
    this.collectPageRoots().forEach((root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const tag = node.parentElement && node.parentElement.tagName;
          if (tag === "SCRIPT" || tag === "STYLE") return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const next = convert(node.nodeValue);
        if (next !== node.nodeValue) node.nodeValue = next;
      });
      root.querySelectorAll("input, textarea").forEach((field) => {
        if (!field.value || field.type === "password") return;
        const next = convert(field.value);
        if (next !== field.value) field.value = next;
      });
    });
  };

  const originalToast = APP.toast;
  if (typeof originalToast === "function") {
    APP.toast = function (msg) {
      const lang = this.state?.lang || "ar";
      const text = lang === "ar" || typeof msg !== "string" ? msg : this.translateUiText(msg);
      return originalToast.call(this, text);
    };
  }

  const originalRender = APP.render;
  APP.render = function () {
    const result = originalRender.apply(this, arguments);
    this.translateVisiblePage();
    this.westernizeDigits();
    return result;
  };

  const originalInit = APP.init;
  APP.init = function () {
    const result = originalInit.apply(this, arguments);
    this.ensureKindProfiles();
    this.ensureAutoLanguages();
    this.autoBindAi();
    return result;
  };
})();
