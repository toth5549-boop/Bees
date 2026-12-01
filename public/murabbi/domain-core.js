/* تطبيع السجلات القديمة دون مسح حقول المستخدم */
(function () {
  function inferTraditionalSubtype(typeText) {
    const text = String(typeText || "");
    if (/جذوع|جذع|عود/.test(text)) return "logs";
    if (/شمراني/.test(text)) return "shamrani";
    if (/محايل/.test(text)) return "muhayli";
    if (/جيزاني/.test(text)) return "jizani";
    return "";
  }

  function inferHiveCategory(hive) {
    if (!hive || typeof hive !== "object") return;
    const explicit = hive.hiveCategory;
    if (explicit === "modern" || explicit === "traditional" || explicit === "unspecified") {
      if (explicit === "modern" && (hive.frameCapacity == null || hive.frameCapacity === "")) {
        const match = String(hive.type || "").match(/سعة\s*(\d+)|(\d+)\s*براويز/);
        const found = match ? Number(match[1] || match[2]) : NaN;
        if (!Number.isNaN(found)) hive.frameCapacity = found;
      }
      if (explicit === "traditional") {
        const guessed = inferTraditionalSubtype(hive.type);
        if (guessed && (!hive.traditionalSubtype || hive.traditionalSubtype === "unspecified")) {
          hive.traditionalSubtype = guessed;
        } else if (!hive.traditionalSubtype) hive.traditionalSubtype = "unspecified";
      }
      return;
    }
    const typeText = String(hive.type || "");
    if (/لانجستروث|langstroth|خلية حديثة|سعة/i.test(typeText)) {
      hive.hiveCategory = "modern";
      const match = typeText.match(/سعة\s*(\d+)|(\d+)\s*براويز/);
      const found = match ? Number(match[1] || match[2]) : NaN;
      if (hive.frameCapacity == null || hive.frameCapacity === "") {
        hive.frameCapacity = Number.isNaN(found) ? null : found;
      }
      return;
    }
    if (/بلدي|جذوع|شمراني|محايل|جيزاني/.test(typeText)) {
      hive.hiveCategory = "traditional";
      hive.traditionalSubtype = inferTraditionalSubtype(typeText) || hive.traditionalSubtype || "unspecified";
      return;
    }
    hive.hiveCategory = "unspecified";
  }

  const MESSAGE_SEEDS = [
    { id: "tpl_msg_inspect", name: "فحص وتوثيق", approved: true,
      ar: "نفّذ فحصاً ميدانياً للخلايا المحددة، وسجّل براويز النحل والحضنة والعسل، ثم صوّر البرواز الأوسط.",
      en: "Inspect the selected hives, record bee, brood and honey frames, then photograph the middle frame.",
      am: "የተመረጡትን ቀፎዎች ይመርምሩ፣ የንብ፣ ጫጩት እና ማር ፍሬሞችን ይመዝግቡ፣ ከዚያ መካከለኛውን ፍሬም ያንሱ።" },
    { id: "tpl_msg_varroa", name: "علاج الفاروا", approved: true,
      ar: "عالج الفاروا بحمض الأوكساليك وخلطة الزيوت العطرية (زعتر، ميرمية، كافور، نعناع، أركان). لا تستخدم حمض الفورميك.",
      en: "Treat varroa with oxalic acid and the essential-oil mix (thyme, sage, camphor, mint, argan). Do not use formic acid.",
      am: "ቫሮአን በኦክሳሊክ አሲድ እና በመዓዛ ዘይት ቅልቅል (ጤም፣ ሴጅ፣ ካምፎር፣ ሚንት፣ አርጋን) ያክሙ። ፎርሚክ አሲድ አይጠቀሙ።" },
    { id: "tpl_msg_boost", name: "دعم خلية ضعيفة", approved: true,
      ar: "ادعم الخلية الضعيفة ببرواز حضنة مغلقة من خلية قوية، وسجّل الخلية المانحة والمستفيدة.",
      en: "Strengthen the weak hive with a capped-brood frame from a strong hive, and record the donor and recipient.",
      am: "ደካማውን ቀፎ በጠንካራ ቀፎ የተዘጋ ጫጩት ፍሬም ያጠናክሩ፣ ሰጪውን እና ተቀባዩን ይመዝግቡ።" },
    { id: "tpl_msg_feed", name: "تغذية بروتينية", approved: true,
      ar: "قدّم عجينة بروتينية للخلايا ضعيفة المخزون، وتأكد من الظل والماء.",
      en: "Give protein patties to hives with low stores, and check shade and water.",
      am: "ክምችታቸው ለቀነሰ ቀፎዎች የፕሮቲን ጥፍጥፍ ይስጡ፣ ጥላ እና ውሃን ያረጋግጡ።" },
    { id: "tpl_msg_thanks", name: "شكر على الالتزام", approved: true,
      ar: "شكراً لالتزامك بالفحص والعلاج في الموعد. واصل الترتيب نفسه في الزيارة القادمة.",
      en: "Thank you for completing the inspection and treatment on time. Keep the same order on the next visit.",
      am: "ምርመራውንና ሕክምናውን በሰዓቱ ስላጠናቀቁ እናመሰግናለን። በሚቀጥለው ጉብኝት ተመሳሳይ ቅደም ተከተል ይቀጥሉ።" },
    { id: "tpl_msg_move", name: "استعداد للنقل", approved: true,
      ar: "استعدوا لنقل الخلايا: أغلقوا المداخل، ثبّتوا الصناديق، وراجعوا التهوية. لا تنقلوا خلية مفتوحة.",
      en: "Prepare to move the hives: close entrances, strap the boxes, and check ventilation. Do not move an open hive.",
      am: "ቀፎዎችን ለማዘዋወር ይዘጋጁ፦ መግቢያዎችን ይዝጉ፣ ሳጥኖችን ያስሩ፣ አየር ማናፈሻን ያረጋግጡ። ክፍት ቀፎ አያዘዋውሩ።" },
    { id: "tpl_msg_queen", name: "اشتباه يتم", approved: true,
      ar: "الخلية تبدو يتيمة. لا تُنهِ المهمة قبل تصوير الحضنة والتبليغ أو إدخال ملكة.",
      en: "This hive looks queenless. Do not finish the task before photographing the brood and reporting, or introducing a queen.",
      am: "ይህ ቀፎ ንግሥት የሌለው ይመስላል። ጫጩቱን ከማንሳት እና ከማሳወቅ ወይም ንግሥት ከማስገባት በፊት ተግባሩን አይዝጉ።" },
    { id: "tpl_msg_photo", name: "تصوير الملصق", approved: true,
      ar: "صوّر واجهة الخلية ورقم الملصق بوضوح، ثم البرواز الأوسط، وارفع الصور في سجل الفحص.",
      en: "Photograph the hive front and the number tag clearly, then the middle frame, and attach the photos to the inspection.",
      am: "የቀፎውን ፊት እና የቁጥር መለያውን በግልጽ ያንሱ፣ ከዚያ መካከለኛውን ፍሬም፣ ፎቶዎቹንም በምርመራ መዝገብ ያያይዙ።" }
  ];

  const TASK_SEEDS = [
    { id: "tpl_task_week", name: "فحص أسبوعي", approved: true,
      ar: "فحص أسبوعي وتسجيل قوة النحل والحضنة والعسل",
      en: "Weekly inspection: record bees, brood and honey",
      am: "ሳምንታዊ ምርመራ፦ ንብ፣ ጫጩት እና ማር ይመዝግቡ" },
    { id: "tpl_task_varroa", name: "علاج الفاروا", approved: true,
      ar: "علاج الفاروا بالأوكساليك والزيوت العطرية",
      en: "Varroa treatment with oxalic acid and essential oils",
      am: "የቫሮአ ሕክምና በኦክሳሊክ አሲድ እና መዓዛ ዘይት" },
    { id: "tpl_task_boost", name: "دعم الضعيف", approved: true,
      ar: "دعم الخلايا الضعيفة ببرواز حضنة مغلقة",
      en: "Boost weak hives with a capped brood frame",
      am: "ደካማ ቀፎዎችን በተዘጋ ጫጩት ፍሬም ያጠናክሩ" },
    { id: "tpl_task_feed", name: "تغذية ومتابعة", approved: true,
      ar: "تغذية بروتينية ومراجعة الماء والظل",
      en: "Protein feeding and a check of water and shade",
      am: "የፕሮቲን መመገብ እና የውሃና ጥላ ማረጋገጥ" },
    { id: "tpl_task_stands", name: "تثبيت الكراسي", approved: true,
      ar: "تجهيز الكراسي وتثبيت الخلايا قبل الريح",
      en: "Prepare stands and secure hives before the wind",
      am: "መቆሚያዎችን ያዘጋጁ እና ቀፎዎችን ከነፋስ በፊት ያስሩ" },
    { id: "tpl_task_queens", name: "تربية ملكات", approved: true,
      ar: "تربية ملكات: تجهيز كؤوس التطعيم وتوثيق القبول",
      en: "Queen rearing: prepare grafting cups and record acceptance",
      am: "የንግሥት እርባታ፦ የመትከያ ጽዋዎችን ያዘጋጁ እና ተቀባይነትን ይመዝግቡ" },
    { id: "tpl_task_inventory", name: "جرد الأنواع", approved: true,
      ar: "جرد الخلايا الحديثة حسب السعة والبلدية حسب النوع",
      en: "Inventory modern hives by capacity and traditional hives by type",
      am: "ዘመናዊ ቀፎዎችን በአቅም እና ባህላዊ ቀፎዎችን በዓይነት ይቆጥሩ" }
  ];

  function mergeSeeds(list, seeds) {
    const ids = new Set((list || []).map((item) => item.id));
    seeds.forEach((seed) => {
      if (!ids.has(seed.id)) list.push({ ...seed });
    });
    return list;
  }

  function normalizeTemplateList(list) {
    if (!Array.isArray(list)) return [];
    return list.map((item) => ({
      id: item.id || "tpl_" + Math.random().toString(36).slice(2, 8),
      name: String(item.name || "قالب"),
      ar: String(item.ar || ""),
      en: String(item.en || ""),
      am: String(item.am || ""),
      approved: item.approved === true,
    }));
  }

  window.murabbiNormalizeState = function murabbiNormalizeState(state) {
    if (!state || typeof state !== "object") return state;
    state.hives = Array.isArray(state.hives) ? state.hives : [];
    state.tasks = Array.isArray(state.tasks) ? state.tasks : [];
    state.messages = Array.isArray(state.messages) ? state.messages : [];
    state.expenses = Array.isArray(state.expenses) ? state.expenses : [];
    state.payments = Array.isArray(state.payments) ? state.payments : [];
    state.activity = Array.isArray(state.activity) ? state.activity : [];
    state.notices = Array.isArray(state.notices) ? state.notices : [];
    state.careLogs = Array.isArray(state.careLogs) ? state.careLogs : [];
    state.queens = Array.isArray(state.queens) ? state.queens : [];
    state.seasons = Array.isArray(state.seasons) ? state.seasons : [];
    state.harvests = Array.isArray(state.harvests) ? state.harvests : [];
    state.extractions = Array.isArray(state.extractions) ? state.extractions : [];
    state.inventoryMoves = Array.isArray(state.inventoryMoves) ? state.inventoryMoves : [];
    state.sales = Array.isArray(state.sales) ? state.sales : [];
    state.backupLog = Array.isArray(state.backupLog) ? state.backupLog : [];
    state.syncQueue = Array.isArray(state.syncQueue) ? state.syncQueue : [];
    state.locationPins = Array.isArray(state.locationPins) ? state.locationPins : [];
    state.conflicts = Array.isArray(state.conflicts) ? state.conflicts : [];
    state.devices = Array.isArray(state.devices) ? state.devices : [];
    state.aiSuggestions = Array.isArray(state.aiSuggestions) ? state.aiSuggestions : [];
    if (!state.inspectionDrafts || typeof state.inspectionDrafts !== "object") state.inspectionDrafts = {};
    state.users = Array.isArray(state.users) ? state.users : [];
    state.partners = Array.isArray(state.partners) ? state.partners : [];
    state.messageTemplates = normalizeTemplateList(state.messageTemplates);
    state.taskTemplates = normalizeTemplateList(state.taskTemplates);
    if (state.seedTemplatesV !== 1) {
      mergeSeeds(state.messageTemplates, MESSAGE_SEEDS);
      mergeSeeds(state.taskTemplates, TASK_SEEDS);
      state.seedTemplatesV = 1;
    }
    state.settings = state.settings && typeof state.settings === "object" ? state.settings : {};
    if (!state.settings.aiProvider) state.settings.aiProvider = "builtin";
    if (typeof state.settings.xaiApiKey !== "string") state.settings.xaiApiKey = "";
    if (typeof state.settings.openaiApiKey !== "string") state.settings.openaiApiKey = "";
    if (typeof state.settings.openrouterApiKey !== "string") state.settings.openrouterApiKey = "";
    if (typeof state.settings.groqApiKey !== "string") state.settings.groqApiKey = "";
    if (typeof state.settings.aiModel !== "string") state.settings.aiModel = "";
    if (typeof state.settings.theme !== "string") state.settings.theme = "field";
    if (typeof state.settings.fontScale !== "string") state.settings.fontScale = "normal";
    if (!state.i18nOverrides || typeof state.i18nOverrides !== "object") state.i18nOverrides = {};
    if (!Array.isArray(state.languages) || !state.languages.length) {
      state.languages = [
        { code: "ar", name: "العربية", dir: "rtl", builtin: true },
        { code: "en", name: "English", dir: "ltr", builtin: true },
        { code: "am", name: "አማርኛ", dir: "ltr", builtin: true },
        { code: "aa", name: "عفرية", dir: "ltr", builtin: true },
      ];
    }
    state.relocationEvents = Array.isArray(state.relocationEvents) ? state.relocationEvents : [];
    state.hives.forEach((hive) => {
      inferHiveCategory(hive);
      hive.photos = Array.isArray(hive.photos) ? hive.photos : [];
      hive.inspections = Array.isArray(hive.inspections) ? hive.inspections : [];
      hive.transfers = Array.isArray(hive.transfers) ? hive.transfers : [];
      hive.inspections.forEach((ins) => {
        ins.frontPhotoIds = Array.isArray(ins.frontPhotoIds) ? ins.frontPhotoIds : [];
        ins.backPhotoIds = Array.isArray(ins.backPhotoIds) ? ins.backPhotoIds : [];
        ins.photoIds = Array.isArray(ins.photoIds) ? ins.photoIds : [];
      });
    });
    state.tasks.forEach((task) => {
      if (!Array.isArray(task.assignedToIds) && task.assignedTo) task.assignedToIds = [task.assignedTo];
      task.hiveIds = Array.isArray(task.hiveIds) ? task.hiveIds : [];
      task.completedHiveIds = Array.isArray(task.completedHiveIds) ? task.completedHiveIds : [];
      if (!task.hiveDoneMeta || typeof task.hiveDoneMeta !== "object") task.hiveDoneMeta = {};
      if (!task.receipts || typeof task.receipts !== "object") task.receipts = {};
      const ids = Array.isArray(task.assignedToIds) && task.assignedToIds.length ? task.assignedToIds : [task.assignedTo].filter(Boolean);
      ids.forEach((id) => {
        if (!id) return;
        if (!task.receipts[id]) task.receipts[id] = { sentAt: task.createdAt || "" };
      });
    });
    return state;
  };

  const originalSave = APP.saveState;
  APP.saveState = function () {
    if (this.state) window.murabbiNormalizeState(this.state);
    return originalSave.call(this);
  };

  const originalMerge = APP.mergeLegacyPayload;
  APP.mergeLegacyPayload = function (oldData) {
    const result = originalMerge.call(this, oldData);
    if (oldData && Array.isArray(oldData.messageTemplates)) {
      this.state.messageTemplates = (this.state.messageTemplates || []).concat(oldData.messageTemplates);
    }
    if (oldData && Array.isArray(oldData.taskTemplates)) {
      this.state.taskTemplates = (this.state.taskTemplates || []).concat(oldData.taskTemplates);
    }
    if (oldData && Array.isArray(oldData.relocationEvents)) {
      this.state.relocationEvents = (this.state.relocationEvents || []).concat(oldData.relocationEvents);
    }
    window.murabbiNormalizeState(this.state);
    return result;
  };
  window.murabbiLoadScript = function (src) {
    if (!window.__murabbiScriptLoads) window.__murabbiScriptLoads = {};
    if (!window.__murabbiScriptLoads[src]) {
      window.__murabbiScriptLoads[src] = new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
      });
    }
    return window.__murabbiScriptLoads[src];
  };

  const originalCamera = APP.startRealCameraStream;
  APP.startRealCameraStream = async function () {
    await window.murabbiLoadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js");
    return originalCamera.call(this);
  };
  const originalScan = APP.scanUploadedOcrImage;
  APP.scanUploadedOcrImage = async function (event) {
    await window.murabbiLoadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js");
    return originalScan.call(this, event);
  };
  const originalPush = APP.pushStateToSupabase;
  APP.pushStateToSupabase = async function () {
    await window.murabbiLoadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
    return originalPush.call(this);
  };
  const originalPull = APP.pullStateFromSupabase;
  APP.pullStateFromSupabase = async function () {
    await window.murabbiLoadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
    return originalPull.call(this);
  };
})();
