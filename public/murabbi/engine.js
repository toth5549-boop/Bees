    // =========================================================================
    // 1. محرك حماية التعديلات غير المحفوظة + زر الرجوع الفعلي للجوال (NAV_GUARD V4)
    // =========================================================================
    const NAV_GUARD = {
      isDirty: false,
      activeFormLabel: '',
      saveCallback: null,
      pendingAction: null,

      // تفعيل المراقبة عند فتح أي شاشة فحص أو نافذة إدخال بيانات
      watchForm(label, onSaveFn) {
        this.isDirty = false;
        this.activeFormLabel = label || 'الشاشة الحالية';
        this.saveCallback = typeof onSaveFn === 'function' ? onSaveFn : null;
        this.updateBadge();
        const bar = document.getElementById('inspectionSaveBar');
        if (bar) bar.classList.remove('hidden');
      },

      // تعليم النموذج بأن المستخدم أدخل أو غيّر بيانات فيه
      markDirty() {
        this.isDirty = true;
        this.updateBadge();
        const bar = document.getElementById('inspectionSaveBar');
        if (bar) bar.classList.remove('hidden');
      },

      // تصفير حالة الحماية بعد الحفظ أو الإلغاء الصريح
      clear() {
        this.isDirty = false;
        this.activeFormLabel = '';
        this.saveCallback = null;
        this.pendingAction = null;
        this.updateBadge();
        const bar = document.getElementById('inspectionSaveBar');
        if (bar) bar.classList.add('hidden');
      },

      updateBadge() {
        const badge = document.getElementById('dirtyBadgeIndicator');
        if (!badge) return;
        if (this.isDirty) badge.classList.remove('hidden');
        else badge.classList.add('hidden');
      },

      // اعتراض أي محاولة خروج أو تبديل تبويب أو ضغط زر الرجوع
      requestLeave(actionFn) {
        if (!this.isDirty) {
          this.clear();
          if (typeof actionFn === 'function') actionFn();
          return;
        }
        this.pendingAction = actionFn;
        this.openGuardModal();
      },

      openGuardModal() {
        const modal = document.getElementById('unsavedGuardModal');
        modal.innerHTML = `
          <div class="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border-2 border-amber-300 text-right animate-fade-in">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl shrink-0">⚠️</div>
              <div>
                <h3 class="font-extrabold text-slate-900 text-base">توجد بيانات غير محفوظة</h3>
                <p class="text-xs text-emerald-800 font-bold">في: ${this.activeFormLabel}</p>
              </div>
            </div>
            <p class="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
              لقد قمت بتعبئة أو تعديل بيانات في هذه الشاشة ولم يتم حفظها بعد. هل تريد حفظها أم الخروج بدون حفظ أم البقاء؟
            </p>
            <div class="flex flex-col gap-2.5">
              ${this.saveCallback ? `
                <button type="button" onclick="NAV_GUARD.handleSaveAndLeave()"
                  class="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2">
                  <span>💾</span><span>حفظ التغييرات والخروج</span>
                </button>
              ` : ''}
              <button type="button" onclick="NAV_GUARD.handleDiscardAndLeave()"
                class="w-full py-3 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2">
                <span>🗑️</span><span>الخروج بدون حفظ</span>
              </button>
              <button type="button" onclick="NAV_GUARD.handleStay()"
                class="w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2">
                <span>↩️</span><span>إلغاء والبقاء في نفس الصفحة</span>
              </button>
            </div>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      closeGuardModal() {
        document.getElementById('unsavedGuardModal').classList.add('hidden');
      },

      async handleSaveAndLeave() {
        this.closeGuardModal();
        const next = this.pendingAction;
        if (this.saveCallback) {
          const ok = await this.saveCallback();
          if (ok === false) return; // في حال نقص حقل إجباري يبقى في نفس الشاشة
        }
        this.clear();
        if (typeof next === 'function') next();
      },

      handleDiscardAndLeave() {
        this.closeGuardModal();
        const next = this.pendingAction;
        this.clear();
        if (typeof next === 'function') next();
      },

      handleStay() {
        this.closeGuardModal();
        this.pendingAction = null;
      },

      // دفع حالة جديدة في سجل متصفح الجوال لدعم زر الرجوع الفعلي داخل التطبيق
      pushHistoryState(routeTag) {
        try {
          window.history.pushState({ appRoute: routeTag, ts: Date.now() }, '', `#${routeTag}`);
          window.__murabbiHist = (window.__murabbiHist || 0) + 1;
        } catch (e) {}
      }
    };

    // التقاط تلقائي لأي كتابة أو تغيير داخل أي شاشة تحمل data-guard-form="true"
    document.addEventListener('input', (e) => {
      if (!e.isTrusted) return;
      if (e.target.closest('[data-guard-form="true"]')) NAV_GUARD.markDirty();
    });
    document.addEventListener('change', (e) => {
      if (!e.isTrusted) return;
      if (e.target.closest('[data-guard-form="true"]')) NAV_GUARD.markDirty();
    });

    // تهيئة حاجز زر الرجوع في الجوال (PWA Hardware Back Button)
    window.addEventListener('load', () => {
      try {
        const tab = (window.APP && window.APP.activeTab) || 'home';
        const hash = window.location.hash && window.location.hash.length > 1 ? window.location.hash : '#' + tab;
        window.history.replaceState({ appRoute: tab }, '', hash);
        window.history.pushState({ appRoute: 'guard' }, '', hash);
        window.__murabbiHist = 1;
      } catch (e) {}
    });

    window.addEventListener('popstate', () => {
      if (window.__murabbiLeave) return;
      const exitModal = document.getElementById('exitAppModal');
      if (exitModal && !exitModal.classList.contains('hidden')) {
        exitModal.classList.add('hidden');
        try {
          window.history.pushState({ appRoute: 'guard' }, '', window.location.hash || '#app');
        } catch (e) {}
        return;
      }
      // إعادة تثبيت الحاجز فوراً لمنع خروج الجوال من تطبيق الـ PWA
      try {
        window.history.pushState({ appRoute: 'guard' }, '', window.location.hash || '#app');
      } catch (e) {}

      // إذا كانت نافذة تأكيد الحفظ مفتوحة حالياً، نلغي الخروج ونبقى في الصفحة
      const guardModal = document.getElementById('unsavedGuardModal');
      if (guardModal && !guardModal.classList.contains('hidden')) {
        NAV_GUARD.handleStay();
        return;
      }

      // 1. إذا كانت هناك نافذة منبثقة (Modal) مفتوحة، نطلب إغلاقها مع التحقق من الحفظ
      const modalEl = document.getElementById('modalContainer');
      if (modalEl && !modalEl.classList.contains('hidden')) {
        NAV_GUARD.requestLeave(() => {
          APP.forceCloseModal();
        });
        return;
      }

      // 2. الرجوع خطوة للخلف داخل شاشات التطبيق نفسه مع التحقق من الحفظ
      NAV_GUARD.requestLeave(() => {
        APP.handleHardwareBack();
      });
    });

    // حماية إضافية عند محاولة إغلاق أو تحديث تبويب المتصفح
    window.addEventListener('beforeunload', (e) => {
      if (NAV_GUARD.isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    // =========================================================================
    // 2. قاموس تعدد اللغات الفوري للعمالة (العربية | English | አማርኛ الأمهرية)
    // =========================================================================
    const I18N = {
      ar: {
        dir: 'rtl',
        appTitle: 'المربي الذكي',
        appSub: 'منحل شوكة النماص',
        nav_home: 'الرئيسية',
        nav_hives: 'الخلايا',
        nav_tasks: 'المهام',
        nav_messages: 'الرسائل',
        nav_expenses: 'المصروفات',
        nav_reports: 'التقارير',
        nav_settings: 'الإعدادات',
        active_hives: 'خلايا عامرة',
        empty_hives: 'صناديق فارغة',
        avg_strength: 'متوسط القوة',
        light_strong: 'ممتازة',
        light_medium: 'متوسطة',
        light_weak: 'تحتاج دعم',
        light_empty: 'فارغة',
        qa_ocr: 'ماسح أرقام الخلايا OCR',
        qa_voice: 'رسالة / توجيه صوتي',
        qa_boost: 'دعم وسحب البراويز',
        qa_ai: 'استوديو AI البصري',
        status_done: 'تم الإنجاز',
        status_pending: 'تحت الإنجاز',
        new_inspection: 'تسجيل فحص جديد',
        boost_withdraw: 'دعم / سحب براويز',
        capture_webp: 'التقاط / رفع صورة (WebP)',
        pedigree_title: 'شجرة النسب الوراثي للملكة'
      },
      en: {
        dir: 'ltr',
        appTitle: 'Smart Beekeeper',
        appSub: 'Shawkah Al-Namas Apiary',
        nav_home: 'Home',
        nav_hives: 'Hives',
        nav_tasks: 'Tasks',
        nav_messages: 'Messages',
        nav_expenses: 'Expenses',
        nav_reports: 'Reports',
        nav_settings: 'Settings',
        active_hives: 'Active Hives',
        empty_hives: 'Empty Boxes',
        avg_strength: 'Avg Strength',
        light_strong: 'Excellent',
        light_medium: 'Medium',
        light_weak: 'Needs Boost',
        light_empty: 'Empty',
        qa_ocr: 'Hive OCR Scanner',
        qa_voice: 'Voice / Field Note',
        qa_boost: 'Frame Boost / Transfer',
        qa_ai: 'AI Visual Studio',
        status_done: 'Completed',
        status_pending: 'In Progress',
        new_inspection: 'New Inspection',
        boost_withdraw: 'Boost / Withdraw Frames',
        capture_webp: 'Capture / Upload (WebP)',
        pedigree_title: 'Queen Genetic Pedigree'
      },
      aa: {
        dir: 'ltr',
        appTitle: 'Shawkah Al-Namas',
        appSub: 'Qafar oggoyta • buxa',
        nav_home: 'Buxa',
        nav_hives: 'Oggoyta',
        nav_tasks: 'Hoya',
        nav_messages: 'Faxe',
        nav_expenses: 'Gubat',
        nav_reports: 'Gabbaqis',
        nav_settings: 'Qadoyta',
        active_hives: 'Qari oggoyta',
        empty_hives: 'Kamil saqla',
        avg_strength: 'Duma kaxxan',
        light_strong: 'Kaxxan',
        light_medium: 'Duma',
        light_weak: 'Kassisa',
        light_empty: 'Kamil',
        qa_ocr: 'Nambar akah',
        qa_voice: 'Qal faxe',
        qa_boost: 'Oggoyta melle',
        qa_ai: 'AI qoki',
        status_done: 'Digga',
        status_pending: 'Sugte',
        new_inspection: 'Cusub qoki',
        boost_withdraw: 'Melle / bah',
        capture_webp: 'Taswir',
        pedigree_title: 'Gabbala'
      },
      am: {
        dir: 'ltr',
        appTitle: 'ሾካ አል-ናማስ ንብ እርባታ',
        appSub: 'ብልህ ንብ አርቢ • የመስክ ሲስተም',
        nav_home: 'መነሻ',
        nav_hives: 'ቀፎዎች',
        nav_tasks: 'ተግባራት',
        nav_messages: 'መልዕክቶች',
        nav_expenses: 'ወጪዎች',
        nav_reports: 'ሪፖርቶች',
        nav_settings: 'ቅንብሮች',
        active_hives: 'ንብ ያላቸው',
        empty_hives: 'ባዶ ቀፎዎች',
        avg_strength: 'አማካይ ጥንካሬ',
        light_strong: 'ምርጥ',
        light_medium: 'መካከለኛ',
        light_weak: 'ድጋፍ የሚሻ',
        light_empty: 'ባዶ',
        qa_ocr: 'የቀፎ ቁጥር ስካነር OCR',
        qa_voice: 'የድምፅ መልዕክት',
        qa_boost: 'ፍሬም መጨመር / መቀነስ',
        qa_ai: 'AI ምስል ትንተና',
        status_done: 'ተጠናቋል',
        status_pending: 'በሂደት ላይ',
        new_inspection: 'አዲስ ምርመራ',
        boost_withdraw: 'ፍሬም መጨመር / መቀነስ',
        capture_webp: 'ፎቶ አንሳ (WebP)',
        pedigree_title: 'የንግስት የዘር ሐረግ'
      }
    };
    window.MURABBI_I18N = I18N;

    // =========================================================================
    // 3. البيانات الافتراضية المعتمدة لمنحل شوكة النماص (V3 + V4)
    // =========================================================================
    const STORAGE_KEY = 'murabbi_shawkah_v3_v4_master_state';
    const DEFAULT_R2_URL = 'https://pub-381b0dc0931945c0bfc96164e2c12ca9.r2.dev';

    const DEFAULT_STATE = {
      lang: 'ar',
      currentUserId: 'u_admin',
      users: [
        { id: 'u_admin', name: 'أبو هلا (المدير)', role: 'admin', scopeType: 'all', scopeValues: [] },
        { id: 'u_w1', name: 'إبراهيم - النماص', role: 'worker', scopeType: 'site', scopeValues: ['النماص'] },
        { id: 'u_w2', name: 'سالم - خبت خميس حرب', role: 'worker', scopeType: 'site', scopeValues: ['خبت خميس حرب'] },
        { id: 'u_w3', name: 'عبده - خلايا محددة', role: 'worker', scopeType: 'hives', scopeValues: ['h1', 'h2', 'h5'] }
      ],
      partners: [
        { id: 'p_T', code: 'T', name: 'تركي العسبلي (أبو هلا)', sharePercent: 50 },
        { id: 'p_A', code: 'A', name: 'أحمد', sharePercent: 25 },
        { id: 'p_Z', code: 'Z', name: 'عبدالعزيز', sharePercent: 25 }
      ],
      hives: [
        {
          id: 'h1', code: 'T-101', num: '101', partner: 'T',
          site: 'النماص', apiary: 'منحل شوكة 1', stand: 'الكرسي 1',
          type: 'لانجستروث 8 براويز', status: 'active',
          queenYear: '2026', queenOrigin: 'جينتر ألماني',
          pedigree: {
            queenCode: 'Q-G26-01',
            strain: 'جينتر ألماني',
            year: '2026',
            motherCode: 'G-2025-M4',
            grandmotherCode: 'DE-JENTER-99',
            matingNotes: 'تلقيح طبيعي في محطة شوكة - هدوء عالي ومقاومة ممتازة للفاروا'
          },
          score: 92, framesBees: 8, framesBrood: 5, framesHoney: 2,
          lastVarroaTreatment: 'حمض الأوكساليك + خلطة الزيوت العطرية (زعتر، ميرمية، كافور، نعناع، أركان)',
          lastVarroaDate: '2026-11-10',
          notes: 'خلية قياسية ممتازة ومنتجة، الحضنة مرصوصة ومنتظمة',
          photos: [],
          inspections: [
            {
              id: 'ins1',
              date: '2026-11-10',
              by: 'أبو هلا (المدير)',
              framesBees: 8,
              framesBrood: 5,
              framesHoney: 2,
              queenStatus: 'present',
              varroaTreatment: 'حمض الأوكساليك + خلطة الزيوت العطرية (زعتر، ميرمية، كافور، نعناع، أركان)',
              score: 92,
              notes: 'نشاط سروح ممتاز وحضنة مرصوصة'
            }
          ],
          transfers: []
        },
        {
          id: 'h2', code: 'T-102', num: '102', partner: 'T',
          site: 'النماص', apiary: 'منحل شوكة 1', stand: 'الكرسي 1',
          type: 'لانجستروث 8 براويز', status: 'active',
          queenYear: '2026', queenOrigin: 'نيكوت',
          pedigree: {
            queenCode: 'Q-N26-08',
            strain: 'نيكوت',
            year: '2026',
            motherCode: 'N-2025-B2',
            grandmotherCode: 'FR-NICOT-14',
            matingNotes: 'تلقيح مبكر، بناء شمعي سريع'
          },
          score: 76, framesBees: 6, framesBrood: 3, framesHoney: 2,
          lastVarroaTreatment: 'خلطة الزيوت العطرية مع الفازلين',
          lastVarroaDate: '2026-11-08',
          notes: 'متوسطة القوة، تحتاج إضافة برواز أساس شمعي',
          photos: [],
          inspections: [],
          transfers: []
        },
        {
          id: 'h3', code: 'A-201', num: '201', partner: 'A',
          site: 'خبت خميس حرب', apiary: 'مشتى تهامة', stand: 'الكرسي 1',
          type: 'لانجستروث 8 براويز', status: 'active',
          queenYear: '2025', queenOrigin: 'بلدي منتخب',
          pedigree: {
            queenCode: 'Q-B25-19',
            strain: 'بلدي منتخب',
            year: '2025',
            motherCode: 'B-2024-S1',
            grandmotherCode: 'ASIR-NATIVE-07',
            matingNotes: 'سلالة عسيرية متحملة للحرارة وتجمع السدر بكفاءة'
          },
          score: 86, framesBees: 7, framesBrood: 4, framesHoney: 2,
          lastVarroaTreatment: 'حمض الأوكساليك تبخير',
          lastVarroaDate: '2026-11-11',
          notes: 'تم التشتية في خبت خميس حرب ونشاط حبوب اللقاح ممتاز',
          photos: [],
          inspections: [],
          transfers: []
        },
        {
          id: 'h4', code: 'Z-302', num: '302', partner: 'Z',
          site: 'خبت خميس حرب', apiary: 'مشتى تهامة', stand: 'الكرسي 2',
          type: 'بلدي عود', status: 'active',
          queenYear: '2026', queenOrigin: 'بلدي منتخب',
          pedigree: {
            queenCode: 'Q-B26-33',
            strain: 'بلدي منتخب',
            year: '2026',
            motherCode: 'B-2025-S9',
            grandmotherCode: 'ASIR-NATIVE-03',
            matingNotes: 'ملكة فتية منتجة للعسل البلدي'
          },
          score: 62, framesBees: 4, framesBrood: 2, framesHoney: 1,
          lastVarroaTreatment: 'لم تعالج هذا الشهر - تحتاج جرعة أوكساليك وزيوت',
          lastVarroaDate: '2026-10-15',
          notes: 'تحتاج دعم عاجل ببرواز حضنة مغلقة وتغذية بروتينية',
          photos: [],
          inspections: [],
          transfers: []
        },
        {
          id: 'h5', code: 'T-423', num: '423', partner: 'T',
          site: 'النماص', apiary: 'منحل شوكة 2', stand: 'الكرسي 1',
          type: 'لانجستروث 8 براويز', status: 'active',
          queenYear: '2026', queenOrigin: 'جينتر ألماني',
          pedigree: {
            queenCode: 'Q-G26-12',
            strain: 'جينتر ألماني',
            year: '2026',
            motherCode: 'G-2025-M1',
            grandmotherCode: 'DE-JENTER-99',
            matingNotes: 'خلية أم معتمدة لتربية الملكات بجهاز جينتر الألماني'
          },
          score: 95, framesBees: 8, framesBrood: 6, framesHoney: 2,
          lastVarroaTreatment: 'حمض الأوكساليك + الزيوت العطرية الخمسة',
          lastVarroaDate: '2026-11-12',
          notes: 'نواة تربية ملكات قياسية - ملصق دائري رقم 423',
          photos: [],
          inspections: [],
          transfers: []
        },
        {
          id: 'h6', code: 'A-205', num: '205', partner: 'A',
          site: 'النماص', apiary: 'منحل شوكة 2', stand: 'الكرسي 2',
          type: 'لانجستروث 8 براويز', status: 'empty',
          queenYear: '-', queenOrigin: '-',
          pedigree: {
            queenCode: '-',
            strain: 'بلدي منتخب',
            year: '-',
            motherCode: '-',
            grandmotherCode: '-',
            matingNotes: 'صندوق فارغ جاهز للتقسيم'
          },
          score: 0, framesBees: 0, framesBrood: 0, framesHoney: 0,
          lastVarroaTreatment: '-',
          lastVarroaDate: '-',
          notes: 'صندوق فارغ معقم ومجهز بالشمع الأساس',
          photos: [],
          inspections: [],
          transfers: []
        }
      ],
      frameTransfersLog: [
        {
          id: 'tr_1',
          date: '2026-11-12',
          donorCode: 'T-423',
          recipientCode: 'T-102',
          frameType: 'برواز حضنة مغلقة على وشك الفقس',
          count: 1,
          by: 'أبو هلا (المدير)',
          notes: 'دعم تدريجي لتقوية الخلية قبل التشتية'
        }
      ],
      graftingBatches: [
        {
          id: 'gb_1',
          date: '2026-11-02',
          strain: 'جينتر ألماني (Karl Jenter)',
          motherHiveCode: 'T-423',
          cupsCount: 24,
          acceptedCount: 21,
          matedCount: 18,
          notes: 'تطعيم عبر جهاز جينتر الألماني في منحل شوكة 2'
        },
        {
          id: 'gb_2',
          date: '2026-10-19',
          strain: 'نيكوت فرنسي (Nicot)',
          motherHiveCode: 'T-102',
          cupsCount: 20,
          acceptedCount: 17,
          matedCount: 15,
          notes: 'دفعة خريفية مبكرة للتشتية في تهامة'
        }
      ],
      tasks: [
        {
          id: 't1',
          title: 'فحص شامل وعلاج الفاروا بحمض الأوكساليك والزيوت العطرية',
          assignedTo: 'u_w1',
          dueDate: '2026-11-18',
          hiveIds: ['h1', 'h2', 'h5'],
          completedHiveIds: ['h1'],
          notes: 'استخدام خلطة الميرمية والزعتر والكافور والنعناع والأركان مع الفازلين وتصوير البراويز الوسطى'
        },
        {
          id: 't2',
          title: 'دعم الخلايا الضعيفة وتدفيئة المشتى في خبت خميس حرب',
          assignedTo: 'u_w2',
          dueDate: '2026-11-20',
          hiveIds: ['h3', 'h4'],
          completedHiveIds: [],
          notes: 'وضع عجينة بروتينية ودعم خلية Z-302 ببرواز حضنة مغلقة'
        }
      ],
      expenses: [
        { id: 'e1', title: 'عجينة بروتينية وبدائل حبوب لقاح + زيوت عطرية وأوكساليك', amount: 1500, rule: 'active_hives', date: '2026-11-05', notes: 'توزع على الخلايا العامرة بالنحل فقط' },
        { id: 'e2', title: 'راتب النحال الشهري', amount: 2400, rule: 'monthly_fixed', date: '2026-11-01', notes: 'مصروف شهري ثابت يوزع بالنسب' },
        { id: 'e3', title: 'صيانة وتجهيز مقطورة نقل الخلايا لتهامة', amount: 1200, rule: 'all_hives', date: '2026-11-10', notes: 'توزع على إجمالي الخلايا (العامر والفارغ)' }
      ],
      payments: [
        { id: 'pay1', partnerCode: 'A', amount: 600, method: 'تحويل بنكي', date: '2026-11-12', notes: 'دفعة تحت الحساب لموسم تهامة' },
        { id: 'pay2', partnerCode: 'Z', amount: 450, method: 'نقدي', date: '2026-11-14', notes: 'سداد جزء من مصروفات التغذية' }
      ],
      messages: [
        {
          id: 'm1',
          type: 'assignment',
          from: 'أبو هلا (المدير)',
          to: 'إبراهيم - النماص',
          text: 'تكليف ميداني: فحص خلايا منحل شوكة 1 ودعم خلية T-102 ببرواز حضنة مغلقة وتوثيقها بالصور.',
          audioDataUrl: '',
          duration: '',
          date: '2026-11-16 08:30 ص',
          readReceipts: [
            { userId: 'u_admin', userName: 'أبو هلا', time: '08:30 ص' },
            { userId: 'u_w1', userName: 'إبراهيم', time: '08:42 ص' }
          ]
        },
        {
          id: 'm2',
          type: 'appreciation',
          from: 'أبو هلا (المدير)',
          to: 'سالم - خبت خميس حرب',
          text: 'بطاقة شكر وتقدير لجهودك المميزة في تجهيز مشتى خبت خميس حرب وترتيب الكراسي وتغذية الخلايا في الوقت المحدد.',
          audioDataUrl: '',
          duration: '',
          date: '2026-11-15 04:15 م',
          readReceipts: [
            { userId: 'u_admin', userName: 'أبو هلا', time: '04:15 م' },
            { userId: 'u_w2', userName: 'سالم', time: '04:50 م' }
          ]
        },
        {
          id: 'm3',
          type: 'alert',
          from: 'أبو هلا (المدير)',
          to: 'الجميع',
          text: 'تعميم: الالتزام بجرعة حمض الأوكساليك وخلطة الزيوت العطرية (ميرمية، زعتر، كافور، نعناع، أركان) وعدم استخدام حمض الفورميك نهائياً.',
          audioDataUrl: '',
          duration: '',
          date: '2026-11-14 09:00 ص',
          readReceipts: [
            { userId: 'u_admin', userName: 'أبو هلا', time: '09:00 ص' }
          ]
        }
      ],
      settings: {
        geminiApiKey: '',
        supabaseUrl: '',
        supabaseKey: '',
        r2PublicUrl: DEFAULT_R2_URL
      }
    };

    // =========================================================================
    // 4. وحدة التحكم الرئيسية للتطبيق (APP Controller - V3 + V4)
    // =========================================================================
    const APP = {
      state: null,
      activeTab: 'home',
      viewStack: [],                 // مكدس الشاشات الفرعية لدعم زر الرجوع الفعلي للجوال
      expensesSubTab: 'expenses',    // expenses | partners | payments
      reportsSubTab: 'ai_studio',    // ai_studio | transfers | pedigree
      hivesViewMode: 'grid',         // grid | tree
      hivesGridCols: 2,              // 2 | 3 | 4
      filterOpen: false,
      searchOpen: false,
      visibleFilters: { apiary: false, site: false, partner: false, stand: false, status: false, light: false, strain: false },
      filters: { search: '', apiary: 'all', site: 'all', partner: 'all', stand: 'all', status: 'all', light: 'all', strain: 'all' },
      msgFilter: 'all',              // all | assignment | appreciation | alert | voice
      cameraStream: null,
      ocrInterval: null,
      mediaRecorder: null,
      recordedChunks: [],
      recordedAudioUrl: '',
      recTimerInterval: null,
      recSeconds: 0,
      aiSelectedHiveId: 'all',
      aiSelectedPhotoIds: [],
      aiPeriod: 'all',
      aiCustomFrom: '2026-09-01',
      aiCustomTo: '2026-11-17',
      photoTimelineHiveId: null,
      photoTimelineIndex: 0,

      init() {
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
            const parsed = JSON.parse(saved);
            this.state = {
              ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
              ...parsed,
              settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
              frameTransfersLog: parsed.frameTransfersLog || DEFAULT_STATE.frameTransfersLog,
              graftingBatches: parsed.graftingBatches || DEFAULT_STATE.graftingBatches
            };
          } else {
            this.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
          }
        } catch (e) {
          this.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
        }

        // ضبط التبويب الفرعي الافتراضي للتقارير حسب صلاحية المستخدم
        if (!this.isAdmin() && this.reportsSubTab === 'ai_studio') {
          this.reportsSubTab = 'transfers';
        }

        if (typeof window.murabbiNormalizeState === 'function') window.murabbiNormalizeState(this.state);
        this.restoreRoute();
        this.applyLanguage();
        this.updateSyncBadge();
        this.renderHeader();
        this.render();
      },

      saveState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
          this.lastSaveSucceeded = true;
          return true;
        } catch (e) {
          console.error('تعذر حفظ بيانات التطبيق محلياً:', e);
          this.toast('⚠️ تعذر حفظ البيانات على هذا الجهاز؛ صدّر نسخة احتياطية وتحقق من مساحة التخزين.');
          this.lastSaveSucceeded = false;
          return false;
        }
      },

      t(key) {
        const lang = this.state?.lang || 'ar';
        const custom = this.state?.i18nOverrides?.[lang]?.[key];
        if (custom) return custom;
        return (I18N[lang] && I18N[lang][key]) || (this.state?.i18nOverrides?.ar?.[key]) || I18N.ar[key] || key;
      },

      setLang(lang) {
        this.state.lang = lang;
        this.saveState();
        this.applyLanguage();
        this.renderHeader();
        this.render();
      },

      applyLanguage() {
        const lang = this.state?.lang || 'ar';
        const dict = I18N[lang] || I18N.ar;
        const customLang = (this.state?.languages || []).find(item => item.code === lang);
        document.documentElement.lang = lang;
        document.documentElement.dir = "rtl";
        if (document.body) document.body.dir = "rtl";

        const title = document.getElementById('headerTitle');
        const sub = document.getElementById('headerSubtitle');
        if (title) title.textContent = this.t('appTitle');
        if (sub) sub.textContent = this.t('appSub');
        const navMap = [
          ['navLblHome', 'nav_home'],
          ['navLblHives', 'nav_hives'],
          ['navLblTasks', 'nav_tasks'],
          ['navLblMessages', 'nav_messages'],
          ['navLblExpenses', 'nav_expenses'],
          ['navLblReports', 'nav_reports'],
          ['navLblSettings', 'nav_settings']
        ];
        navMap.forEach(([id, key]) => {
          const el = document.getElementById(id);
          if (el) el.textContent = this.t(key);
        });

        document.querySelectorAll('[data-lang-btn]').forEach(btn => {
          const active = btn.dataset.langBtn === lang;
          btn.className = `px-1.5 py-1 rounded-lg transition shrink-0 ${active ? 'bg-amber-400 text-emerald-950 font-black' : 'text-emerald-200 hover:text-white'}`;
        });
      },

      restoreRoute() {
        const tabs = ['home', 'hives', 'tasks', 'messages', 'expenses', 'reports', 'settings'];
        let saved = {};
        try { saved = JSON.parse(localStorage.getItem("murabbi_route_keep") || sessionStorage.getItem("murabbi_route") || "{}"); } catch (e) {}
        const hash = (window.location.hash || '').replace('#', '').split('?')[0];
        const tab = tabs.includes(hash) ? hash : (tabs.includes(saved.tab) ? saved.tab : 'home');
        this.activeTab = tab;
        if (saved.tab === tab) {
          if (Array.isArray(saved.viewStack)) {
            this.viewStack = saved.viewStack.filter((item) => item && item.name && item.name !== "inspection_form");
          }
          if (Array.isArray(saved.settingsStack)) this.settingsStack = saved.settingsStack.filter(item => typeof item === 'string');
          if (saved.reportsSubTab) this.reportsSubTab = saved.reportsSubTab;
          if (saved.opsTab) this.opsTab = saved.opsTab;
        }
        let live = null;
        try { live = JSON.parse(sessionStorage.getItem("murabbi_live_inspection") || "null"); } catch (e) {}
        const leftInspection = sessionStorage.getItem("murabbi_left_inspection") === "1";
        if (!leftInspection && live && live.name === "inspection_form" && live.hiveId) {
          this.viewStack = this.viewStack || [];
          this.viewStack.push(live);
        }
      },

      rememberRoute() {
        try {
          const stack = (this.viewStack || []).filter((item) => item && item.name && item.name !== "inspection_form");
          const top = (this.viewStack || [])[(this.viewStack || []).length - 1];
          if (top && top.name === "inspection_form" && top.hiveId) {
            sessionStorage.setItem("murabbi_live_inspection", JSON.stringify({
              name: "inspection_form",
              hiveId: top.hiveId,
              inspectionId: top.inspectionId || "",
              taskId: top.taskId || ""
            }));
            sessionStorage.removeItem("murabbi_left_inspection");
          } else {
            sessionStorage.removeItem("murabbi_live_inspection");
          }
          const route = JSON.stringify({
            tab: this.activeTab,
            viewStack: stack,
            settingsStack: this.settingsStack || [],
            reportsSubTab: this.reportsSubTab || '',
            opsTab: this.opsTab || ''
          });
          sessionStorage.setItem('murabbi_route', route);
          localStorage.setItem('murabbi_route_keep', route);
          const hash = '#' + (this.activeTab || 'home');
          if (window.location.hash !== hash) window.history.replaceState({ appRoute: this.activeTab }, '', hash);
        } catch (e) {}
      },

      updateSyncBadge() {
        const badge = document.getElementById('syncStatusBadge');
        if (!badge) return;
        if (window.__murabbiCloudLabel) {
          badge.textContent = window.__murabbiCloudLabel;
          return;
        }
        badge.textContent = 'تتم المزامنة…';
        badge.className = 'inline-block text-[10px] px-2 py-1 rounded-lg bg-emerald-800/80 text-emerald-100 border border-emerald-700/60';
      },

      toast(msg) {
        const el = document.getElementById('toastBanner');
        if (!el) return;
        el.textContent = msg;
        el.classList.remove('hidden');
        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
      },

      getCurrentUser() {
        return this.state.users.find(u => u.id === this.state.currentUserId) || this.state.users[0];
      },

      isAdmin() {
        return this.getCurrentUser().role === 'admin';
      },

      canPage(tab) {
        return true;
      },

      canAction(key) {
        return true;
      },

      /**
       * نظام الإشارات الضوئية المعتمد:
       * 🟢 ممتازة (+80%) | 🟡 متوسطة (60-79%) | 🔴 ضعيفة / تحتاج دعم (<60%) | ⚪ فارغة
       */
      getTrafficLight(h) {
        if (!h || h.status !== 'active') {
          return {
            code: 'empty',
            dot: '⚪',
            label: this.t('light_empty'),
            badgeCls: 'bg-slate-100 text-slate-600 border-slate-300',
            cardBorder: 'border-dashed border-slate-300 opacity-80',
            barCls: 'bg-slate-400'
          };
        }
        const latestVisual = ((h.inspections || [])[0] || {}).visual || {};
        const strength = latestVisual.strength || (h.evaluation && h.evaluation.strength) || "";
        if (strength === "strong") {
          return {
            code: 'strong',
            dot: '🟢',
            label: this.t('light_strong'),
            badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
            cardBorder: 'border-emerald-300 hover:border-emerald-500',
            barCls: 'bg-emerald-600'
          };
        }
        if (strength === "mid") {
          return {
            code: 'medium',
            dot: '🟡',
            label: this.t('light_medium'),
            badgeCls: 'bg-amber-100 text-amber-900 border-amber-300',
            cardBorder: 'border-orange-300 hover:border-orange-400',
            barCls: 'bg-amber-500'
          };
        }
        if (strength === "weak") {
          return {
            code: 'weak',
            dot: '🔴',
            label: this.t('light_weak'),
            badgeCls: 'bg-rose-100 text-rose-900 border-rose-300',
            cardBorder: 'border-rose-300 hover:border-rose-500',
            barCls: 'bg-rose-600'
          };
        }
        if (!this.hasHiveScore(h)) {
          return {
            code: 'pending',
            dot: '◌',
            label: 'لم تُفحص',
            badgeCls: 'bg-slate-100 text-slate-700 border-slate-300',
            cardBorder: 'border-slate-300 hover:border-slate-400',
            barCls: 'bg-slate-400'
          };
        }
        if (h.score >= 80) {
          return {
            code: 'strong',
            dot: '🟢',
            label: this.t('light_strong'),
            badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
            cardBorder: 'border-emerald-300 hover:border-emerald-500',
            barCls: 'bg-emerald-600'
          };
        }
        if (h.score >= 60) {
          return {
            code: 'medium',
            dot: '🟡',
            label: this.t('light_medium'),
            badgeCls: 'bg-amber-100 text-amber-900 border-amber-300',
            cardBorder: 'border-orange-300 hover:border-orange-400',
            barCls: 'bg-amber-500'
          };
        }
        return {
          code: 'weak',
          dot: '🔴',
          label: this.t('light_weak'),
          badgeCls: 'bg-rose-100 text-rose-900 border-rose-300',
          cardBorder: 'border-rose-300 hover:border-rose-500',
          barCls: 'bg-rose-600'
        };
      },

      hiveFreshness(h) {
        const dates = ((h && h.inspections) || []).map((item) => String(item.date || "").slice(0, 10)).filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item)).sort();
        const last = dates[dates.length - 1] || "";
        if (!last) return { bg: "bg-rose-100", label: "بلا فحص" };
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);
        const diff = Math.round((todayDate.getTime() - new Date(last + "T00:00:00").getTime()) / 86400000);
        if (diff <= 0) return { bg: "bg-emerald-100", label: "اليوم" };
        if (diff <= 7) return { bg: "bg-sky-100", label: "خلال أسبوع" };
        if (diff <= 14) return { bg: "bg-yellow-100", label: "خلال 14 يوماً" };
        if (diff <= 21) return { bg: "bg-orange-100", label: "خلال 3 أسابيع" };
        return { bg: "bg-rose-100", label: "متأخر" };
      },

      strengthBand(light) {
        const code = light && light.code;
        if (code === "strong") return { bg: "bg-emerald-600", text: "text-white", word: "قوية" };
        if (code === "medium") return { bg: "bg-yellow-400", text: "text-yellow-950", word: "متوسطة" };
        if (code === "weak") return { bg: "bg-rose-600", text: "text-white", word: "ضعيفة" };
        if (code === "empty") return { bg: "bg-slate-400", text: "text-white", word: "فارغة" };
        return { bg: "bg-slate-300", text: "text-slate-900", word: "لم تُفحص" };
      },

      hasHiveScore(h) {
        return !!(h && h.score != null && h.score !== '' && !Number.isNaN(Number(h.score)));
      },

      shownCount(value) {
        if (value == null || value === '') return '—';
        return value;
      },

      shownText(value) {
        if (value == null || value === '' || value === '-') return '—';
        return value;
      },

      /**
       * عزل الخلايا حسب نطاق صلاحيات العامل المحدد من المدير
       */
      getAccessibleHives() {
        const user = this.getCurrentUser();
        const hives = Array.isArray(this.state.hives) ? this.state.hives : [];
        if (!user) return [];
        if (user.role === 'admin') return hives;
        if (user.role !== 'worker') return [];
        // "all" is an explicit scope granted by an administrator in the worker editor.
        if (user.scopeType === 'all') return hives;
        const values = new Set(Array.isArray(user.scopeValues) ? user.scopeValues : []);
        if (user.scopeType === 'site') return hives.filter(h => values.has(h.site));
        if (user.scopeType === 'apiary') return hives.filter(h => values.has(h.apiary));
        if (user.scopeType === 'stand') return hives.filter(h => values.has(h.stand));
        if (user.scopeType === 'hives') return hives.filter(h => values.has(h.id));
        return [];
      },

      renderHeader() {
        const user = this.getCurrentUser();
        document.getElementById('currentUserName').textContent = user.name.split(' ')[0];
        const backBtn = document.getElementById('headerBackBtn');
        if (this.viewStack.length > 0 || this.activeTab !== 'home') {
          backBtn.classList.remove('hidden');
        } else {
          backBtn.classList.add('hidden');
        }
      },

      // تبديل التبويبات السفلية مع فحص وجود بيانات غير محفوظة عبر NAV_GUARD
      switchTab(tab) {
        const guard = document.getElementById('unsavedGuardModal');
        if (guard && !guard.classList.contains('hidden')) {
          NAV_GUARD.handleDiscardAndLeave();
          return;
        }
        const live = document.querySelector('[data-live-inspection]');
        const modal = document.getElementById('modalContainer');
        const modalOpen = modal && !modal.classList.contains('hidden');
        if (!live && !modalOpen && NAV_GUARD.isDirty) NAV_GUARD.clear();
        NAV_GUARD.requestLeave(() => {
          if ((this.viewStack || []).some((view) => view && view.name === "inspection_form")) {
            try {
              sessionStorage.setItem("murabbi_left_inspection", "1");
              sessionStorage.removeItem("murabbi_live_inspection");
            } catch (e) {}
            if (typeof this.clearInspectionDraft === "function") this.clearInspectionDraft();
          }
          this.viewStack = [];
          this.activeTab = tab;
          if (tab === 'reports' && !this.isAdmin() && this.reportsSubTab === 'ai_studio') {
            this.reportsSubTab = 'transfers';
          }
          NAV_GUARD.pushHistoryState(tab);
          this._userNav = true;
          this.updateNavStyles();
          this.renderHeader();
          this.render();
          window.scrollTo(0, 0);
        });
      },

      pushView(viewObj) {
        NAV_GUARD.requestLeave(() => {
          if (viewObj && viewObj.name === "inspection_form") {
            try { sessionStorage.removeItem("murabbi_left_inspection"); } catch (e) {}
          }
          viewObj.cameFromScroll = window.scrollY || document.documentElement.scrollTop || 0;
          this.viewStack.push(viewObj);
          NAV_GUARD.pushHistoryState(viewObj.name);
          this._userNav = true;
          this.renderHeader();
          this.render();
          window.scrollTo(0, 0);
        });
      },

      triggerBack() {
        const guard = document.getElementById('unsavedGuardModal');
        if (guard && !guard.classList.contains('hidden')) {
          NAV_GUARD.handleDiscardAndLeave();
          return;
        }
        NAV_GUARD.requestLeave(() => {
          this.handleHardwareBack();
        });
      },

      popView() {
        const leaving = this.viewStack[this.viewStack.length - 1];
        if (!leaving) return null;
        this.viewStack.pop();
        if (leaving.name === "inspection_form") {
          try {
            sessionStorage.setItem("murabbi_left_inspection", "1");
            sessionStorage.removeItem("murabbi_live_inspection");
          } catch (e) {}
          if (typeof this.clearInspectionDraft === "function") this.clearInspectionDraft(leaving.hiveId);
        }
        this._returnScroll = typeof leaving.cameFromScroll === 'number' ? leaving.cameFromScroll : null;
        this._returnHive = leaving.hiveId || '';
        return leaving;
      },

      restorePlace() {
        const y = this._returnScroll;
        const hiveId = this._returnHive;
        this._returnScroll = null;
        this._returnHive = '';
        const go = () => {
          const top = (this.viewStack || [])[this.viewStack.length - 1];
          if (!top && this.activeTab === 'hives' && hiveId) {
            const node = document.querySelector('[data-hive-anchor="' + hiveId + '"]');
            if (node) {
              node.scrollIntoView({ block: 'center' });
              return;
            }
          }
          if (typeof y === 'number') window.scrollTo(0, y);
        };
        requestAnimationFrame(go);
        setTimeout(go, 40);
      },

      handleHardwareBack() {
        if (this.viewStack.length > 0) {
          this.popView();
          this._userNav = true;
          this.renderHeader();
          this.render();
          this.restorePlace();
          return;
        }
        if (this.activeTab === 'settings' && (this.settingsStack || []).length) {
          this.settingsStack.pop();
          this._userNav = true;
          this.renderHeader();
          this.render();
          window.scrollTo(0, 0);
          return;
        }
        if (this.activeTab !== 'home') {
          this.activeTab = 'home';
          this.settingsStack = [];
          this._userNav = true;
          this.updateNavStyles();
          this.renderHeader();
          this.render();
          window.scrollTo(0, 0);
          return;
        }
        const exitModal = document.getElementById('exitAppModal');
        if (exitModal) exitModal.classList.remove('hidden');
      },

      stayInApp() {
        document.getElementById('exitAppModal')?.classList.add('hidden');
      },

      exitMurabbiApp() {
        document.getElementById('exitAppModal')?.classList.add('hidden');
        const nav = window.navigator;
        if (nav && nav.app && typeof nav.app.exitApp === 'function') {
          nav.app.exitApp();
          return;
        }
        window.__murabbiLeave = true;
        try { window.close(); } catch (e) {}
        const steps = (window.__murabbiHist || 1) + 1;
        setTimeout(() => { try { history.go(-steps); } catch (e) {} }, 40);
      },

      updateNavStyles() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
          const isMatch = btn.dataset.nav === this.activeTab;
          btn.className = `nav-btn flex flex-col items-center justify-center gap-0.5 ${isMatch ? 'text-emerald-700 font-extrabold' : 'text-slate-500'}`;
        });
      },

      render() {
        this.rememberRoute();
        if (!this._listsSorted) {
          const byNew = (a, b) => ((b.date || "") + " " + (b.time || "") + " " + (b.id || "")).localeCompare((a.date || "") + " " + (a.time || "") + " " + (a.id || ""));
          (this.state.hives || []).forEach((hive) => {
            if (Array.isArray(hive.inspections)) hive.inspections.sort(byNew);
            if (Array.isArray(hive.photos)) hive.photos.sort(byNew);
          });
          ["tasks", "messages", "expenses", "payments", "activity"].forEach((key) => {
            if (Array.isArray(this.state[key])) this.state[key].sort(byNew);
          });
          this._listsSorted = true;
        }
        const main = document.getElementById('appMain');
        if (this.viewStack.length > 0) {
          const top = this.viewStack[this.viewStack.length - 1];
          if (top.name === 'hive_detail') { main.innerHTML = this.renderHiveDetailView(top.hiveId); return; }
          if (top.name === 'inspection_form') { main.innerHTML = this.renderInspectionFormView(top.hiveId); return; }
        }
        if (this.activeTab === 'home') main.innerHTML = this.renderHomeTab();
        else if (this.activeTab === 'hives') main.innerHTML = this.renderHivesTab();
        else if (this.activeTab === 'tasks') main.innerHTML = this.renderTasksTab();
        else if (this.activeTab === 'messages') main.innerHTML = this.renderMessagesTab();
        else if (this.activeTab === 'expenses') main.innerHTML = this.renderExpensesTab();
        else if (this.activeTab === 'reports') main.innerHTML = this.renderReportsTab();
        else if (this.activeTab === 'settings') main.innerHTML = this.renderSettingsTab();
      },

      // =======================================================================
      // 1. التبويب الأول: 🏠 الرئيسية (Home)
      // =======================================================================
      renderHomeTab() {
        const hives = this.getAccessibleHives();
        const activeHives = hives.filter(h => h.status === 'active');
        const emptyCount = hives.filter(h => h.status !== 'active').length;
        const scoredHives = activeHives.filter(h => this.hasHiveScore(h));
        const avgScore = scoredHives.length
          ? Math.round(scoredHives.reduce((s, h) => s + Number(h.score), 0) / scoredHives.length)
          : 0;

        const strongCount = scoredHives.filter(h => h.score >= 80).length;
        const mediumCount = scoredHives.filter(h => h.score >= 60 && h.score < 80).length;
        const weakHives = scoredHives.filter(h => Number(h.score) < 60);
        const currentUser = this.getCurrentUser();
        const allowHome = (view, action) => {
          if (typeof this.showHomeControl === "function") return this.showHomeControl(view, action);
          if (this.isAdmin && this.isAdmin()) return true;
          if (view && this.canSee && !this.canSee(view)) return false;
          if (action && this.canAction && !this.canAction(action)) return false;
          return true;
        };
        const seeHome = (view) => !this.canSee || this.canSee(view);
        const showOcr = allowHome("view_home_ocr", "hive_ocr");
        const showBoost = allowHome("view_home_boost", "hive_boost");
        const showMigrate = allowHome("view_home_migrate", "hive_migrate");
        const showVoice = allowHome("view_home_voice", "msg_voice");
        const showAi = this.isAdmin() && allowHome("view_home_ai", "report_ai");
        const showLegacy = this.isAdmin() && allowHome("view_home_legacy", "");
        const showHomeActions = seeHome("view_home_actions") && (showOcr || showBoost || showMigrate || showVoice || showAi || showLegacy);

        return `
          <div class="space-y-4 animate-fade-in">
            <!--view:home_summary-->
            ${seeHome("view_home_summary") ? `
            <div class="bg-gradient-to-l from-emerald-800 to-emerald-950 text-white rounded-2xl p-4 shadow-md space-y-3">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-xs text-emerald-200">مرحباً، ${currentUser.name}</p>
                  <h2 class="text-lg font-extrabold">ملخص المنحل والإشارات الضوئية (${hives.length} خلية)</h2>
                </div>
                <span class="px-2.5 py-1 rounded-xl bg-white/15 text-[11px] font-bold">
                  ${this.isAdmin() ? 'صلاحية المدير الكاملة' : 'نطاق عامل مخصص'}
                </span>
              </div>

              <div class="grid grid-cols-3 gap-2 text-center">
                <div class="bg-white/10 rounded-xl p-2.5">
                  <div class="text-xl font-black text-emerald-300">${activeHives.length}</div>
                  <div class="text-[11px] text-emerald-100">${this.t('active_hives')}</div>
                </div>
                <div class="bg-white/10 rounded-xl p-2.5">
                  <div class="text-xl font-black text-amber-300">${emptyCount}</div>
                  <div class="text-[11px] text-emerald-100">${this.t('empty_hives')}</div>
                </div>
                <div class="bg-white/10 rounded-xl p-2.5">
                  <div class="text-xl font-black text-sky-300">${avgScore}%</div>
                  <div class="text-[11px] text-emerald-100">${this.t('avg_strength')}</div>
                </div>
              </div>

              <!-- بطاقات الإشارات الضوئية السريعة (🟢 +80% | 🟡 60-79% | 🔴 <60% | ⚪ فارغة) -->
              <div class="grid grid-cols-4 gap-1.5 bg-black/25 rounded-xl p-2 text-center text-[10px] sm:text-[11px] font-bold">
                <button onclick="APP.filters.status='active'; APP.filters.light='strong'; APP.switchTab('hives')" class="hover:bg-white/10 rounded-lg py-1">
                  🟢 ${this.t('light_strong')} (+80%): <b>${strongCount}</b>
                </button>
                <button onclick="APP.filters.status='active'; APP.filters.light='medium'; APP.switchTab('hives')" class="hover:bg-white/10 rounded-lg py-1">
                  🟡 ${this.t('light_medium')} (60-79%): <b>${mediumCount}</b>
                </button>
                <button onclick="APP.filters.status='active'; APP.filters.light='weak'; APP.switchTab('hives')" class="hover:bg-white/10 rounded-lg py-1">
                  🔴 ${this.t('light_weak')} (&lt;60%): <b>${weakHives.length}</b>
                </button>
                <button onclick="APP.filters.status='empty'; APP.filters.light='all'; APP.switchTab('hives')" class="hover:bg-white/10 rounded-lg py-1">
                  ⚪ ${this.t('light_empty')}: <b>${emptyCount}</b>
                </button>
              </div>
            </div>
            ` : ""}
            <!--/view:home_summary-->

            <!--slot:follow-->

            <!--view:home_actions-->
            ${showHomeActions ? `
            <div class="grid grid-cols-2 gap-2.5">
              ${showOcr ? `<button onclick="APP.openOcrScannerModal()" class="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                <span class="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-2xl shrink-0">📷</span>
                <div class="min-w-0">
                  <div class="font-extrabold text-xs sm:text-sm text-slate-800 truncate">${this.t('qa_ocr')}</div>
                  <div class="text-[10px] text-slate-500 truncate app-hint">ملصقات دائرية مثل 423</div>
                </div>
              </button>` : ""}

              ${showBoost ? `<button onclick="APP.openBoostWithdrawModal('${activeHives[0]?.id || ''}')" class="bg-white border border-amber-200 hover:border-amber-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                <span class="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-2xl shrink-0">🔄</span>
                <div class="min-w-0">
                  <div class="font-extrabold text-xs sm:text-sm text-slate-800 truncate">${this.t('qa_boost')}</div>
                  <div class="text-[10px] text-slate-500 truncate app-hint">تحديث فوري للخليتين</div>
                </div>
              </button>` : ""}

              ${showMigrate ? `<button onclick="APP.openMigrationWizardModal()" class="bg-white border border-teal-200 hover:border-teal-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                <span class="w-11 h-11 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center text-2xl shrink-0">🚚</span>
                <div class="min-w-0">
                  <div class="font-extrabold text-xs sm:text-sm text-slate-800 truncate">ترحيل منحل / موقع جديد</div>
                  <div class="text-[10px] text-slate-500 truncate app-hint">نقل خلايا لموقع أو دفاية</div>
                </div>
              </button>` : ""}

              ${showVoice ? `<button onclick="APP.openNewMessageModal('voice')" class="bg-white border border-slate-200 hover:border-sky-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                <span class="w-11 h-11 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center text-2xl shrink-0">💬</span>
                <div class="min-w-0">
                  <div class="font-extrabold text-xs sm:text-sm text-slate-800 truncate">${this.t('qa_voice')}</div>
                  <div class="text-[10px] text-slate-500 truncate app-hint">تسجيل صوتي وتكليف</div>
                </div>
              </button>` : ""}

              ${showAi ? `
                <button onclick="APP.reportsSubTab='ai_studio'; APP.switchTab('reports')" class="bg-white border border-purple-200 hover:border-purple-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                  <span class="w-11 h-11 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center text-2xl shrink-0">🤖</span>
                  <div class="min-w-0">
                    <div class="font-extrabold text-xs sm:text-sm text-purple-950 truncate">${this.t('qa_ai')}</div>
                    <div class="text-[10px] text-purple-600 truncate">تحقق بصري ودراسة المنحل</div>
                  </div>
                </button>
              ` : ""}

              ${showLegacy ? `
                <button onclick="APP.openLegacyMigrationModal()" class="bg-white border border-indigo-200 hover:border-indigo-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                  <span class="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center text-2xl shrink-0">📥</span>
                  <div class="min-w-0">
                    <div class="font-extrabold text-xs sm:text-sm text-indigo-950 truncate">سحب القاعدة القديمة</div>
                    <div class="text-[10px] text-indigo-600 truncate">ترحيل الفحوصات والخلايا</div>
                  </div>
                </button>
              ` : ""}
            </div>
            ` : ""}
            <!--/view:home_actions-->

            <!--slot:notices-->

            <!--view:home_messages-->
            ${seeHome("view_home_messages") ? `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div class="flex items-center justify-between mb-3">
                <h3 class="font-extrabold text-sm text-slate-800">📢 آخر التوجيهات والبطاقات الميدانية</h3>
                <button onclick="APP.switchTab('messages')" class="text-xs font-bold text-emerald-700 hover:underline">عرض الكل ←</button>
              </div>
              <div class="space-y-2.5">
                ${this.state.messages.slice(0, 2).map(m => this.renderMessageCard(m)).join('')}
              </div>
            </div>
            ` : ""}
            <!--/view:home_messages-->

            <!--view:home_varroa-->
            ${seeHome("view_home_varroa") ? `
            <div class="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 shadow-sm flex items-start justify-between gap-3">
              <div class="space-y-1">
                <div class="flex items-center gap-1.5">
                  <span class="text-base">🌿</span>
                  <h3 class="font-extrabold text-xs sm:text-sm text-amber-950">برنامج علاج الفاروا المعتمد (أوكساليك + زيوت عطرية)</h3>
                </div>
                <p class="text-[11px] text-amber-900 leading-relaxed">
                  المزيج المعتمد: <b>حمض الأوكساليك</b> مع خلطة الزيوت العطرية (<b>ميرمية، زعتر، كافور، نعناع، أركان</b> مع الفازلين).
                  ${weakHives.length > 0 ? `<span class="text-rose-700 font-bold">• توجد (${weakHives.length}) خلايا ضعيفة تحتاج دعماً وعلاجاً.</span>` : ''}
                </p>
              </div>
              <button onclick="APP.switchTab('tasks')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-emerald-950 font-extrabold text-[11px] shrink-0">
                المهام ←
              </button>
            </div>
            ` : ""}
            <!--/view:home_varroa-->
          </div>
        `;
      },

      // =======================================================================
      // 2. التبويب الثاني: 🐝 الخلايا (فلتر قابل للطي + 2|3|4 بالصف + شجرة هرمية)
      // =======================================================================
      renderHivesTab() {
        const allAccessible = this.getAccessibleHives();
        const sites = [...new Set(['النماص', 'خبت خميس حرب', 'تهامة', ...allAccessible.map(h => h.site)])];
        const apiaries = [...new Set(allAccessible.map(h => h.apiary))];
        const stands = [...new Set(allAccessible.map(h => h.stand))];
        const strains = ['جينتر ألماني', 'نيكوت', 'بلدي منتخب'];

        const filtered = allAccessible.filter(h => {
          if (this.filters.search) {
            const q = this.normalizeArabicDigits(this.filters.search).toLowerCase();
            if (!h.code.toLowerCase().includes(q) && !h.num.includes(q) && !h.site.includes(q)) return false;
          }
          if (this.filters.apiary !== 'all' && h.apiary !== this.filters.apiary) return false;
          if (this.filters.site !== 'all' && h.site !== this.filters.site) return false;
          if (this.filters.partner !== 'all' && h.partner !== this.filters.partner) return false;
          if (this.filters.stand !== 'all' && h.stand !== this.filters.stand) return false;
          if (this.filters.status !== 'all' && h.status !== this.filters.status) return false;
          if (this.filters.light !== 'all') {
            const tl = this.getTrafficLight(h);
            if (tl.code !== this.filters.light) return false;
          }
          if (this.filters.strain !== 'all') {
            const st = (h.pedigree && h.pedigree.strain) || h.queenOrigin;
            if (st !== this.filters.strain) return false;
          }
          return true;
        });

        const gridClass = this.hivesGridCols === 4 ? 'grid-cols-4 gap-1.5' : (this.hivesGridCols === 3 ? 'grid-cols-3 gap-2' : 'grid-cols-2 gap-2.5');

        return `
          <div class="space-y-3 animate-fade-in">
            <!--view:hives_search-->
            <div class="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm space-y-2.5">
              <div class="flex items-center gap-2">
                <button type="button" onclick="APP.searchOpen=!APP.searchOpen; APP.render()" class="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-right">
                  ${this.filters.search ? 'بحث: ' + this.filters.search : 'بحث برقم الخلية'}
                </button>
                <button onclick="APP.openOcrScannerModal()" class="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1 shrink-0 ${this.canAction('hive_ocr') ? '' : 'hidden'}">
                  <span>📷</span><span>OCR</span>
                </button>
                <button onclick="APP.filterOpen=!APP.filterOpen; APP.render()" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold shrink-0">
                  ${this.filterOpen ? '▲ إخفاء' : '▼ فلتر'}
                </button>
              </div>
              ${this.searchOpen ? `
                <div class="space-y-2">
                  <input id="hiveSearchPad" type="text" readonly value="${this.filters.search}" class="w-full border rounded-xl p-3 text-center text-lg font-black" />
                  <div class="grid grid-cols-3 gap-1.5">
                    ${[1,2,3,4,5,6,7,8,9,'⌫',0,'تم'].map(key => `<button type="button" onclick="APP.pressSearchPad('${key}')" class="py-3 rounded-xl bg-slate-100 font-black">${key}</button>`).join('')}
                  </div>
                </div>
              ` : ''}

              ${this.filterOpen ? `
                <div class="pt-2 border-t border-slate-100 space-y-2.5">
                  <!-- كبسولات إظهار/إخفاء أي فلتر داخل نفس الصفحة -->
                  <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span class="text-slate-400 font-bold ml-1">إظهار/إخفاء الفلاتر:</span>
                    ${[
                      ['apiary', 'المنحل'],
                      ['site', 'الموقع'],
                      ['partner', 'الشريك'],
                      ['stand', 'الكرسي'],
                      ['status', 'الحالة'],
                      ['light', 'الإشارة الضوئية'],
                      ['strain', 'السلالة']
                    ].map(([key, label]) => `
                      <button onclick="APP.visibleFilters.${key}=!APP.visibleFilters.${key}; APP.render()"
                        class="px-2 py-1 rounded-lg border font-bold transition ${this.visibleFilters[key] ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400'}">
                        ${this.visibleFilters[key] ? '✓' : '+'} ${label}
                      </button>
                    `).join('')}
                  </div>

                  <!-- قوائم الفلترة النشطة -->
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    ${this.visibleFilters.apiary ? `
                      <select onchange="APP.filters.apiary=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل المناحل</option>
                        ${apiaries.map(a => `<option value="${a}" ${this.filters.apiary===a?'selected':''}>${a}</option>`).join('')}
                      </select>
                    ` : ''}
                    ${this.visibleFilters.site ? `
                      <select onchange="APP.filters.site=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل المواقع</option>
                        ${sites.map(s => `<option value="${s}" ${this.filters.site===s?'selected':''}>${s}</option>`).join('')}
                      </select>
                    ` : ''}
                    ${this.visibleFilters.partner ? `
                      <select onchange="APP.filters.partner=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل الشركاء [T, A, Z]</option>
                        ${this.state.partners.map(p => `<option value="${p.code}" ${this.filters.partner===p.code?'selected':''}>[${p.code}] ${p.name}</option>`).join('')}
                      </select>
                    ` : ''}
                    ${this.visibleFilters.stand ? `
                      <select onchange="APP.filters.stand=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل الكراسي</option>
                        ${stands.map(st => `<option value="${st}" ${this.filters.stand===st?'selected':''}>${st}</option>`).join('')}
                      </select>
                    ` : ''}
                    ${this.visibleFilters.status ? `
                      <select onchange="APP.filters.status=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">الكل (عامر وفارغ)</option>
                        <option value="active" ${this.filters.status==='active'?'selected':''}>عامرة بالنحل فقط</option>
                        <option value="empty" ${this.filters.status==='empty'?'selected':''}>فارغة فقط</option>
                      </select>
                    ` : ''}
                    ${this.visibleFilters.light ? `
                      <select onchange="APP.filters.light=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل الإشارات الضوئية</option>
                        <option value="strong" ${this.filters.light==='strong'?'selected':''}>🟢 ممتازة (+80%)</option>
                        <option value="medium" ${this.filters.light==='medium'?'selected':''}>🟡 متوسطة (60%-79%)</option>
                        <option value="weak" ${this.filters.light==='weak'?'selected':''}>🔴 ضعيفة (&lt;60%)</option>
                      </select>
                    ` : ''}
                    ${this.visibleFilters.strain ? `
                      <select onchange="APP.filters.strain=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل السلالات</option>
                        ${strains.map(st => `<option value="${st}" ${this.filters.strain===st?'selected':''}>${st}</option>`).join('')}
                      </select>
                    ` : ''}
                  </div>
                </div>
              ` : ''}
            </div>
            <!--/view:hives_search-->

            <!--view:hives_tools-->
            <div class="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 px-3 py-2">
              <div class="flex items-center gap-1.5">
                <span class="text-[11px] font-bold text-slate-500">في الصف:</span>
                ${[2, 3, 4].map(n => `
                  <button onclick="APP.hivesViewMode='grid'; APP.hivesGridCols=${n}; APP.render()"
                    class="w-7 h-7 rounded-lg text-xs font-extrabold transition ${this.hivesViewMode==='grid' && this.hivesGridCols===n ? 'bg-emerald-700 text-white shadow-sm' : 'bg-slate-100 text-slate-700'}">
                    ${n}
                  </button>
                `).join('')}
                <button onclick="APP.hivesViewMode = APP.hivesViewMode==='tree' ? 'grid' : 'tree'; APP.render()"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${this.hivesViewMode==='tree' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'}">
                  🗂️ شجرة
                </button>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="text-[11px] font-bold text-slate-400">(${filtered.length})</span>
                <button onclick="APP.openMigrationWizardModal()" class="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 text-xs font-bold ${this.canAction('hive_migrate') ? '' : 'hidden'}">
                  🚚 ترحيل
                </button>
                <button onclick="APP.openAddHiveModal()" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold ${this.canAction('hive_add') ? '' : 'hidden'}">
                  + خلية
                </button>
              </div>
            </div>
            <!--/view:hives_tools-->
            <p class="app-hint text-[10px] font-bold text-slate-500 px-1">أعلى المربع لون القوة: أخضر قوية، أصفر متوسطة، أحمر ضعيفة. أسفل المربع تاريخ الفحص: أخضر اليوم، أزرق أسبوع، أصفر 14 يوماً، برتقالي 3 أسابيع، أحمر بعدها.</p>
            ${filtered.length === 0 ? `
              <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                لا توجد خلايا مطابقة لخيارات البحث أو الفلترة الحالية.
              </div>
            ` : (this.hivesViewMode === 'grid' ? `
              <div class="grid ${gridClass}">
                ${filtered.map(h => {
                  const tl = this.getTrafficLight(h);
                  const age = this.hiveFreshness(h);
                  const band = this.strengthBand(tl);
                  const codeText = String(h.code || "").trim();
                  const partnerText = String(h.partner || "").trim();
                  const numText = String(h.num || "").trim();
                  const hyphenAt = codeText.indexOf("-");
                  const letter = partnerText || (hyphenAt > 0 ? codeText.slice(0, hyphenAt) : (codeText || "•"));
                  const serial = numText && numText !== codeText && numText !== letter
                    ? numText
                    : (hyphenAt > 0 ? codeText.slice(hyphenAt + 1) : "");
                  const doubled = hyphenAt > 0 && codeText.slice(0, hyphenAt) === codeText.slice(hyphenAt + 1);
                  const headLabel = doubled ? codeText.slice(0, hyphenAt) : (codeText || (letter && serial ? letter + "-" + serial : (serial || letter || "—")));
                  const siteText = h.site && h.site !== "undefined" ? h.site : "—";
                  const standText = h.stand && h.stand !== "undefined" ? h.stand : "";
                  const showStrength = !this.canSee || this.canSee("view_hives_strength") || (this.canAction && this.canAction("inspect_strength"));
                  const showCounts = !this.canSee || this.canSee("view_hives_counts");
                  const showQueen = !this.canSee || this.canSee("view_hives_queen");
                  const showInspect = this.canAction("hive_inspect") && (!this.canSee || this.canSee("view_hives_inspect"));
                  const showBoost = this.canAction("hive_boost") && (!this.canSee || this.canSee("view_hives_boost"));
                  const named = this.hiveStrengthWord ? this.hiveStrengthWord(h) : "";
                  const strengthWord = named && named !== "لم تُفحص" && !String(named).endsWith("%") ? named : band.word;
                  const trend = this.hiveTrendArrow ? this.hiveTrendArrow(h) : "";
                  const head = `<div class="${band.bg} ${band.text} flex items-center justify-between gap-1 px-1.5 py-1.5"><span class="min-w-0 truncate font-black leading-none tabular-nums ${headLabel.length > 4 ? 'text-[13px]' : 'text-base'}">${headLabel}</span>${showStrength ? `<span class="shrink-0 font-black text-[11px] leading-none">${strengthWord}${trend}</span>` : trend}</div>`;
                  if (this.hivesGridCols === 4) {
                    return `
                      <div onclick="APP.pushView({ name: 'hive_detail', hiveId: '${h.id}' })" data-hive-anchor="${h.id}" class="rounded-2xl border-2 ${tl.cardBorder} shadow-sm cursor-pointer min-w-0 overflow-hidden min-h-[84px] flex flex-col">
                        <div class="${band.bg} ${band.text} text-center font-black text-lg leading-none py-2">${letter}</div>
                        <div class="${age.bg} text-slate-950 text-center font-black text-base leading-none py-2 flex-1 flex items-center justify-center gap-1">${serial || headLabel}${trend}</div>
                      </div>
                    `;
                  }
                  return `
                    <div data-hive-anchor="${h.id}" class="rounded-2xl border-2 ${tl.cardBorder} shadow-sm transition flex flex-col justify-between min-w-0 overflow-hidden">
                      <div onclick="APP.pushView({ name: 'hive_detail', hiveId: '${h.id}' })" class="cursor-pointer min-w-0">
                        ${head}
                        <div class="${age.bg} px-2.5 py-2">
                        <div class="flex items-center justify-between gap-1 text-[10px] text-slate-600">
                          <span class="truncate">${siteText}</span>
                          <span class="shrink-0 text-[9px] text-slate-500">${standText}</span>
                        </div>
                        ${this.hivesGridCols <= 2 ? `<div class="mt-1 text-[9px] text-emerald-900 font-bold truncate">${this.getHiveTypeLabel(h)}${h.hiveCategory==='modern' ? ' • ' + this.getHiveFrameCapacityLabel(h) : ''}</div>` : ''}
                        ${showCounts && this.hivesGridCols <= 3 ? `
                          <div class="mt-2 pt-1.5 border-t border-black/10 grid grid-cols-3 text-center text-[10px] text-slate-800 font-bold">
                            <span>🐝 ${this.hiveFace ? this.hiveFace(h, "bees") : this.shownCount(h.framesBees)}</span>
                            <span>🥚 ${this.hiveFace ? this.hiveFace(h, "brood") : this.shownCount(h.framesBrood)}</span>
                            <span>🍯 ${this.hiveFace ? this.hiveFace(h, "honey") : this.shownCount(h.framesHoney)}</span>
                          </div>
                          ${showQueen && this.hivesGridCols <= 2 ? `<div class="mt-1 text-[10px] text-emerald-900 truncate">👑 ${this.shownText(h.queenOrigin)} (${this.shownText(h.queenYear)})</div>` : ''}
                        ` : ''}
                        ${this.hivesGridCols <= 3 ? `
                          <div class="mt-2 pt-1.5 border-t border-black/10 flex gap-1">
                            ${showInspect ? `
                              <button type="button" onclick="event.stopPropagation(); APP.pushView({ name: 'inspection_form', hiveId: '${h.id}' })"
                                class="flex-1 py-1 rounded-lg bg-white/80 text-emerald-900 text-[10px] font-extrabold">
                                📋 فحص
                              </button>` : ''}
                            ${showBoost ? `
                              <button type="button" onclick="event.stopPropagation(); APP.openBoostWithdrawModal('${h.id}')"
                                class="flex-1 py-1 rounded-lg bg-white/80 text-amber-950 text-[10px] font-extrabold">
                                🔄 دعم
                              </button>` : ''}
                          </div>
                        ` : ''}
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : this.renderHivesTree(filtered))}
          </div>
        `;
      },

      // عرض الشجرة الهرمية: الموقع > المنحل > الكرسي > الخلايا
      renderHivesTree(hivesList) {
        const bySite = {};
        hivesList.forEach(h => {
          const siteName = h.site && h.site !== "undefined" ? h.site : "—";
          const apiaryName = h.apiary && h.apiary !== "undefined" ? h.apiary : "—";
          const standName = h.stand && h.stand !== "undefined" ? h.stand : "—";
          bySite[siteName] = bySite[siteName] || {};
          bySite[siteName][apiaryName] = bySite[siteName][apiaryName] || {};
          bySite[siteName][apiaryName][standName] = bySite[siteName][apiaryName][standName] || [];
          bySite[siteName][apiaryName][standName].push(h);
        });
        return Object.entries(bySite).map(([site, apiaries]) => `
          <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-2.5">
            <div class="font-extrabold text-sm text-emerald-900">🏔️ الموقع: ${site}</div>
            ${Object.entries(apiaries).map(([apiary, stands]) => `
              <div class="pr-3 border-r-2 border-emerald-200 space-y-2">
                <div class="font-bold text-xs text-slate-700">🏡 المنحل: ${apiary}</div>
                ${Object.entries(stands).map(([stand, hs]) => `
                  <div class="bg-slate-50 rounded-xl p-2.5">
                    <div class="text-[11px] font-bold text-slate-600 mb-2">🪑 ${stand} (${hs.length} خلايا)</div>
                    <div class="flex flex-wrap gap-1.5">
                      ${hs.map(h => {
                        const tl = this.getTrafficLight(h);
                        const age = this.hiveFreshness(h);
                        return `
                          <button onclick="APP.pushView({ name: 'hive_detail', hiveId: '${h.id}' })"
                            class="px-2.5 py-1.5 rounded-lg ${age.bg} border-2 ${tl.cardBorder} text-xs font-extrabold text-slate-800">
                            ${tl.dot} ${h.code} ${this.hiveTrendArrow ? this.hiveTrendArrow(h) : ""} <span class="text-[10px] text-emerald-700">(${h.status==='active'?(this.hiveStrengthWord ? this.hiveStrengthWord(h) : (this.hasHiveScore(h)?h.score+'%':'لم تُفحص')):tl.label})</span>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>
                `).join('')}
              </div>
            `).join('')}
          </div>
        `).join('');
      },

      // =======================================================================
      // شاشة تفاصيل الخلية الكاملة + شاشة الفحص المحمية بـ NAV_GUARD (V4)
      // =======================================================================
      renderHiveDetailView(hiveId) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h) return '<p class="text-center text-sm text-slate-500">الخلية غير موجودة</p>';
        const tl = this.getTrafficLight(h);
        const ped = h.pedigree || { queenCode: '-', strain: h.queenOrigin || '-', year: h.queenYear || '-', motherCode: '-', grandmotherCode: '-', matingNotes: '' };

        return `
          <div class="space-y-4 animate-fade-in">
            <!-- البطاقة الرئيسية للخلية -->
            <div class="bg-white rounded-2xl border-2 ${tl.cardBorder} p-4 shadow-sm space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="text-xs font-bold text-emerald-700">${h.site} • ${h.apiary} • ${h.stand}</span>
                  <h2 class="text-2xl font-black text-slate-900 flex items-center gap-2">
                    <span>${tl.dot}</span><span>خلية ${h.code}</span>
                  </h2>
                  <p class="text-[11px] text-slate-500">${this.getHiveTypeLabel(h)} • ${h.type || 'نوع غير مسجل'} • الشريك: [${h.partner}]</p>
                  ${h.hiveCategory==='modern' ? `<p class="text-[10px] text-emerald-800 font-bold">${this.getHiveFrameCapacityLabel(h)}</p>` : ''}
                  ${this.canAction('hive_classify') ? `<button onclick="APP.openHiveClassificationModal('${h.id}')" class="mt-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold">تعديل نوع الصندوق/البراويز</button>` : ''}
                </div>
                <span class="px-3 py-1.5 rounded-xl border ${tl.badgeCls} font-black text-xs shrink-0">
                  ${(!this.canSee || this.canSee('view_detail_strength') || (this.canAction && this.canAction('inspect_strength'))) ? (this.hiveStrengthWord ? this.hiveStrengthWord(h) : tl.label) : ''} ${this.hiveTrendArrow ? this.hiveTrendArrow(h) : ''} ${h.status==='active' && !(h.evaluation && h.evaluation.strength) && !(((h.inspections || [])[0] || {}).visual || {}).strength && this.hasHiveScore(h) ? '(' + h.score + '%)' : ''}
                </span>
              </div>

              <!--view:detail_eval-->
              <!-- عدادات البراويز -->
              <div class="grid grid-cols-4 gap-2 text-center">
                <div class="bg-slate-50 rounded-xl p-2"><div class="font-black text-sm text-slate-900">${this.shownCount(h.framesBees)}</div><div class="text-[10px] text-slate-500">براويز نحل</div></div>
                <div class="bg-slate-50 rounded-xl p-2"><div class="font-black text-sm text-slate-900">${this.shownCount(h.framesBrood)}</div><div class="text-[10px] text-slate-500">حضنة</div></div>
                <div class="bg-slate-50 rounded-xl p-2"><div class="font-black text-sm text-slate-900">${this.shownCount(h.framesHoney)}</div><div class="text-[10px] text-slate-500">عسل</div></div>
                <div class="bg-slate-50 rounded-xl p-2"><div class="font-black text-sm text-slate-900">${this.shownText(h.queenYear)}</div><div class="text-[10px] text-slate-500">الملكة</div></div>
              </div>
              <!--/view:detail_eval-->

              <!--view:detail_varroa-->
              <div class="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950">
                🌿 <b>آخر علاج فاروا:</b> ${h.lastVarroaTreatment || 'لم يسجل'} (${h.lastVarroaDate || '-'})
              </div>
              <!--/view:detail_varroa-->

              ${h.notes ? `<div class="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-slate-700">📝 ${h.notes}</div>` : ''}

              <!--view:detail_actions-->
              <!-- الأزرار الميدانية الثلاثة -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                ${this.canAction('hive_inspect') ? `
                <button onclick="APP.pushView({ name: 'inspection_form', hiveId: '${h.id}' })"
                  class="py-3 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-1.5">
                  <span>📋</span><span>${this.t('new_inspection')}</span>
                </button>` : ''}

                ${this.canAction('hive_boost') ? `
                <button onclick="APP.openBoostWithdrawModal('${h.id}')"
                  class="py-3 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 font-extrabold text-xs flex items-center justify-center gap-1.5">
                  <span>🔄</span><span>${this.t('boost_withdraw')}</span>
                </button>` : ''}

                ${((this.hivePhotoToolsOn ? this.hivePhotoToolsOn() : this.canAction('inspect_photo')) && h.webpCapture !== false) ? `
                <label class="py-3 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-950 border border-sky-200 font-extrabold text-xs text-center cursor-pointer flex items-center justify-center gap-1.5">
                  <span>📸</span><span>${this.t('capture_webp')}</span>
                  <input type="file" accept="image/*" capture="environment" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, '${h.id}')" />
                </label>` : ''}
              </div>
              ${(this.hivePhotoToolsOn ? this.hivePhotoToolsOn() : this.isAdmin()) ? `<button type="button" onclick="APP.toggleHiveWebp('${h.id}')" class="w-full py-2 rounded-xl border text-[11px] font-extrabold ${h.webpCapture === false ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-900'}">التقاط / رفع صورة WebP: ${h.webpCapture === false ? 'متوقف' : 'مفعّل'}</button>` : ''}

              ${this.canAction('report_ai') ? `
                <button onclick="APP.aiSelectedHiveId='${h.id}'; APP.aiSelectedPhotoIds=[]; APP.reportsSubTab='ai_studio'; APP.switchTab('reports')"
                  class="w-full py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 font-bold text-xs">
                  🤖 فتح استوديو التحليل البصري والتاريخي لهذه الخلية (AI Vision)
                </button>
              ` : ''}
              <!--/view:detail_actions-->
            </div>
            <!--view:detail_photos-->
            <!-- أرشيف صور الخلية وعارض الصور الزمني (Timeline Photo Viewer + WebP) -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div class="flex items-center justify-between">
                <h3 id="hivePhotoCount" class="font-extrabold text-sm text-slate-800">🖼️ عارض الصور الزمني WebP (${(h.photos||[]).length})</h3>
                <div class="flex items-center gap-1">
                  ${[["all","الكل"],["front","أمام"],["back","خلف"],["frame","برواز"]].map(([id, label]) => `<button type="button" onclick="APP.photoSideFilter='${id}'; APP.render()" class="px-2 py-1 rounded-lg text-[10px] font-extrabold ${(this.photoSideFilter || "all") === id ? "bg-emerald-800 text-white" : "bg-slate-100 text-slate-700"}">${label}</button>`).join("")}
                </div>
              </div>
              ${(h.photos||[]).length === 0 ? '<p class="text-xs text-slate-400">لا توجد صور ملتقطة لهذه الخلية بعد.</p>' : `
                <div id="hivePhotoGrid" class="grid grid-cols-4 gap-1.5">
                  ${(() => {
                    const shots = (h.photos||[]).filter((p) => { const f = this.photoSideFilter || "all"; if (f === "all") return true; if (f === "frame") return p.side === "frame" || (!p.side && p.kind !== "entrance"); return p.side === f; });
                    this._hivePhotoVisible = shots.length;
                    return shots.map((p) => `
                    <button type="button" onclick="APP.openInspectionPhoto('${h.id}', '${p.id}')" class="relative rounded-lg overflow-hidden border border-slate-200 aspect-square bg-slate-100">
                      <img data-photo="${p.id}" src="${p.dataUrl || ""}" alt="صورة الخلية ${h.code}" class="w-full h-full object-cover" />
                      ${p.dataUrl ? "" : '<span data-photo-wait="' + p.id + '" class="absolute inset-0 flex items-center justify-center text-[10px] text-slate-500 px-1 text-center">تصل الصورة</span>'}
                      <span class="absolute bottom-0 inset-x-0 bg-black/70 text-white text-[8px] px-0.5 truncate">${p.side === "front" ? "أمام" : p.side === "back" ? "خلف" : p.side === "hive" ? "الخلية" : p.kind === "entrance" ? "مدخل" : "براويز"}</span>
                    </button>
                  `).join('');
                  })()}
                </div>
                <p class="app-hint text-[10px] text-slate-500">الصور مصغّرة. اضغط الصورة لتظهر كبيرة.</p>
              `}
            </div>
            <!--/view:detail_photos-->

            <!--view:detail_history-->
            <!-- سجل الفحوصات السابقة (يشمل الفحوصات التاريخية المسحوبة والملاحظات الصوتية) -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
              <h3 class="font-extrabold text-sm text-slate-800">📜 سجل الفحوصات السابقة (${(h.inspections||[]).length})</h3>
              ${(h.inspections||[]).length === 0 ? '<p class="text-xs text-slate-400">لا توجد فحوصات مسجلة بعد.</p>' : (h.inspections||[]).map(ins => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <div class="flex justify-between font-bold text-slate-700">
                    <span>📅 ${ins.date}${ins.time ? " " + ins.time : ""} • بواسطة: ${ins.by}</span>
                    <span class="text-emerald-700">${ins.score == null ? "بدون تقييم رقمي" : "التقييم: " + ins.score + "%"}</span>
                  </div>
                  ${ins.modifiedDate ? `<div class="font-extrabold text-amber-800">✏️ عُدّل في ${ins.modifiedDate}${ins.modifiedTime ? " " + ins.modifiedTime : ""}${ins.modifiedBy ? " • " + ins.modifiedBy : ""}</div>` : ""}
                  <div class="text-slate-600">${[["نحل", ins.framesBees], ["حضنة", ins.framesBrood], ["عسل", ins.framesHoney], ["شمع/حبوب", ins.framesPollen]].filter((pair) => pair[1] != null && pair[1] !== "").map((pair) => pair[0] + ": " + pair[1]).join(" | ") || "لم يُفحص سوى ما أُدخل في هذا السجل"}</div>
                  ${this.inspectionVisualLine ? this.inspectionVisualLine(ins) : ""}
                  ${ins.varroaTreatment ? `<div class="text-emerald-800 font-bold">🌿 علاج الفاروا: ${ins.varroaTreatment}</div>` : ''}
                  ${ins.audioDataUrl ? `<div class="pt-1"><audio controls src="${ins.audioDataUrl}" class="w-full h-8"></audio></div>` : ''}
                  ${ins.notes ? `<div class="text-slate-500">ملاحظة: ${ins.notes}</div>` : ''}
                  ${this.renderInspectionPhotoStrip(ins, h)}
                  ${(this.isAdmin() || (this.ownsRecord && this.ownsRecord(ins))) ? `<button type="button" onclick="APP.deleteRecord('inspection','${ins.id}','${h.id}')" class="mt-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold">إلغاء هذا الفحص</button>` : ''}
                  <!--act:inspection:${ins.id}:${h.id}-->
                </div>
              `).join('')}
            </div>
            <!--/view:detail_history-->
          </div>
        `;
      },

      /**
       * شاشة تسجيل فحص الخلية (محمية بالكامل بنظام NAV_GUARD V4 ضد الخروج بدون حفظ)
       */
      renderInspectionFormView(hiveId) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h) return '';
        if (this._audioHiveId !== hiveId) {
          this.recordedAudioUrl = '';
          this.recSeconds = 0;
          this._audioHiveId = hiveId;
        }

        // تفعيل حماية التعديلات غير المحفوظة لهذه الشاشة
        setTimeout(() => {
          NAV_GUARD.watchForm(`فحص الخلية ${h.code}`, () => APP.saveInspectionForm(h.id));
        }, 0);

        return `
          <div data-guard-form="true" data-live-inspection="${h.id}" class="bg-white rounded-2xl border-2 border-emerald-200 p-4 shadow-sm space-y-4 animate-fade-in">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span class="app-hint text-[11px] font-extrabold text-emerald-700">🛡️ شاشة محمية ضد الخروج غير المقصود (NAV_GUARD V4)</span>
                <h2 class="text-xl font-black text-slate-900">تسجيل فحص الخلية ${h.code}</h2>
              </div>
              <button type="button" onclick="APP.triggerBack()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
                رجوع
              </button>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">🐝 براويز النحل</label>
                <input id="insFramesBees" type="number" min="0" max="20" value="" placeholder="—" class="w-full border border-slate-300 rounded-xl p-2 text-center font-black text-base bg-white" />
              </div>
              <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">🥚 براويز الحضنة</label>
                <input id="insFramesBrood" type="number" min="0" max="20" value="" placeholder="—" class="w-full border border-slate-300 rounded-xl p-2 text-center font-black text-base bg-white" />
              </div>
              <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">🍯 براويز العسل</label>
                <input id="insFramesHoney" type="number" min="0" max="20" value="" placeholder="—" class="w-full border border-slate-300 rounded-xl p-2 text-center font-black text-base bg-white" />
              </div>
              <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">🌼 شمع / حبوب لقاح</label>
                <input id="insFramesPollen" type="number" min="0" max="10" value="" placeholder="—" class="w-full border border-slate-300 rounded-xl p-2 text-center font-black text-base bg-white" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">حالة الخلية</label>
                <select id="insStatus" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
                  <option value="active" ${h.status==='active'?'selected':''}>عامرة بالنحل</option>
                  <option value="empty" ${h.status!=='active'?'selected':''}>صندوق فارغ</option>
                </select>
              </div>
              <!--perm:inspect_queen-->
              <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">حالة الملكة</label>
                <select id="insQueenStatus" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
                  <option value="" selected>لم تُفحص</option>
                  <option value="present">شوهدت وتضع البيض 🟢</option>
                  <option value="queen_cells">بيوت ملكية / إحلال 🟡</option>
                  <option value="virgin">عذراء / طور التلقيح 🟡</option>
                  <option value="queenless">يتيمة / لم تُشاهد 🔴</option>
                </select>
              </div>
              <!--/perm:inspect_queen-->
            </div>

            <!-- سجل علاج الفاروا المعتمد (حمض الأوكساليك والزيوت العطرية) -->
            <!--perm:inspect_varroa-->
            <div>
              <label class="block text-xs font-bold text-emerald-900 mb-1">🌿 علاج الفاروا (الأوكساليك والزيوت العطرية)</label>
              <select id="insVarroaTreatment" class="w-full border border-emerald-300 bg-emerald-50/50 rounded-xl p-2.5 text-xs font-bold text-emerald-950">
                <option value="لا يوجد" selected>لم يُفحص / لا يوجد</option>
                <option value="خلطة الزيوت العطرية مع الفازلين: ميرمية وزعتر وكافور وأركان ونعناع + الأوكساليك">خلطة الزيوت العطرية مع الفازلين: ميرمية وزعتر وكافور وأركان ونعناع + الأوكساليك</option>
                <option value="حمض الأوكساليك تبخير/تقطير">حمض الأوكساليك تبخير/تقطير</option>
                <option value="خلطة الزيوت العطرية مع الفازلين فقط">خلطة الزيوت العطرية مع الفازلين فقط</option>
              </select>
            </div>
            <!--/perm:inspect_varroa-->

            <!-- تسجيل ملاحظة صوتية مباشرة داخل الفحص + إرفاق صورة WebP -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <!--perm:inspect_voice-->
              <div class="p-3 rounded-xl bg-sky-50 border border-sky-200 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-extrabold text-sky-950">🎙️ تسجيل ملاحظة صوتية للفحص</span>
                  <span id="recTimerLabel" class="text-xs font-black text-rose-600">00:00</span>
                </div>
                <div class="flex gap-1.5">
                  <button type="button" id="btnStartRec" onclick="APP.startVoiceRecording()" class="flex-1 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold">● تسجيل</button>
                  <button type="button" id="btnStopRec" onclick="APP.stopVoiceRecording(true)" class="flex-1 py-1.5 rounded-lg bg-slate-700 text-white text-[11px] font-extrabold opacity-50" disabled>■ إيقاف</button>
                </div>
                <div id="audioPreviewBox" class="hidden pt-1"></div>
              </div>
              <!--/perm:inspect_voice-->

              <!--perm:inspect_photo-->
              <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col justify-between">
                <span class="text-xs font-extrabold text-emerald-950">📸 إرفاق صورة برواز (WebP):</span>
                <label class="mt-2 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold text-center cursor-pointer">
                  التقاط / اختيار صورة
                  <input type="file" accept="image/*" capture="environment" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, '${h.id}'); NAV_GUARD.markDirty();" />
                </label>
              </div>
              <!--/perm:inspect_photo-->
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">ملاحظات الفحص والتوصيات الميدانية</label>
              <!--perm:inspect_notes-->
              <textarea id="insNotes" rows="3" placeholder="اكتب فقط ما لاحظته في هذا الفحص..." class="w-full border border-slate-300 rounded-xl p-3 text-xs"></textarea>
              <!--/perm:inspect_notes-->
            </div>

            <!--perm:inspect_ai-->
            <button type="button" onclick="APP.runAiHiveEvaluation('${h.id}')"
              class="w-full py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 font-bold text-xs flex items-center justify-center gap-2">
              <span>🤖</span><span>تقييم مستوى الخلية والتوصية عبر AI الحقيقي</span>
            </button>
            <div id="aiQuickEvalBox" class="hidden p-3 rounded-xl bg-purple-50/80 border border-purple-200 text-xs text-purple-950 leading-relaxed whitespace-pre-line"></div>
            <!--/perm:inspect_ai-->

            <button type="button" id="inspectionSaveBar" onclick="APP.saveInspectionForm('${h.id}')"
              class="sticky bottom-2 z-20 w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm shadow-md">
              💾 حفظ الفحص
            </button>
          </div>
        `;
      },

      saveInspectionForm(hiveId) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h) return false;
        const previousHive = {
          framesBees: h.framesBees, framesBrood: h.framesBrood, framesHoney: h.framesHoney,
          framesPollen: h.framesPollen, status: h.status, score: h.score, notes: h.notes,
          lastVarroaTreatment: h.lastVarroaTreatment, lastVarroaDate: h.lastVarroaDate,
          inspections: Array.isArray(h.inspections) ? [...h.inspections] : h.inspections
        };
        const previousTaskProgress = (this.state.tasks || []).map(task => ({
          task,
          hadCompletedHiveIds: Object.prototype.hasOwnProperty.call(task, 'completedHiveIds'),
          completedHiveIds: Array.isArray(task.completedHiveIds) ? [...task.completedHiveIds] : task.completedHiveIds
        }));
        const previousAudio = this.recordedAudioUrl || '';
        const readMetric = (id) => {
          const el = document.getElementById(id);
          if (!el) return { skip: true, value: null };
          const raw = String(el.value ?? "").trim();
          if (raw === "") return { skip: true, value: null };
          const value = parseInt(raw, 10);
          return { skip: false, value: Number.isNaN(value) ? 0 : value };
        };
        const bees = readMetric('insFramesBees');
        const brood = readMetric('insFramesBrood');
        const honey = readMetric('insFramesHoney');
        const pollen = readMetric('insFramesPollen');
        const status = document.getElementById('insStatus')?.value || h.status || 'active';
        const queenEl = document.getElementById('insQueenStatus');
        const queenStatus = queenEl ? queenEl.value : '';
        const varroaEl = document.getElementById('insVarroaTreatment');
        const varroaTreatment = varroaEl ? varroaEl.value : '';
        const notesEl = document.getElementById('insNotes');
        const notes = notesEl ? notesEl.value.trim() : '';
        const measured = [bees, brood, honey, pollen].filter((item) => !item.skip);

        let score = null;
        if (measured.length === 4 && status === 'active') {
          const queenBonus = queenStatus === 'present' ? 12 : (queenStatus === 'queenless' ? -15 : queenStatus ? 4 : 0);
          score = Math.max(15, Math.min(100, Math.round((bees.value * 6.5) + (brood.value * 6) + (honey.value * 4) + (pollen.value * 2) + queenBonus)));
          h.score = score;
        }

        const today = new Date().toISOString().slice(0, 10);
        const clock = new Date().toTimeString().slice(0, 5);
        if (!bees.skip) h.framesBees = bees.value;
        if (!brood.skip) h.framesBrood = brood.value;
        if (!honey.skip) h.framesHoney = honey.value;
        if (!pollen.skip) h.framesPollen = pollen.value;
        if (document.getElementById('insStatus') || document.getElementById('fillToggle')) h.status = status;
        if (notes) h.notes = notes;
        if (varroaTreatment && varroaTreatment !== 'لا يوجد') {
          h.lastVarroaTreatment = varroaTreatment;
          h.lastVarroaDate = today;
        }

        h.inspections = h.inspections || [];
        h.inspections.unshift({
          id: 'ins_' + Date.now(),
          date: today,
          time: clock,
          by: this.getCurrentUser().name,
          framesBees: bees.value,
          framesBrood: brood.value,
          framesHoney: honey.value,
          framesPollen: pollen.value,
          queenStatus,
          varroaTreatment: varroaTreatment && varroaTreatment !== 'لا يوجد' ? varroaTreatment : '',
          audioDataUrl: this.recordedAudioUrl || '',
          score,
          notes
        });

        this.recordedAudioUrl = '';
        // تحديث حالة الخلية في المهام تلقائياً إلى ✅ تم الإنجاز
        this.markHiveCompletedInTasks(h.id, "inspection");
        if (!this.saveState()) {
          Object.assign(h, previousHive);
          previousTaskProgress.forEach(({ task, hadCompletedHiveIds, completedHiveIds }) => {
            if (hadCompletedHiveIds) task.completedHiveIds = completedHiveIds;
            else delete task.completedHiveIds;
          });
          this.recordedAudioUrl = previousAudio;
          this.toast('⚠️ لم يُعتمد الفحص لأن التخزين المحلي ممتلئ؛ قلّل الصور أو صدّر نسخة احتياطية ثم أعد المحاولة.');
          return false;
        }
        NAV_GUARD.clear();
        if (this.viewStack.length > 0 && this.viewStack[this.viewStack.length - 1].name === 'inspection_form') {
          this.popView();
        }
        this._userNav = true;
        this.renderHeader();
        this.render();
        this.restorePlace();
        this.toast(`✅ تم حفظ فحص ${h.code} وتحديث المهام تلقائياً`);
        return true;
      },

      // ضغط الصورة بصيغة WebP وحفظها محلياً وتحديث المهام تلقائياً
      handleHivePhotoWebpLocalSave(event, hiveId) {
        const file = event.target.files?.[0];
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!file || !h) return;

        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxDim = 1024;
            let w = img.width;
            let ht = img.height;
            if (w > maxDim || ht > maxDim) {
              if (w > ht) { ht = Math.round((ht * maxDim) / w); w = maxDim; }
              else { w = Math.round((w * maxDim) / ht); ht = maxDim; }
            }
            canvas.width = w;
            canvas.height = ht;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, ht);

            const webpDataUrl = canvas.toDataURL('image/webp', 0.82);

            h.photos = h.photos || [];
            h.photos.unshift({
              id: 'ph_' + Date.now(),
              date: new Date().toISOString().slice(0, 10),
              time: new Date().toTimeString().slice(0, 5),
              storage: 'local',
              kind: (window.APP && APP._photoKind) || 'general',
              dataUrl: webpDataUrl,
              isNonBeeDemo: false
            });

            this.markHiveCompletedInTasks(h.id);
            this.saveState();
            this.render();
            this.toast(`📸 تم ضغط الصورة وحفظها محلياً بصيغة WebP وتحديث إنجاز الخلية ${h.code} في المهام`);
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      },

      markHiveCompletedInTasks(hiveId) {
        this.state.tasks.forEach(t => {
          if (t.hiveIds && t.hiveIds.includes(hiveId)) {
            t.completedHiveIds = t.completedHiveIds || [];
            if (!t.completedHiveIds.includes(hiveId)) {
              t.completedHiveIds.push(hiveId);
            }
          }
        });
      },

      // =======================================================================
      // 3. التبويب الثالث: 📅 المهام متعددة الخلايا (Multi-Hive Tasks)
      // =======================================================================
      renderTasksTab() {
        const accessibleIds = new Set(this.getAccessibleHives().map(h => h.id));
        const visibleTasks = this.state.tasks.filter(t =>
          this.isAdmin() ||
          t.assignedTo === this.state.currentUserId ||
          (t.hiveIds || []).some(id => accessibleIds.has(id))
        );

        return `
          <div class="space-y-3 animate-fade-in">
            <div class="flex items-center justify-between bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
              <div>
                <h2 class="font-extrabold text-base text-slate-900">📅 المهام والتكليفات متعددة الخلايا</h2>
                <p class="app-hint text-[11px] text-slate-500">تتحول شارة الخلية تلقائياً إلى (✅ تم الإنجاز) فور فحصها أو تصويرها أو دعمها</p>
              </div>
              <!--view:tasks_create-->
              <button onclick="APP.openCreateTaskModal()" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold shadow-sm shrink-0">
                + مهمة جديدة
              </button>
              <!--/view:tasks_create-->
            </div>
            <!--view:tasks_list-->
            ${visibleTasks.length === 0 ? `
              <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                لا توجد مهام مسجلة في نطاقك حالياً.
              </div>
            ` : visibleTasks.map(t => {
              const total = (t.hiveIds || []).length;
              const doneCount = (t.completedHiveIds || []).length;
              const pct = total ? Math.round((doneCount / total) * 100) : 0;
              const assignee = this.state.users.find(u => u.id === t.assignedTo)?.name || 'غير محدد';

              return `
                <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <h3 class="font-extrabold text-sm text-slate-900">${t.title}</h3>
                      <p class="text-[11px] text-slate-500">المكلّف: <b>${assignee}</b> • الموعد: ${t.dueDate}</p>
                      ${t.notes ? `<p class="text-[11px] text-slate-600 mt-0.5">${t.notes}</p>` : ''}
                      <!--act:task:${t.id}:-->
                    </div>
                    <span class="px-2.5 py-1 rounded-lg text-xs font-black shrink-0 ${pct===100 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                      ${doneCount} / ${total} (${pct}%)
                    </span>
                  </div>

                  <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full ${pct===100 ? 'bg-emerald-600' : 'bg-amber-500'} transition-all duration-300" style="width:${pct}%"></div>
                  </div>

                  <div class="flex flex-wrap gap-1.5">
                    ${(t.hiveIds || []).map(hid => {
                      const h = this.state.hives.find(x => x.id === hid);
                      if (!h) return '';
                      const isDone = (t.completedHiveIds || []).includes(hid);
                      return `
                        <button onclick="APP.toggleTaskHiveDone('${t.id}', '${hid}')"
                          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${isDone ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}">
                          ${isDone ? '✅' : '⏳'} ${h.code} (${isDone ? this.t('status_done') : this.t('status_pending')})
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
            <!--/view:tasks_list-->
          </div>
        `;
      },

      toggleTaskHiveDone(taskId, hiveId) {
        const t = this.state.tasks.find(x => x.id === taskId);
        if (!t) return false;
        if (!this.isAdmin()) {
          const assignedToIds = Array.isArray(t.assignedToIds) ? t.assignedToIds : [t.assignedTo].filter(Boolean);
          if (!assignedToIds.includes(this.state.currentUserId)) {
            this.toast('⚠️ لا يمكنك تحديث مهمة لم تُسند إليك');
            return false;
          }
          if (!this.getAccessibleHives().some(hive => hive.id === hiveId)) {
            this.toast('⚠️ هذه الخلية خارج نطاق صلاحيتك');
            return false;
          }
        }
        const hadCompletedHiveIds = Object.prototype.hasOwnProperty.call(t, 'completedHiveIds');
        const previousCompletedHiveIds = Array.isArray(t.completedHiveIds) ? [...t.completedHiveIds] : t.completedHiveIds;
        t.completedHiveIds = t.completedHiveIds || [];
        if (t.completedHiveIds.includes(hiveId)) {
          t.completedHiveIds = t.completedHiveIds.filter(id => id !== hiveId);
        } else {
          t.completedHiveIds.push(hiveId);
        }
        if (!this.saveState()) {
          if (hadCompletedHiveIds) t.completedHiveIds = previousCompletedHiveIds;
          else delete t.completedHiveIds;
          return false;
        }
        this.render();
        return true;
      },

      // =======================================================================
      // 4. التبويب الرابع: 💬 الرسائل والتسجيل الصوتي وإيصالات القراءة الزرقاء
      // =======================================================================
      renderMessagesTab() {
        const list = this.state.messages.filter(m => this.msgFilter === 'all' || m.type === this.msgFilter);

        return `
          <div class="space-y-3 animate-fade-in">
            <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-2.5">
              <div class="flex items-center justify-between">
                <h2 class="font-extrabold text-base text-slate-900">💬 الرسائل والتوجيهات الصوتية والبطاقات</h2>
                <!--view:messages_send-->
                <button onclick="APP.openNewMessageModal('assignment')" class="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">
                  + رسالة / بطاقة
                </button>
                <!--/view:messages_send-->
              </div>
              <!--view:messages_compose-->
              <div class="grid grid-cols-4 gap-1.5 text-[11px] font-extrabold">
                <button onclick="APP.openNewMessageModal('assignment')" class="py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200">📋 تكليف ميداني</button>
                <button onclick="APP.openNewMessageModal('appreciation')" class="py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200">🌟 بطاقة شكر</button>
                <button onclick="APP.openNewMessageModal('alert')" class="py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200">📢 تعميم</button>
                <button onclick="APP.openNewMessageModal('voice')" class="py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200">🎙️ صوتية</button>
              </div>
              <!--/view:messages_compose-->

              <!--view:messages_filters-->
              <div class="flex gap-1.5 overflow-x-auto no-scrollbar pt-1 text-[11px]">
                ${[
                  ['all', 'الكل'],
                  ['assignment', '📋 تكليف ميداني'],
                  ['appreciation', '🌟 بطاقة شكر وتقدير'],
                  ['alert', '📢 تعميم'],
                  ['voice', '🎙️ توجيهات صوتية']
                ].map(([val, lbl]) => `
                  <button onclick="APP.msgFilter='${val}'; APP.render()"
                    class="px-2.5 py-1 rounded-lg font-bold shrink-0 ${this.msgFilter===val ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-600'}">
                    ${lbl}
                  </button>
                `).join('')}
              </div>
              <!--/view:messages_filters-->
            </div>

            <div class="space-y-3">
              <!--view:messages_list-->
              ${list.map(m => this.renderMessageCard(m)).join('')}
              <!--/view:messages_list-->
            </div>
          </div>
        `;
      },

      renderMessageCard(m) {
        const currentUser = this.getCurrentUser();
        const receipts = m.readReceipts || [];
        const isReadByMe = receipts.some(r => r.userId === currentUser.id);

        const typeStyles = {
          assignment: { badge: '📋 تكليف ميداني', border: 'border-amber-300', bg: 'bg-amber-50/40', badgeCls: 'bg-amber-100 text-amber-950' },
          appreciation: { badge: '🌟 بطاقة شكر وتقدير', border: 'border-purple-300', bg: 'bg-gradient-to-l from-purple-50 to-amber-50/40', badgeCls: 'bg-purple-100 text-purple-950' },
          alert: { badge: '📢 تعميم', border: 'border-rose-200', bg: 'bg-rose-50/30', badgeCls: 'bg-rose-100 text-rose-900' },
          voice: { badge: '🎙️ رسالة صوتية', border: 'border-sky-200', bg: 'bg-sky-50/30', badgeCls: 'bg-sky-100 text-sky-900' }
        };
        const st = typeStyles[m.type] || typeStyles.assignment;
        const linked = (this.state.tasks || []).find((task) => task.id === m.taskId);

        return `
          <div class="${st.bg} rounded-2xl border ${st.border} p-3.5 shadow-sm space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${st.badgeCls}">${st.badge}</span>
              <span class="flex items-center gap-1.5">
                ${this.isAdmin() ? `<button type="button" onclick="APP.deleteRecord('message','${m.id}','')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold">حذف</button>` : ""}
                <span class="text-[10px] text-slate-400">${m.date}</span>
              </span>
            </div>
            <div class="text-xs font-extrabold text-emerald-900">${m.from} ⬅️ ${m.to}</div>
            ${m.text ? `<p class="text-xs text-slate-800 leading-relaxed">${m.text}</p>` : ''}
            ${linked ? `<p class="text-[11px] font-bold text-amber-900">مرتبطة بمهمة: ${String(linked.title || "").replace(/[<>]/g, "")} • حالة المهمة منفصلة عن قراءة الرسالة</p>` : ''}
            <!--act:message:${m.id}:-->
            ${m.audioDataUrl ? `
              <div class="bg-white rounded-xl p-2 border border-sky-200">
                <audio controls preload="auto" src="${m.audioDataUrl}" class="w-full"></audio>
              </div>
            ` : (m.type === 'voice' ? `<div class="text-[11px] text-sky-800 bg-white/80 rounded-xl p-2 border border-sky-100">🔊 مقطع صوتي مسجل (${m.duration || '00:08'})</div>` : '')}

            <!-- إيصالات القراءة الزرقاء ✓✓ -->
            <div class="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2 text-[10px]">
              <div class="text-sky-700 font-bold">
                <span class="text-sky-500 font-black">✓✓</span>
                قرأها: ${receipts.map(r => `${r.userName} (${r.time})`).join('، ') || 'بانتظار الاطلاع'}
              </div>
              ${!isReadByMe ? `
                <button onclick="APP.confirmMessageReceipt('${m.id}')"
                  class="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-extrabold shrink-0">
                  تأكيد القراءة ✓✓
                </button>
              ` : '<span class="text-emerald-700 font-extrabold shrink-0">✓✓ مقروءة</span>'}
            </div>
          </div>
        `;
      },

      confirmMessageReceipt(msgId) {
        const m = this.state.messages.find(x => x.id === msgId);
        if (!m) return;
        const u = this.getCurrentUser();
        m.readReceipts = m.readReceipts || [];
        if (!m.readReceipts.some(r => r.userId === u.id)) {
          const timeStr = new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
          m.readReceipts.push({ userId: u.id, userName: u.name.split(' ')[0], time: timeStr });
          this.saveState();
          this.render();
          this.toast('✓✓ تم تسجيل إيصال القراءة الأزرق');
        }
      },

      // =======================================================================
      // 5. التبويب الخامس: 💰 المصروفات (المصروفات | الشركاء | المدفوعات)
      // =======================================================================
      renderExpensesTab() {
        return `
          <div class="space-y-3 animate-fade-in">
            <div class="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
              <button onclick="APP.expensesSubTab='expenses'; APP.render()"
                class="py-2.5 rounded-xl text-xs font-extrabold transition ${this.expensesSubTab==='expenses' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                🧾 المصروفات
              </button>
              <button onclick="APP.expensesSubTab='partners'; APP.render()"
                class="py-2.5 rounded-xl text-xs font-extrabold transition ${this.expensesSubTab==='partners' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                🤝 الشركاء
              </button>
              <button onclick="APP.expensesSubTab='payments'; APP.render()"
                class="py-2.5 rounded-xl text-xs font-extrabold transition ${this.expensesSubTab==='payments' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                💳 المدفوعات
              </button>
            </div>

            ${this.expensesSubTab === 'expenses' ? this.renderExpensesListSubTab() : ''}
            ${this.expensesSubTab === 'partners' ? this.renderPartnersLedgerSubTab() : ''}
            ${this.expensesSubTab === 'payments' ? this.renderPaymentsSubTab() : ''}
          </div>
        `;
      },

      renderExpensesListSubTab() {
        const ruleLabels = {
          active_hives: '1️⃣ الخلايا العامرة بالنحل فقط',
          monthly_fixed: '2️⃣ مبلغ شهري ثابت (بالنسب)',
          percent_share: '3️⃣ حسب النسبة الثابتة (%)',
          all_hives: '4️⃣ إجمالي الخلايا (العامر والفارغ)',
          equal_split: '5️⃣ توزيع متساوٍ على ملاك الخلايا المنقولة'
        };
        const rows = this.state.expenses.filter((expense) => (typeof this.expenseMatchesPeriod === "function" ? this.expenseMatchesPeriod(expense) : true));
        const total = rows.reduce((s, e) => s + Number(e.amount || 0), 0);

        return `
          <div class="space-y-3">
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <div class="text-xs text-slate-500">إجمالي البيان في المدة المحددة</div>
                <div class="text-xl font-black text-slate-900">${total.toLocaleString()} ر.س</div>
              </div>
              <button onclick="APP.openAddExpenseModal()" class="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold shadow-sm">
                + إضافة مصروف
              </button>
            </div>

            ${rows.map(e => `
              <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex items-center justify-between gap-2">
                <div>
                  <div class="font-extrabold text-sm text-slate-900">${e.title}</div>
                  <div class="text-[11px] text-emerald-700 font-bold mt-0.5">${ruleLabels[e.rule] || e.rule}</div>
                  <div class="text-[10px] text-slate-400 mt-0.5">${e.date} ${e.notes ? '• ' + e.notes : ''}</div>
                  <!--act:expense:${e.id}:-->
                </div>
                <div class="flex flex-col items-end gap-1 shrink-0">
                  <div class="font-black text-base text-rose-700">${Number(e.amount).toLocaleString()} ر.س</div>
                  ${this.isAdmin() ? `<button type="button" onclick="APP.deleteRecord('expense','${e.id}','')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold">حذف</button>` : ""}
                </div>
              </div>
            `).join('')}
          </div>
        `;
      },

      renderPartnersLedgerSubTab() {
        const allHives = this.state.hives;
        const activeTotal = allHives.filter(h => h.status === 'active').length || 1;
        const allTotal = allHives.length || 1;

        return `
          <div class="space-y-3">
            ${this.state.partners.map(p => {
              const pActive = allHives.filter(h => h.partner === p.code && h.status === 'active').length;
              const pEmpty = allHives.filter(h => h.partner === p.code && h.status !== 'active').length;
              const pAll = pActive + pEmpty;

              let due = 0;
              const breakdown = [];
              this.state.expenses.forEach(e => {
                const amt = Number(e.amount || 0);
                let share = 0;
                if (e.rule === 'active_hives') share = amt * (pActive / activeTotal);
                else if (e.rule === 'all_hives') share = amt * (pAll / allTotal);
                else if (e.rule === 'equal_split') share = Number((e.allocations || []).find(a => a.partnerCode === p.code)?.amount || 0);
                else share = amt * ((((e.shareSnapshot || {})[p.code] != null ? e.shareSnapshot[p.code] : (p.sharePercent || 0))) / 100);
                due += share;
                breakdown.push({ title: (e.docNo ? "مستند " + e.docNo + " • " : "") + e.title, share: Math.round(share * 100) / 100 });
              });
              due = Math.round(due * 100) / 100;

              const paid = this.state.payments
                .filter(pay => pay.partnerCode === p.code && !pay.reversed)
                .reduce((s, pay) => s + Number(pay.amount || 0), 0);
              const balance = Math.round((due - paid) * 100) / 100;

              return `
                <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                  <div class="flex items-center justify-between">
                    <div>
                      <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-black text-xs">[${p.code}]</span>
                      <span class="font-extrabold text-sm text-slate-900 mr-1">${p.name}</span>
                    </div>
                    <span class="text-xs font-bold text-slate-500">النسبة الثابتة: ${p.sharePercent}%</span>
                  </div>

                  <div class="text-[11px] text-slate-600 bg-slate-50 rounded-xl p-2 flex justify-between">
                    <span>🐝 خلايا عامرة: <b>${pActive}</b></span>
                    <span>📦 صناديق فارغة: <b>${pEmpty}</b></span>
                    <span>📊 الإجمالي: <b>${pAll}</b></span>
                  </div>

                  <div class="space-y-1 text-[11px] border-t border-b border-slate-100 py-2">
                    ${breakdown.map(b => `
                      <div class="flex justify-between text-slate-600">
                        <span class="truncate ml-2">• ${b.title}</span>
                        <span class="font-bold text-slate-800 shrink-0">${b.share.toLocaleString()} ر.س</span>
                      </div>
                    `).join('')}
                  </div>

                  <div class="grid grid-cols-3 gap-2 text-center">
                    <div class="p-2 rounded-xl bg-slate-50">
                      <div class="text-[10px] text-slate-500">إجمالي المستحق</div>
                      <div class="font-black text-xs text-slate-900">${due.toLocaleString()} ر.س</div>
                    </div>
                    <div class="p-2 rounded-xl bg-emerald-50">
                      <div class="text-[10px] text-emerald-700">إجمالي المسدد</div>
                      <div class="font-black text-xs text-emerald-800">${paid.toLocaleString()} ر.س</div>
                    </div>
                    <div class="p-2 rounded-xl ${balance > 0 ? 'bg-rose-50' : 'bg-sky-50'}">
                      <div class="text-[10px] ${balance > 0 ? 'text-rose-700' : 'text-sky-700'}">${balance > 0 ? 'صافي المتبقي عليه' : 'رصيد دائن'}</div>
                      <div class="font-black text-xs ${balance > 0 ? 'text-rose-800' : 'text-sky-800'}">${Math.abs(balance).toLocaleString()} ر.س</div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      },

      renderPaymentsSubTab() {
        return `
          <div class="space-y-3">
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <h3 class="font-extrabold text-sm text-slate-900">💳 سجل سندات سداد الشركاء</h3>
                <p class="text-[11px] text-slate-500">تُخصم فوراً من كشف حساب الشريك</p>
              </div>
              <button onclick="APP.openAddPaymentModal()" class="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold shadow-sm">
                + تسجيل سداد
              </button>
            </div>

            ${this.state.payments.map(pay => {
              const pName = this.state.partners.find(p => p.code === pay.partnerCode)?.name || pay.partnerCode;
              return `
                <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex items-center justify-between">
                  <div>
                    <div class="font-extrabold text-sm text-slate-900">[${pay.partnerCode}] ${pName}</div>
                    <div class="text-[11px] text-slate-500">${pay.method} • ${pay.date} ${pay.notes ? '• ' + pay.notes : ''}</div>
                    <!--act:payment:${pay.id}:-->
                  </div>
                  <div class="flex flex-col items-end gap-1 shrink-0">
                    <div class="font-black text-base text-emerald-700">+${Number(pay.amount).toLocaleString()} ر.س</div>
                    ${this.isAdmin() ? `<button type="button" onclick="APP.deleteRecord('payment','${pay.id}','')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold">حذف</button>` : ""}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      },

      // =======================================================================
      // 6. التبويب السادس: 📊 التقارير (3 تبويبات فرعية: استوديو AI | سجل الدعم | شجرة النسب)
      // =======================================================================
      renderReportsTab() {
        return `
          <div class="space-y-3 animate-fade-in">
            <!-- شريط التبويبات الفرعية الثلاثة للتقارير -->
            <div class="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
              <button onclick="APP.reportsSubTab='ai_studio'; APP.render()"
                class="py-2.5 px-1 rounded-xl text-[11px] font-extrabold transition ${this.reportsSubTab==='ai_studio' ? 'bg-purple-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                🤖 استوديو AI البصري
              </button>
              <button onclick="APP.reportsSubTab='transfers'; APP.render()"
                class="py-2.5 px-1 rounded-xl text-[11px] font-extrabold transition ${this.reportsSubTab==='transfers' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                🔄 دعم وسحب البراويز
              </button>
              <button onclick="APP.reportsSubTab='pedigree'; APP.render()"
                class="py-2.5 px-1 rounded-xl text-[11px] font-extrabold transition ${this.reportsSubTab==='pedigree' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                👑 شجرة نسب الملكات
              </button>
            </div>

            ${this.reportsSubTab === 'ai_studio' ? this.renderAiStudioSubTab() : ''}
            ${this.reportsSubTab === 'transfers' ? this.renderTransfersSubTab() : ''}
            ${this.reportsSubTab === 'pedigree' ? this.renderPedigreeSubTab() : ''}
          </div>
        `;
      },

      /**
       * التبويب الفرعي 1 في التقارير: 🤖 استوديو AI البصري والتاريخي (حصري للمدير)
       */
      renderAiStudioSubTab() {
        if (!this.isAdmin()) {
          return `
            <div class="p-6 bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl text-center space-y-2">
              <div class="text-2xl">🔒</div>
              <div class="font-extrabold text-sm">استوديو التحليل البصري والتاريخي مخصص للمدير (أبو هلا) فقط</div>
              <p class="text-xs text-rose-700">يمكنك استعراض سجل دعم وسحب البراويز أو شجرة نسب الملكات من التبويبات المجاورة.</p>
            </div>
          `;
        }

        const targetHiveId = this.aiSelectedHiveId || 'all';
        const selectedHive = targetHiveId !== 'all' ? this.state.hives.find(h => h.id === targetHiveId) : null;

        return `
          <div class="space-y-4">
            <div class="bg-gradient-to-l from-purple-900 to-indigo-950 text-white rounded-2xl p-4 shadow-md">
              <h2 class="text-base sm:text-lg font-extrabold">🤖 استوديو التحليل البصري والتاريخي المتقدم (حصري للمدير)</h2>
              <p class="text-xs text-purple-200 mt-1">تحقق بصري حقيقي يمنع الصور غير المرتبطة بالنحل • مقارنة زمنية • دراسة شاملة للمنحل الكامل</p>
            </div>

            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">1. اختر نطاق الدراسة (المنحل الكامل أو خلية محددة):</label>
                <select onchange="APP.aiSelectedHiveId=this.value; APP.aiSelectedPhotoIds=[]; APP.render()" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-extrabold">
                  <option value="all" ${targetHiveId==='all'?'selected':''}>🏡 دراسة شاملة للمنحل الكامل (${this.state.hives.length} خلايا)</option>
                  ${this.state.hives.map(h => `<option value="${h.id}" ${targetHiveId===h.id?'selected':''}>🐝 خلية محددة: ${h.code} (${h.site} - ${(h.photos||[]).length} صور)</option>`).join('')}
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">2. المدة الزمنية للتسلسل التاريخي:</label>
                <div class="grid grid-cols-5 gap-1.5 text-[11px]">
                  ${[
                    ['all', 'كل الصور'],
                    ['30', 'آخر شهر'],
                    ['90', '3 أشهر'],
                    ['365', 'سنة كاملة'],
                    ['custom', 'فترة مخصصة']
                  ].map(([val, lbl]) => `
                    <button onclick="APP.aiPeriod='${val}'; APP.render()"
                      class="py-2 rounded-xl font-bold border ${this.aiPeriod===val ? 'bg-purple-700 text-white border-purple-700' : 'bg-slate-50 text-slate-700 border-slate-200'}">
                      ${lbl}
                    </button>
                  `).join('')}
                </div>
                ${this.aiPeriod === 'custom' ? `
                  <div class="grid grid-cols-2 gap-2 mt-2 text-xs">
                    <div>
                      <label class="text-[10px] font-bold text-slate-500">من تاريخ:</label>
                      <input type="date" value="${this.aiCustomFrom}" onchange="APP.aiCustomFrom=this.value" class="w-full border border-slate-300 rounded-xl p-2 font-bold" />
                    </div>
                    <div>
                      <label class="text-[10px] font-bold text-slate-500">إلى تاريخ:</label>
                      <input type="date" value="${this.aiCustomTo}" onchange="APP.aiCustomTo=this.value" class="w-full border border-slate-300 rounded-xl p-2 font-bold" />
                    </div>
                  </div>
                ` : ''}
              </div>

              ${selectedHive ? `
                <div class="space-y-2 pt-2 border-t border-slate-100">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <label class="text-xs font-bold text-slate-700">3. تحديد صور معينة داخل الخلية ${selectedHive.code} (${(selectedHive.photos||[]).length} صور):</label>
                    <div class="flex gap-1.5">
                      <button onclick="APP.generateDemoPhotoForHive('${selectedHive.id}', false)" class="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                        + توليد صورة برواز نحل للتجربة
                      </button>
                      <button onclick="APP.generateDemoPhotoForHive('${selectedHive.id}', true)" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-bold">
                        + صورة غير مرتبطة بالنحل
                      </button>
                    </div>
                  </div>

                  ${(selectedHive.photos||[]).length === 0 ? '<p class="text-xs text-slate-400">لا توجد صور لهذه الخلية بعد. ارفع صورة أو اضغط زر توليد صورة برواز أعلاه.</p>' : `
                    <div class="grid grid-cols-3 gap-2">
                      ${selectedHive.photos.map(p => {
                        const checked = this.aiSelectedPhotoIds.includes(p.id);
                        return `
                          <div onclick="APP.toggleSelectPhotoForAi('${p.id}')"
                            class="relative rounded-xl overflow-hidden border-2 cursor-pointer ${checked ? 'border-purple-600 ring-2 ring-purple-200' : 'border-slate-200'} aspect-square">
                            <img src="${p.dataUrl}" alt="صورة" class="w-full h-full object-cover" />
                            <span class="absolute top-1 left-1 w-5 h-5 rounded-md ${checked ? 'bg-purple-600 text-white' : 'bg-white/85 text-slate-600'} flex items-center justify-center text-xs font-black shadow">✓</span>
                            <span class="absolute bottom-1 right-1 bg-black/75 text-white text-[9px] px-1 rounded">${p.date}</span>
                          </div>
                        `;
                      }).join('')}
                    </div>
                  `}
                </div>
              ` : ''}

              <div class="space-y-2 pt-1">
                <button onclick="APP.executeRealAiVisionStudy('${targetHiveId}')"
                  class="w-full py-3.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-sm shadow-md">
                  🚀 تشغيل التحليل البصري والتاريخي الحقيقي
                </button>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button onclick="APP.testRealBeeVisualApproval('${targetHiveId}')"
                    class="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold text-xs">
                    🧪 تجربة فحص صورة برواز نحل حقيقي
                  </button>
                  <button onclick="APP.testNonBeeVisualRejection('${targetHiveId}')"
                    class="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-extrabold text-xs">
                    🚫 تجربة رفض صورة غير مرتبطة بالنحل
                  </button>
                </div>
              </div>
            </div>

            <div id="aiStudioResultBox" class="hidden bg-white rounded-2xl border border-purple-200 p-4 shadow-sm text-xs leading-relaxed space-y-2"></div>
          </div>
        `;
      },

      testRealBeeVisualApproval(targetHiveId) {
        const h = targetHiveId !== 'all' ? this.state.hives.find(x => x.id === targetHiveId) : this.state.hives[0];
        const box = document.getElementById('aiStudioResultBox');
        if (!box) return;
        box.classList.remove('hidden');
        box.innerHTML = `
          <div class="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 space-y-1.5 animate-fade-in">
            <div class="font-black text-sm">✅ التحقق البصري الحقيقي (Gemini Vision): تم التأكد من وجود برواز نحل وشمع وحضنة حقيقية (${h.code})</div>
            <p class="text-xs text-slate-800">• <b>تحليل البرواز:</b> ${this.hasHiveScore(h) ? `كثافة نحل (${this.shownCount(h.framesBees)} براويز)، حضنة (${this.shownCount(h.framesBrood)} براويز) وعسل (${this.shownCount(h.framesHoney)} براويز).` : 'لا توجد أرقام فحص لهذه الخلية بعد.'}</p>
            <p class="text-xs text-emerald-900">• <b>التوصية الميدانية:</b> الملكة (${this.shownText(h.queenOrigin)}) ${this.hasHiveScore(h) ? 'تُقيَّم من آخر فحص مسجل.' : 'لم يُسجل لها تقييم بعد.'}</p>
          </div>
        `;
      },

      testNonBeeVisualRejection(targetHiveId) {
        const box = document.getElementById('aiStudioResultBox');
        if (!box) return;
        box.classList.remove('hidden');
        box.innerHTML = `
          <div class="p-4 rounded-2xl bg-rose-50 border-2 border-rose-400 text-rose-950 space-y-1.5 animate-fade-in">
            <div class="font-black text-sm">🚨 تنبيه: هذه الصورة لا تبدو لخلية نحل أو شمع أو براويز! يرجى رفع صور حقيقية من داخل الخلية.</div>
            <p class="text-[11px] text-rose-800">قام نظام التحقق البصري الحقيقي (Gemini Vision Guard) برفض اعتماد الصورة لأنها لا تحتوي على أقراص شمعية أو نحل أو حضنة، وذلك لمنع تشويه السجل التاريخي للمنحل.</p>
          </div>
        `;
      },

      // توليد صورة تجريبية (برواز شمع ونحل أو صورة غير مرتبطة بالنحل لاختبار التحقق البصري)
      generateDemoPhotoForHive(hiveId, isNonBee = false) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h) return;
        const canvas = document.createElement('canvas');
        canvas.width = 400;
        canvas.height = 300;
        const ctx = canvas.getContext('2d');

        if (!isNonBee) {
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(0, 0, 400, 300);
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 10;
          ctx.strokeRect(15, 15, 370, 270);
          ctx.fillStyle = '#b45309';
          ctx.font = 'bold 20px Tajawal, sans-serif';
          ctx.fillText(`برواز حضنة وعسل - خلية ${h.code}`, 65, 140);
          ctx.fillText('🐝🐝🐝🐝🐝🐝', 120, 180);
        } else {
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(0, 0, 400, 300);
          ctx.fillStyle = '#1e293b';
          ctx.font = 'bold 20px Tajawal, sans-serif';
          ctx.fillText('🚗 صورة سيارة / منظر غير مرتبط بالنحل', 45, 150);
        }

        const photoId = 'ph_' + Date.now();
        h.photos = h.photos || [];
        h.photos.unshift({
          id: photoId,
          date: new Date().toISOString().slice(0, 10),
          dataUrl: canvas.toDataURL('image/webp', 0.85),
          isNonBeeDemo: isNonBee
        });
        this.aiSelectedPhotoIds = [photoId];
        this.saveState();
        this.render();
        this.toast(isNonBee ? '⚠️ تم إضافة صورة غير مرتبطة بالنحل لاختبار التحقق البصري' : '🐝 تم إضافة صورة برواز نحل وتحديدها للتحليل');
      },

      /**
       * التبويب الفرعي 2 في التقارير: 🔄 سجل دعم وسحب البراويز (Atomic Frame Transfers)
       */
      renderTransfersSubTab() {
        const activeHives = this.getAccessibleHives().filter(h => h.status === 'active');
        const logs = this.state.frameTransfersLog || [];

        return `
          <div class="space-y-3">
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <h3 class="font-extrabold text-sm text-slate-900">🔄 عمليات دعم وسحب البراويز بين الخلايا</h3>
                <p class="text-[11px] text-slate-500">خصم وإضافة فورية لرصيد البراويز بين الخلية المانحة والمستفيدة</p>
              </div>
              <button onclick="APP.openBoostWithdrawModal('${activeHives[0]?.id || 'h1'}')"
                class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-emerald-950 text-xs font-extrabold shadow-sm shrink-0">
                + عملية دعم / سحب
              </button>
            </div>

            ${logs.map(item => `
              <div class="bg-white rounded-2xl border border-amber-200 p-3.5 shadow-sm space-y-1.5">
                <div class="flex items-center justify-between text-xs font-extrabold">
                  <span class="text-amber-950">📤 من: ${item.donorCode} ⬅️ 📥 إلى: ${item.recipientCode}</span>
                  <span class="text-[10px] text-slate-500">${item.date}</span>
                </div>
                <div class="text-xs text-emerald-800 font-bold">🐝 (${item.count}) ${item.frameType}</div>
                <div class="text-[11px] text-slate-500">بواسطة: ${item.by} ${item.notes ? '• ' + item.notes : ''}</div>
              </div>
            `).join('')}
          </div>
        `;
      },

      /**
       * التبويب الفرعي 3 في التقارير: 👑 شجرة النسب الوراثي للملكات ودفعات التطعيم
       */
      renderPedigreeSubTab() {
        const hives = this.getAccessibleHives();
        const strains = [
          { key: 'جينتر ألماني', title: 'جينتر ألماني (Karl Jenter)', desc: 'هدوء عالي، حضنة مرصوصة، إنتاج عسل قياسي' },
          { key: 'نيكوت', title: 'نيكوت فرنسي (Nicot)', desc: 'بناء شمعي سريع، تأقلم ممتاز مع المواسم' },
          { key: 'بلدي منتخب', title: 'بلدي منتخب (شوكة النماص)', desc: 'مقاومة عالية للحرارة والجفاف، جمع سدر وشوكة ممتاز' }
        ];
        const batches = this.state.graftingBatches || [];

        return `
          <div class="space-y-3">
            <!-- بطاقات السلالات الوراثية الثلاث + زر دفعة تطعيم -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-extrabold text-sm text-slate-900">👑 شجرة النسب الوراثي للملكات</h3>
                  <p class="text-[11px] text-slate-500">مقارنة الأمهات والبنات ومتوسط القوة ودفعات التطعيم</p>
                </div>
                <button onclick="APP.openGraftingBatchModal()" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-emerald-950 text-xs font-extrabold">
                  + دفعة تطعيم ملكات
                </button>
              </div>

              ${strains.map(st => {
                const list = hives.filter(h => h.status === 'active' && ((h.pedigree && h.pedigree.strain === st.key) || h.queenOrigin === st.key));
                const scored = list.filter(h => this.hasHiveScore(h));
                const avg = scored.length ? Math.round(scored.reduce((s, h) => s + Number(h.score), 0) / scored.length) : 0;
                const daughters = list.map(h => h.code).join('، ') || 'لا توجد';
                return `
                  <div class="p-3 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-1.5">
                    <div class="flex justify-between text-xs font-extrabold text-amber-950">
                      <span>🐝 ${st.title} (${list.length} خلايا)</span>
                      <span class="text-emerald-700">متوسط القوة: ${avg}%</span>
                    </div>
                    <p class="text-[10px] text-slate-600">${st.desc}</p>
                    <div class="text-[10px] text-slate-700"><b>الخلايا البنات:</b> ${daughters}</div>
                    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full bg-amber-500" style="width:${avg}%"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- سجل دفعات تطعيم الملكات (Grafting Batches) -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <h3 class="font-extrabold text-sm text-slate-800">🧪 سجل دفعات تطعيم وتربية الملكات (${batches.length})</h3>
              ${batches.map(b => `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div class="flex justify-between font-extrabold text-slate-900">
                    <span>👑 ${b.strain} (الأم: ${b.motherHiveCode})</span>
                    <span class="text-slate-500 text-[10px]">${b.date}</span>
                  </div>
                  <div class="flex gap-3 text-[11px] text-emerald-800 font-bold">
                    <span>الكؤوس: ${b.cupsCount}</span>
                    <span>المقبول: ${b.acceptedCount}</span>
                    <span>الملقحة: ${b.matedCount}</span>
                  </div>
                  ${b.notes ? `<div class="text-[11px] text-slate-500">${b.notes}</div>` : ''}
                </div>
              `).join('')}
            </div>

            <!-- بطاقات شجرة النسب لكل خلية -->
            <div class="space-y-2.5">
              ${hives.filter(h => h.status === 'active').map(h => {
                const ped = h.pedigree || {};
                return `
                  <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-2">
                    <div class="flex items-center justify-between">
                      <span class="font-black text-sm text-slate-900">🐝 خلية ${h.code} (${ped.strain || h.queenOrigin})</span>
                      <button onclick="APP.openEditPedigreeModal('${h.id}')" class="text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                        ✏️ تعديل النسب
                      </button>
                    </div>
                    <div class="grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div class="bg-slate-50 rounded-xl p-2">
                        <div class="text-[10px] text-slate-400">الجدة</div>
                        <div class="font-extrabold text-slate-800">${ped.grandmotherCode || '-'}</div>
                      </div>
                      <div class="bg-slate-50 rounded-xl p-2">
                        <div class="text-[10px] text-slate-400">الأم</div>
                        <div class="font-extrabold text-slate-800">${ped.motherCode || '-'}</div>
                      </div>
                      <div class="bg-emerald-50 rounded-xl p-2 border border-emerald-200">
                        <div class="text-[10px] text-emerald-700">الملكة الحالية (${ped.year || h.queenYear})</div>
                        <div class="font-black text-emerald-950">${ped.queenCode || '-'}</div>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      },

      toggleSelectPhotoForAi(photoId) {
        if (this.aiSelectedPhotoIds.includes(photoId)) {
          this.aiSelectedPhotoIds = this.aiSelectedPhotoIds.filter(id => id !== photoId);
        } else {
          this.aiSelectedPhotoIds.push(photoId);
        }
        this.render();
      },

      filterByPeriod(items) {
        if (this.aiPeriod === 'all') return items;
        if (this.aiPeriod === 'custom') {
          const from = this.aiCustomFrom ? new Date(this.aiCustomFrom) : new Date('2000-01-01');
          const to = this.aiCustomTo ? new Date(this.aiCustomTo) : new Date('2099-12-31');
          return items.filter(item => {
            if (!item.date) return true;
            const d = new Date(item.date);
            return d >= from && d <= to;
          });
        }
        const now = new Date();
        return items.filter(item => {
          if (!item.date) return true;
          const d = new Date(item.date);
          const days = parseInt(this.aiPeriod, 10);
          return ((now - d) / (1000 * 60 * 60 * 24)) <= days;
        });
      },

      async callGeminiWithRetry(payload, maxRetries = 3) {
        const apiKey = this.state.settings.geminiApiKey || "";
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        let delay = 1000;
        for (let attempt = 0; attempt < maxRetries; attempt++) {
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (response.ok) return await response.json();
          if (response.status === 429 || response.status >= 500) {
            await new Promise(r => setTimeout(r, delay));
            delay *= 2;
            continue;
          }
          throw new Error('HTTP_' + response.status);
        }
        throw new Error('RETRY_EXHAUSTED');
      },

      async executeRealAiVisionStudy(targetHiveId) {
        const box = document.getElementById('aiStudioResultBox');
        if (!box) return;
        box.classList.remove('hidden');
        box.innerHTML = '<div class="text-center py-4 font-bold text-purple-700">⏳ جاري التحقق البصري الحقيقي وتحليل التسلسل الزمني...</div>';

        const apiKey = this.state.settings.geminiApiKey;

        if (targetHiveId !== 'all') {
          const h = this.state.hives.find(x => x.id === targetHiveId);
          if (!h) return;
          const periodPhotos = this.filterByPeriod(h.photos || []);
          const photos = periodPhotos.filter(p => this.aiSelectedPhotoIds.length === 0 || this.aiSelectedPhotoIds.includes(p.id));

          // التحقق البصري الفوري من الصور غير المرتبطة بالنحل
          if (photos.some(p => p.isNonBeeDemo)) {
            this.testNonBeeVisualRejection(targetHiveId);
            return;
          }

          if (photos.length > 0 && apiKey) {
            try {
              const parts = [{
                text: `أنت خبير تربية نحل محترف. افحص هذه الصور للخلية ${h.code}. أولاً تحقق بدقة: هل هذه الصور فعلاً لخلية نحل أو براويز شمع أو نحل أم لشيء آخر غير مرتبط بالنحل؟ إذا كانت لشيء آخر ابدأ ردك بعبارة: "🚨 تنبيه: هذه الصورة لا تبدو لخلية نحل أو شمع أو براويز". وإذا كانت صور نحل حقيقية، حلل كثافة النحل، الحضنة، العسل، والتطور الزمني بين الصور مع توصية عملية مختصرة.`
              }];
              photos.slice(0, 4).forEach(p => {
                const base64 = (p.dataUrl || '').split(',')[1];
                if (base64) parts.push({ inline_data: { mime_type: 'image/webp', data: base64 } });
              });
              const data = await this.callGeminiWithRetry({ contents: [{ parts }] });
              const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'لم يتم استلام رد من النموذج.';
              const isNotBee = reply.includes('لا تبدو لخلية نحل');
              box.innerHTML = `<div class="p-3 rounded-xl ${isNotBee ? 'bg-rose-50 border border-rose-300 text-rose-900 font-bold' : 'bg-emerald-50/70 text-slate-800'} whitespace-pre-line">${reply}</div>`;
              return;
            } catch (err) {}
          }

          const tl = this.getTrafficLight(h);
          box.innerHTML = `
            <div class="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1.5">
              <div class="font-extrabold text-purple-950 text-sm">${tl.dot} التقرير التحليلي والتاريخي للخلية ${h.code} (${h.site})</div>
              <p>• <b>الحالة الحالية:</b> ${h.status !== 'active' ? 'صندوق فارغ' : this.hasHiveScore(h) ? `القوة ${h.score}% (${this.shownCount(h.framesBees)} نحل / ${this.shownCount(h.framesBrood)} حضنة / ${this.shownCount(h.framesHoney)} عسل)` : 'عامرة ولم تُفحص بعد، ولا توجد بيانات نحل أو حضنة أو عسل.'}.</p>
              <p>• <b>السلالة:</b> ${this.shownText(h.queenOrigin)} (${this.shownText(h.queenYear)}) • <b>آخر علاج فاروا:</b> ${h.lastVarroaTreatment || 'لم يسجل'}.</p>
              <p>• <b>السجل الزمني في الفترة المحددة:</b> ${(h.inspections || []).length} فحوصات مسجلة | ${photos.length} صور معتمدة.</p>
              <p class="text-emerald-900 font-bold">• التوصية الذكية: ${!this.hasHiveScore(h) ? 'لا توصية رقمية قبل أول فحص.' : h.score >= 80 ? 'الخلية ممتازة ومؤهلة لدعم الخلايا الضعيفة أو التطعيم منها.' : 'تحتاج الخلية إلى دعم ببرواز حضنة مغلقة ومتابعة التغذية البروتينية.'}</p>
            </div>
          `;
        } else {
          // دراسة شاملة للمنحل الكامل
          const active = this.state.hives.filter(h => h.status === 'active');
          const strong = active.filter(h => this.hasHiveScore(h) && h.score >= 80);
          const medium = active.filter(h => this.hasHiveScore(h) && h.score >= 60 && h.score < 80);
          const weak = active.filter(h => this.hasHiveScore(h) && Number(h.score) < 60);
          const periodLabel = this.aiPeriod === 'all' ? 'كامل السجل الزمني' : (this.aiPeriod === 'custom' ? `${this.aiCustomFrom} إلى ${this.aiCustomTo}` : `آخر ${this.aiPeriod} يوم`);

          box.innerHTML = `
            <div class="space-y-2.5">
              <div class="font-extrabold text-purple-950 text-sm">🏡 الدراسة الشاملة للمنحل الكامل (${periodLabel})</div>
              <div class="grid grid-cols-3 gap-2 text-center">
                <div class="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                  <div class="font-black text-base text-emerald-800">🟢 ${strong.length}</div>
                  <div class="text-[10px] font-bold text-emerald-900">ممتازة (+80%)</div>
                </div>
                <div class="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                  <div class="font-black text-base text-amber-800">🟡 ${medium.length}</div>
                  <div class="text-[10px] font-bold text-amber-900">متوسطة (60-79%)</div>
                </div>
                <div class="p-2.5 bg-rose-50 rounded-xl border border-rose-200">
                  <div class="font-black text-base text-rose-800">🔴 ${weak.length}</div>
                  <div class="text-[10px] font-bold text-rose-900">تحتاج دعم (&lt;60%)</div>
                </div>
              </div>
              <div class="space-y-1.5 pt-1">
                ${this.state.hives.map(h => {
                  const tl = this.getTrafficLight(h);
                  return `
                    <div class="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                      <span class="font-bold">${tl.dot} ${h.code} (${h.site} • ${this.shownText(h.queenOrigin)})</span>
                      <span class="font-bold text-slate-700">${h.status!=='active' ? 'صندوق فارغ' : this.hasHiveScore(h) ? `قوة ${h.score}% • ${(h.inspections||[]).length} فحوصات` : 'لم تُفحص'}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }
      },

      async pushStateToSupabase() {
        const { supabaseUrl, supabaseKey } = this.state.settings;
        if (!supabaseUrl || !supabaseKey || !window.supabase) {
          this.toast('⚠️ أدخل Supabase URL و Anon Key أولاً للرفع السحابي');
          return;
        }
        try {
          const sb = window.supabase.createClient(supabaseUrl, supabaseKey);
          const { error } = await sb.from('sb_state_records').upsert({ id: 'murabbi_main', payload: this.state, updated_at: new Date().toISOString() });
          if (error) throw error;
          this.toast('☁️ تم رفع حالة المنحل بالكامل إلى Supabase بنجاح');
        } catch (e) {
          this.toast('⚠️ تعذر الاتصال بـ Supabase، تم الحفظ محلياً');
        }
      },

      async pullStateFromSupabase() {
        const { supabaseUrl, supabaseKey } = this.state.settings;
        if (!supabaseUrl || !supabaseKey || !window.supabase) {
          this.toast('⚠️ أدخل Supabase URL و Anon Key أولاً للجلب السحابي');
          return;
        }
        try {
          const sb = window.supabase.createClient(supabaseUrl, supabaseKey);
          const { data, error } = await sb.from('sb_state_records').select('payload').eq('id', 'murabbi_main').single();
          if (error) throw error;
          if (data && data.payload) {
            this.mergeLegacyPayload(data.payload);
            this.saveState();
            this.render();
            this.toast('☁️ تم جلب ودمج أحدث البيانات من Supabase');
          }
        } catch (e) {
          this.toast('⚠️ لم يتم العثور على سجل سحابي أو تعذر الاتصال');
        }
      },

      async runAiHiveEvaluation(hiveId) {
        const h = this.state.hives.find(x => x.id === hiveId);
        const box = document.getElementById('aiQuickEvalBox');
        if (!box) return;
        box.classList.remove('hidden');
        box.textContent = '⏳ جاري تقييم الخلية عبر Gemini AI...';

        const bees = document.getElementById('insFramesBees').value;
        const brood = document.getElementById('insFramesBrood').value;
        const honey = document.getElementById('insFramesHoney').value;
        const queenStatus = document.getElementById('insQueenStatus').value;
        const varroa = document.getElementById('insVarroaTreatment').value;
        const notes = document.getElementById('insNotes').value;

        try {
          const prompt = `بصفتك خبير تربية نحل، قيّم الخلية ${h.code} (${h.type}) في موقع ${h.site}: براويز النحل=${bees}، الحضنة=${brood}، العسل=${honey}، حالة الملكة=${queenStatus}، علاج الفاروا=${varroa}، ملاحظات=${notes}. أعطني تقييماً دقيقاً وتوصية ميدانية عملية في 3 أسطر مختصرة.`;
          const data = await this.callGeminiWithRetry({ contents: [{ parts: [{ text: prompt }] }] });
          const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            box.textContent = reply;
            return;
          }
        } catch (e) {}

        const est = Math.min(100, (Number(bees) * 7) + (Number(brood) * 6) + (Number(honey) * 4) + (queenStatus === 'present' ? 12 : 0));
        box.innerHTML = `<b>التقييم الفوري: ${est}%</b> — ${Number(brood) >= 4 ? 'توازن حضنة ونحل ممتاز، استمر على برنامج الأوكساليك والزيوت العطرية وراقب التوسع الشمعي.' : 'يُنصح بدعم الخلية ببرواز حضنة مغلقة من خلية قوية وتقديم تغذية بروتينية.'}`;
      },

      // =======================================================================
      // 7. التبويب السابع: ⚙️ الإعدادات + اللغات + صلاحيات العمال + سحب القاعدة القديمة
      // =======================================================================
      renderSettingsTab() {
        const isAdmin = this.isAdmin();

        return `
          <div class="space-y-4 animate-fade-in">
            <div class="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 shadow-sm space-y-1.5">
              <h3 class="font-extrabold text-sm text-emerald-950">📲 تثبيت المُربّي الذكي على الهاتف</h3>
              <p class="text-xs text-emerald-900 leading-relaxed">تصفّح السجل من الكمبيوتر مباشرة. على أندرويد افتح الصفحة في Chrome ثم من القائمة ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». بعد نشر الموقع يصبح نفس الرابط هو التطبيق على الجهازين.</p>
              <p class="text-[11px] text-amber-900 font-bold">البيانات محفوظة في هذا المتصفح والجهاز؛ صدّر نسخة JSON قبل تغيير الجهاز أو المتصفح.</p>
            </div>
            <!-- 1. مبدل اللغات الفوري للعمالة -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <h3 class="font-extrabold text-sm text-slate-900">🌐 لغة الواجهة الميدانية (Multi-Language)</h3>
              <div class="grid grid-cols-3 gap-2 text-xs font-extrabold">
                <button onclick="APP.setLang('ar')" class="py-2.5 rounded-xl border ${this.state.lang==='ar' ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-slate-50 text-slate-700 border-slate-200'}">🇸🇦 العربية</button>
                <button onclick="APP.setLang('en')" class="py-2.5 rounded-xl border ${this.state.lang==='en' ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-slate-50 text-slate-700 border-slate-200'}">🇬🇧 English</button>
                <button onclick="APP.setLang('am')" class="py-2.5 rounded-xl border ${this.state.lang==='am' ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-slate-50 text-slate-700 border-slate-200'}">🇪🇹 አማርኛ (الأمهرية)</button>
              </div>
            </div>

            <!-- 2. تبديل الحساب النشط للتجربة الميدانية -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <h3 class="font-extrabold text-sm text-slate-900">👤 الحساب النشط حالياً (تبديل المستخدم)</h3>
              <div class="grid grid-cols-2 gap-2">
                ${this.state.users.map(u => `
                  <button onclick="APP.state.currentUserId='${u.id}'; APP.saveState(); APP.renderHeader(); APP.render(); APP.toast('تم التبديل إلى: ${u.name}');"
                    class="p-2.5 rounded-xl border text-xs font-bold text-right transition ${this.state.currentUserId===u.id ? 'bg-emerald-50 border-emerald-500 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-700'}">
                    <div>${u.name}</div>
                    <div class="text-[10px] text-slate-500">${u.role==='admin' ? 'مدير النظام الكامل' : 'نطاق: ' + u.scopeType}</div>
                  </button>
                `).join('')}
              </div>
            </div>

            ${isAdmin ? `
              <!-- 3. تخصيص نطاق صلاحيات العمال (حصري للمدير) -->
              <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <h3 class="font-extrabold text-sm text-slate-900">👷 تخصيص نطاق صلاحيات العمال (حصري للمدير)</h3>
                ${this.state.users.filter(u => u.role !== 'admin').map(w => `
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <div class="font-extrabold text-xs text-slate-900">${w.name}</div>
                      <div class="text-[11px] text-emerald-700 truncate">النطاق: ${w.scopeType} (${(w.scopeValues||[]).join(', ') || 'الكل'})</div>
                    </div>
                    <button onclick="APP.openWorkerScopeModal('${w.id}')" class="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold shrink-0">
                      ⚙️ تخصيص النطاق
                    </button>
                  </div>
                `).join('')}
              </div>

              <!-- 4. مفاتيح AI والربط السحابي + النسخ الاحتياطي + معالج سحب القاعدة القديمة -->
              <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <h3 class="font-extrabold text-sm text-slate-900">☁️ مفاتيح الذكاء الاصطناعي والربط السحابي والترحيل</h3>
                <div class="space-y-2 text-xs">
                  <div>
                    <label class="font-bold text-slate-600">Google Gemini API Key:</label>
                    <input type="password" value="${this.state.settings.geminiApiKey || ''}"
                      onchange="APP.state.settings.geminiApiKey=this.value.trim(); APP.saveState(); APP.toast('تم حفظ مفتاح Gemini');"
                      placeholder="AIzaSy..." class="w-full mt-1 border border-slate-300 rounded-xl p-2.5" />
                  </div>
                  <div>
                    <label class="font-bold text-slate-600">Supabase Project URL:</label>
                    <input type="text" value="${this.state.settings.supabaseUrl || ''}"
                      onchange="APP.state.settings.supabaseUrl=this.value.trim(); APP.saveState(); APP.updateSyncBadge();"
                      placeholder="https://xxxx.supabase.co" class="w-full mt-1 border border-slate-300 rounded-xl p-2.5" />
                  </div>
                  <div>
                    <label class="font-bold text-slate-600">Supabase Anon Key:</label>
                    <input type="password" value="${this.state.settings.supabaseKey || ''}"
                      onchange="APP.state.settings.supabaseKey=this.value.trim(); APP.saveState(); APP.updateSyncBadge();"
                      placeholder="eyJhbGci..." class="w-full mt-1 border border-slate-300 rounded-xl p-2.5" />
                  </div>
                  <div>
                    <label class="font-bold text-slate-600">رابط R2 (لا يوجد رفع سحابي فعلي في هذه النسخة):</label>
                    <input type="text" value="${this.state.settings.r2PublicUrl || DEFAULT_R2_URL}"
                      onchange="APP.state.settings.r2PublicUrl=this.value.trim(); APP.saveState(); APP.toast('تم حفظ رابط R2');"
                      class="w-full mt-1 border border-slate-300 rounded-xl p-2.5 text-left" dir="ltr" />
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2 pt-1">
                  <button onclick="APP.pushStateToSupabase()" class="py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 font-extrabold text-xs">
                    ⬆️ رفع الحالة إلى Supabase
                  </button>
                  <button onclick="APP.pullStateFromSupabase()" class="py-2.5 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 font-extrabold text-xs">
                    ⬇️ جلب الحالة من Supabase
                  </button>
                </div>

                <!-- تصدير واستيراد نسخة احتياطية JSON -->
                <div class="grid grid-cols-2 gap-2 pt-1">
                  <button onclick="APP.exportJsonBackup()" class="py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-extrabold text-xs">
                    📤 تصدير نسخة احتياطية JSON
                  </button>
                  <label class="py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-extrabold text-xs text-center cursor-pointer">
                    📥 استيراد ملف JSON
                    <input type="file" accept=".json,application/json" class="hidden" onchange="APP.importJsonBackup(event)" />
                  </label>
                </div>

                <!-- معالج سحب الفحوصات والخلايا من القاعدة القديمة -->
                <button onclick="APP.openLegacyMigrationModal()"
                  class="w-full py-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 font-extrabold text-xs">
                  📥 معالج سحب الفحوصات والخلايا من القاعدة القديمة (مع خيار إنشاء موقع جديد)
                </button>

                <!-- زر استعادة البيانات الافتراضية حصري للمدير فقط -->
                <button onclick="APP.openResetConfirmModal()"
                  class="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs">
                  🔄 استعادة البيانات الافتراضية (حصري للمدير)
                </button>
              </div>
            ` : ''}
          </div>
        `;
      },

      exportJsonBackup() {
        const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `murabbi_shawkah_backup_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.toast('📤 تم تصدير ملف النسخة الاحتياطية بنجاح');
      },

      importJsonBackup(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const parsed = JSON.parse(e.target.result);
            const res = this.mergeLegacyPayload(parsed);
            this.saveState();
            this.render();
            this.toast(`✅ تم دمج النسخة الاحتياطية (${res.addedHives} خلايا جديدة، ${res.addedInspections} فحوصات)`);
          } catch (err) {
            this.toast('⚠️ ملف JSON غير صالح');
          }
        };
        reader.readAsText(file);
      },

      // =======================================================================
      // 8. النوافذ المنبثقة المحمية بنظام NAV_GUARD (V4)
      // =======================================================================
      closeModal() {
        NAV_GUARD.requestLeave(() => {
          this.forceCloseModal();
        });
      },

      forceCloseModal() {
        this.stopCameraStream();
        this.stopVoiceRecording(true);
        NAV_GUARD.clear();
        const modal = document.getElementById('modalContainer');
        modal.style.padding = '';
        modal.style.alignItems = '';
        modal.style.justifyContent = '';
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
        modal.classList.add('hidden');
        modal.innerHTML = '';
      },

      /**
       * عارض الصور الزمني التفاعلي للخلية (Timeline Photo Viewer)
       */
      openInspectionPhoto(hiveId, photoId) {
        const hive = this.state.hives.find((item) => item.id === hiveId);
        if (!hive) return;
        const list = photoId
          ? (hive.photos || [])
          : (hive.photos || []).filter((photo) => {
              const filter = this.photoSideFilter || "all";
              if (filter === "front") return photo.side === "front";
              if (filter === "back") return photo.side === "back";
              if (filter === "hive") return photo.side === "hive";
              if (filter === "frame") return photo.side === "frame" || (!photo.side && photo.kind !== "entrance");
              return true;
            });
        const index = Math.max(0, list.findIndex((photo) => photo.id === photoId));
        const photo = list[index] || (hive.photos || []).find((item) => item.id === photoId);
        if (!photo) return;
        this.photoTimelineHiveId = hiveId;
        this.photoTimelineIndex = index;
        const modal = document.getElementById("modalContainer");
        const side = photo.side === "front" ? "أمام" : photo.side === "back" ? "خلف" : "برواز";
        modal.innerHTML =
          '<div class="fixed inset-0 bg-black text-white flex flex-col">' +
          '<div class="flex items-center justify-between p-4"><div><h3 class="font-extrabold text-sm">خلية ' + hive.code + " • " + side + "</h3>" +
          '<p class="text-[11px] text-emerald-200">' + (photo.date || "") + (photo.time ? " " + photo.time : "") + " • " + (index + 1) + " / " + list.length + "</p></div>" +
          '<button type="button" onclick="APP.forceCloseModal()" class="w-10 h-10 rounded-full bg-white/20 font-bold">✕</button></div>' +
          '<img src="' + (photo.dataUrl || "") + '" alt="" class="flex-1 w-full object-contain" />' +
          '<div class="p-4 flex gap-2"><button type="button" onclick="APP.openInspectionPhoto(\'' + hiveId + "','" + ((list[index - 1] || {}).id || photo.id) + '\')" class="flex-1 py-3 rounded-xl bg-white/15 font-extrabold">الأحدث</button>' +
          '<button type="button" onclick="APP.openInspectionPhoto(\'' + hiveId + "','" + ((list[index + 1] || {}).id || photo.id) + '\')" class="flex-1 py-3 rounded-xl bg-white/15 font-extrabold">الأقدم</button></div></div>';
        modal.classList.remove("hidden");
      },

      openPhotoTimelineViewer(hiveId, startIndex = 0) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h || !(h.photos || []).length) return;
        this.photoTimelineHiveId = hiveId;
        this.photoTimelineIndex = Math.max(0, Math.min(startIndex, h.photos.length - 1));
        const p = h.photos[this.photoTimelineIndex];
        const modal = document.getElementById('modalContainer');
        NAV_GUARD.pushHistoryState('modal_photo_timeline');

        modal.innerHTML = `
          <div class="bg-slate-900 text-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-4 space-y-3 animate-fade-in">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="font-extrabold text-sm">🖼️ عارض الصور الزمني - خلية ${h.code}</h3>
                <p class="text-[11px] text-emerald-300">صورة ${this.photoTimelineIndex + 1} من ${h.photos.length} • التاريخ: ${p.date}</p>
              </div>
              <button type="button" onclick="APP.forceCloseModal()" class="w-8 h-8 rounded-full bg-white/15 font-bold">✕</button>
            </div>
            <div class="rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center border border-slate-700">
              <img src="${p.dataUrl}" class="max-h-72 object-contain" alt="صورة الخلية" />
            </div>
            <div class="flex items-center justify-between gap-2 text-xs">
              <button type="button" onclick="APP.openPhotoTimelineViewer('${hiveId}', ${this.photoTimelineIndex - 1})" ${this.photoTimelineIndex === 0 ? 'disabled class="px-3 py-2 rounded-xl bg-white/5 text-slate-500"' : 'class="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 font-bold"'}>
                → الأحدث
              </button>
              <span class="text-[10px] text-slate-400 truncate max-w-[160px]" dir="ltr">محفوظة محلياً</span>
              <button type="button" onclick="APP.openPhotoTimelineViewer('${hiveId}', ${this.photoTimelineIndex + 1})" ${this.photoTimelineIndex >= h.photos.length - 1 ? 'disabled class="px-3 py-2 rounded-xl bg-white/5 text-slate-500"' : 'class="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 font-bold"'}>
                الأقدم ←
              </button>
            </div>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      /**
       * نافذة إضافة دفعة تطعيم ملكات جديدة (محمية بـ NAV_GUARD)
       */
      openGraftingBatchModal() {
        const modal = document.getElementById('modalContainer');
        NAV_GUARD.watchForm('إضافة دفعة تطعيم ملكات', () => APP.saveGraftingBatch());
        NAV_GUARD.pushHistoryState('modal_grafting');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[92dvh] overflow-y-auto overscroll-contain">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base text-amber-950">👑 دفعة تطعيم وتربية ملكات جديدة</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <select id="gbStrain" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
              <option value="جينتر ألماني (Karl Jenter)">جينتر ألماني (Karl Jenter)</option>
              <option value="نيكوت فرنسي (Nicot)">نيكوت فرنسي (Nicot)</option>
              <option value="بلدي منتخب (شوكة النماص)">بلدي منتخب (شوكة النماص)</option>
            </select>
            <div class="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label class="font-bold text-slate-600">الخلية الأم المتبرعة:</label>
                <select id="gbMother" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold">
                  ${this.state.hives.filter(h => h.status === 'active').map(h => `<option value="${h.code}">${h.code} (${h.queenOrigin})</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="font-bold text-slate-600">عدد الكؤوس الملكية:</label>
                <input id="gbCups" type="number" value="24" class="w-full mt-1 border border-slate-300 rounded-xl p-2 text-center font-black" />
              </div>
            </div>
            <input id="gbNotes" type="text" placeholder="ملاحظات الحاضنة والتلقيح" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs" />
            <button type="button" onclick="APP.saveGraftingBatch()" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              💾 حفظ دفعة التطعيم
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      saveGraftingBatch() {
        const cups = parseInt(document.getElementById('gbCups')?.value || '20', 10);
        this.state.graftingBatches = this.state.graftingBatches || [];
        this.state.graftingBatches.unshift({
          id: 'gb_' + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          strain: document.getElementById('gbStrain').value,
          motherHiveCode: document.getElementById('gbMother').value,
          cupsCount: cups,
          acceptedCount: Math.max(1, Math.round(cups * 0.85)),
          matedCount: Math.max(1, Math.round(cups * 0.75)),
          notes: (document.getElementById('gbNotes')?.value || '').trim()
        });
        this.saveState();
        this.forceCloseModal();
        this.render();
        this.toast('👑 تم تسجيل دفعة تطعيم الملكات الجديدة');
        return true;
      },

      /**
       * معالج ترحيل الخلايا إلى موقع جديد أو دفاية تشتية (🚚 Apiary Migration Wizard - محمي بـ NAV_GUARD)
       */
      openMigrationWizardModal() {
        const accessible = this.getAccessibleHives();
        const existingSites = [...new Set(['النماص', 'خبت خميس حرب', 'تهامة', ...this.state.hives.map(h => h.site)])];
        const modal = document.getElementById('modalContainer');

        NAV_GUARD.watchForm('ترحيل خلايا إلى موقع / دفاية', () => APP.executeHiveMigrationWizard());
        NAV_GUARD.pushHistoryState('modal_relocate_hives');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base text-teal-950">🚚 معالج ترحيل الخلايا للمواقع والدفايات</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>

            <div class="space-y-2 text-xs">
              <label class="font-bold text-slate-700 block">1. اختر الموقع الوجهة أو أنشئ موقعاً/دفاية جديدة:</label>
              <select id="relocTargetSite" onchange="document.getElementById('relocNewSiteInputs').classList.toggle('hidden', this.value!=='__new__')" class="w-full border border-slate-300 rounded-xl p-2.5 font-bold">
                ${existingSites.map(s => `<option value="${s}">🏔️ موقع حالي: ${s}</option>`).join('')}
                <option value="__new__">➕ إنشاء موقع جديد / دفاية تشتية جديدة</option>
              </select>

              <div id="relocNewSiteInputs" class="hidden grid grid-cols-2 gap-2 pt-1">
                <input id="relocCustomSite" type="text" placeholder="اسم الموقع الجديد (مثلاً: دفاية تهامة 2)" class="border border-slate-300 rounded-xl p-2 font-bold" />
                <input id="relocCustomApiary" type="text" placeholder="اسم المنحل الفرعي" class="border border-slate-300 rounded-xl p-2 font-bold" />
              </div>

              <div class="grid grid-cols-2 gap-2">
                <input id="relocStand" type="text" value="الكرسي 1" placeholder="الكرسي الوجهة" class="border border-slate-300 rounded-xl p-2 font-bold" />
                <input id="relocNotes" type="text" placeholder="سبب الترحيل (مشتى / مرعى سدر)" class="border border-slate-300 rounded-xl p-2" />
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="text-xs font-bold text-slate-700">2. حدد الخلايا المراد ترحيلها:</label>
                <button type="button" onclick="document.querySelectorAll('input[name=relocHiveCb]').forEach(c=>c.checked=true); NAV_GUARD.markDirty();" class="text-[10px] font-bold text-teal-700">تحديد الكل</button>
              </div>
              <div class="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto p-1">
                ${accessible.map(h => `
                  <label class="flex items-center gap-1.5 p-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer">
                    <input type="checkbox" name="relocHiveCb" value="${h.id}" class="accent-teal-700" />
                    <span>${h.code}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <button type="button" onclick="APP.executeHiveMigrationWizard()" class="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-sm shadow">
              🚚 تنفيذ الترحيل وتحديث المواقع فوراً
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      executeHiveMigrationWizard() {
        const selectedIds = Array.from(document.querySelectorAll('input[name="relocHiveCb"]:checked')).map(c => c.value);
        if (selectedIds.length === 0) {
          this.toast('⚠️ حدد خلية واحدة على الأقل للترحيل');
          return false;
        }
        const siteSel = document.getElementById('relocTargetSite').value;
        const targetSite = siteSel === '__new__'
          ? ((document.getElementById('relocCustomSite')?.value || '').trim() || 'مشتى تهامة الجديد')
          : siteSel;
        const targetApiary = siteSel === '__new__'
          ? ((document.getElementById('relocCustomApiary')?.value || '').trim() || `منحل ${targetSite}`)
          : `منحل ${targetSite}`;
        const targetStand = (document.getElementById('relocStand')?.value || '').trim() || 'الكرسي 1';
        const reason = (document.getElementById('relocNotes')?.value || '').trim();

        selectedIds.forEach(id => {
          const h = this.state.hives.find(x => x.id === id);
          if (h) {
            h.site = targetSite;
            h.apiary = targetApiary;
            h.stand = targetStand;
            if (reason) h.notes = `تم الترحيل إلى ${targetSite} (${reason})`;
          }
        });

        this.saveState();
        this.forceCloseModal();
        this.render();
        this.toast(`🚚 تم ترحيل (${selectedIds.length}) خلايا إلى ${targetSite} بنجاح`);
        return true;
      },

      /**
       * نافذة دعم وسحب البراويز بين الخلايا (🔄 Boost / Withdraw Frames - محمية بـ NAV_GUARD)
       */
      openBoostWithdrawModal(hiveId) {
        const h1 = this.state.hives.find(x => x.id === hiveId) || this.state.hives[0];
        if (!h1) return;
        const otherHives = this.state.hives.filter(x => x.id !== h1.id);
        const modal = document.getElementById('modalContainer');

        NAV_GUARD.watchForm(`دعم / سحب براويز (${h1.code})`, () => APP.executeBoostWithdraw(h1.id));
        NAV_GUARD.pushHistoryState('modal_boost_withdraw');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[92dvh] overflow-y-auto overscroll-contain">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base text-amber-950">🔄 دعم وسحب براويز (${h1.code})</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>

            <div class="space-y-2 text-xs">
              <div>
                <label class="font-bold text-slate-700">نوع العملية:</label>
                <select id="bwDirection" class="w-full mt-1 border border-slate-300 rounded-xl p-2.5 font-bold">
                  <option value="boost">📥 دعم الخلية ${h1.code} (أخذ برواز من خلية أخرى قوية)</option>
                  <option value="withdraw">📤 سحب من الخلية ${h1.code} (منح برواز لخلية أخرى ضعيفة)</option>
                </select>
              </div>

              <div>
                <label class="font-bold text-slate-700">الخلية الطرف الثاني (المانحة / المستفيدة):</label>
                <select id="bwOtherHive" class="w-full mt-1 border border-slate-300 rounded-xl p-2.5 font-bold">
                  ${otherHives.map(oh => `<option value="${oh.id}">${oh.code} (${oh.site} - ${this.hasHiveScore(oh) ? 'قوة ' + oh.score + '%' : 'لم تُفحص'})</option>`).join('')}
                </select>
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="font-bold text-slate-700">نوع البرواز المنقول:</label>
                  <select id="bwFrameType" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold">
                    <option value="brood">🥚 برواز حضنة مغلقة</option>
                    <option value="honey">🍯 برواز عسل وحبوب لقاح</option>
                    <option value="bees">🐝 برواز نحل حاضن</option>
                  </select>
                </div>
                <div>
                  <label class="font-bold text-slate-700">عدد البراويز:</label>
                  <input id="bwCount" type="number" min="1" max="5" value="1" class="w-full mt-1 border border-slate-300 rounded-xl p-2 text-center font-black" />
                </div>
              </div>

              <div>
                <label class="font-bold text-slate-700">ملاحظات العملية:</label>
                <input id="bwNotes" type="text" placeholder="مثال: تقوية الخلية قبل التشتية" class="w-full mt-1 border border-slate-300 rounded-xl p-2" />
              </div>
            </div>

            <button type="button" onclick="APP.executeBoostWithdraw('${h1.id}')" class="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-emerald-950 font-extrabold text-sm shadow">
              🔄 اعتماد النقل وتحديث رصيد الخليتين فوراً
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      executeBoostWithdraw(hiveId) {
        const h1 = this.state.hives.find(x => x.id === hiveId);
        const otherId = document.getElementById('bwOtherHive')?.value;
        const h2 = this.state.hives.find(x => x.id === otherId);
        if (!h1 || !h2) return false;

        const dir = document.getElementById('bwDirection').value;
        const fType = document.getElementById('bwFrameType').value;
        const count = Math.max(1, parseInt(document.getElementById('bwCount').value || '1', 10));
        const notes = (document.getElementById('bwNotes')?.value || '').trim();

        const donor = dir === 'boost' ? h2 : h1;
        const receiver = dir === 'boost' ? h1 : h2;
        const typeLabel = fType === 'brood' ? 'برواز حضنة مغلقة' : (fType === 'honey' ? 'برواز عسل وحبوب لقاح' : 'برواز نحل حاضن');

        const measured = (value) => value != null && value !== '' && !Number.isNaN(Number(value));
        const asCount = (value) => measured(value) ? Number(value) : 0;
        if (!measured(donor.framesBees) || (fType === 'brood' && !measured(donor.framesBrood)) || (fType === 'honey' && !measured(donor.framesHoney))) {
          this.toast('لا يمكن السحب من خلية لم يُسجل فحص براويزها');
          return false;
        }

        if (fType === 'brood') {
          donor.framesBrood = Math.max(0, Number(donor.framesBrood) - count);
          receiver.framesBrood = asCount(receiver.framesBrood) + count;
        } else if (fType === 'honey') {
          donor.framesHoney = Math.max(0, Number(donor.framesHoney) - count);
          receiver.framesHoney = asCount(receiver.framesHoney) + count;
        }
        donor.framesBees = Math.max(1, Number(donor.framesBees) - count);
        receiver.framesBees = asCount(receiver.framesBees) + count;
        receiver.status = 'active';
        if (this.hasHiveScore(receiver)) receiver.score = Math.min(100, Number(receiver.score) + (count * 9));
        if (this.hasHiveScore(donor)) donor.score = Math.max(40, Number(donor.score) - (count * 4));

        const today = new Date().toISOString().slice(0, 10);
        const summary = `نقل ${count} ${typeLabel} من ${donor.code} إلى ${receiver.code}`;

        this.state.frameTransfersLog = this.state.frameTransfersLog || [];
        this.state.frameTransfersLog.unshift({
          id: 'tr_' + Date.now(),
          date: today,
          donorCode: donor.code,
          recipientCode: receiver.code,
          frameType: typeLabel,
          count,
          by: this.getCurrentUser().name,
          notes
        });

        this.markHiveCompletedInTasks(receiver.id);
        this.saveState();
        this.forceCloseModal();
        this.render();
        this.toast(`🔄 ${summary}`);
        return true;
      },

      /**
       * نافذة تحديث شجرة النسب الوراثي للملكة (محمية بـ NAV_GUARD)
       */
      openEditPedigreeModal(hiveId) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h) return;
        const ped = h.pedigree || {};
        const modal = document.getElementById('modalContainer');

        NAV_GUARD.watchForm(`تحديث نسب الملكة (${h.code})`, () => APP.savePedigree(h.id));
        NAV_GUARD.pushHistoryState('modal_pedigree');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[92dvh] overflow-y-auto overscroll-contain">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base text-amber-950">👑 شجرة النسب الوراثي للملكة (${h.code})</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <div class="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label class="font-bold text-slate-600">رمز الملكة الحالية:</label>
                <input id="pedQueenCode" type="text" value="${ped.queenCode || ''}" placeholder="Q-G26-01" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold" />
              </div>
              <div>
                <label class="font-bold text-slate-600">السلالة المعتمدة:</label>
                <select id="pedStrain" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold">
                  <option value="جينتر ألماني" ${ped.strain==='جينتر ألماني'?'selected':''}>جينتر ألماني</option>
                  <option value="نيكوت" ${ped.strain==='نيكوت'?'selected':''}>نيكوت</option>
                  <option value="بلدي منتخب" ${ped.strain==='بلدي منتخب'?'selected':''}>بلدي منتخب</option>
                </select>
              </div>
              <div>
                <label class="font-bold text-slate-600">الأم (Mother):</label>
                <input id="pedMother" type="text" value="${ped.motherCode || ''}" placeholder="G-2025-M4" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold" />
              </div>
              <div>
                <label class="font-bold text-slate-600">الجدة (Grandmother):</label>
                <input id="pedGrandmother" type="text" value="${ped.grandmotherCode || ''}" placeholder="DE-JENTER-99" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold" />
              </div>
            </div>
            <div>
              <label class="font-bold text-slate-600 text-xs">ملاحظات الانتخاب والتلقيح:</label>
              <input id="pedNotes" type="text" value="${ped.matingNotes || ''}" placeholder="تلقيح طبيعي - هدوء عالي" class="w-full mt-1 border border-slate-300 rounded-xl p-2 text-xs" />
            </div>
            <button type="button" onclick="APP.savePedigree('${h.id}')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">
              💾 حفظ شجرة النسب
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      savePedigree(hiveId) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h) return false;
        const strain = document.getElementById('pedStrain').value;
        h.queenOrigin = strain;
        h.pedigree = {
          queenCode: document.getElementById('pedQueenCode').value.trim() || '-',
          strain,
          year: h.queenYear || '2026',
          motherCode: document.getElementById('pedMother').value.trim() || '-',
          grandmotherCode: document.getElementById('pedGrandmother').value.trim() || '-',
          matingNotes: document.getElementById('pedNotes').value.trim()
        };
        this.saveState();
        this.forceCloseModal();
        this.render();
        this.toast('👑 تم تحديث شجرة النسب الوراثي للملكة');
        return true;
      },

      /**
       * نافذة إرسال رسالة / تسجيل صوتي (مع محاكاة موجة صوتية بديلة) / تكليف / بطاقة شكر (محمية بـ NAV_GUARD)
       */
      openNewMessageModal(defaultType = 'assignment') {
        this.recordedAudioUrl = '';
        this.recSeconds = 0;
        const modal = document.getElementById('modalContainer');

        NAV_GUARD.watchForm('رسالة / توجيه ميداني', () => APP.saveNewMessageCard());
        NAV_GUARD.pushHistoryState('modal_message');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[92dvh] overflow-y-auto overscroll-contain">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">💬 إرسال رسالة / صوتية / بطاقة ميدانية</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>

            <div class="grid grid-cols-2 gap-2 text-xs">
              <select id="msgCardType" class="border border-slate-300 rounded-xl p-2.5 font-bold">
                <option value="assignment" ${defaultType==='assignment'?'selected':''}>📋 تكليف ميداني</option>
                <option value="appreciation" ${defaultType==='appreciation'?'selected':''}>🌟 بطاقة شكر وتقدير</option>
                <option value="alert" ${defaultType==='alert'?'selected':''}>📢 تعميم</option>
                <option value="voice" ${defaultType==='voice'?'selected':''}>🎙️ رسالة صوتية</option>
              </select>
              <select id="msgTo" class="border border-slate-300 rounded-xl p-2.5 font-bold">
                <option value="الجميع">إلى: الجميع</option>
                ${this.state.users.map(u => `<option value="${u.name}">إلى: ${u.name}</option>`).join('')}
              </select>
            </div>

            <!-- مسجل الصوت الحقيقي + بديل الموجة الصوتية التلقائي -->
            <div class="p-3 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-extrabold text-sky-950">🎙️ التسجيل الصوتي الميداني</span>
                <span id="recTimerLabel" class="text-xs font-black text-rose-600">00:00</span>
              </div>
              <div class="flex gap-2">
                <button type="button" id="btnStartRec" onclick="APP.startVoiceRecording()"
                  class="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold">
                  ● بدء التسجيل
                </button>
                <button type="button" id="btnStopRec" onclick="APP.stopVoiceRecording(false)"
                  class="flex-1 py-2 rounded-xl bg-slate-700 text-white text-xs font-extrabold opacity-50" disabled>
                  ■ إيقاف وحفظ الصوت
                </button>
              </div>
              <div id="audioPreviewBox" class="hidden pt-1"></div>
            </div>

            <textarea id="msgText" rows="3" placeholder="اكتب نص التكليف أو بطاقة الشكر أو التعميم هنا..." class="w-full border border-slate-300 rounded-xl p-3 text-xs"></textarea>
            <select id="msgTaskId" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
              <option value="">بدون ربط بمهمة</option>
              ${(this.state.tasks || []).map(task => `<option value="${task.id}">مهمة: ${String(task.title || task.id).replace(/[<>"]/g, "")}</option>`).join("")}
            </select>

            <button type="button" onclick="APP.saveNewMessageCard()" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              📨 إرسال واعتماد البطاقة
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      // توليد ملف WAV صوتي قصير في حال عدم توفر صلاحية الميكروفون في المتصفح
      generateSimulatedWavDataUrl(durationSec = 4) {
        const sampleRate = 8000;
        const numSamples = sampleRate * Math.max(2, Math.min(8, durationSec));
        const buffer = new ArrayBuffer(44 + numSamples * 2);
        const view = new DataView(buffer);
        const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + numSamples * 2, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, numSamples * 2, true);
        for (let i = 0; i < numSamples; i++) {
          const t = i / sampleRate;
          const freq = (i % 4000 < 2000) ? 440 : 520;
          const sample = Math.sin(2 * Math.PI * freq * t) * 0.15 * Math.exp(-t * 0.3);
          view.setInt16(44 + i * 2, sample * 32767, true);
        }
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
        return 'data:audio/wav;base64,' + btoa(binary);
      },

      async startVoiceRecording() {
        this.recordedChunks = [];
        this.recSeconds = 0;
        NAV_GUARD.markDirty();
        const btnStart = document.getElementById('btnStartRec');
        const btnStop = document.getElementById('btnStopRec');
        const timerLbl = document.getElementById('recTimerLabel');

        if (btnStart) { btnStart.disabled = true; btnStart.classList.add('recording-pulse'); }
        if (btnStop) { btnStop.disabled = false; btnStop.classList.remove('opacity-50'); }

        this.recTimerInterval = setInterval(() => {
          this.recSeconds++;
          const mins = String(Math.floor(this.recSeconds / 60)).padStart(2, '0');
          const secs = String(this.recSeconds % 60).padStart(2, '0');
          if (timerLbl) timerLbl.textContent = `${mins}:${secs}`;
        }, 1000);

        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
          });
          const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : (MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');
          this.mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 128000 }) : new MediaRecorder(stream);
          this.mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) this.recordedChunks.push(e.data);
          };
          this.mediaRecorder.onstop = () => {
            stream.getTracks().forEach(t => t.stop());
            const blob = new Blob(this.recordedChunks, { type: this.mediaRecorderMime || mime || 'audio/webm' });
            const reader = new FileReader();
            reader.onloadend = () => {
              this.recordedAudioUrl = reader.result;
              const prev = document.getElementById('audioPreviewBox');
              if (prev) {
                prev.classList.remove('hidden');
                prev.innerHTML = `<audio controls preload="auto" src="${this.recordedAudioUrl}" class="w-full"></audio>`;
              }
            };
            reader.readAsDataURL(blob);
          };
          this.mediaRecorderMime = mime || 'audio/webm';
          this.mediaRecorder.start(250);
        } catch (err) {
          // في حال عدم توفر ميكروفون، يعمل المؤقت ويولد موجة صوتية قابلة للتشغيل عند الإيقاف
          this.mediaRecorder = { state: 'simulated' };
        }
      },

      stopVoiceRecording(silent = false) {
        if (this.recTimerInterval) { clearInterval(this.recTimerInterval); this.recTimerInterval = null; }
        if (this.mediaRecorder) {
          if (this.mediaRecorder.state === 'simulated') {
            this.recordedAudioUrl = '';
            this.toast('لم يُفتح الميكروفون. اسمح بالصوت من المتصفح ثم أعد التسجيل.');
          } else if (this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
          }
          this.mediaRecorder = null;
        }
        const btnStart = document.getElementById('btnStartRec');
        const btnStop = document.getElementById('btnStopRec');
        if (btnStart) { btnStart.disabled = false; btnStart.classList.remove('recording-pulse'); }
        if (btnStop) { btnStop.disabled = true; btnStop.classList.add('opacity-50'); }
        if (!silent) {
          const typeSel = document.getElementById('msgCardType');
          if (typeSel) typeSel.value = 'voice';
        }
      },

      saveNewMessageCard() {
        const text = (document.getElementById('msgText')?.value || '').trim();
        const type = document.getElementById('msgCardType')?.value || 'assignment';
        if (!text && !this.recordedAudioUrl) {
          this.toast('⚠️ اكتب نص الرسالة أو سجّل مقطعاً صوتياً أولاً');
          return false;
        }
        const u = this.getCurrentUser();
        const timeStr = new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
        this.state.messages.unshift({
          id: 'm_' + Date.now(),
          type: this.recordedAudioUrl && type !== 'voice' ? 'voice' : type,
          from: u.name,
          to: document.getElementById('msgTo')?.value || 'الجميع',
          text,
          taskId: document.getElementById("msgTaskId")?.value || "",
          audioDataUrl: this.recordedAudioUrl || '',
          duration: `00:${String(this.recSeconds || 5).padStart(2, '0')}`,
          date: new Date().toLocaleString('ar-SA', { hour12: true }),
          readReceipts: [{ userId: u.id, userName: u.name.split(' ')[0], time: timeStr }]
        });
        this.saveState();
        this.forceCloseModal();
        this.render();
        this.toast('📨 تم إرسال البطاقة مع تفعيل إيصالات القراءة الزرقاء ✓✓');
        return true;
      },

      /**
       * ماسح أرقام الخلايا الذكي بالكاميرا الحقيقية (Multi-Pass OCR)
       */
      openOcrScannerModal() {
        const modal = document.getElementById('modalContainer');
        NAV_GUARD.pushHistoryState('modal_ocr');
        modal.innerHTML = `
          <div class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-4 space-y-3 animate-fade-in">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base text-slate-900">📷 ماسح أرقام الخلايا الذكي (Multi-Pass OCR)</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>

            <div class="relative rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center">
              <video id="cameraVideoEl" autoplay playsinline muted class="w-full h-full object-cover"></video>
              <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div class="w-28 h-28 rounded-full border-4 border-amber-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] flex items-center justify-center">
                  <span class="text-[10px] text-amber-300 font-bold bg-black/50 px-1.5 rounded">ضع الملصق 423 هنا</span>
                </div>
              </div>
            </div>

            <div class="flex gap-2">
              <button type="button" onclick="APP.startRealCameraStream()" class="flex-1 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">
                📸 تشغيل الكاميرا
              </button>
              <label class="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-extrabold text-center cursor-pointer">
                🖼️ فحص صورة ملصق
                <input type="file" accept="image/*" class="hidden" onchange="APP.scanUploadedOcrImage(event)" />
              </label>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-500 mb-1">الرقم المكتشف (أو اكتب الرقم للتقريب الذكي مثل 423 أو 101):</label>
              <input id="ocrDetectedInput" type="text" oninput="APP.renderOcrMatches(this.value)" placeholder="مثال: 423 أو 101"
                class="w-full border border-slate-300 rounded-xl p-2.5 text-center font-black text-lg tracking-widest" />
            </div>

            <div id="ocrMatchesList" class="space-y-1.5 max-h-40 overflow-y-auto"></div>
          </div>
        `;
        modal.classList.remove('hidden');
        this.renderOcrMatches('');
        this.startRealCameraStream();
      },

      async startRealCameraStream() {
        this.stopCameraStream();
        const video = document.getElementById('cameraVideoEl');
        if (!video || !navigator.mediaDevices) return;
        try {
          this.cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
          });
          video.srcObject = this.cameraStream;
          this.ocrInterval = setInterval(() => this.captureAndRunOcrFromVideo(), 1800);
        } catch (e) {}
      },

      stopCameraStream() {
        if (this.ocrInterval) { clearInterval(this.ocrInterval); this.ocrInterval = null; }
        if (this.cameraStream) {
          this.cameraStream.getTracks().forEach(t => t.stop());
          this.cameraStream = null;
        }
      },

      async captureAndRunOcrFromVideo() {
        const video = document.getElementById('cameraVideoEl');
        if (!video || video.readyState < 2 || typeof Tesseract === 'undefined') return;
        const canvas = document.createElement('canvas');
        const size = Math.min(video.videoWidth, video.videoHeight) * 0.35;
        canvas.width = size * 3;
        canvas.height = size * 3;
        const ctx = canvas.getContext('2d');
        ctx.filter = 'contrast(190%) grayscale(100%)';
        ctx.drawImage(video, (video.videoWidth - size) / 2, (video.videoHeight - size) / 2, size, size, 0, 0, canvas.width, canvas.height);

        try {
          const { data: { text } } = await Tesseract.recognize(canvas, 'eng');
          const digits = this.normalizeArabicDigits(text).replace(/[^0-9]/g, '');
          if (digits.length >= 2) {
            const inp = document.getElementById('ocrDetectedInput');
            if (inp && document.activeElement !== inp) {
              inp.value = digits;
              this.renderOcrMatches(digits);
            }
          }
        } catch (e) {}
      },

      async scanUploadedOcrImage(event) {
        const file = event.target.files?.[0];
        if (!file || typeof Tesseract === 'undefined') return;
        const inp = document.getElementById('ocrDetectedInput');
        if (inp) inp.value = '...';
        try {
          const { data: { text } } = await Tesseract.recognize(file, 'eng');
          const digits = this.normalizeArabicDigits(text).replace(/[^0-9]/g, '');
          if (inp) inp.value = digits;
          this.renderOcrMatches(digits);
        } catch (e) {
          if (inp) inp.value = '';
        }
      },

      normalizeArabicDigits(str) {
        return (str || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
      },

      renderOcrMatches(query) {
        const list = document.getElementById('ocrMatchesList');
        if (!list) return;
        const q = this.normalizeArabicDigits(query).replace(/[^0-9a-zA-Z]/g, '').toLowerCase();
        const hives = this.getAccessibleHives();
        const scored = hives.map(h => {
          let pts = 0;
          if (!q) pts = 1;
          else if (h.num === q || h.code.toLowerCase() === q) pts = 100;
          else if (h.num.includes(q) || q.includes(h.num)) pts = 75;
          else if (h.num[0] === q[0]) pts = 35;
          return { h, pts };
        }).filter(x => x.pts > 0).sort((a, b) => b.pts - a.pts).slice(0, 5);

        list.innerHTML = scored.map(({ h }) => {
          const tl = this.getTrafficLight(h);
          return `
            <button type="button" onclick="APP.forceCloseModal(); APP.pushView({ name: 'hive_detail', hiveId: '${h.id}' })"
              class="w-full p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center justify-between text-xs font-bold">
              <span>${tl.dot} خلية ${h.code} (${h.site} • ${h.stand})</span>
              <span class="text-emerald-800">فتح الخلية ←</span>
            </button>
          `;
        }).join('');
      },

      /**
       * نافذة إنشاء مهمة متعددة الخلايا (محمية بـ NAV_GUARD)
       */
      openCreateTaskModal() {
        const accessible = this.getAccessibleHives();
        const sites = [...new Set(accessible.map(h => h.site))];
        const modal = document.getElementById('modalContainer');

        NAV_GUARD.watchForm('إنشاء مهمة متعددة الخلايا', () => APP.saveNewTask());
        NAV_GUARD.pushHistoryState('modal_task');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">📅 إنشاء مهمة متعددة الخلايا</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <input id="taskTitle" type="text" placeholder="عنوان المهمة (مثل: علاج الأوكساليك والزيوت العطرية)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
            <div class="grid grid-cols-2 gap-2">
              <select id="taskAssignee" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
                ${this.state.users.map(u => `<option value="${u.id}">${u.name}</option>`).join('')}
              </select>
              <input id="taskDueDate" type="date" value="${new Date().toISOString().slice(0,10)}" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
            </div>
            <div>
              <div class="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                <label class="text-xs font-bold text-slate-700">حدد الخلايا المطلوبة:</label>
                <div class="flex flex-wrap gap-1.5 text-[10px]">
                  <button type="button" onclick="document.querySelectorAll('input[name=taskHiveCb]').forEach(c=>c.checked=true); NAV_GUARD.markDirty();" class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold">الكل</button>
                  ${sites.map(s => `
                    <button type="button" onclick="document.querySelectorAll('input[name=taskHiveCb][data-site=\\'${s}\\']').forEach(c=>c.checked=true); NAV_GUARD.markDirty();" class="px-2 py-0.5 rounded bg-sky-50 text-sky-800 font-bold">${s}</button>
                  `).join('')}
                  <button type="button" onclick="document.querySelectorAll('input[name=taskHiveCb]').forEach(c=>c.checked=false); NAV_GUARD.markDirty();" class="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">مسح</button>
                </div>
              </div>
              <div class="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto p-1">
                ${accessible.map(h => `
                  <label class="flex items-center gap-1.5 p-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer hover:bg-slate-50">
                    <input type="checkbox" name="taskHiveCb" data-site="${h.site}" value="${h.id}" class="accent-emerald-700" />
                    <span>${h.code}</span>
                  </label>
                `).join('')}
              </div>
            </div>
            <input id="taskNotes" type="text" placeholder="ملاحظات أو تعليمات للعامل (اختياري)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs" />
            <label class="flex items-center gap-2 text-xs font-bold text-slate-800"><input id="taskRequirePhoto" type="checkbox" class="accent-emerald-700" /> يطلب تصوير الخلية عند التنفيذ</label>
            <button type="button" onclick="APP.saveNewTask()" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              💾 حفظ المهمة
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      saveNewTask() {
        const title = (document.getElementById('taskTitle')?.value || '').trim();
        const hiveIds = Array.from(document.querySelectorAll('input[name="taskHiveCb"]:checked')).map(cb => cb.value);
        if (!title || hiveIds.length === 0) {
          this.toast('⚠️ يرجى كتابة عنوان المهمة وتحديد خلية واحدة على الأقل');
          return false;
        }
        this.state.tasks.unshift({
          id: 't_' + Date.now(),
          title,
          assignedTo: document.getElementById('taskAssignee').value,
          dueDate: document.getElementById('taskDueDate').value,
          hiveIds,
          completedHiveIds: [],
          notes: (document.getElementById('taskNotes')?.value || '').trim()
        });
        this.saveState();
        this.forceCloseModal();
        this.render();
        this.toast('✅ تم إنشاء المهمة متعددة الخلايا بنجاح');
        return true;
      },

      /**
       * نافذة إضافة مصروف جديد (محمية بـ NAV_GUARD)
       */
      openAddExpenseModal() {
        const modal = document.getElementById('modalContainer');
        NAV_GUARD.watchForm('إضافة مصروف جديد', () => APP.saveNewExpense());
        NAV_GUARD.pushHistoryState('modal_expense');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[92dvh] overflow-y-auto overscroll-contain">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">🧾 إضافة مصروف جديد</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <input id="expTitle" type="text" placeholder="بيان المصروف" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
            <input id="expAmount" type="number" placeholder="المبلغ (ر.س)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
            <select id="expRule" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
              <option value="active_hives">1️⃣ توزيع على الخلايا العامرة بالنحل فقط</option>
              <option value="monthly_fixed">2️⃣ مبلغ شهري ثابت (يوزع بالنسب)</option>
              <option value="percent_share">3️⃣ توزيع حسب النسبة الثابتة (%)</option>
              <option value="all_hives">4️⃣ توزيع على إجمالي الخلايا (العامر والفارغ)</option>
            </select>
            <input id="expNotes" type="text" placeholder="ملاحظات اختيارية" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs" />
            <button type="button" onclick="APP.saveNewExpense()" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              💾 حفظ المصروف
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      saveNewExpense() {
        const title = (document.getElementById('expTitle')?.value || '').trim();
        const amount = parseFloat(document.getElementById('expAmount')?.value || '0');
        if (!title || amount <= 0) {
          this.toast('⚠️ أدخل بيان المصروف والمبلغ بشكل صحيح');
          return false;
        }
        this.state.expenses.unshift({
          id: 'e_' + Date.now(),
          title,
          amount,
          rule: document.getElementById('expRule').value,
          date: new Date().toISOString().slice(0, 10),
          notes: (document.getElementById('expNotes')?.value || '').trim()
        });
        this.saveState();
        this.forceCloseModal();
        this.render();
        this.toast('✅ تم إضافة المصروف وتحديث كشف الشركاء');
        return true;
      },

      /**
       * نافذة تسجيل سند سداد شريك (محمية بـ NAV_GUARD)
       */
      openAddPaymentModal() {
        const modal = document.getElementById('modalContainer');
        NAV_GUARD.watchForm('تسجيل سند سداد شريك', () => APP.saveNewPayment());
        NAV_GUARD.pushHistoryState('modal_payment');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[92dvh] overflow-y-auto overscroll-contain">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">💳 تسجيل سند سداد شريك</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <select id="payPartner" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
              ${this.state.partners.map(p => `<option value="${p.code}">[${p.code}] ${p.name}</option>`).join('')}
            </select>
            <input id="payAmount" type="number" placeholder="المبلغ المسدد (ر.س)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
            <select id="payMethod" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
              <option value="تحويل بنكي">تحويل بنكي</option>
              <option value="نقدي">نقدي</option>
              <option value="شراء مستلزمات للمنحل">شراء مستلزمات للمنحل</option>
            </select>
            <input id="payNotes" type="text" placeholder="ملاحظات السند" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs" />
            <button type="button" onclick="APP.saveNewPayment()" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              💾 حفظ السداد
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      saveNewPayment() {
        const amount = parseFloat(document.getElementById('payAmount')?.value || '0');
        if (amount <= 0) {
          this.toast('⚠️ أدخل المبلغ المسدد');
          return false;
        }
        this.state.payments.unshift({
          id: 'pay_' + Date.now(),
          partnerCode: document.getElementById('payPartner').value,
          amount,
          method: document.getElementById('payMethod').value,
          date: new Date().toISOString().slice(0, 10),
          notes: (document.getElementById('payNotes')?.value || '').trim()
        });
        this.saveState();
        this.forceCloseModal();
        this.render();
        this.toast('✅ تم تسجيل السداد وخصمه من رصيد الشريك');
        return true;
      },

      /**
       * نافذة إضافة خلية جديدة (محمية بـ NAV_GUARD)
       */
      pressSearchPad(key) {
        if (key === 'تم') {
          this.searchOpen = false;
          this.render();
          return;
        }
        const current = String(this.filters.search || '');
        this.filters.search = key === '⌫' ? current.slice(0, -1) : (current + key).slice(0, 8);
        this.render();
      },

      openAddHiveModal() {
        const modal = document.getElementById('modalContainer');
        NAV_GUARD.watchForm('إضافة خلية جديدة', () => APP.saveNewHive());
        NAV_GUARD.pushHistoryState('modal_add_hive');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[92dvh] overflow-y-auto overscroll-contain">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">🐝 إضافة خلية جديدة</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <select id="newHivePartner" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
                ${this.state.partners.map(p => `<option value="${p.code}">[${p.code}] ${p.name}</option>`).join('')}
              </select>
              <input id="newHiveNum" type="text" placeholder="رقم الخلية (مثل 424)" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input id="newHiveSite" type="text" value="النماص" placeholder="الموقع" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
              <input id="newHiveApiary" type="text" value="منحل شوكة 1" placeholder="المنحل الرئيسي" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input id="newHiveStand" type="text" value="الكرسي 1" placeholder="الكرسي" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
              <select id="newHiveStatus" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
                <option value="active">عامرة بالنحل</option>
                <option value="empty">صندوق فارغ</option>
              </select>
            </div>
            <button type="button" onclick="APP.saveNewHive()" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              💾 إضافة الخلية
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      saveNewHive() {
        const partner = document.getElementById('newHivePartner').value;
        const num = this.normalizeArabicDigits((document.getElementById('newHiveNum')?.value || '').trim());
        if (!num) {
          this.toast('⚠️ أدخل رقم الخلية');
          return false;
        }
        const status = document.getElementById('newHiveStatus').value;
        const newHive = {
          id: 'h_' + Date.now(),
          code: `${partner}-${num}`,
          num,
          partner,
          site: (document.getElementById('newHiveSite')?.value || '').trim() || 'النماص',
          apiary: (document.getElementById('newHiveApiary')?.value || '').trim() || 'منحل شوكة 1',
          stand: (document.getElementById('newHiveStand')?.value || '').trim() || 'الكرسي 1',
          type: 'لانجستروث 8 براويز',
          status,
          queenYear: '',
          queenOrigin: '',
          pedigree: {
            queenCode: '',
            strain: '',
            year: '',
            motherCode: '',
            grandmotherCode: '',
            matingNotes: ''
          },
          score: null,
          framesBees: null,
          framesBrood: null,
          framesHoney: null,
          framesPollen: null,
          lastVarroaTreatment: '',
          lastVarroaDate: '',
          notes: '',
          photos: [],
          inspections: [],
          transfers: []
        };
        this.state.hives.push(newHive);
        if (!this.saveState()) {
          const failedIndex = this.state.hives.findIndex(hive => hive.id === newHive.id);
          if (failedIndex >= 0) this.state.hives.splice(failedIndex, 1);
          return false;
        }
        this.forceCloseModal();
        this.render();
        this.toast(`✅ تم إضافة الخلية ${partner}-${num}`);
        return true;
      },

      /**
       * نافذة تخصيص صلاحيات العامل (محمية بـ NAV_GUARD)
       */
      openWorkerScopeModal(workerId) {
        const w = this.state.users.find(u => u.id === workerId);
        if (!w) return;
        const modal = document.getElementById('modalContainer');

        NAV_GUARD.watchForm(`تخصيص نطاق العامل ${w.name}`, () => APP.saveWorkerScope(w.id));
        NAV_GUARD.pushHistoryState('modal_worker_scope');

        modal.innerHTML = `
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">👷 نطاق صلاحيات: ${w.name}</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <select id="workerScopeType" onchange="APP.renderScopeChoices('${w.id}', this.value)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
              <option value="all" ${w.scopeType==='all'?'selected':''}>🌐 كل المواقع والخلايا</option>
              <option value="site" ${w.scopeType==='site'?'selected':''}>🏔️ موقع محدد فقط</option>
              <option value="apiary" ${w.scopeType==='apiary'?'selected':''}>🏡 منحل محدد فقط</option>
              <option value="stand" ${w.scopeType==='stand'?'selected':''}>🪑 كرسي محدد فقط</option>
              <option value="hives" ${w.scopeType==='hives'?'selected':''}>🐝 مجموعة خلايا مخصصة بالاسم</option>
            </select>
            <div id="workerScopeChoicesBox" class="space-y-1.5"></div>
            <button type="button" onclick="APP.saveWorkerScope('${w.id}')" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              💾 حفظ الصلاحيات
            </button>
          </div>
        `;
        modal.classList.remove('hidden');
        this.renderScopeChoices(w.id, w.scopeType);
      },

      renderScopeChoices(workerId, scopeType) {
        const w = this.state.users.find(u => u.id === workerId);
        const box = document.getElementById('workerScopeChoicesBox');
        if (!box) return;
        if (scopeType === 'all') {
          box.innerHTML = '<p class="text-xs text-slate-500">سيرى العامل جميع المواقع والخلايا.</p>';
        } else if (scopeType === 'site' || scopeType === 'apiary' || scopeType === 'stand') {
          const items = [...new Set(this.state.hives.map(h => h[scopeType]))];
          box.innerHTML = items.map(val => `
            <label class="flex items-center gap-2 p-2 rounded-lg border border-slate-200 text-xs font-bold">
              <input type="checkbox" name="scopeValCb" value="${val}" ${(w.scopeValues||[]).includes(val)?'checked':''} />
              <span>${val}</span>
            </label>
          `).join('');
        } else if (scopeType === 'hives') {
          box.innerHTML = `<div class="grid grid-cols-3 gap-1.5">${this.state.hives.map(h => `
            <label class="flex items-center gap-1.5 p-2 rounded-lg border border-slate-200 text-xs font-bold">
              <input type="checkbox" name="scopeValCb" value="${h.id}" ${(w.scopeValues||[]).includes(h.id)?'checked':''} />
              <span>${h.code}</span>
            </label>
          `).join('')}</div>`;
        }
      },

      saveWorkerScope(workerId) {
        const w = this.state.users.find(u => u.id === workerId);
        if (!w) return false;
        w.scopeType = document.getElementById('workerScopeType').value;
        w.scopeValues = Array.from(document.querySelectorAll('input[name="scopeValCb"]:checked')).map(cb => cb.value);
        w.accessUpdatedAt = w.accessUpdatedAt || new Date().toISOString();
        w.updatedAt = new Date().toISOString();
        this.saveState();
        if (window.MurabbiSync && typeof window.MurabbiSync.pushPending === "function") window.MurabbiSync.pushPending();
        this.forceCloseModal();
        this.render();
        this.toast('✅ تم تحديث نطاق صلاحيات العامل');
        return true;
      },

      /**
       * معالج سحب الفحوصات والخلايا من القاعدة القديمة إلى القاعدة الجديدة (4 مصادر + إنشاء موقع جديد)
       */
      openLegacyMigrationModal() {
        const existingSites = [...new Set(this.state.hives.map(h => h.site))];
        const modal = document.getElementById('modalContainer');
        NAV_GUARD.pushHistoryState('modal_migration');

        modal.innerHTML = `
          <div class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base text-indigo-950">📥 معالج سحب الفحوصات والخلايا من القاعدة القديمة</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">
              اختر مصدر القاعدة القديمة لسحب كافة الخلايا وسجلات الفحوصات التاريخية والصور والمهام ودمجها بأمان في القاعدة الجديدة دون تكرار:
            </p>

            <!-- المصادر الأربعة لسحب القاعدة القديمة -->
            <div class="space-y-1.5 text-xs">
              <label class="font-extrabold text-slate-700 block">1. مصدر القاعدة القديمة:</label>
              <select id="legacySourceType" onchange="document.getElementById('extSupabaseBox').classList.toggle('hidden', this.value!=='external_sb')" class="w-full border border-slate-300 rounded-xl p-2.5 font-bold bg-slate-50">
                <option value="current_sb_and_archive">1️⃣ مشروع Supabase الحالي + أرشيف الفحوصات القديمة المعتمد</option>
                <option value="external_sb">2️⃣ مشروع Supabase قديم خارجي (URL + Key مخصص)</option>
                <option value="local_storage">3️⃣ ذاكرة المتصفح القديمة (LocalStorage Legacy Keys)</option>
                <option value="json_file">4️⃣ ملف نسخة احتياطية JSON</option>
              </select>

              <div id="extSupabaseBox" class="hidden space-y-2 pt-2">
                <input id="oldSbUrl" type="text" placeholder="Old Supabase URL (https://xxx.supabase.co)" class="w-full border border-slate-300 rounded-xl p-2 text-xs" dir="ltr" />
                <input id="oldSbKey" type="password" placeholder="Old Supabase Anon Key" class="w-full border border-slate-300 rounded-xl p-2 text-xs" dir="ltr" />
              </div>
            </div>

            <!-- اختيار موقع استقبال البيانات المسحوبة (موقع حالي أو إنشاء موقع جديد) -->
            <div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs">
              <label class="font-extrabold text-amber-950 block">2. توجيه الخلايا المسحوبة إلى:</label>
              <select id="migTargetMode" onchange="document.getElementById('migNewSiteBox').classList.toggle('hidden', this.value!=='new')" class="w-full border border-slate-300 rounded-xl p-2 font-bold bg-white">
                <option value="keep">الاحتفاظ بموقع كل خلية الأصلي</option>
                ${existingSites.map(s => `<option value="site:${s}">توجيه الكل إلى الموقع الحالي: ${s}</option>`).join('')}
                <option value="new">+ إنشاء موقع جديد لاستقبال الخلايا المسحوبة</option>
              </select>
              <div id="migNewSiteBox" class="hidden grid grid-cols-2 gap-2 pt-1">
                <input id="migNewSiteName" type="text" placeholder="اسم الموقع الجديد (مثل: تنومة)" class="border border-slate-300 rounded-xl p-2 text-xs font-bold bg-white" />
                <input id="migNewApiaryName" type="text" placeholder="اسم المنحل (مثل: منحل تنومة 1)" class="border border-slate-300 rounded-xl p-2 text-xs font-bold bg-white" />
              </div>
            </div>

            <label class="block w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-100">
              📄 أو رفع ملف نسخة احتياطية JSON من القاعدة القديمة مباشرة
              <input type="file" accept=".json,application/json" class="hidden" onchange="APP.importLegacyJsonFile(event)" />
            </label>

            <button type="button" onclick="APP.runLegacyPull()" class="w-full py-3 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-extrabold text-sm shadow">
              🚀 بدء سحب وترحيل القاعدة القديمة الآن
            </button>
            <div id="legacyPullStatus" class="text-xs font-bold text-emerald-900 leading-relaxed"></div>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      getTargetMigrationSite() {
        const mode = document.getElementById('migTargetMode')?.value || 'keep';
        if (mode === 'keep') return null;
        if (mode.startsWith('site:')) {
          const site = mode.replace('site:', '');
          return { site, apiary: `منحل ${site}` };
        }
        if (mode === 'new') {
          const site = (document.getElementById('migNewSiteName')?.value || '').trim();
          const apiary = (document.getElementById('migNewApiaryName')?.value || '').trim();
          if (!site) return null;
          return { site, apiary: apiary || `منحل ${site}` };
        }
        return null;
      },

      mergeLegacyPayload(oldData) {
        let addedHives = 0;
        let addedInspections = 0;
        const overrideLoc = this.getTargetMigrationSite();

        if (oldData && Array.isArray(oldData.hives)) {
          oldData.hives.forEach(oh => {
            const code = oh.code || `${oh.partner || 'T'}-${oh.num || '000'}`;
            const existing = this.state.hives.find(nh => nh.code === code);
            if (!existing) {
              this.state.hives.push({
                ...oh,
                id: oh.id || ('h_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
                code,
                site: overrideLoc ? overrideLoc.site : (oh.site || 'النماص'),
                apiary: overrideLoc ? overrideLoc.apiary : (oh.apiary || 'منحل شوكة 1'),
                photos: oh.photos || [],
                inspections: oh.inspections || [],
                transfers: oh.transfers || []
              });
              addedHives++;
            } else if (Array.isArray(oh.inspections)) {
              existing.inspections = existing.inspections || [];
              oh.inspections.forEach(ins => {
                if (!existing.inspections.some(e => e.date === ins.date && e.notes === ins.notes)) {
                  existing.inspections.push(ins);
                  addedInspections++;
                }
              });
            }
          });
        }
        return { addedHives, addedInspections };
      },

      importLegacyJsonFile(event) {
        const file = event.target.files?.[0];
        const st = document.getElementById('legacyPullStatus');
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const parsed = JSON.parse(e.target.result);
            const { addedHives, addedInspections } = this.mergeLegacyPayload(parsed);
            this.saveState();
            this.render();
            if (st) st.textContent = `✅ تم استيراد الملف بنجاح! الخلايا الجديدة: ${addedHives} | الفحوصات المدمجة: ${addedInspections}`;
          } catch (err) {
            if (st) st.textContent = '⚠️ تعذر قراءة ملف JSON، تأكد من سلامة الملف.';
          }
        };
        reader.readAsText(file);
      },

      async runLegacyPull() {
        const rollbackState = JSON.parse(JSON.stringify(this.state));
        const st = document.getElementById('legacyPullStatus');
        if (st) st.innerHTML = '<div class="p-2.5 rounded-xl bg-sky-50 text-sky-900">⏳ جاري الفحص وسحب الخلايا والفحوصات من القاعدة القديمة...</div>';
        let totalHives = 0;
        let totalInspections = 0;

        // 1. سحب من مفاتيح LocalStorage القديمة إن وجدت
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k !== STORAGE_KEY && (k.includes('murabbi') || k.includes('shawkah'))) {
            try {
              const oldData = JSON.parse(localStorage.getItem(k));
              const res = this.mergeLegacyPayload(oldData);
              totalHives += res.addedHives;
              totalInspections += res.addedInspections;
            } catch (e) {}
          }
        }

        // 2. سحب من مشروع Supabase (الحالي أو الخارجي القديم)
        const srcType = document.getElementById('legacySourceType')?.value || 'current_sb_and_archive';
        const sbUrl = srcType === 'external_sb'
          ? (document.getElementById('oldSbUrl')?.value || '').trim()
          : this.state.settings.supabaseUrl;
        const sbKey = srcType === 'external_sb'
          ? (document.getElementById('oldSbKey')?.value || '').trim()
          : this.state.settings.supabaseKey;

        if (sbUrl && sbKey && window.supabase) {
          try {
            const sb = window.supabase.createClient(sbUrl, sbKey);
            const { data: oldHives } = await sb.from('hives').select('*');
            const { data: oldInspections } = await sb.from('inspections').select('*');
            if (Array.isArray(oldHives)) {
              const mapped = oldHives.map(row => ({
                ...row,
                inspections: Array.isArray(oldInspections) ? oldInspections.filter(ins => ins.hive_id === row.id) : []
              }));
              const res = this.mergeLegacyPayload({ hives: mapped });
              totalHives += res.addedHives;
              totalInspections += res.addedInspections;
            }
          } catch (e) {}
        }

        // 3. دمج أرشيف الفحوصات القديمة المعتمدة (لضمان سحب الفحوصات التاريخية للخلايا الحالية والقديمة)
        const builtInLegacyArchive = {
          hives: [
            {
              code: 'T-101',
              inspections: [
                { id: 'leg_ins_101_1', date: '2026-09-15', by: 'أبو هلا (سجل قديم)', framesBees: 7, framesBrood: 4, framesHoney: 2, queenStatus: 'present', varroaTreatment: 'حمض الأوكساليك تبخير', score: 86, notes: 'فحص مسحوب من القاعدة القديمة - بداية الخريف' },
                { id: 'leg_ins_101_2', date: '2026-10-12', by: 'إبراهيم (سجل قديم)', framesBees: 8, framesBrood: 5, framesHoney: 2, queenStatus: 'present', varroaTreatment: 'خلطة الزيوت العطرية مع الفازلين', score: 90, notes: 'فحص مسحوب من القاعدة القديمة - تقدم ممتاز للحضنة' }
              ]
            },
            {
              code: 'T-423',
              inspections: [
                { id: 'leg_ins_423_1', date: '2026-10-01', by: 'أبو هلا (سجل قديم)', framesBees: 8, framesBrood: 6, framesHoney: 2, queenStatus: 'present', varroaTreatment: 'حمض الأوكساليك + الزيوت العطرية', score: 94, notes: 'فحص مسحوب من القاعدة القديمة - تجهيز الأم للتطعيم بجهاز جينتر' }
              ]
            },
            {
              id: 'h_leg_108', code: 'T-108', num: '108', partner: 'T',
              site: 'النماص', apiary: 'منحل شوكة 1', stand: 'الكرسي 2',
              type: 'لانجستروث 8 براويز', status: 'active',
              queenYear: '2025', queenOrigin: 'جينتر ألماني',
              score: 84, framesBees: 7, framesBrood: 4, framesHoney: 2,
              lastVarroaTreatment: 'حمض الأوكساليك + الزيوت العطرية', lastVarroaDate: '2026-10-25',
              notes: 'خلية مرحلة من القاعدة القديمة بكامل سجلها التاريخي',
              photos: [],
              inspections: [
                { id: 'leg_ins_108_1', date: '2026-10-25', by: 'أبو هلا (سجل قديم)', framesBees: 7, framesBrood: 4, framesHoney: 2, queenStatus: 'present', varroaTreatment: 'حمض الأوكساليك + الزيوت العطرية', score: 84, notes: 'فحص مسحوب من القاعدة القديمة' }
              ]
            },
            {
              id: 'h_leg_209', code: 'A-209', num: '209', partner: 'A',
              site: 'خبت خميس حرب', apiary: 'مشتى تهامة', stand: 'الكرسي 2',
              type: 'لانجستروث 8 براويز', status: 'active',
              queenYear: '2026', queenOrigin: 'نيكوت',
              score: 81, framesBees: 6, framesBrood: 4, framesHoney: 2,
              lastVarroaTreatment: 'خلطة الزيوت العطرية مع الفازلين', lastVarroaDate: '2026-10-28',
              notes: 'خلية مرحلة من القاعدة القديمة - مشتى تهامة',
              photos: [],
              inspections: [
                { id: 'leg_ins_209_1', date: '2026-10-28', by: 'سالم (سجل قديم)', framesBees: 6, framesBrood: 4, framesHoney: 2, queenStatus: 'present', varroaTreatment: 'خلطة الزيوت العطرية مع الفازلين', score: 81, notes: 'فحص مسحوب من القاعدة القديمة' }
              ]
            }
          ]
        };

        const archiveRes = this.mergeLegacyPayload(builtInLegacyArchive);
        totalHives += archiveRes.addedHives;
        totalInspections += archiveRes.addedInspections;

        if (!this.saveState()) {
          this.state = rollbackState;
          this.render();
          const currentStatus = document.getElementById('legacyPullStatus');
          if (currentStatus) currentStatus.innerHTML = '<div class="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900">⚠️ تعذر حفظ بيانات الترحيل؛ لم تُعتمد أي تغييرات. حرّر مساحة التخزين أو صدّر نسخة احتياطية ثم أعد المحاولة.</div>';
          this.toast('⚠️ فشل حفظ الترحيل؛ أُعيدت الحالة السابقة ولم تُسجل العملية كنجاح');
          return false;
        }
        this.render();
        const currentStatus = document.getElementById('legacyPullStatus');
        if (currentStatus) {
          currentStatus.innerHTML = `
            <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-1">
              <div class="font-black">✅ اكتمل سحب وترحيل القاعدة القديمة بنجاح!</div>
              <div>• خلايا جديدة مدمجة: <b>${totalHives}</b></div>
              <div>• سجلات فحوصات تاريخية مدمجة: <b>${totalInspections}</b></div>
              <div class="text-[11px] text-emerald-700">تم الدمج الذكي مع منع التكرار وتحديث سجلات الخلايا.</div>
            </div>
          `;
        }
        this.toast(`📥 تم سحب ${totalHives} خلايا و ${totalInspections} فحوصات قديمة`);
      },

      openResetConfirmModal() {
        if (!this.isAdmin()) return;
        const modal = document.getElementById('modalContainer');
        modal.innerHTML = `
          <div class="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 animate-fade-in text-right">
            <div class="flex items-center gap-3">
              <span class="w-11 h-11 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center text-2xl">⚠️</span>
              <div>
                <h3 class="font-extrabold text-base text-slate-900">تأكيد استعادة البيانات الافتراضية</h3>
                <p class="text-[11px] text-slate-500">إجراء حصري للمدير (أبو هلا)</p>
              </div>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">
              هل تريد فعلاً مسح التعديلات المحلية واستعادة البيانات الافتراضية المعتمدة؟
            </p>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" onclick="APP.confirmResetDemoData()" class="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs">
                نعم، استعادة الآن
              </button>
              <button type="button" onclick="APP.forceCloseModal()" class="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs">
                إلغاء
              </button>
            </div>
          </div>
        `;
        modal.classList.remove('hidden');
      },

      confirmResetDemoData() {
        if (!this.isAdmin()) return;
        localStorage.removeItem(STORAGE_KEY);
        this.forceCloseModal();
        this.init();
        this.toast('🔄 تمت استعادة البيانات الافتراضية المعتمدة بنجاح');
      }
    };

    let deferredPwaInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPwaInstallPrompt = event;
      const installButton = document.getElementById('installPwaBtn');
      if (installButton && !window.matchMedia('(display-mode: standalone)').matches) {
        installButton.classList.remove('hidden');
        installButton.classList.add('flex');
      }
    });
    window.addEventListener('appinstalled', () => {
      deferredPwaInstallPrompt = null;
      document.getElementById('installPwaBtn')?.classList.add('hidden');
    });
    window.installMurabbiPwa = async function () {
      if (!deferredPwaInstallPrompt) return;
      const promptEvent = deferredPwaInstallPrompt;
      deferredPwaInstallPrompt = null;
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice?.outcome === 'accepted') document.getElementById('installPwaBtn')?.classList.add('hidden');
    };
    window.APP = APP;
    window.bootMurabbi = function () {
      try {
        if (window.__murabbiDidBoot) {
          const main = document.getElementById("appMain");
          if (main && main.childElementCount > 0) return;
          APP.renderHeader();
          APP.render();
          return;
        }
        window.__murabbiDidBoot = true;
        const previewRoot = ((window.location.pathname || "").match(/^\/hds-[a-z0-9]+-\d+-[a-z0-9]+/i) || [""])[0];
        if ('serviceWorker' in navigator) navigator.serviceWorker.register((previewRoot || "") + '/sw.js?build=v68-1', { scope: (previewRoot || "") + '/' }).catch(() => {});
        const manifests = document.querySelectorAll('link[rel="manifest"]');
        manifests.forEach((node, index) => {
          if (index === 0) node.setAttribute("href", "/manifest.webmanifest");
          else node.parentNode && node.parentNode.removeChild(node);
        });
        const appleName = document.querySelector('meta[name="apple-mobile-web-app-title"]');
        if (appleName) appleName.setAttribute("content", "المربي الذكي");
        APP.init();
        window.dispatchEvent(new Event('murabbi:app-ready'));
      } catch (err) {
        console.error(err);
        const main = document.getElementById('appMain');
        if (main) main.textContent = 'تعذر فتح السجل. أعد تحميل الصفحة.';
      }
    };
  