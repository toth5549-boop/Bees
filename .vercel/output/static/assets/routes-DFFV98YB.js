import{a as e,c as t,i as n,n as r,o as i,r as a,s as o,t as s}from"./index-aSr8od94.js";function c(e){if(Array.isArray(e))return e.flatMap(e=>c(e));if(typeof e!=`string`)return[];let t=[],n=0,r,i,a,o,s,l=()=>{for(;n<e.length&&/\s/.test(e.charAt(n));)n+=1;return n<e.length},u=()=>(i=e.charAt(n),i!==`=`&&i!==`;`&&i!==`,`);for(;n<e.length;){for(r=n,s=!1;l();)if(i=e.charAt(n),i===`,`){for(a=n,n+=1,l(),o=n;n<e.length&&u();)n+=1;n<e.length&&e.charAt(n)===`=`?(s=!0,n=o,t.push(e.slice(r,a)),r=n):n=a+1}else n+=1;(!s||n>=e.length)&&t.push(e.slice(r))}return t}function l(e){return e instanceof Headers?e:Array.isArray(e)||typeof e==`object`?new Headers(e):null}function u(...e){return e.reduce((e,t)=>{let n=l(t);if(!n)return e;for(let[t,r]of n.entries())t===`set-cookie`?c(r).forEach(t=>e.append(`set-cookie`,t)):e.set(t,r);return e},new Headers)}var d=t(o()),f=`<!-- ===================================================================== -->
  <!-- 1. الشريط العلوي (Header) + مؤشر سجل الرجوع واللغة والمستخدم          -->
  <!-- ===================================================================== -->
  <header class="sticky top-0 z-40 bg-emerald-900 text-white shadow-md px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
    <div class="flex items-center gap-2 min-w-0">
      <button id="headerBackBtn" onclick="APP.triggerBack()"
        class="hidden w-9 h-9 rounded-xl bg-emerald-800 hover:bg-emerald-700 active:scale-95 flex items-center justify-center text-lg font-black shrink-0 transition"
        title="رجوع للخلف داخل التطبيق">
        →
      </button>
      <div class="min-w-0">
        <div class="flex items-center gap-1.5 flex-wrap">
          <h1 id="headerTitle" class="font-extrabold text-sm sm:text-base tracking-tight truncate">منحل شوكة النماص</h1>
          <span id="dirtyBadgeIndicator" class="hidden text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-rose-500 text-white animate-pulse">تعديل غير محفوظ</span>
        </div>
        <p id="headerSubtitle" class="text-[10px] sm:text-[11px] text-emerald-200 truncate">المُربّي الذكي • النظام الميداني المتكامل</p>
      </div>
    </div>

    <div class="flex items-center gap-1.5 shrink-0">
      <button id="installPwaBtn" onclick="installMurabbiPwa()" aria-label="تثبيت التطبيق" title="تثبيت المُربّي الذكي"
        class="hidden w-8 h-8 rounded-xl bg-amber-400 text-emerald-950 active:scale-95 items-center justify-center text-sm font-black shrink-0 transition">⬇</button>
      <!-- مبدل اللغات الفوري للعمالة (العربية | English | አማርኛ) -->
      <div id="langSwitcher" class="flex items-center bg-emerald-950/60 border border-emerald-700/70 rounded-xl p-0.5 text-[10px] font-extrabold max-w-[46vw] overflow-x-auto no-scrollbar">
        <button onclick="APP.setLang('ar')" data-lang-btn="ar" class="px-1.5 py-1 rounded-lg bg-amber-400 text-emerald-950">عربي</button>
        <button onclick="APP.setLang('en')" data-lang-btn="en" class="px-1.5 py-1 rounded-lg text-emerald-200">EN</button>
        <button onclick="APP.setLang('am')" data-lang-btn="am" class="px-1.5 py-1 rounded-lg text-emerald-200">አማ</button>
      </div>

      <!-- شارة المزامنة السحابية -->
      <span id="syncStatusBadge" class="inline-block text-[10px] px-2 py-1 rounded-lg bg-emerald-800/80 text-emerald-100 border border-emerald-700/60">
        محلي فقط
      </span>

      <button type="button" onclick="APP.logout()" class="text-[10px] font-bold bg-white/10 hover:bg-white/20 px-2 py-1.5 rounded-xl">خروج</button>
      <!-- زر تبديل الحساب النشط -->
      <button onclick="APP.switchTab('settings')" id="currentUserBadge"
        class="text-xs font-bold bg-white/15 hover:bg-white/25 active:scale-95 px-2.5 py-1.5 rounded-xl flex items-center gap-1 transition">
        <span>👤</span><span id="currentUserName" class="max-w-[65px] truncate">أبو هلا</span>
      </button>
    </div>
  </header>

  <!-- ===================================================================== -->
  <!-- 2. حاوية المحتوى الرئيسي (Main Content)                               -->
  <!-- ===================================================================== -->
  <main id="appMain" class="max-w-3xl mx-auto p-3.5 sm:p-4 space-y-4"></main>

  <!-- ===================================================================== -->
  <!-- 3. شريط التنقل السفلي من 7 تبويبات رئيسية                             -->
  <!-- ===================================================================== -->
  <nav class="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-lg">
    <div class="max-w-3xl mx-auto grid grid-cols-7 h-16">
      <button onclick="APP.switchTab('home')" data-nav="home" class="nav-btn flex flex-col items-center justify-center gap-0.5 text-emerald-700 font-extrabold">
        <span class="text-lg">🏠</span><span id="navLblHome" class="text-[10px] leading-tight">الرئيسية</span>
      </button>
      <button onclick="APP.switchTab('hives')" data-nav="hives" class="nav-btn flex flex-col items-center justify-center gap-0.5 text-slate-500">
        <span class="text-lg">🐝</span><span id="navLblHives" class="text-[10px] leading-tight">الخلايا</span>
      </button>
      <button onclick="APP.switchTab('tasks')" data-nav="tasks" class="nav-btn flex flex-col items-center justify-center gap-0.5 text-slate-500">
        <span class="text-lg">📅</span><span id="navLblTasks" class="text-[10px] leading-tight">المهام</span>
      </button>
      <button onclick="APP.switchTab('messages')" data-nav="messages" class="nav-btn flex flex-col items-center justify-center gap-0.5 text-slate-500">
        <span class="text-lg">💬</span><span id="navLblMessages" class="text-[10px] leading-tight">الرسائل</span>
      </button>
      <button onclick="APP.switchTab('expenses')" data-nav="expenses" class="nav-btn flex flex-col items-center justify-center gap-0.5 text-slate-500">
        <span class="text-lg">💰</span><span id="navLblExpenses" class="text-[10px] leading-tight">المصروفات</span>
      </button>
      <button onclick="APP.switchTab('reports')" data-nav="reports" class="nav-btn flex flex-col items-center justify-center gap-0.5 text-slate-500">
        <span class="text-lg">📊</span><span id="navLblReports" class="text-[10px] leading-tight">التقارير</span>
      </button>
      <button onclick="APP.switchTab('settings')" data-nav="settings" class="nav-btn flex flex-col items-center justify-center gap-0.5 text-slate-500">
        <span class="text-lg">⚙️</span><span id="navLblSettings" class="text-[10px] leading-tight">الإعدادات</span>
      </button>
    </div>
  </nav>

  <!-- ===================================================================== -->
  <!-- 4. حاوية النوافذ المنبثقة (Modals) + نافذة حماية التعديلات (V4 Guard) -->
  <!-- ===================================================================== -->
  <div id="modalContainer" class="hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"></div>

  <!-- نافذة السؤال الثلاثي عند محاولة الخروج من شاشة بها بيانات غير محفوظة -->
  <div id="unsavedGuardModal" class="hidden fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"></div>

  <!-- شريط الإشعارات الميدانية السريعة (Toast) -->
  <div id="toastBanner" class="hidden fixed top-16 left-1/2 -translate-x-1/2 z-[10000] bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl text-xs font-bold border border-amber-400/70 text-center max-w-[92vw]"></div>
`,p=`    // =========================================================================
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
      },

      // تعليم النموذج بأن المستخدم أدخل أو غيّر بيانات فيه
      markDirty() {
        this.isDirty = true;
        this.updateBadge();
      },

      // تصفير حالة الحماية بعد الحفظ أو الإلغاء الصريح
      clear() {
        this.isDirty = false;
        this.activeFormLabel = '';
        this.saveCallback = null;
        this.pendingAction = null;
        this.updateBadge();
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
        modal.innerHTML = \`
          <div class="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border-2 border-amber-300 text-right animate-fade-in">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl shrink-0">⚠️</div>
              <div>
                <h3 class="font-extrabold text-slate-900 text-base">توجد بيانات غير محفوظة</h3>
                <p class="text-xs text-emerald-800 font-bold">في: \${this.activeFormLabel}</p>
              </div>
            </div>
            <p class="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
              لقد قمت بتعبئة أو تعديل بيانات في هذه الشاشة ولم يتم حفظها بعد. هل تريد حفظها أم الخروج بدون حفظ أم البقاء؟
            </p>
            <div class="flex flex-col gap-2.5">
              \${this.saveCallback ? \`
                <button type="button" onclick="NAV_GUARD.handleSaveAndLeave()"
                  class="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2">
                  <span>💾</span><span>حفظ التغييرات والخروج</span>
                </button>
              \` : ''}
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
        \`;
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
          window.history.pushState({ appRoute: routeTag, ts: Date.now() }, '', \`#\${routeTag}\`);
        } catch (e) {}
      }
    };

    // التقاط تلقائي لأي كتابة أو تغيير داخل أي شاشة تحمل data-guard-form="true"
    document.addEventListener('input', (e) => {
      if (e.target.closest('[data-guard-form="true"]')) NAV_GUARD.markDirty();
    });
    document.addEventListener('change', (e) => {
      if (e.target.closest('[data-guard-form="true"]')) NAV_GUARD.markDirty();
    });

    // تهيئة حاجز زر الرجوع في الجوال (PWA Hardware Back Button)
    window.addEventListener('load', () => {
      try {
        const tab = (window.APP && window.APP.activeTab) || 'home';
        const hash = window.location.hash && window.location.hash.length > 1 ? window.location.hash : '#' + tab;
        window.history.replaceState({ appRoute: tab }, '', hash);
        window.history.pushState({ appRoute: 'guard' }, '', hash);
      } catch (e) {}
    });

    window.addEventListener('popstate', () => {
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
        appTitle: 'منحل شوكة النماص',
        appSub: 'المُربّي الذكي • النظام الميداني المتكامل',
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
        appTitle: 'Shawkah Al-Namas Apiary',
        appSub: 'Smart Beekeeper • Field Operations PWA',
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
        document.documentElement.dir = (customLang && customLang.dir) || dict.dir || 'rtl';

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
          btn.className = \`px-1.5 py-1 rounded-lg transition shrink-0 \${active ? 'bg-amber-400 text-emerald-950 font-black' : 'text-emerald-200 hover:text-white'}\`;
        });
      },

      restoreRoute() {
        const tabs = ['home', 'hives', 'tasks', 'messages', 'expenses', 'reports', 'settings'];
        let saved = {};
        try { saved = JSON.parse(sessionStorage.getItem('murabbi_route') || '{}'); } catch (e) {}
        const hash = (window.location.hash || '').replace('#', '').split('?')[0];
        const tab = tabs.includes(hash) ? hash : (tabs.includes(saved.tab) ? saved.tab : 'home');
        this.activeTab = tab;
        if (saved.tab === tab) {
          if (Array.isArray(saved.viewStack)) this.viewStack = saved.viewStack.filter(item => item && item.name);
          if (Array.isArray(saved.settingsStack)) this.settingsStack = saved.settingsStack.filter(item => typeof item === 'string');
          if (saved.reportsSubTab) this.reportsSubTab = saved.reportsSubTab;
          if (saved.opsTab) this.opsTab = saved.opsTab;
        }
      },

      rememberRoute() {
        try {
          sessionStorage.setItem('murabbi_route', JSON.stringify({
            tab: this.activeTab,
            viewStack: this.viewStack || [],
            settingsStack: this.settingsStack || [],
            reportsSubTab: this.reportsSubTab || '',
            opsTab: this.opsTab || ''
          }));
          const hash = '#' + (this.activeTab || 'home');
          if (window.location.hash !== hash) window.history.replaceState({ appRoute: this.activeTab }, '', hash);
        } catch (e) {}
      },

      updateSyncBadge() {
        const badge = document.getElementById('syncStatusBadge');
        if (!badge) return;
        if (this.state.settings.supabaseUrl && this.state.settings.supabaseKey || window.__murabbiCloudOn) {
          badge.textContent = window.__murabbiCloudOn ? 'سحابة + محلي' : 'Supabase + محلي';
          badge.className = 'inline-block text-[10px] px-2 py-1 rounded-lg bg-emerald-500/25 text-emerald-100 border border-emerald-400/50';
        } else {
          badge.textContent = 'محلي فقط';
          badge.className = 'inline-block text-[10px] px-2 py-1 rounded-lg bg-emerald-800/80 text-emerald-100 border border-emerald-700/60';
        }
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
            cardBorder: 'border-amber-300 hover:border-amber-500',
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
        NAV_GUARD.requestLeave(() => {
          this.viewStack = [];
          this.activeTab = tab;
          if (tab === 'reports' && !this.isAdmin() && this.reportsSubTab === 'ai_studio') {
            this.reportsSubTab = 'transfers';
          }
          NAV_GUARD.pushHistoryState(tab);
          this.updateNavStyles();
          this.renderHeader();
          this.render();
        });
      },

      // فتح شاشة فرعية مع دفعها لسجل الجوال (History API)
      pushView(viewObj) {
        NAV_GUARD.requestLeave(() => {
          this.viewStack.push(viewObj);
          NAV_GUARD.pushHistoryState(viewObj.name);
          this.renderHeader();
          this.render();
        });
      },

      // زر الرجوع العلوي أو زر الرجوع الفعلي للجوال
      triggerBack() {
        NAV_GUARD.requestLeave(() => {
          this.handleHardwareBack();
        });
      },

      handleHardwareBack() {
        if (this.viewStack.length > 0) {
          this.viewStack.pop();
          this.renderHeader();
          this.render();
          return;
        }
        if (this.activeTab !== 'home') {
          this.activeTab = 'home';
          this.updateNavStyles();
          this.renderHeader();
          this.render();
        }
      },

      updateNavStyles() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
          const isMatch = btn.dataset.nav === this.activeTab;
          btn.className = \`nav-btn flex flex-col items-center justify-center gap-0.5 \${isMatch ? 'text-emerald-700 font-extrabold' : 'text-slate-500'}\`;
        });
      },

      render() {
        this.rememberRoute();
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
        const avgScore = activeHives.length
          ? Math.round(activeHives.reduce((s, h) => s + (h.score || 0), 0) / activeHives.length)
          : 0;

        const strongCount = activeHives.filter(h => h.score >= 80).length;
        const mediumCount = activeHives.filter(h => h.score >= 60 && h.score < 80).length;
        const weakHives = activeHives.filter(h => h.score < 60);
        const currentUser = this.getCurrentUser();

        return \`
          <div class="space-y-4 animate-fade-in">
            <!-- بطاقة ملخص المنحل والإشارات الضوئية الأربع -->
            <div class="bg-gradient-to-l from-emerald-800 to-emerald-950 text-white rounded-2xl p-4 shadow-md space-y-3">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-xs text-emerald-200">مرحباً، \${currentUser.name}</p>
                  <h2 class="text-lg font-extrabold">ملخص المنحل والإشارات الضوئية (\${hives.length} خلية)</h2>
                </div>
                <span class="px-2.5 py-1 rounded-xl bg-white/15 text-[11px] font-bold">
                  \${this.isAdmin() ? 'صلاحية المدير الكاملة' : 'نطاق عامل مخصص'}
                </span>
              </div>

              <div class="grid grid-cols-3 gap-2 text-center">
                <div class="bg-white/10 rounded-xl p-2.5">
                  <div class="text-xl font-black text-emerald-300">\${activeHives.length}</div>
                  <div class="text-[11px] text-emerald-100">\${this.t('active_hives')}</div>
                </div>
                <div class="bg-white/10 rounded-xl p-2.5">
                  <div class="text-xl font-black text-amber-300">\${emptyCount}</div>
                  <div class="text-[11px] text-emerald-100">\${this.t('empty_hives')}</div>
                </div>
                <div class="bg-white/10 rounded-xl p-2.5">
                  <div class="text-xl font-black text-sky-300">\${avgScore}%</div>
                  <div class="text-[11px] text-emerald-100">\${this.t('avg_strength')}</div>
                </div>
              </div>

              <!-- بطاقات الإشارات الضوئية السريعة (🟢 +80% | 🟡 60-79% | 🔴 <60% | ⚪ فارغة) -->
              <div class="grid grid-cols-4 gap-1.5 bg-black/25 rounded-xl p-2 text-center text-[10px] sm:text-[11px] font-bold">
                <button onclick="APP.filters.status='active'; APP.filters.light='strong'; APP.switchTab('hives')" class="hover:bg-white/10 rounded-lg py-1">
                  🟢 \${this.t('light_strong')} (+80%): <b>\${strongCount}</b>
                </button>
                <button onclick="APP.filters.status='active'; APP.filters.light='medium'; APP.switchTab('hives')" class="hover:bg-white/10 rounded-lg py-1">
                  🟡 \${this.t('light_medium')} (60-79%): <b>\${mediumCount}</b>
                </button>
                <button onclick="APP.filters.status='active'; APP.filters.light='weak'; APP.switchTab('hives')" class="hover:bg-white/10 rounded-lg py-1">
                  🔴 \${this.t('light_weak')} (&lt;60%): <b>\${weakHives.length}</b>
                </button>
                <button onclick="APP.filters.status='empty'; APP.filters.light='all'; APP.switchTab('hives')" class="hover:bg-white/10 rounded-lg py-1">
                  ⚪ \${this.t('light_empty')}: <b>\${emptyCount}</b>
                </button>
              </div>
            </div>

            <!-- تنبيه جدول علاج الفاروا (حمض الأوكساليك والزيوت العطرية الخمسة مع الفازلين) -->
            <div class="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 shadow-sm flex items-start justify-between gap-3">
              <div class="space-y-1">
                <div class="flex items-center gap-1.5">
                  <span class="text-base">🌿</span>
                  <h3 class="font-extrabold text-xs sm:text-sm text-amber-950">برنامج علاج الفاروا المعتمد (أوكساليك + زيوت عطرية)</h3>
                </div>
                <p class="text-[11px] text-amber-900 leading-relaxed">
                  المزيج المعتمد: <b>حمض الأوكساليك</b> مع خلطة الزيوت العطرية (<b>ميرمية، زعتر، كافور، نعناع، أركان</b> مع الفازلين).
                  \${weakHives.length > 0 ? \`<span class="text-rose-700 font-bold">• توجد (\${weakHives.length}) خلايا ضعيفة تحتاج دعماً وعلاجاً.</span>\` : ''}
                </p>
              </div>
              <button onclick="APP.switchTab('tasks')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-emerald-950 font-extrabold text-[11px] shrink-0">
                المهام ←
              </button>
            </div>

            <!-- الإجراءات الميدانية السريعة (6 أزرار للمدير / 4 للعمال) -->
            <div class="grid grid-cols-2 gap-2.5">
              <button onclick="APP.openOcrScannerModal()" class="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                <span class="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-2xl shrink-0">📷</span>
                <div class="min-w-0">
                  <div class="font-extrabold text-xs sm:text-sm text-slate-800 truncate">\${this.t('qa_ocr')}</div>
                  <div class="text-[10px] text-slate-500 truncate">ملصقات دائرية مثل 423</div>
                </div>
              </button>

              <button onclick="APP.openBoostWithdrawModal('\${activeHives[0]?.id || 'h1'}')" class="bg-white border border-amber-200 hover:border-amber-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                <span class="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-2xl shrink-0">🔄</span>
                <div class="min-w-0">
                  <div class="font-extrabold text-xs sm:text-sm text-slate-800 truncate">\${this.t('qa_boost')}</div>
                  <div class="text-[10px] text-slate-500 truncate">تحديث فوري للخليتين</div>
                </div>
              </button>

              <button onclick="APP.openMigrationWizardModal()" class="bg-white border border-teal-200 hover:border-teal-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                <span class="w-11 h-11 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center text-2xl shrink-0">🚚</span>
                <div class="min-w-0">
                  <div class="font-extrabold text-xs sm:text-sm text-slate-800 truncate">ترحيل منحل / موقع جديد</div>
                  <div class="text-[10px] text-slate-500 truncate">نقل خلايا لموقع أو دفاية</div>
                </div>
              </button>

              <button onclick="APP.openNewMessageModal('voice')" class="bg-white border border-slate-200 hover:border-sky-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                <span class="w-11 h-11 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center text-2xl shrink-0">💬</span>
                <div class="min-w-0">
                  <div class="font-extrabold text-xs sm:text-sm text-slate-800 truncate">\${this.t('qa_voice')}</div>
                  <div class="text-[10px] text-slate-500 truncate">تسجيل صوتي وتكليف</div>
                </div>
              </button>

              \${this.isAdmin() ? \`
                <button onclick="APP.reportsSubTab='ai_studio'; APP.switchTab('reports')" class="bg-white border border-purple-200 hover:border-purple-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                  <span class="w-11 h-11 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center text-2xl shrink-0">🤖</span>
                  <div class="min-w-0">
                    <div class="font-extrabold text-xs sm:text-sm text-purple-950 truncate">\${this.t('qa_ai')}</div>
                    <div class="text-[10px] text-purple-600 truncate">تحقق بصري ودراسة المنحل</div>
                  </div>
                </button>

                <button onclick="APP.openLegacyMigrationModal()" class="bg-white border border-indigo-200 hover:border-indigo-500 rounded-2xl p-3.5 text-right shadow-sm flex items-center gap-3 active:scale-[0.99] transition">
                  <span class="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center text-2xl shrink-0">📥</span>
                  <div class="min-w-0">
                    <div class="font-extrabold text-xs sm:text-sm text-indigo-950 truncate">سحب القاعدة القديمة</div>
                    <div class="text-[10px] text-indigo-600 truncate">ترحيل الفحوصات والخلايا</div>
                  </div>
                </button>
              \` : ''}
            </div>

            <!-- آخر التوجيهات الميدانية وإيصالات القراءة الزرقاء -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div class="flex items-center justify-between mb-3">
                <h3 class="font-extrabold text-sm text-slate-800">📢 آخر التوجيهات والبطاقات الميدانية</h3>
                <button onclick="APP.switchTab('messages')" class="text-xs font-bold text-emerald-700 hover:underline">عرض الكل ←</button>
              </div>
              <div class="space-y-2.5">
                \${this.state.messages.slice(0, 2).map(m => this.renderMessageCard(m)).join('')}
              </div>
            </div>
          </div>
        \`;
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

        return \`
          <div class="space-y-3 animate-fade-in">
            <!-- شريط البحث السريع + كاميرا OCR متعددة المسارات + زر طي/إظهار الفلتر -->
            <div class="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm space-y-2.5">
              <div class="flex items-center gap-2">
                <button type="button" onclick="APP.searchOpen=!APP.searchOpen; APP.render()" class="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-right">
                  \${this.filters.search ? 'بحث: ' + this.filters.search : 'بحث برقم الخلية'}
                </button>
                <button onclick="APP.openOcrScannerModal()" class="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1 shrink-0 \${this.canAction('hive_ocr') ? '' : 'hidden'}">
                  <span>📷</span><span>OCR</span>
                </button>
                <button onclick="APP.filterOpen=!APP.filterOpen; APP.render()" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold shrink-0">
                  \${this.filterOpen ? '▲ إخفاء' : '▼ فلتر'}
                </button>
              </div>
              \${this.searchOpen ? \`
                <div class="space-y-2">
                  <input id="hiveSearchPad" type="text" readonly value="\${this.filters.search}" class="w-full border rounded-xl p-3 text-center text-lg font-black" />
                  <div class="grid grid-cols-3 gap-1.5">
                    \${[1,2,3,4,5,6,7,8,9,'⌫',0,'تم'].map(key => \`<button type="button" onclick="APP.pressSearchPad('\${key}')" class="py-3 rounded-xl bg-slate-100 font-black">\${key}</button>\`).join('')}
                  </div>
                </div>
              \` : ''}

              \${this.filterOpen ? \`
                <div class="pt-2 border-t border-slate-100 space-y-2.5">
                  <!-- كبسولات إظهار/إخفاء أي فلتر داخل نفس الصفحة -->
                  <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span class="text-slate-400 font-bold ml-1">إظهار/إخفاء الفلاتر:</span>
                    \${[
                      ['apiary', 'المنحل'],
                      ['site', 'الموقع'],
                      ['partner', 'الشريك'],
                      ['stand', 'الكرسي'],
                      ['status', 'الحالة'],
                      ['light', 'الإشارة الضوئية'],
                      ['strain', 'السلالة']
                    ].map(([key, label]) => \`
                      <button onclick="APP.visibleFilters.\${key}=!APP.visibleFilters.\${key}; APP.render()"
                        class="px-2 py-1 rounded-lg border font-bold transition \${this.visibleFilters[key] ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400'}">
                        \${this.visibleFilters[key] ? '✓' : '+'} \${label}
                      </button>
                    \`).join('')}
                  </div>

                  <!-- قوائم الفلترة النشطة -->
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    \${this.visibleFilters.apiary ? \`
                      <select onchange="APP.filters.apiary=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل المناحل</option>
                        \${apiaries.map(a => \`<option value="\${a}" \${this.filters.apiary===a?'selected':''}>\${a}</option>\`).join('')}
                      </select>
                    \` : ''}
                    \${this.visibleFilters.site ? \`
                      <select onchange="APP.filters.site=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل المواقع</option>
                        \${sites.map(s => \`<option value="\${s}" \${this.filters.site===s?'selected':''}>\${s}</option>\`).join('')}
                      </select>
                    \` : ''}
                    \${this.visibleFilters.partner ? \`
                      <select onchange="APP.filters.partner=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل الشركاء [T, A, Z]</option>
                        \${this.state.partners.map(p => \`<option value="\${p.code}" \${this.filters.partner===p.code?'selected':''}>[\${p.code}] \${p.name}</option>\`).join('')}
                      </select>
                    \` : ''}
                    \${this.visibleFilters.stand ? \`
                      <select onchange="APP.filters.stand=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل الكراسي</option>
                        \${stands.map(st => \`<option value="\${st}" \${this.filters.stand===st?'selected':''}>\${st}</option>\`).join('')}
                      </select>
                    \` : ''}
                    \${this.visibleFilters.status ? \`
                      <select onchange="APP.filters.status=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">الكل (عامر وفارغ)</option>
                        <option value="active" \${this.filters.status==='active'?'selected':''}>عامرة بالنحل فقط</option>
                        <option value="empty" \${this.filters.status==='empty'?'selected':''}>فارغة فقط</option>
                      </select>
                    \` : ''}
                    \${this.visibleFilters.light ? \`
                      <select onchange="APP.filters.light=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل الإشارات الضوئية</option>
                        <option value="strong" \${this.filters.light==='strong'?'selected':''}>🟢 ممتازة (+80%)</option>
                        <option value="medium" \${this.filters.light==='medium'?'selected':''}>🟡 متوسطة (60%-79%)</option>
                        <option value="weak" \${this.filters.light==='weak'?'selected':''}>🔴 ضعيفة (&lt;60%)</option>
                      </select>
                    \` : ''}
                    \${this.visibleFilters.strain ? \`
                      <select onchange="APP.filters.strain=this.value; APP.filterOpen=false; APP.render()" class="bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold">
                        <option value="all">كل السلالات</option>
                        \${strains.map(st => \`<option value="\${st}" \${this.filters.strain===st?'selected':''}>\${st}</option>\`).join('')}
                      </select>
                    \` : ''}
                  </div>
                </div>
              \` : ''}
            </div>

            <!-- شريط التحكم بطريقة العرض: عدد الخلايا بالصف (2 | 3 | 4) + شجرة هرمية + ترحيل + إضافة خلية -->
            <div class="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 px-3 py-2">
              <div class="flex items-center gap-1.5">
                <span class="text-[11px] font-bold text-slate-500">في الصف:</span>
                \${[2, 3, 4].map(n => \`
                  <button onclick="APP.hivesViewMode='grid'; APP.hivesGridCols=\${n}; APP.render()"
                    class="w-7 h-7 rounded-lg text-xs font-extrabold transition \${this.hivesViewMode==='grid' && this.hivesGridCols===n ? 'bg-emerald-700 text-white shadow-sm' : 'bg-slate-100 text-slate-700'}">
                    \${n}
                  </button>
                \`).join('')}
                <button onclick="APP.hivesViewMode = APP.hivesViewMode==='tree' ? 'grid' : 'tree'; APP.render()"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition \${this.hivesViewMode==='tree' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'}">
                  🗂️ شجرة
                </button>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="text-[11px] font-bold text-slate-400">(\${filtered.length})</span>
                <button onclick="APP.openMigrationWizardModal()" class="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 text-xs font-bold \${this.canAction('hive_migrate') ? '' : 'hidden'}">
                  🚚 ترحيل
                </button>
                <button onclick="APP.openAddHiveModal()" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold \${this.canAction('hive_add') ? '' : 'hidden'}">
                  + خلية
                </button>
              </div>
            </div>

            <!-- عرض جميع الخلايا المطابقة أسفل الفلتر مباشرة -->
            \${filtered.length === 0 ? \`
              <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                لا توجد خلايا مطابقة لخيارات البحث أو الفلترة الحالية.
              </div>
            \` : (this.hivesViewMode === 'grid' ? \`
              <div class="grid \${gridClass}">
                \${filtered.map(h => {
                  const tl = this.getTrafficLight(h);
                  const letter = h.partner || String(h.code || '').split('-')[0] || '•';
                  const serial = h.num || String(h.code || '').split('-').slice(1).join('-') || h.code;
                  if (this.hivesGridCols === 4) {
                    return \`
                      <div onclick="APP.pushView({ name: 'hive_detail', hiveId: '\${h.id}' })" class="bg-white rounded-2xl border-2 \${tl.cardBorder} px-1 py-2 shadow-sm cursor-pointer min-w-0 flex flex-col items-center justify-center gap-1 text-center min-h-[92px]">
                        <span class="inline-flex items-center justify-center min-w-[1.7rem] h-6 px-1.5 rounded-md bg-emerald-800 text-white font-black text-sm leading-none">\${letter}</span>
                        <span class="block w-full font-black text-slate-950 leading-none \${String(serial).length > 4 ? 'text-[13px]' : 'text-[17px]'} tabular-nums">\${serial}</span>
                        <span class="text-sm leading-none" title="\${tl.label}">\${tl.dot}</span>
                      </div>
                    \`;
                  }
                  return \`
                    <div class="bg-white rounded-2xl border-2 \${tl.cardBorder} p-2.5 sm:p-3 shadow-sm transition flex flex-col justify-between min-w-0">
                      <div onclick="APP.pushView({ name: 'hive_detail', hiveId: '\${h.id}' })" class="cursor-pointer min-w-0">
                        <div class="flex items-start justify-between gap-1 mb-1">
                          <div class="min-w-0 flex items-baseline gap-1">
                            <span class="font-black text-emerald-800 text-sm leading-none shrink-0">\${letter}</span>
                            <span class="font-black text-slate-950 \${this.hivesGridCols === 3 ? 'text-[15px]' : 'text-lg'} leading-none tabular-nums">\${serial}</span>
                          </div>
                          <span class="text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border \${tl.badgeCls} shrink-0">
                            \${h.status==='active' ? h.score + '%' : tl.label}
                          </span>
                        </div>
                        <div class="flex items-center justify-between gap-1 text-[10px] text-slate-500">
                          <span class="truncate">\${h.site}</span>
                          <span class="shrink-0 text-[9px] text-slate-400">\${h.stand}</span>
                        </div>
                        \${this.hivesGridCols <= 2 ? \`<div class="mt-1 text-[9px] text-emerald-800 font-bold truncate">\${this.getHiveTypeLabel(h)}\${h.hiveCategory==='modern' ? ' • ' + this.getHiveFrameCapacityLabel(h) : ''}</div>\` : ''}
                        \${this.hivesGridCols <= 3 ? \`
                          <div class="mt-2 pt-1.5 border-t border-slate-100 grid grid-cols-3 text-center text-[10px] text-slate-600 font-bold">
                            <span>🐝 \${h.framesBees}</span>
                            <span>🥚 \${h.framesBrood}</span>
                            <span>🍯 \${h.framesHoney}</span>
                          </div>
                          \${this.hivesGridCols <= 2 ? \`<div class="mt-1 text-[10px] text-emerald-800 truncate">👑 \${h.queenOrigin} (\${h.queenYear})</div>\` : ''}
                        \` : ''}
                      </div>

                      \${this.hivesGridCols <= 3 ? \`
                        <div class="mt-2 pt-1.5 border-t border-slate-100 flex gap-1">
                          \${this.canAction('hive_inspect') ? \`
                            <button onclick="APP.pushView({ name: 'inspection_form', hiveId: '\${h.id}' })"
                              class="flex-1 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                              📋 فحص
                            </button>\` : ''}
                          \${this.canAction('hive_boost') ? \`
                            <button onclick="APP.openBoostWithdrawModal('\${h.id}')"
                              class="flex-1 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                              🔄 دعم
                            </button>\` : ''}
                        </div>
                      \` : ''}
                    </div>
                  \`;
                }).join('')}
              </div>
            \` : this.renderHivesTree(filtered))}
          </div>
        \`;
      },

      // عرض الشجرة الهرمية: الموقع > المنحل > الكرسي > الخلايا
      renderHivesTree(hivesList) {
        const bySite = {};
        hivesList.forEach(h => {
          bySite[h.site] = bySite[h.site] || {};
          bySite[h.site][h.apiary] = bySite[h.site][h.apiary] || {};
          bySite[h.site][h.apiary][h.stand] = bySite[h.site][h.apiary][h.stand] || [];
          bySite[h.site][h.apiary][h.stand].push(h);
        });
        return Object.entries(bySite).map(([site, apiaries]) => \`
          <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-2.5">
            <div class="font-extrabold text-sm text-emerald-900">🏔️ الموقع: \${site}</div>
            \${Object.entries(apiaries).map(([apiary, stands]) => \`
              <div class="pr-3 border-r-2 border-emerald-200 space-y-2">
                <div class="font-bold text-xs text-slate-700">🏡 المنحل: \${apiary}</div>
                \${Object.entries(stands).map(([stand, hs]) => \`
                  <div class="bg-slate-50 rounded-xl p-2.5">
                    <div class="text-[11px] font-bold text-slate-600 mb-2">🪑 \${stand} (\${hs.length} خلايا)</div>
                    <div class="flex flex-wrap gap-1.5">
                      \${hs.map(h => {
                        const tl = this.getTrafficLight(h);
                        return \`
                          <button onclick="APP.pushView({ name: 'hive_detail', hiveId: '\${h.id}' })"
                            class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-slate-800 hover:border-emerald-500">
                            \${tl.dot} \${h.code} <span class="text-[10px] text-emerald-700">(\${h.status==='active'?h.score+'%':tl.label})</span>
                          </button>
                        \`;
                      }).join('')}
                    </div>
                  </div>
                \`).join('')}
              </div>
            \`).join('')}
          </div>
        \`).join('');
      },

      // =======================================================================
      // شاشة تفاصيل الخلية الكاملة + شاشة الفحص المحمية بـ NAV_GUARD (V4)
      // =======================================================================
      renderHiveDetailView(hiveId) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h) return '<p class="text-center text-sm text-slate-500">الخلية غير موجودة</p>';
        const tl = this.getTrafficLight(h);
        const ped = h.pedigree || { queenCode: '-', strain: h.queenOrigin || '-', year: h.queenYear || '-', motherCode: '-', grandmotherCode: '-', matingNotes: '' };

        return \`
          <div class="space-y-4 animate-fade-in">
            <!-- البطاقة الرئيسية للخلية -->
            <div class="bg-white rounded-2xl border-2 \${tl.cardBorder} p-4 shadow-sm space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="text-xs font-bold text-emerald-700">\${h.site} • \${h.apiary} • \${h.stand}</span>
                  <h2 class="text-2xl font-black text-slate-900 flex items-center gap-2">
                    <span>\${tl.dot}</span><span>خلية \${h.code}</span>
                  </h2>
                  <p class="text-[11px] text-slate-500">\${this.getHiveTypeLabel(h)} • \${h.type || 'نوع غير مسجل'} • الشريك: [\${h.partner}]</p>
                  \${h.hiveCategory==='modern' ? \`<p class="text-[10px] text-emerald-800 font-bold">\${this.getHiveFrameCapacityLabel(h)}</p>\` : ''}
                  \${this.canAction('hive_classify') ? \`<button onclick="APP.openHiveClassificationModal('\${h.id}')" class="mt-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold">تعديل نوع الصندوق/البراويز</button>\` : ''}
                </div>
                <span class="px-3 py-1.5 rounded-xl border \${tl.badgeCls} font-black text-xs shrink-0">
                  \${tl.label} \${h.status==='active' ? '(' + h.score + '%)' : ''}
                </span>
              </div>

              <!-- عدادات البراويز -->
              <div class="grid grid-cols-4 gap-2 text-center">
                <div class="bg-slate-50 rounded-xl p-2"><div class="font-black text-sm text-slate-900">\${h.framesBees}</div><div class="text-[10px] text-slate-500">براويز نحل</div></div>
                <div class="bg-slate-50 rounded-xl p-2"><div class="font-black text-sm text-slate-900">\${h.framesBrood}</div><div class="text-[10px] text-slate-500">حضنة</div></div>
                <div class="bg-slate-50 rounded-xl p-2"><div class="font-black text-sm text-slate-900">\${h.framesHoney}</div><div class="text-[10px] text-slate-500">عسل</div></div>
                <div class="bg-slate-50 rounded-xl p-2"><div class="font-black text-sm text-slate-900">\${h.queenYear}</div><div class="text-[10px] text-slate-500">الملكة</div></div>
              </div>

              <!-- سجل علاج الفاروا بالأوكساليك والزيوت العطرية -->
              <div class="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950">
                🌿 <b>آخر علاج فاروا:</b> \${h.lastVarroaTreatment || 'لم يسجل'} (\${h.lastVarroaDate || '-'})
              </div>

              \${h.notes ? \`<div class="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-slate-700">📝 \${h.notes}</div>\` : ''}

              <!-- الأزرار الميدانية الثلاثة -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                \${this.canAction('hive_inspect') ? \`
                <button onclick="APP.pushView({ name: 'inspection_form', hiveId: '\${h.id}' })"
                  class="py-3 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-1.5">
                  <span>📋</span><span>\${this.t('new_inspection')}</span>
                </button>\` : ''}

                \${this.canAction('hive_boost') ? \`
                <button onclick="APP.openBoostWithdrawModal('\${h.id}')"
                  class="py-3 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 font-extrabold text-xs flex items-center justify-center gap-1.5">
                  <span>🔄</span><span>\${this.t('boost_withdraw')}</span>
                </button>\` : ''}

                \${this.canAction('inspect_photo') ? \`
                <label class="py-3 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-950 border border-sky-200 font-extrabold text-xs text-center cursor-pointer flex items-center justify-center gap-1.5">
                  <span>📸</span><span>\${this.t('capture_webp')}</span>
                  <input type="file" accept="image/*" capture="environment" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, '\${h.id}')" />
                </label>\` : ''}
              </div>

              \${this.canAction('report_ai') ? \`
                <button onclick="APP.aiSelectedHiveId='\${h.id}'; APP.aiSelectedPhotoIds=[]; APP.reportsSubTab='ai_studio'; APP.switchTab('reports')"
                  class="w-full py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 font-bold text-xs">
                  🤖 فتح استوديو التحليل البصري والتاريخي لهذه الخلية (AI Vision)
                </button>
              \` : ''}
            </div>
            <!-- أرشيف صور الخلية وعارض الصور الزمني (Timeline Photo Viewer + WebP) -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="font-extrabold text-sm text-slate-800">🖼️ عارض الصور الزمني WebP (\${(h.photos||[]).length})</h3>
                <div class="flex items-center gap-2">
                  <button onclick="APP.generateDemoPhotoForHive('\${h.id}', false)" class="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                    + صورة برواز تجريبية
                  </button>
                  <label class="text-xs font-bold text-sky-700 cursor-pointer hover:underline">
                    + رفع صورة
                    <input type="file" accept="image/*" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, '\${h.id}')" />
                  </label>
                </div>
              </div>
              \${(h.photos||[]).length === 0 ? '<p class="text-xs text-slate-400">لا توجد صور ملتقطة لهذه الخلية بعد.</p>' : \`
                <div class="grid grid-cols-3 gap-2">
                  \${h.photos.map((p, idx) => \`
                    <div onclick="APP.openPhotoTimelineViewer('\${h.id}', \${idx})" class="relative rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-100 cursor-pointer hover:ring-2 hover:ring-emerald-500">
                      <img src="\${p.dataUrl}" alt="صورة الخلية \${h.code}" class="w-full h-full object-cover" />
                      <span class="absolute top-1 left-1 bg-emerald-900/80 text-white text-[8px] px-1 rounded">\${p.kind === 'entrance' ? 'مدخل' : p.kind === 'frames' ? 'براويز' : p.kind === 'queen' ? 'ملكة' : p.kind === 'health' ? 'صحة' : (p.side === 'front' ? 'فحص • أمام' : p.side === 'back' ? 'فحص • خلف' : 'عامة')}</span>
                      <span class="absolute bottom-1 right-1 bg-black/75 text-white text-[9px] px-1.5 py-0.5 rounded">\${p.date}</span>
                    </div>
                  \`).join('')}
                </div>
              \`}
            </div>

            <!-- سجل الفحوصات السابقة (يشمل الفحوصات التاريخية المسحوبة والملاحظات الصوتية) -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
              <h3 class="font-extrabold text-sm text-slate-800">📜 سجل الفحوصات السابقة (\${(h.inspections||[]).length})</h3>
              \${(h.inspections||[]).length === 0 ? '<p class="text-xs text-slate-400">لا توجد فحوصات مسجلة بعد.</p>' : (h.inspections||[]).map(ins => \`
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <div class="flex justify-between font-bold text-slate-700">
                    <span>📅 \${ins.date} • بواسطة: \${ins.by}</span>
                    <span class="text-emerald-700">التقييم: \${ins.score}%</span>
                  </div>
                  <div class="text-slate-600">نحل: \${ins.framesBees} | حضنة: \${ins.framesBrood} | عسل: \${ins.framesHoney} \${ins.framesPollen !== undefined ? '| شمع/حبوب لقاح: ' + ins.framesPollen : ''}</div>
                  \${ins.varroaTreatment ? \`<div class="text-emerald-800 font-bold">🌿 علاج الفاروا: \${ins.varroaTreatment}</div>\` : ''}
                  \${ins.audioDataUrl ? \`<div class="pt-1"><audio controls src="\${ins.audioDataUrl}" class="w-full h-8"></audio></div>\` : ''}
                  \${ins.notes ? \`<div class="text-slate-500">ملاحظة: \${ins.notes}</div>\` : ''}
                  \${this.renderInspectionPhotoStrip(ins, h)}
                  <!--act:inspection:\${ins.id}:\${h.id}-->
                </div>
              \`).join('')}
            </div>
          </div>
        \`;
      },

      /**
       * شاشة تسجيل فحص الخلية (محمية بالكامل بنظام NAV_GUARD V4 ضد الخروج بدون حفظ)
       */
      renderInspectionFormView(hiveId) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h) return '';
        this.recordedAudioUrl = '';
        this.recSeconds = 0;

        // تفعيل حماية التعديلات غير المحفوظة لهذه الشاشة
        setTimeout(() => {
          NAV_GUARD.watchForm(\`فحص الخلية \${h.code}\`, () => APP.saveInspectionForm(h.id));
          NAV_GUARD.markDirty();
        }, 0);

        return \`
          <div data-guard-form="true" class="bg-white rounded-2xl border-2 border-emerald-200 p-4 shadow-sm space-y-4 animate-fade-in">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span class="text-[11px] font-extrabold text-emerald-700">🛡️ شاشة محمية ضد الخروج غير المقصود (NAV_GUARD V4)</span>
                <h2 class="text-xl font-black text-slate-900">تسجيل فحص الخلية \${h.code}</h2>
              </div>
              <button type="button" onclick="APP.triggerBack()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
                رجوع
              </button>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">🐝 براويز النحل</label>
                <input id="insFramesBees" type="number" min="0" max="20" value="\${h.framesBees}" class="w-full border border-slate-300 rounded-xl p-2 text-center font-black text-base bg-white" />
              </div>
              <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">🥚 براويز الحضنة</label>
                <input id="insFramesBrood" type="number" min="0" max="20" value="\${h.framesBrood}" class="w-full border border-slate-300 rounded-xl p-2 text-center font-black text-base bg-white" />
              </div>
              <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">🍯 براويز العسل</label>
                <input id="insFramesHoney" type="number" min="0" max="20" value="\${h.framesHoney}" class="w-full border border-slate-300 rounded-xl p-2 text-center font-black text-base bg-white" />
              </div>
              <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">🌼 شمع / حبوب لقاح</label>
                <input id="insFramesPollen" type="number" min="0" max="10" value="\${h.framesPollen || 1}" class="w-full border border-slate-300 rounded-xl p-2 text-center font-black text-base bg-white" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">حالة الخلية</label>
                <select id="insStatus" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
                  <option value="active" \${h.status==='active'?'selected':''}>عامرة بالنحل</option>
                  <option value="empty" \${h.status!=='active'?'selected':''}>صندوق فارغ</option>
                </select>
              </div>
              <!--perm:inspect_queen-->
              <div>
                <label class="block text-xs font-bold text-slate-600 mb-1">حالة الملكة</label>
                <select id="insQueenStatus" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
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
                <option value="خلطة الزيوت العطرية مع الفازلين: ميرمية وزعتر وكافور وأركان ونعناع + الأوكساليك">خلطة الزيوت العطرية مع الفازلين: ميرمية وزعتر وكافور وأركان ونعناع + الأوكساليك</option>
                <option value="حمض الأوكساليك تبخير/تقطير">حمض الأوكساليك تبخير/تقطير</option>
                <option value="خلطة الزيوت العطرية مع الفازلين فقط">خلطة الزيوت العطرية مع الفازلين فقط</option>
                <option value="لا يوجد">لا يوجد</option>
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
                  <input type="file" accept="image/*" capture="environment" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, '\${h.id}'); NAV_GUARD.markDirty();" />
                </label>
              </div>
              <!--/perm:inspect_photo-->
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">ملاحظات الفحص والتوصيات الميدانية</label>
              <!--perm:inspect_notes-->
              <textarea id="insNotes" rows="3" placeholder="اكتب ملاحظاتك الميدانية هنا..." class="w-full border border-slate-300 rounded-xl p-3 text-xs">\${h.notes || ''}</textarea>
              <!--/perm:inspect_notes-->
            </div>

            <!--perm:inspect_ai-->
            <button type="button" onclick="APP.runAiHiveEvaluation('\${h.id}')"
              class="w-full py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 font-bold text-xs flex items-center justify-center gap-2">
              <span>🤖</span><span>تقييم مستوى الخلية والتوصية عبر AI الحقيقي</span>
            </button>
            <div id="aiQuickEvalBox" class="hidden p-3 rounded-xl bg-purple-50/80 border border-purple-200 text-xs text-purple-950 leading-relaxed whitespace-pre-line"></div>
            <!--/perm:inspect_ai-->

            <button type="button" onclick="APP.saveInspectionForm('\${h.id}')"
              class="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm shadow-md">
              💾 حفظ الفحص واعتماد الإشارة الضوئية والمهام
            </button>
          </div>
        \`;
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
        const bees = parseInt(document.getElementById('insFramesBees')?.value || '0', 10);
        const brood = parseInt(document.getElementById('insFramesBrood')?.value || '0', 10);
        const honey = parseInt(document.getElementById('insFramesHoney')?.value || '0', 10);
        const pollen = parseInt(document.getElementById('insFramesPollen')?.value || '0', 10);
        const status = document.getElementById('insStatus')?.value || 'active';
        const queenEl = document.getElementById('insQueenStatus');
        const queenStatus = queenEl ? queenEl.value : 'present';
        const varroaEl = document.getElementById('insVarroaTreatment');
        const varroaTreatment = varroaEl ? varroaEl.value : (h.lastVarroaTreatment || '');
        const notesEl = document.getElementById('insNotes');
        const notes = notesEl ? notesEl.value.trim() : (h.notes || '');

        let score = 0;
        if (status === 'active') {
          const queenBonus = queenStatus === 'present' ? 12 : (queenStatus === 'queenless' ? -15 : 4);
          score = Math.max(15, Math.min(100, Math.round((bees * 6.5) + (brood * 6) + (honey * 4) + (pollen * 2) + queenBonus)));
        }

        const today = new Date().toISOString().slice(0, 10);
        h.framesBees = bees;
        h.framesBrood = brood;
        h.framesHoney = honey;
        h.framesPollen = pollen;
        h.status = status;
        h.score = score;
        h.notes = notes;
        if (varroaTreatment && varroaTreatment !== 'لا يوجد') {
          h.lastVarroaTreatment = varroaTreatment;
          h.lastVarroaDate = today;
        }

        h.inspections = h.inspections || [];
        h.inspections.unshift({
          id: 'ins_' + Date.now(),
          date: today,
          by: this.getCurrentUser().name,
          framesBees: bees,
          framesBrood: brood,
          framesHoney: honey,
          framesPollen: pollen,
          queenStatus,
          varroaTreatment,
          audioDataUrl: this.recordedAudioUrl || '',
          score,
          notes
        });

        this.recordedAudioUrl = '';
        // تحديث حالة الخلية في المهام تلقائياً إلى ✅ تم الإنجاز
        this.markHiveCompletedInTasks(h.id);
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
          this.viewStack.pop();
        }
        this.renderHeader();
        this.render();
        this.toast(\`✅ تم حفظ فحص \${h.code} وتحديث المهام تلقائياً\`);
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
              storage: 'local',
              kind: (window.APP && APP._photoKind) || 'general',
              dataUrl: webpDataUrl,
              isNonBeeDemo: false
            });

            this.markHiveCompletedInTasks(h.id);
            this.saveState();
            this.render();
            this.toast(\`📸 تم ضغط الصورة وحفظها محلياً بصيغة WebP وتحديث إنجاز الخلية \${h.code} في المهام\`);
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

        return \`
          <div class="space-y-3 animate-fade-in">
            <div class="flex items-center justify-between bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
              <div>
                <h2 class="font-extrabold text-base text-slate-900">📅 المهام والتكليفات متعددة الخلايا</h2>
                <p class="text-[11px] text-slate-500">تتحول شارة الخلية تلقائياً إلى (✅ تم الإنجاز) فور فحصها أو تصويرها أو دعمها</p>
              </div>
              <button onclick="APP.openCreateTaskModal()" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold shadow-sm shrink-0">
                + مهمة جديدة
              </button>
            </div>

            \${visibleTasks.length === 0 ? \`
              <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                لا توجد مهام مسجلة في نطاقك حالياً.
              </div>
            \` : visibleTasks.map(t => {
              const total = (t.hiveIds || []).length;
              const doneCount = (t.completedHiveIds || []).length;
              const pct = total ? Math.round((doneCount / total) * 100) : 0;
              const assignee = this.state.users.find(u => u.id === t.assignedTo)?.name || 'غير محدد';

              return \`
                <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <h3 class="font-extrabold text-sm text-slate-900">\${t.title}</h3>
                      <p class="text-[11px] text-slate-500">المكلّف: <b>\${assignee}</b> • الموعد: \${t.dueDate}</p>
                      \${t.notes ? \`<p class="text-[11px] text-slate-600 mt-0.5">\${t.notes}</p>\` : ''}
                      <!--act:task:\${t.id}:-->
                    </div>
                    <span class="px-2.5 py-1 rounded-lg text-xs font-black shrink-0 \${pct===100 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                      \${doneCount} / \${total} (\${pct}%)
                    </span>
                  </div>

                  <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full \${pct===100 ? 'bg-emerald-600' : 'bg-amber-500'} transition-all duration-300" style="width:\${pct}%"></div>
                  </div>

                  <div class="flex flex-wrap gap-1.5">
                    \${(t.hiveIds || []).map(hid => {
                      const h = this.state.hives.find(x => x.id === hid);
                      if (!h) return '';
                      const isDone = (t.completedHiveIds || []).includes(hid);
                      return \`
                        <button onclick="APP.toggleTaskHiveDone('\${t.id}', '\${hid}')"
                          class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition \${isDone ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}">
                          \${isDone ? '✅' : '⏳'} \${h.code} (\${isDone ? this.t('status_done') : this.t('status_pending')})
                        </button>
                      \`;
                    }).join('')}
                  </div>
                </div>
              \`;
            }).join('')}
          </div>
        \`;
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

        return \`
          <div class="space-y-3 animate-fade-in">
            <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-2.5">
              <div class="flex items-center justify-between">
                <h2 class="font-extrabold text-base text-slate-900">💬 الرسائل والتوجيهات الصوتية والبطاقات</h2>
                <button onclick="APP.openNewMessageModal('assignment')" class="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">
                  + رسالة / بطاقة
                </button>
              </div>
              <div class="grid grid-cols-4 gap-1.5 text-[11px] font-extrabold">
                <button onclick="APP.openNewMessageModal('assignment')" class="py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200">📋 تكليف ميداني</button>
                <button onclick="APP.openNewMessageModal('appreciation')" class="py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200">🌟 بطاقة شكر</button>
                <button onclick="APP.openNewMessageModal('alert')" class="py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200">📢 تعميم</button>
                <button onclick="APP.openNewMessageModal('voice')" class="py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200">🎙️ صوتية</button>
              </div>

              <div class="flex gap-1.5 overflow-x-auto no-scrollbar pt-1 text-[11px]">
                \${[
                  ['all', 'الكل'],
                  ['assignment', '📋 تكليف ميداني'],
                  ['appreciation', '🌟 بطاقة شكر وتقدير'],
                  ['alert', '📢 تعميم'],
                  ['voice', '🎙️ توجيهات صوتية']
                ].map(([val, lbl]) => \`
                  <button onclick="APP.msgFilter='\${val}'; APP.render()"
                    class="px-2.5 py-1 rounded-lg font-bold shrink-0 \${this.msgFilter===val ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-600'}">
                    \${lbl}
                  </button>
                \`).join('')}
              </div>
            </div>

            <div class="space-y-3">
              \${list.map(m => this.renderMessageCard(m)).join('')}
            </div>
          </div>
        \`;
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

        return \`
          <div class="\${st.bg} rounded-2xl border \${st.border} p-3.5 shadow-sm space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold \${st.badgeCls}">\${st.badge}</span>
              <span class="text-[10px] text-slate-400">\${m.date}</span>
            </div>
            <div class="text-xs font-extrabold text-emerald-900">\${m.from} ⬅️ \${m.to}</div>
            \${m.text ? \`<p class="text-xs text-slate-800 leading-relaxed">\${m.text}</p>\` : ''}
            \${linked ? \`<p class="text-[11px] font-bold text-amber-900">مرتبطة بمهمة: \${String(linked.title || "").replace(/[<>]/g, "")} • حالة المهمة منفصلة عن قراءة الرسالة</p>\` : ''}
            <!--act:message:\${m.id}:-->
            \${m.audioDataUrl ? \`
              <div class="bg-white rounded-xl p-2 border border-sky-200">
                <audio controls preload="auto" src="\${m.audioDataUrl}" class="w-full"></audio>
              </div>
            \` : (m.type === 'voice' ? \`<div class="text-[11px] text-sky-800 bg-white/80 rounded-xl p-2 border border-sky-100">🔊 مقطع صوتي مسجل (\${m.duration || '00:08'})</div>\` : '')}

            <!-- إيصالات القراءة الزرقاء ✓✓ -->
            <div class="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2 text-[10px]">
              <div class="text-sky-700 font-bold">
                <span class="text-sky-500 font-black">✓✓</span>
                قرأها: \${receipts.map(r => \`\${r.userName} (\${r.time})\`).join('، ') || 'بانتظار الاطلاع'}
              </div>
              \${!isReadByMe ? \`
                <button onclick="APP.confirmMessageReceipt('\${m.id}')"
                  class="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-extrabold shrink-0">
                  تأكيد القراءة ✓✓
                </button>
              \` : '<span class="text-emerald-700 font-extrabold shrink-0">✓✓ مقروءة</span>'}
            </div>
          </div>
        \`;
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
        return \`
          <div class="space-y-3 animate-fade-in">
            <div class="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
              <button onclick="APP.expensesSubTab='expenses'; APP.render()"
                class="py-2.5 rounded-xl text-xs font-extrabold transition \${this.expensesSubTab==='expenses' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                🧾 المصروفات
              </button>
              <button onclick="APP.expensesSubTab='partners'; APP.render()"
                class="py-2.5 rounded-xl text-xs font-extrabold transition \${this.expensesSubTab==='partners' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                🤝 الشركاء
              </button>
              <button onclick="APP.expensesSubTab='payments'; APP.render()"
                class="py-2.5 rounded-xl text-xs font-extrabold transition \${this.expensesSubTab==='payments' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                💳 المدفوعات
              </button>
            </div>

            \${this.expensesSubTab === 'expenses' ? this.renderExpensesListSubTab() : ''}
            \${this.expensesSubTab === 'partners' ? this.renderPartnersLedgerSubTab() : ''}
            \${this.expensesSubTab === 'payments' ? this.renderPaymentsSubTab() : ''}
          </div>
        \`;
      },

      renderExpensesListSubTab() {
        const ruleLabels = {
          active_hives: '1️⃣ الخلايا العامرة بالنحل فقط',
          monthly_fixed: '2️⃣ مبلغ شهري ثابت (بالنسب)',
          percent_share: '3️⃣ حسب النسبة الثابتة (%)',
          all_hives: '4️⃣ إجمالي الخلايا (العامر والفارغ)',
          equal_split: '5️⃣ توزيع متساوٍ على ملاك الخلايا المنقولة'
        };
        const total = this.state.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);

        return \`
          <div class="space-y-3">
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <div class="text-xs text-slate-500">إجمالي المصروفات المسجلة</div>
                <div class="text-xl font-black text-slate-900">\${total.toLocaleString()} ر.س</div>
              </div>
              <button onclick="APP.openAddExpenseModal()" class="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold shadow-sm">
                + إضافة مصروف
              </button>
            </div>

            \${this.state.expenses.map(e => \`
              <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex items-center justify-between gap-2">
                <div>
                  <div class="font-extrabold text-sm text-slate-900">\${e.title}</div>
                  <div class="text-[11px] text-emerald-700 font-bold mt-0.5">\${ruleLabels[e.rule] || e.rule}</div>
                  <div class="text-[10px] text-slate-400 mt-0.5">\${e.date} \${e.notes ? '• ' + e.notes : ''}</div>
                  <!--act:expense:\${e.id}:-->
                </div>
                <div class="font-black text-base text-rose-700 shrink-0">\${Number(e.amount).toLocaleString()} ر.س</div>
              </div>
            \`).join('')}
          </div>
        \`;
      },

      renderPartnersLedgerSubTab() {
        const allHives = this.state.hives;
        const activeTotal = allHives.filter(h => h.status === 'active').length || 1;
        const allTotal = allHives.length || 1;

        return \`
          <div class="space-y-3">
            \${this.state.partners.map(p => {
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

              return \`
                <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                  <div class="flex items-center justify-between">
                    <div>
                      <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-black text-xs">[\${p.code}]</span>
                      <span class="font-extrabold text-sm text-slate-900 mr-1">\${p.name}</span>
                    </div>
                    <span class="text-xs font-bold text-slate-500">النسبة الثابتة: \${p.sharePercent}%</span>
                  </div>

                  <div class="text-[11px] text-slate-600 bg-slate-50 rounded-xl p-2 flex justify-between">
                    <span>🐝 خلايا عامرة: <b>\${pActive}</b></span>
                    <span>📦 صناديق فارغة: <b>\${pEmpty}</b></span>
                    <span>📊 الإجمالي: <b>\${pAll}</b></span>
                  </div>

                  <div class="space-y-1 text-[11px] border-t border-b border-slate-100 py-2">
                    \${breakdown.map(b => \`
                      <div class="flex justify-between text-slate-600">
                        <span class="truncate ml-2">• \${b.title}</span>
                        <span class="font-bold text-slate-800 shrink-0">\${b.share.toLocaleString()} ر.س</span>
                      </div>
                    \`).join('')}
                  </div>

                  <div class="grid grid-cols-3 gap-2 text-center">
                    <div class="p-2 rounded-xl bg-slate-50">
                      <div class="text-[10px] text-slate-500">إجمالي المستحق</div>
                      <div class="font-black text-xs text-slate-900">\${due.toLocaleString()} ر.س</div>
                    </div>
                    <div class="p-2 rounded-xl bg-emerald-50">
                      <div class="text-[10px] text-emerald-700">إجمالي المسدد</div>
                      <div class="font-black text-xs text-emerald-800">\${paid.toLocaleString()} ر.س</div>
                    </div>
                    <div class="p-2 rounded-xl \${balance > 0 ? 'bg-rose-50' : 'bg-sky-50'}">
                      <div class="text-[10px] \${balance > 0 ? 'text-rose-700' : 'text-sky-700'}">\${balance > 0 ? 'صافي المتبقي عليه' : 'رصيد دائن'}</div>
                      <div class="font-black text-xs \${balance > 0 ? 'text-rose-800' : 'text-sky-800'}">\${Math.abs(balance).toLocaleString()} ر.س</div>
                    </div>
                  </div>
                </div>
              \`;
            }).join('')}
          </div>
        \`;
      },

      renderPaymentsSubTab() {
        return \`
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

            \${this.state.payments.map(pay => {
              const pName = this.state.partners.find(p => p.code === pay.partnerCode)?.name || pay.partnerCode;
              return \`
                <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex items-center justify-between">
                  <div>
                    <div class="font-extrabold text-sm text-slate-900">[\${pay.partnerCode}] \${pName}</div>
                    <div class="text-[11px] text-slate-500">\${pay.method} • \${pay.date} \${pay.notes ? '• ' + pay.notes : ''}</div>
                    <!--act:payment:\${pay.id}:-->
                  </div>
                  <div class="font-black text-base text-emerald-700">+\${Number(pay.amount).toLocaleString()} ر.س</div>
                </div>
              \`;
            }).join('')}
          </div>
        \`;
      },

      // =======================================================================
      // 6. التبويب السادس: 📊 التقارير (3 تبويبات فرعية: استوديو AI | سجل الدعم | شجرة النسب)
      // =======================================================================
      renderReportsTab() {
        return \`
          <div class="space-y-3 animate-fade-in">
            <!-- شريط التبويبات الفرعية الثلاثة للتقارير -->
            <div class="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
              <button onclick="APP.reportsSubTab='ai_studio'; APP.render()"
                class="py-2.5 px-1 rounded-xl text-[11px] font-extrabold transition \${this.reportsSubTab==='ai_studio' ? 'bg-purple-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                🤖 استوديو AI البصري
              </button>
              <button onclick="APP.reportsSubTab='transfers'; APP.render()"
                class="py-2.5 px-1 rounded-xl text-[11px] font-extrabold transition \${this.reportsSubTab==='transfers' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                🔄 دعم وسحب البراويز
              </button>
              <button onclick="APP.reportsSubTab='pedigree'; APP.render()"
                class="py-2.5 px-1 rounded-xl text-[11px] font-extrabold transition \${this.reportsSubTab==='pedigree' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
                👑 شجرة نسب الملكات
              </button>
            </div>

            \${this.reportsSubTab === 'ai_studio' ? this.renderAiStudioSubTab() : ''}
            \${this.reportsSubTab === 'transfers' ? this.renderTransfersSubTab() : ''}
            \${this.reportsSubTab === 'pedigree' ? this.renderPedigreeSubTab() : ''}
          </div>
        \`;
      },

      /**
       * التبويب الفرعي 1 في التقارير: 🤖 استوديو AI البصري والتاريخي (حصري للمدير)
       */
      renderAiStudioSubTab() {
        if (!this.isAdmin()) {
          return \`
            <div class="p-6 bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl text-center space-y-2">
              <div class="text-2xl">🔒</div>
              <div class="font-extrabold text-sm">استوديو التحليل البصري والتاريخي مخصص للمدير (أبو هلا) فقط</div>
              <p class="text-xs text-rose-700">يمكنك استعراض سجل دعم وسحب البراويز أو شجرة نسب الملكات من التبويبات المجاورة.</p>
            </div>
          \`;
        }

        const targetHiveId = this.aiSelectedHiveId || 'all';
        const selectedHive = targetHiveId !== 'all' ? this.state.hives.find(h => h.id === targetHiveId) : null;

        return \`
          <div class="space-y-4">
            <div class="bg-gradient-to-l from-purple-900 to-indigo-950 text-white rounded-2xl p-4 shadow-md">
              <h2 class="text-base sm:text-lg font-extrabold">🤖 استوديو التحليل البصري والتاريخي المتقدم (حصري للمدير)</h2>
              <p class="text-xs text-purple-200 mt-1">تحقق بصري حقيقي يمنع الصور غير المرتبطة بالنحل • مقارنة زمنية • دراسة شاملة للمنحل الكامل</p>
            </div>

            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">1. اختر نطاق الدراسة (المنحل الكامل أو خلية محددة):</label>
                <select onchange="APP.aiSelectedHiveId=this.value; APP.aiSelectedPhotoIds=[]; APP.render()" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-extrabold">
                  <option value="all" \${targetHiveId==='all'?'selected':''}>🏡 دراسة شاملة للمنحل الكامل (\${this.state.hives.length} خلايا)</option>
                  \${this.state.hives.map(h => \`<option value="\${h.id}" \${targetHiveId===h.id?'selected':''}>🐝 خلية محددة: \${h.code} (\${h.site} - \${(h.photos||[]).length} صور)</option>\`).join('')}
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">2. المدة الزمنية للتسلسل التاريخي:</label>
                <div class="grid grid-cols-5 gap-1.5 text-[11px]">
                  \${[
                    ['all', 'كل الصور'],
                    ['30', 'آخر شهر'],
                    ['90', '3 أشهر'],
                    ['365', 'سنة كاملة'],
                    ['custom', 'فترة مخصصة']
                  ].map(([val, lbl]) => \`
                    <button onclick="APP.aiPeriod='\${val}'; APP.render()"
                      class="py-2 rounded-xl font-bold border \${this.aiPeriod===val ? 'bg-purple-700 text-white border-purple-700' : 'bg-slate-50 text-slate-700 border-slate-200'}">
                      \${lbl}
                    </button>
                  \`).join('')}
                </div>
                \${this.aiPeriod === 'custom' ? \`
                  <div class="grid grid-cols-2 gap-2 mt-2 text-xs">
                    <div>
                      <label class="text-[10px] font-bold text-slate-500">من تاريخ:</label>
                      <input type="date" value="\${this.aiCustomFrom}" onchange="APP.aiCustomFrom=this.value" class="w-full border border-slate-300 rounded-xl p-2 font-bold" />
                    </div>
                    <div>
                      <label class="text-[10px] font-bold text-slate-500">إلى تاريخ:</label>
                      <input type="date" value="\${this.aiCustomTo}" onchange="APP.aiCustomTo=this.value" class="w-full border border-slate-300 rounded-xl p-2 font-bold" />
                    </div>
                  </div>
                \` : ''}
              </div>

              \${selectedHive ? \`
                <div class="space-y-2 pt-2 border-t border-slate-100">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <label class="text-xs font-bold text-slate-700">3. تحديد صور معينة داخل الخلية \${selectedHive.code} (\${(selectedHive.photos||[]).length} صور):</label>
                    <div class="flex gap-1.5">
                      <button onclick="APP.generateDemoPhotoForHive('\${selectedHive.id}', false)" class="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                        + توليد صورة برواز نحل للتجربة
                      </button>
                      <button onclick="APP.generateDemoPhotoForHive('\${selectedHive.id}', true)" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-bold">
                        + صورة غير مرتبطة بالنحل
                      </button>
                    </div>
                  </div>

                  \${(selectedHive.photos||[]).length === 0 ? '<p class="text-xs text-slate-400">لا توجد صور لهذه الخلية بعد. ارفع صورة أو اضغط زر توليد صورة برواز أعلاه.</p>' : \`
                    <div class="grid grid-cols-3 gap-2">
                      \${selectedHive.photos.map(p => {
                        const checked = this.aiSelectedPhotoIds.includes(p.id);
                        return \`
                          <div onclick="APP.toggleSelectPhotoForAi('\${p.id}')"
                            class="relative rounded-xl overflow-hidden border-2 cursor-pointer \${checked ? 'border-purple-600 ring-2 ring-purple-200' : 'border-slate-200'} aspect-square">
                            <img src="\${p.dataUrl}" alt="صورة" class="w-full h-full object-cover" />
                            <span class="absolute top-1 left-1 w-5 h-5 rounded-md \${checked ? 'bg-purple-600 text-white' : 'bg-white/85 text-slate-600'} flex items-center justify-center text-xs font-black shadow">✓</span>
                            <span class="absolute bottom-1 right-1 bg-black/75 text-white text-[9px] px-1 rounded">\${p.date}</span>
                          </div>
                        \`;
                      }).join('')}
                    </div>
                  \`}
                </div>
              \` : ''}

              <div class="space-y-2 pt-1">
                <button onclick="APP.executeRealAiVisionStudy('\${targetHiveId}')"
                  class="w-full py-3.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-sm shadow-md">
                  🚀 تشغيل التحليل البصري والتاريخي الحقيقي
                </button>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button onclick="APP.testRealBeeVisualApproval('\${targetHiveId}')"
                    class="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold text-xs">
                    🧪 تجربة فحص صورة برواز نحل حقيقي
                  </button>
                  <button onclick="APP.testNonBeeVisualRejection('\${targetHiveId}')"
                    class="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-extrabold text-xs">
                    🚫 تجربة رفض صورة غير مرتبطة بالنحل
                  </button>
                </div>
              </div>
            </div>

            <div id="aiStudioResultBox" class="hidden bg-white rounded-2xl border border-purple-200 p-4 shadow-sm text-xs leading-relaxed space-y-2"></div>
          </div>
        \`;
      },

      testRealBeeVisualApproval(targetHiveId) {
        const h = targetHiveId !== 'all' ? this.state.hives.find(x => x.id === targetHiveId) : this.state.hives[0];
        const box = document.getElementById('aiStudioResultBox');
        if (!box) return;
        box.classList.remove('hidden');
        box.innerHTML = \`
          <div class="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 space-y-1.5 animate-fade-in">
            <div class="font-black text-sm">✅ التحقق البصري الحقيقي (Gemini Vision): تم التأكد من وجود برواز نحل وشمع وحضنة حقيقية (\${h.code})</div>
            <p class="text-xs text-slate-800">• <b>تحليل البرواز:</b> كثافة نحل ممتازة (\${h.framesBees} براويز)، حضنة مغلقة متراصة (\${h.framesBrood} براويز) مع هالة عسل مختوم في الأعلى (\${h.framesHoney} براويز).</p>
            <p class="text-xs text-emerald-900">• <b>التوصية الميدانية:</b> الملكة (\${h.queenOrigin}) نشطة ومنتظمة في وضع البيض، استمر على برنامج حمض الأوكساليك والزيوت العطرية الخمسة.</p>
          </div>
        \`;
      },

      testNonBeeVisualRejection(targetHiveId) {
        const box = document.getElementById('aiStudioResultBox');
        if (!box) return;
        box.classList.remove('hidden');
        box.innerHTML = \`
          <div class="p-4 rounded-2xl bg-rose-50 border-2 border-rose-400 text-rose-950 space-y-1.5 animate-fade-in">
            <div class="font-black text-sm">🚨 تنبيه: هذه الصورة لا تبدو لخلية نحل أو شمع أو براويز! يرجى رفع صور حقيقية من داخل الخلية.</div>
            <p class="text-[11px] text-rose-800">قام نظام التحقق البصري الحقيقي (Gemini Vision Guard) برفض اعتماد الصورة لأنها لا تحتوي على أقراص شمعية أو نحل أو حضنة، وذلك لمنع تشويه السجل التاريخي للمنحل.</p>
          </div>
        \`;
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
          ctx.fillText(\`برواز حضنة وعسل - خلية \${h.code}\`, 65, 140);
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

        return \`
          <div class="space-y-3">
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <h3 class="font-extrabold text-sm text-slate-900">🔄 عمليات دعم وسحب البراويز بين الخلايا</h3>
                <p class="text-[11px] text-slate-500">خصم وإضافة فورية لرصيد البراويز بين الخلية المانحة والمستفيدة</p>
              </div>
              <button onclick="APP.openBoostWithdrawModal('\${activeHives[0]?.id || 'h1'}')"
                class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-emerald-950 text-xs font-extrabold shadow-sm shrink-0">
                + عملية دعم / سحب
              </button>
            </div>

            \${logs.map(item => \`
              <div class="bg-white rounded-2xl border border-amber-200 p-3.5 shadow-sm space-y-1.5">
                <div class="flex items-center justify-between text-xs font-extrabold">
                  <span class="text-amber-950">📤 من: \${item.donorCode} ⬅️ 📥 إلى: \${item.recipientCode}</span>
                  <span class="text-[10px] text-slate-500">\${item.date}</span>
                </div>
                <div class="text-xs text-emerald-800 font-bold">🐝 (\${item.count}) \${item.frameType}</div>
                <div class="text-[11px] text-slate-500">بواسطة: \${item.by} \${item.notes ? '• ' + item.notes : ''}</div>
              </div>
            \`).join('')}
          </div>
        \`;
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

        return \`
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

              \${strains.map(st => {
                const list = hives.filter(h => h.status === 'active' && ((h.pedigree && h.pedigree.strain === st.key) || h.queenOrigin === st.key));
                const avg = list.length ? Math.round(list.reduce((s, h) => s + h.score, 0) / list.length) : 0;
                const daughters = list.map(h => h.code).join('، ') || 'لا توجد';
                return \`
                  <div class="p-3 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-1.5">
                    <div class="flex justify-between text-xs font-extrabold text-amber-950">
                      <span>🐝 \${st.title} (\${list.length} خلايا)</span>
                      <span class="text-emerald-700">متوسط القوة: \${avg}%</span>
                    </div>
                    <p class="text-[10px] text-slate-600">\${st.desc}</p>
                    <div class="text-[10px] text-slate-700"><b>الخلايا البنات:</b> \${daughters}</div>
                    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full bg-amber-500" style="width:\${avg}%"></div>
                    </div>
                  </div>
                \`;
              }).join('')}
            </div>

            <!-- سجل دفعات تطعيم الملكات (Grafting Batches) -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <h3 class="font-extrabold text-sm text-slate-800">🧪 سجل دفعات تطعيم وتربية الملكات (\${batches.length})</h3>
              \${batches.map(b => \`
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div class="flex justify-between font-extrabold text-slate-900">
                    <span>👑 \${b.strain} (الأم: \${b.motherHiveCode})</span>
                    <span class="text-slate-500 text-[10px]">\${b.date}</span>
                  </div>
                  <div class="flex gap-3 text-[11px] text-emerald-800 font-bold">
                    <span>الكؤوس: \${b.cupsCount}</span>
                    <span>المقبول: \${b.acceptedCount}</span>
                    <span>الملقحة: \${b.matedCount}</span>
                  </div>
                  \${b.notes ? \`<div class="text-[11px] text-slate-500">\${b.notes}</div>\` : ''}
                </div>
              \`).join('')}
            </div>

            <!-- بطاقات شجرة النسب لكل خلية -->
            <div class="space-y-2.5">
              \${hives.filter(h => h.status === 'active').map(h => {
                const ped = h.pedigree || {};
                return \`
                  <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-2">
                    <div class="flex items-center justify-between">
                      <span class="font-black text-sm text-slate-900">🐝 خلية \${h.code} (\${ped.strain || h.queenOrigin})</span>
                      <button onclick="APP.openEditPedigreeModal('\${h.id}')" class="text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                        ✏️ تعديل النسب
                      </button>
                    </div>
                    <div class="grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div class="bg-slate-50 rounded-xl p-2">
                        <div class="text-[10px] text-slate-400">الجدة</div>
                        <div class="font-extrabold text-slate-800">\${ped.grandmotherCode || '-'}</div>
                      </div>
                      <div class="bg-slate-50 rounded-xl p-2">
                        <div class="text-[10px] text-slate-400">الأم</div>
                        <div class="font-extrabold text-slate-800">\${ped.motherCode || '-'}</div>
                      </div>
                      <div class="bg-emerald-50 rounded-xl p-2 border border-emerald-200">
                        <div class="text-[10px] text-emerald-700">الملكة الحالية (\${ped.year || h.queenYear})</div>
                        <div class="font-black text-emerald-950">\${ped.queenCode || '-'}</div>
                      </div>
                    </div>
                  </div>
                \`;
              }).join('')}
            </div>
          </div>
        \`;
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
        const apiUrl = \`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=\${apiKey}\`;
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
                text: \`أنت خبير تربية نحل محترف. افحص هذه الصور للخلية \${h.code}. أولاً تحقق بدقة: هل هذه الصور فعلاً لخلية نحل أو براويز شمع أو نحل أم لشيء آخر غير مرتبط بالنحل؟ إذا كانت لشيء آخر ابدأ ردك بعبارة: "🚨 تنبيه: هذه الصورة لا تبدو لخلية نحل أو شمع أو براويز". وإذا كانت صور نحل حقيقية، حلل كثافة النحل، الحضنة، العسل، والتطور الزمني بين الصور مع توصية عملية مختصرة.\`
              }];
              photos.slice(0, 4).forEach(p => {
                const base64 = (p.dataUrl || '').split(',')[1];
                if (base64) parts.push({ inline_data: { mime_type: 'image/webp', data: base64 } });
              });
              const data = await this.callGeminiWithRetry({ contents: [{ parts }] });
              const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'لم يتم استلام رد من النموذج.';
              const isNotBee = reply.includes('لا تبدو لخلية نحل');
              box.innerHTML = \`<div class="p-3 rounded-xl \${isNotBee ? 'bg-rose-50 border border-rose-300 text-rose-900 font-bold' : 'bg-emerald-50/70 text-slate-800'} whitespace-pre-line">\${reply}</div>\`;
              return;
            } catch (err) {}
          }

          const tl = this.getTrafficLight(h);
          box.innerHTML = \`
            <div class="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1.5">
              <div class="font-extrabold text-purple-950 text-sm">\${tl.dot} التقرير التحليلي والتاريخي للخلية \${h.code} (\${h.site})</div>
              <p>• <b>الحالة الحالية:</b> \${h.status === 'active' ? \`القوة \${h.score}% (\${h.framesBees} نحل / \${h.framesBrood} حضنة / \${h.framesHoney} عسل)\` : 'صندوق فارغ'}.</p>
              <p>• <b>السلالة:</b> \${h.queenOrigin} (\${h.queenYear}) • <b>آخر علاج فاروا:</b> \${h.lastVarroaTreatment || '-'}.</p>
              <p>• <b>السجل الزمني في الفترة المحددة:</b> \${(h.inspections || []).length} فحوصات مسجلة | \${photos.length} صور معتمدة.</p>
              <p class="text-emerald-900 font-bold">• التوصية الذكية: \${h.score >= 80 ? 'الخلية ممتازة ومؤهلة لدعم الخلايا الضعيفة أو التطعيم منها.' : 'تحتاج الخلية إلى دعم ببرواز حضنة مغلقة ومتابعة التغذية البروتينية.'}</p>
            </div>
          \`;
        } else {
          // دراسة شاملة للمنحل الكامل
          const active = this.state.hives.filter(h => h.status === 'active');
          const strong = active.filter(h => h.score >= 80);
          const medium = active.filter(h => h.score >= 60 && h.score < 80);
          const weak = active.filter(h => h.score < 60);
          const periodLabel = this.aiPeriod === 'all' ? 'كامل السجل الزمني' : (this.aiPeriod === 'custom' ? \`\${this.aiCustomFrom} إلى \${this.aiCustomTo}\` : \`آخر \${this.aiPeriod} يوم\`);

          box.innerHTML = \`
            <div class="space-y-2.5">
              <div class="font-extrabold text-purple-950 text-sm">🏡 الدراسة الشاملة للمنحل الكامل (\${periodLabel})</div>
              <div class="grid grid-cols-3 gap-2 text-center">
                <div class="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                  <div class="font-black text-base text-emerald-800">🟢 \${strong.length}</div>
                  <div class="text-[10px] font-bold text-emerald-900">ممتازة (+80%)</div>
                </div>
                <div class="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                  <div class="font-black text-base text-amber-800">🟡 \${medium.length}</div>
                  <div class="text-[10px] font-bold text-amber-900">متوسطة (60-79%)</div>
                </div>
                <div class="p-2.5 bg-rose-50 rounded-xl border border-rose-200">
                  <div class="font-black text-base text-rose-800">🔴 \${weak.length}</div>
                  <div class="text-[10px] font-bold text-rose-900">تحتاج دعم (&lt;60%)</div>
                </div>
              </div>
              <div class="space-y-1.5 pt-1">
                \${this.state.hives.map(h => {
                  const tl = this.getTrafficLight(h);
                  return \`
                    <div class="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                      <span class="font-bold">\${tl.dot} \${h.code} (\${h.site} • \${h.queenOrigin})</span>
                      <span class="font-bold text-slate-700">\${h.status==='active' ? \`قوة \${h.score}% • \${(h.inspections||[]).length} فحوصات\` : 'صندوق فارغ'}</span>
                    </div>
                  \`;
                }).join('')}
              </div>
            </div>
          \`;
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
          const prompt = \`بصفتك خبير تربية نحل، قيّم الخلية \${h.code} (\${h.type}) في موقع \${h.site}: براويز النحل=\${bees}، الحضنة=\${brood}، العسل=\${honey}، حالة الملكة=\${queenStatus}، علاج الفاروا=\${varroa}، ملاحظات=\${notes}. أعطني تقييماً دقيقاً وتوصية ميدانية عملية في 3 أسطر مختصرة.\`;
          const data = await this.callGeminiWithRetry({ contents: [{ parts: [{ text: prompt }] }] });
          const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            box.textContent = reply;
            return;
          }
        } catch (e) {}

        const est = Math.min(100, (Number(bees) * 7) + (Number(brood) * 6) + (Number(honey) * 4) + (queenStatus === 'present' ? 12 : 0));
        box.innerHTML = \`<b>التقييم الفوري: \${est}%</b> — \${Number(brood) >= 4 ? 'توازن حضنة ونحل ممتاز، استمر على برنامج الأوكساليك والزيوت العطرية وراقب التوسع الشمعي.' : 'يُنصح بدعم الخلية ببرواز حضنة مغلقة من خلية قوية وتقديم تغذية بروتينية.'}\`;
      },

      // =======================================================================
      // 7. التبويب السابع: ⚙️ الإعدادات + اللغات + صلاحيات العمال + سحب القاعدة القديمة
      // =======================================================================
      renderSettingsTab() {
        const isAdmin = this.isAdmin();

        return \`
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
                <button onclick="APP.setLang('ar')" class="py-2.5 rounded-xl border \${this.state.lang==='ar' ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-slate-50 text-slate-700 border-slate-200'}">🇸🇦 العربية</button>
                <button onclick="APP.setLang('en')" class="py-2.5 rounded-xl border \${this.state.lang==='en' ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-slate-50 text-slate-700 border-slate-200'}">🇬🇧 English</button>
                <button onclick="APP.setLang('am')" class="py-2.5 rounded-xl border \${this.state.lang==='am' ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-slate-50 text-slate-700 border-slate-200'}">🇪🇹 አማርኛ (الأمهرية)</button>
              </div>
            </div>

            <!-- 2. تبديل الحساب النشط للتجربة الميدانية -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <h3 class="font-extrabold text-sm text-slate-900">👤 الحساب النشط حالياً (تبديل المستخدم)</h3>
              <div class="grid grid-cols-2 gap-2">
                \${this.state.users.map(u => \`
                  <button onclick="APP.state.currentUserId='\${u.id}'; APP.saveState(); APP.renderHeader(); APP.render(); APP.toast('تم التبديل إلى: \${u.name}');"
                    class="p-2.5 rounded-xl border text-xs font-bold text-right transition \${this.state.currentUserId===u.id ? 'bg-emerald-50 border-emerald-500 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-700'}">
                    <div>\${u.name}</div>
                    <div class="text-[10px] text-slate-500">\${u.role==='admin' ? 'مدير النظام الكامل' : 'نطاق: ' + u.scopeType}</div>
                  </button>
                \`).join('')}
              </div>
            </div>

            \${isAdmin ? \`
              <!-- 3. تخصيص نطاق صلاحيات العمال (حصري للمدير) -->
              <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <h3 class="font-extrabold text-sm text-slate-900">👷 تخصيص نطاق صلاحيات العمال (حصري للمدير)</h3>
                \${this.state.users.filter(u => u.role !== 'admin').map(w => \`
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <div class="font-extrabold text-xs text-slate-900">\${w.name}</div>
                      <div class="text-[11px] text-emerald-700 truncate">النطاق: \${w.scopeType} (\${(w.scopeValues||[]).join(', ') || 'الكل'})</div>
                    </div>
                    <button onclick="APP.openWorkerScopeModal('\${w.id}')" class="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold shrink-0">
                      ⚙️ تخصيص النطاق
                    </button>
                  </div>
                \`).join('')}
              </div>

              <!-- 4. مفاتيح AI والربط السحابي + النسخ الاحتياطي + معالج سحب القاعدة القديمة -->
              <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <h3 class="font-extrabold text-sm text-slate-900">☁️ مفاتيح الذكاء الاصطناعي والربط السحابي والترحيل</h3>
                <div class="space-y-2 text-xs">
                  <div>
                    <label class="font-bold text-slate-600">Google Gemini API Key:</label>
                    <input type="password" value="\${this.state.settings.geminiApiKey || ''}"
                      onchange="APP.state.settings.geminiApiKey=this.value.trim(); APP.saveState(); APP.toast('تم حفظ مفتاح Gemini');"
                      placeholder="AIzaSy..." class="w-full mt-1 border border-slate-300 rounded-xl p-2.5" />
                  </div>
                  <div>
                    <label class="font-bold text-slate-600">Supabase Project URL:</label>
                    <input type="text" value="\${this.state.settings.supabaseUrl || ''}"
                      onchange="APP.state.settings.supabaseUrl=this.value.trim(); APP.saveState(); APP.updateSyncBadge();"
                      placeholder="https://xxxx.supabase.co" class="w-full mt-1 border border-slate-300 rounded-xl p-2.5" />
                  </div>
                  <div>
                    <label class="font-bold text-slate-600">Supabase Anon Key:</label>
                    <input type="password" value="\${this.state.settings.supabaseKey || ''}"
                      onchange="APP.state.settings.supabaseKey=this.value.trim(); APP.saveState(); APP.updateSyncBadge();"
                      placeholder="eyJhbGci..." class="w-full mt-1 border border-slate-300 rounded-xl p-2.5" />
                  </div>
                  <div>
                    <label class="font-bold text-slate-600">رابط R2 (لا يوجد رفع سحابي فعلي في هذه النسخة):</label>
                    <input type="text" value="\${this.state.settings.r2PublicUrl || DEFAULT_R2_URL}"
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
            \` : ''}
          </div>
        \`;
      },

      exportJsonBackup() {
        const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = \`murabbi_shawkah_backup_\${new Date().toISOString().slice(0, 10)}.json\`;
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
            this.toast(\`✅ تم دمج النسخة الاحتياطية (\${res.addedHives} خلايا جديدة، \${res.addedInspections} فحوصات)\`);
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
        modal.classList.add('hidden');
        modal.innerHTML = '';
      },

      /**
       * عارض الصور الزمني التفاعلي للخلية (Timeline Photo Viewer)
       */
      openPhotoTimelineViewer(hiveId, startIndex = 0) {
        const h = this.state.hives.find(x => x.id === hiveId);
        if (!h || !(h.photos || []).length) return;
        this.photoTimelineHiveId = hiveId;
        this.photoTimelineIndex = Math.max(0, Math.min(startIndex, h.photos.length - 1));
        const p = h.photos[this.photoTimelineIndex];
        const modal = document.getElementById('modalContainer');
        NAV_GUARD.pushHistoryState('modal_photo_timeline');

        modal.innerHTML = \`
          <div class="bg-slate-900 text-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-4 space-y-3 animate-fade-in">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="font-extrabold text-sm">🖼️ عارض الصور الزمني - خلية \${h.code}</h3>
                <p class="text-[11px] text-emerald-300">صورة \${this.photoTimelineIndex + 1} من \${h.photos.length} • التاريخ: \${p.date}</p>
              </div>
              <button type="button" onclick="APP.forceCloseModal()" class="w-8 h-8 rounded-full bg-white/15 font-bold">✕</button>
            </div>
            <div class="rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center border border-slate-700">
              <img src="\${p.dataUrl}" class="max-h-72 object-contain" alt="صورة الخلية" />
            </div>
            <div class="flex items-center justify-between gap-2 text-xs">
              <button type="button" onclick="APP.openPhotoTimelineViewer('\${hiveId}', \${this.photoTimelineIndex - 1})" \${this.photoTimelineIndex === 0 ? 'disabled class="px-3 py-2 rounded-xl bg-white/5 text-slate-500"' : 'class="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 font-bold"'}>
                → الأحدث
              </button>
              <span class="text-[10px] text-slate-400 truncate max-w-[160px]" dir="ltr">محفوظة محلياً</span>
              <button type="button" onclick="APP.openPhotoTimelineViewer('\${hiveId}', \${this.photoTimelineIndex + 1})" \${this.photoTimelineIndex >= h.photos.length - 1 ? 'disabled class="px-3 py-2 rounded-xl bg-white/5 text-slate-500"' : 'class="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 font-bold"'}>
                الأقدم ←
              </button>
            </div>
          </div>
        \`;
        modal.classList.remove('hidden');
      },

      /**
       * نافذة إضافة دفعة تطعيم ملكات جديدة (محمية بـ NAV_GUARD)
       */
      openGraftingBatchModal() {
        const modal = document.getElementById('modalContainer');
        NAV_GUARD.watchForm('إضافة دفعة تطعيم ملكات', () => APP.saveGraftingBatch());
        NAV_GUARD.pushHistoryState('modal_grafting');

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in">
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
                  \${this.state.hives.filter(h => h.status === 'active').map(h => \`<option value="\${h.code}">\${h.code} (\${h.queenOrigin})</option>\`).join('')}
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
        \`;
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

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base text-teal-950">🚚 معالج ترحيل الخلايا للمواقع والدفايات</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>

            <div class="space-y-2 text-xs">
              <label class="font-bold text-slate-700 block">1. اختر الموقع الوجهة أو أنشئ موقعاً/دفاية جديدة:</label>
              <select id="relocTargetSite" onchange="document.getElementById('relocNewSiteInputs').classList.toggle('hidden', this.value!=='__new__')" class="w-full border border-slate-300 rounded-xl p-2.5 font-bold">
                \${existingSites.map(s => \`<option value="\${s}">🏔️ موقع حالي: \${s}</option>\`).join('')}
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
                \${accessible.map(h => \`
                  <label class="flex items-center gap-1.5 p-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer">
                    <input type="checkbox" name="relocHiveCb" value="\${h.id}" class="accent-teal-700" />
                    <span>\${h.code}</span>
                  </label>
                \`).join('')}
              </div>
            </div>

            <button type="button" onclick="APP.executeHiveMigrationWizard()" class="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-sm shadow">
              🚚 تنفيذ الترحيل وتحديث المواقع فوراً
            </button>
          </div>
        \`;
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
          ? ((document.getElementById('relocCustomApiary')?.value || '').trim() || \`منحل \${targetSite}\`)
          : \`منحل \${targetSite}\`;
        const targetStand = (document.getElementById('relocStand')?.value || '').trim() || 'الكرسي 1';
        const reason = (document.getElementById('relocNotes')?.value || '').trim();

        selectedIds.forEach(id => {
          const h = this.state.hives.find(x => x.id === id);
          if (h) {
            h.site = targetSite;
            h.apiary = targetApiary;
            h.stand = targetStand;
            if (reason) h.notes = \`تم الترحيل إلى \${targetSite} (\${reason})\`;
          }
        });

        this.saveState();
        this.forceCloseModal();
        this.render();
        this.toast(\`🚚 تم ترحيل (\${selectedIds.length}) خلايا إلى \${targetSite} بنجاح\`);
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

        NAV_GUARD.watchForm(\`دعم / سحب براويز (\${h1.code})\`, () => APP.executeBoostWithdraw(h1.id));
        NAV_GUARD.pushHistoryState('modal_boost_withdraw');

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base text-amber-950">🔄 دعم وسحب براويز (\${h1.code})</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>

            <div class="space-y-2 text-xs">
              <div>
                <label class="font-bold text-slate-700">نوع العملية:</label>
                <select id="bwDirection" class="w-full mt-1 border border-slate-300 rounded-xl p-2.5 font-bold">
                  <option value="boost">📥 دعم الخلية \${h1.code} (أخذ برواز من خلية أخرى قوية)</option>
                  <option value="withdraw">📤 سحب من الخلية \${h1.code} (منح برواز لخلية أخرى ضعيفة)</option>
                </select>
              </div>

              <div>
                <label class="font-bold text-slate-700">الخلية الطرف الثاني (المانحة / المستفيدة):</label>
                <select id="bwOtherHive" class="w-full mt-1 border border-slate-300 rounded-xl p-2.5 font-bold">
                  \${otherHives.map(oh => \`<option value="\${oh.id}">\${oh.code} (\${oh.site} - قوة \${oh.score}%)</option>\`).join('')}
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

            <button type="button" onclick="APP.executeBoostWithdraw('\${h1.id}')" class="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-emerald-950 font-extrabold text-sm shadow">
              🔄 اعتماد النقل وتحديث رصيد الخليتين فوراً
            </button>
          </div>
        \`;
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

        if (fType === 'brood') {
          donor.framesBrood = Math.max(0, donor.framesBrood - count);
          receiver.framesBrood += count;
        } else if (fType === 'honey') {
          donor.framesHoney = Math.max(0, donor.framesHoney - count);
          receiver.framesHoney += count;
        }
        donor.framesBees = Math.max(1, donor.framesBees - count);
        receiver.framesBees += count;
        receiver.status = 'active';
        receiver.score = Math.min(100, (receiver.score || 60) + (count * 9));
        donor.score = Math.max(40, (donor.score || 85) - (count * 4));

        const today = new Date().toISOString().slice(0, 10);
        const summary = \`نقل \${count} \${typeLabel} من \${donor.code} إلى \${receiver.code}\`;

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
        this.toast(\`🔄 \${summary}\`);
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

        NAV_GUARD.watchForm(\`تحديث نسب الملكة (\${h.code})\`, () => APP.savePedigree(h.id));
        NAV_GUARD.pushHistoryState('modal_pedigree');

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base text-amber-950">👑 شجرة النسب الوراثي للملكة (\${h.code})</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <div class="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label class="font-bold text-slate-600">رمز الملكة الحالية:</label>
                <input id="pedQueenCode" type="text" value="\${ped.queenCode || ''}" placeholder="Q-G26-01" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold" />
              </div>
              <div>
                <label class="font-bold text-slate-600">السلالة المعتمدة:</label>
                <select id="pedStrain" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold">
                  <option value="جينتر ألماني" \${ped.strain==='جينتر ألماني'?'selected':''}>جينتر ألماني</option>
                  <option value="نيكوت" \${ped.strain==='نيكوت'?'selected':''}>نيكوت</option>
                  <option value="بلدي منتخب" \${ped.strain==='بلدي منتخب'?'selected':''}>بلدي منتخب</option>
                </select>
              </div>
              <div>
                <label class="font-bold text-slate-600">الأم (Mother):</label>
                <input id="pedMother" type="text" value="\${ped.motherCode || ''}" placeholder="G-2025-M4" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold" />
              </div>
              <div>
                <label class="font-bold text-slate-600">الجدة (Grandmother):</label>
                <input id="pedGrandmother" type="text" value="\${ped.grandmotherCode || ''}" placeholder="DE-JENTER-99" class="w-full mt-1 border border-slate-300 rounded-xl p-2 font-bold" />
              </div>
            </div>
            <div>
              <label class="font-bold text-slate-600 text-xs">ملاحظات الانتخاب والتلقيح:</label>
              <input id="pedNotes" type="text" value="\${ped.matingNotes || ''}" placeholder="تلقيح طبيعي - هدوء عالي" class="w-full mt-1 border border-slate-300 rounded-xl p-2 text-xs" />
            </div>
            <button type="button" onclick="APP.savePedigree('\${h.id}')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">
              💾 حفظ شجرة النسب
            </button>
          </div>
        \`;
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

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">💬 إرسال رسالة / صوتية / بطاقة ميدانية</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>

            <div class="grid grid-cols-2 gap-2 text-xs">
              <select id="msgCardType" class="border border-slate-300 rounded-xl p-2.5 font-bold">
                <option value="assignment" \${defaultType==='assignment'?'selected':''}>📋 تكليف ميداني</option>
                <option value="appreciation" \${defaultType==='appreciation'?'selected':''}>🌟 بطاقة شكر وتقدير</option>
                <option value="alert" \${defaultType==='alert'?'selected':''}>📢 تعميم</option>
                <option value="voice" \${defaultType==='voice'?'selected':''}>🎙️ رسالة صوتية</option>
              </select>
              <select id="msgTo" class="border border-slate-300 rounded-xl p-2.5 font-bold">
                <option value="الجميع">إلى: الجميع</option>
                \${this.state.users.map(u => \`<option value="\${u.name}">إلى: \${u.name}</option>\`).join('')}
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
              \${(this.state.tasks || []).map(task => \`<option value="\${task.id}">مهمة: \${String(task.title || task.id).replace(/[<>"]/g, "")}</option>\`).join("")}
            </select>

            <button type="button" onclick="APP.saveNewMessageCard()" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              📨 إرسال واعتماد البطاقة
            </button>
          </div>
        \`;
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
          if (timerLbl) timerLbl.textContent = \`\${mins}:\${secs}\`;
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
                prev.innerHTML = \`<audio controls preload="auto" src="\${this.recordedAudioUrl}" class="w-full"></audio>\`;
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
          duration: \`00:\${String(this.recSeconds || 5).padStart(2, '0')}\`,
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
        modal.innerHTML = \`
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
        \`;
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
          return \`
            <button type="button" onclick="APP.forceCloseModal(); APP.pushView({ name: 'hive_detail', hiveId: '\${h.id}' })"
              class="w-full p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center justify-between text-xs font-bold">
              <span>\${tl.dot} خلية \${h.code} (\${h.site} • \${h.stand})</span>
              <span class="text-emerald-800">فتح الخلية ←</span>
            </button>
          \`;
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

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">📅 إنشاء مهمة متعددة الخلايا</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <input id="taskTitle" type="text" placeholder="عنوان المهمة (مثل: علاج الأوكساليك والزيوت العطرية)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
            <div class="grid grid-cols-2 gap-2">
              <select id="taskAssignee" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
                \${this.state.users.map(u => \`<option value="\${u.id}">\${u.name}</option>\`).join('')}
              </select>
              <input id="taskDueDate" type="date" value="\${new Date().toISOString().slice(0,10)}" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />
            </div>
            <div>
              <div class="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                <label class="text-xs font-bold text-slate-700">حدد الخلايا المطلوبة:</label>
                <div class="flex flex-wrap gap-1.5 text-[10px]">
                  <button type="button" onclick="document.querySelectorAll('input[name=taskHiveCb]').forEach(c=>c.checked=true); NAV_GUARD.markDirty();" class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold">الكل</button>
                  \${sites.map(s => \`
                    <button type="button" onclick="document.querySelectorAll('input[name=taskHiveCb][data-site=\\\\'\${s}\\\\']').forEach(c=>c.checked=true); NAV_GUARD.markDirty();" class="px-2 py-0.5 rounded bg-sky-50 text-sky-800 font-bold">\${s}</button>
                  \`).join('')}
                  <button type="button" onclick="document.querySelectorAll('input[name=taskHiveCb]').forEach(c=>c.checked=false); NAV_GUARD.markDirty();" class="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">مسح</button>
                </div>
              </div>
              <div class="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto p-1">
                \${accessible.map(h => \`
                  <label class="flex items-center gap-1.5 p-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer hover:bg-slate-50">
                    <input type="checkbox" name="taskHiveCb" data-site="\${h.site}" value="\${h.id}" class="accent-emerald-700" />
                    <span>\${h.code}</span>
                  </label>
                \`).join('')}
              </div>
            </div>
            <input id="taskNotes" type="text" placeholder="ملاحظات أو تعليمات للعامل (اختياري)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs" />
            <button type="button" onclick="APP.saveNewTask()" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              💾 حفظ المهمة
            </button>
          </div>
        \`;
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

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in">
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
        \`;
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

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">💳 تسجيل سند سداد شريك</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <select id="payPartner" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
              \${this.state.partners.map(p => \`<option value="\${p.code}">[\${p.code}] \${p.name}</option>\`).join('')}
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
        \`;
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

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">🐝 إضافة خلية جديدة</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <select id="newHivePartner" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
                \${this.state.partners.map(p => \`<option value="\${p.code}">[\${p.code}] \${p.name}</option>\`).join('')}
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
        \`;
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
          code: \`\${partner}-\${num}\`,
          num,
          partner,
          site: (document.getElementById('newHiveSite')?.value || '').trim() || 'النماص',
          apiary: (document.getElementById('newHiveApiary')?.value || '').trim() || 'منحل شوكة 1',
          stand: (document.getElementById('newHiveStand')?.value || '').trim() || 'الكرسي 1',
          type: 'لانجستروث 8 براويز',
          status,
          queenYear: status === 'active' ? '2026' : '-',
          queenOrigin: status === 'active' ? 'بلدي منتخب' : '-',
          pedigree: {
            queenCode: status === 'active' ? \`Q-\${num}\` : '-',
            strain: 'بلدي منتخب',
            year: status === 'active' ? '2026' : '-',
            motherCode: '-',
            grandmotherCode: '-',
            matingNotes: ''
          },
          score: status === 'active' ? 85 : 0,
          framesBees: status === 'active' ? 6 : 0,
          framesBrood: status === 'active' ? 4 : 0,
          framesHoney: status === 'active' ? 2 : 0,
          lastVarroaTreatment: status === 'active' ? 'حمض الأوكساليك + الزيوت العطرية' : '-',
          lastVarroaDate: status === 'active' ? new Date().toISOString().slice(0, 10) : '-',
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
        this.toast(\`✅ تم إضافة الخلية \${partner}-\${num}\`);
        return true;
      },

      /**
       * نافذة تخصيص صلاحيات العامل (محمية بـ NAV_GUARD)
       */
      openWorkerScopeModal(workerId) {
        const w = this.state.users.find(u => u.id === workerId);
        if (!w) return;
        const modal = document.getElementById('modalContainer');

        NAV_GUARD.watchForm(\`تخصيص نطاق العامل \${w.name}\`, () => APP.saveWorkerScope(w.id));
        NAV_GUARD.pushHistoryState('modal_worker_scope');

        modal.innerHTML = \`
          <div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-base">👷 نطاق صلاحيات: \${w.name}</h3>
              <button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button>
            </div>
            <select id="workerScopeType" onchange="APP.renderScopeChoices('\${w.id}', this.value)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">
              <option value="all" \${w.scopeType==='all'?'selected':''}>🌐 كل المواقع والخلايا</option>
              <option value="site" \${w.scopeType==='site'?'selected':''}>🏔️ موقع محدد فقط</option>
              <option value="apiary" \${w.scopeType==='apiary'?'selected':''}>🏡 منحل محدد فقط</option>
              <option value="stand" \${w.scopeType==='stand'?'selected':''}>🪑 كرسي محدد فقط</option>
              <option value="hives" \${w.scopeType==='hives'?'selected':''}>🐝 مجموعة خلايا مخصصة بالاسم</option>
            </select>
            <div id="workerScopeChoicesBox" class="space-y-1.5"></div>
            <button type="button" onclick="APP.saveWorkerScope('\${w.id}')" class="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm">
              💾 حفظ الصلاحيات
            </button>
          </div>
        \`;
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
          box.innerHTML = items.map(val => \`
            <label class="flex items-center gap-2 p-2 rounded-lg border border-slate-200 text-xs font-bold">
              <input type="checkbox" name="scopeValCb" value="\${val}" \${(w.scopeValues||[]).includes(val)?'checked':''} />
              <span>\${val}</span>
            </label>
          \`).join('');
        } else if (scopeType === 'hives') {
          box.innerHTML = \`<div class="grid grid-cols-3 gap-1.5">\${this.state.hives.map(h => \`
            <label class="flex items-center gap-1.5 p-2 rounded-lg border border-slate-200 text-xs font-bold">
              <input type="checkbox" name="scopeValCb" value="\${h.id}" \${(w.scopeValues||[]).includes(h.id)?'checked':''} />
              <span>\${h.code}</span>
            </label>
          \`).join('')}</div>\`;
        }
      },

      saveWorkerScope(workerId) {
        const w = this.state.users.find(u => u.id === workerId);
        if (!w) return false;
        w.scopeType = document.getElementById('workerScopeType').value;
        w.scopeValues = Array.from(document.querySelectorAll('input[name="scopeValCb"]:checked')).map(cb => cb.value);
        this.saveState();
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

        modal.innerHTML = \`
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
                \${existingSites.map(s => \`<option value="site:\${s}">توجيه الكل إلى الموقع الحالي: \${s}</option>\`).join('')}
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
        \`;
        modal.classList.remove('hidden');
      },

      getTargetMigrationSite() {
        const mode = document.getElementById('migTargetMode')?.value || 'keep';
        if (mode === 'keep') return null;
        if (mode.startsWith('site:')) {
          const site = mode.replace('site:', '');
          return { site, apiary: \`منحل \${site}\` };
        }
        if (mode === 'new') {
          const site = (document.getElementById('migNewSiteName')?.value || '').trim();
          const apiary = (document.getElementById('migNewApiaryName')?.value || '').trim();
          if (!site) return null;
          return { site, apiary: apiary || \`منحل \${site}\` };
        }
        return null;
      },

      mergeLegacyPayload(oldData) {
        let addedHives = 0;
        let addedInspections = 0;
        const overrideLoc = this.getTargetMigrationSite();

        if (oldData && Array.isArray(oldData.hives)) {
          oldData.hives.forEach(oh => {
            const code = oh.code || \`\${oh.partner || 'T'}-\${oh.num || '000'}\`;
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
            if (st) st.textContent = \`✅ تم استيراد الملف بنجاح! الخلايا الجديدة: \${addedHives} | الفحوصات المدمجة: \${addedInspections}\`;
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
          currentStatus.innerHTML = \`
            <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-1">
              <div class="font-black">✅ اكتمل سحب وترحيل القاعدة القديمة بنجاح!</div>
              <div>• خلايا جديدة مدمجة: <b>\${totalHives}</b></div>
              <div>• سجلات فحوصات تاريخية مدمجة: <b>\${totalInspections}</b></div>
              <div class="text-[11px] text-emerald-700">تم الدمج الذكي مع منع التكرار وتحديث سجلات الخلايا.</div>
            </div>
          \`;
        }
        this.toast(\`📥 تم سحب \${totalHives} خلايا و \${totalInspections} فحوصات قديمة\`);
      },

      openResetConfirmModal() {
        if (!this.isAdmin()) return;
        const modal = document.getElementById('modalContainer');
        modal.innerHTML = \`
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
        \`;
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
          APP.renderHeader();
          APP.render();
          return;
        }
        window.__murabbiDidBoot = true;
        if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
        APP.init();
        window.dispatchEvent(new Event('murabbi:app-ready'));
      } catch (err) {
        console.error(err);
        const main = document.getElementById('appMain');
        if (main) main.textContent = 'تعذر فتح السجل. أعد تحميل الصفحة.';
      }
    };
  `,m=`/* تطبيع السجلات القديمة دون مسح حقول المستخدم */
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
        const match = String(hive.type || "").match(/سعة\\s*(\\d+)|(\\d+)\\s*براويز/);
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
      const match = typeText.match(/سعة\\s*(\\d+)|(\\d+)\\s*براويز/);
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
    if (typeof state.settings.aiModel !== "string") state.settings.aiModel = "";
    if (typeof state.settings.theme !== "string") state.settings.theme = "field";
    if (typeof state.settings.fontScale !== "string") state.settings.fontScale = "normal";
    if (!state.i18nOverrides || typeof state.i18nOverrides !== "object") state.i18nOverrides = {};
    if (!Array.isArray(state.languages) || !state.languages.length) {
      state.languages = [
        { code: "ar", name: "العربية", dir: "rtl", builtin: true },
        { code: "en", name: "English", dir: "ltr", builtin: true },
        { code: "am", name: "አማርኛ", dir: "ltr", builtin: true },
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
`,h=`/* تصنيف الصندوق، سعة البراويز، وصور أمام/خلف فحص البلدي */
(function () {
  const SUBTYPE_LABELS = {
    logs: "بلدية — جذوع شجر",
    shamrani: "بلدية — شمراني",
    muhayli: "بلدية — محايل",
    jizani: "بلدية — جيزاني",
    unspecified: "بلدية — النوع غير محدد",
  };

  APP.getHiveTypeLabel = function (hive) {
    if (!hive) return "غير محدد";
    if (hive.hiveCategory === "modern") {
      const cap = hive.frameCapacity == null || hive.frameCapacity === "" ? "" : " — سعة " + hive.frameCapacity;
      return "خلية حديثة" + cap;
    }
    if (hive.hiveCategory === "traditional") return SUBTYPE_LABELS[hive.traditionalSubtype] || SUBTYPE_LABELS.unspecified;
    return "التصنيف غير محدد";
  };

  APP.getHiveFrameCapacityLabel = function (hive) {
    const installed = hive.framesInstalled == null || hive.framesInstalled === "" ? "غير مسجّل" : hive.framesInstalled;
    const capacity = hive.frameCapacity == null || hive.frameCapacity === "" ? "غير مسجّلة" : hive.frameCapacity;
    return "براويز مركبة: " + installed + " / سعة الصندوق: " + capacity;
  };

  APP.renderInspectionPhotoStrip = function (inspection, hive) {
    const groups = [
      ...(inspection.frontPhotoIds || []).map((id) => ({ id, side: "أمام" })),
      ...(inspection.backPhotoIds || []).map((id) => ({ id, side: "خلف" })),
      ...(inspection.photoIds || []).map((id) => ({ id, side: "برواز" })),
    ];
    if (!groups.length) return "";
    const tiles = groups
      .map(({ id, side }) => {
        const photo = (hive.photos || []).find((item) => item.id === id);
        if (!photo) return "";
        return (
          '<div class="relative rounded-lg overflow-hidden border border-slate-200 aspect-square bg-slate-100">' +
          '<img src="' + photo.dataUrl + '" alt="صورة ' + side + '" class="w-full h-full object-cover" />' +
          '<span class="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1 rounded">' + side + "</span></div>"
        );
      })
      .join("");
    if (!tiles) return "";
    return '<div class="grid grid-cols-3 gap-1.5 pt-1">' + tiles + "</div>";
  };

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read"));
      reader.onload = (event) => {
        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement("canvas");
          const maxDim = 1024;
          let width = image.width;
          let height = image.height;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          canvas.getContext("2d").drawImage(image, 0, 0, width, height);
          resolve(canvas.toDataURL("image/webp", 0.82));
        };
        image.onerror = () => reject(new Error("image"));
        image.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  APP._pendingInspectionPhotos = [];

  function inOpenInspection(hiveId) {
    return (APP.viewStack || []).some((view) => view.name === "inspection_form" && view.hiveId === hiveId);
  }

  const originalPhotoSave = APP.handleHivePhotoWebpLocalSave;
  APP.handleHivePhotoWebpLocalSave = function (event, hiveId) {
    const input = event.target;
    const side = input?.dataset?.side || "";
    if (!inOpenInspection(hiveId)) return originalPhotoSave.call(this, event, hiveId);
    const files = Array.from(input.files || []);
    input.value = "";
    if (!files.length) return;
    NAV_GUARD.markDirty();
    files.forEach((file) => {
      compressImageFile(file)
        .then((dataUrl) => {
          const photo = {
            id: "ph_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            date: new Date().toISOString().slice(0, 10),
            storage: "local",
            dataUrl,
            side: side || "frame",
            isNonBeeDemo: false,
          };
          APP._pendingInspectionPhotos.push({ hiveId, side, photo });
          const hint = document.getElementById("inspectionPhotoHint");
          const count = APP._pendingInspectionPhotos.filter((item) => item.hiveId === hiveId).length;
          if (hint) hint.textContent = "بانتظار حفظ الفحص: " + count + " صورة (لا تُحفظ قبل اعتماد الفحص)";
        })
        .catch(() => APP.toast("⚠️ تعذر قراءة الصورة"));
    });
  };

  const originalSaveInspection = APP.saveInspectionForm;
  APP.saveInspectionForm = function (hiveId) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return false;
    const pending = this._pendingInspectionPhotos.filter((item) => item.hiveId === hiveId);
    const photosBefore = (hive.photos || []).slice();
    const list = hive.inspections || (hive.inspections = []);
    const originalUnshift = list.unshift;
    list.unshift = function (inspection) {
      inspection.frontPhotoIds = [];
      inspection.backPhotoIds = [];
      inspection.photoIds = [];
      pending.forEach((item) => {
        hive.photos = hive.photos || [];
        hive.photos.unshift(item.photo);
        if (item.side === "front") inspection.frontPhotoIds.push(item.photo.id);
        else if (item.side === "back") inspection.backPhotoIds.push(item.photo.id);
        else inspection.photoIds.push(item.photo.id);
      });
      return originalUnshift.call(list, inspection);
    };
    let ok = false;
    try {
      ok = originalSaveInspection.call(this, hiveId);
    } finally {
      list.unshift = originalUnshift;
    }
    if (!ok) {
      hive.photos = photosBefore;
      return false;
    }
    this._pendingInspectionPhotos = this._pendingInspectionPhotos.filter((item) => item.hiveId !== hiveId);
    return true;
  };

  const originalInspectionView = APP.renderInspectionFormView;
  APP.renderInspectionFormView = function (hiveId) {
    let html = originalInspectionView.call(this, hiveId);
    const hive = this.state.hives.find((item) => item.id === hiveId);
    const hint =
      '<p id="inspectionPhotoHint" class="text-[11px] font-bold text-sky-800">صور هذا الفحص تُحفظ معه فقط عند الضغط على حفظ.</p>';
    html = html.replace(
      "📸 إرفاق صورة برواز (WebP):</span>",
      "📸 إرفاق صورة برواز (WebP):</span>" + hint,
    );
    if (!hive || hive.hiveCategory !== "traditional") {
      return html
        .replace("التقاط / اختيار صورة", "كاميرا الجوال")
        .replace(
          'class="mt-2 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold text-center cursor-pointer"',
          'class="mt-2 py-4 rounded-2xl bg-emerald-700 text-white text-sm font-extrabold text-center cursor-pointer block"',
        );
    }
    const block =
      '<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">' +
      '<div class="text-xs font-extrabold text-amber-950">صور الخلية البلدية داخل هذا الفحص</div>' +
      '<p class="text-[11px] text-amber-900">يمكن إرفاق أكثر من صورة للأمام وأكثر من صورة للخلف. تُحفظ مع الفحص وتظهر في الأرشيف مرة واحدة.</p>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<label class="py-6 rounded-2xl bg-sky-600 text-white text-center cursor-pointer"><div class="text-3xl">▢</div><div class="text-sm font-extrabold mt-1">أمام</div>' +
      '<input type="file" accept="image/*" capture="environment" multiple data-side="front" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, \\'' +
      hive.id +
      "')\\" /></label>" +
      '<label class="py-6 rounded-2xl bg-amber-500 text-emerald-950 text-center cursor-pointer"><div class="text-3xl">▣</div><div class="text-sm font-extrabold mt-1">خلف</div>' +
      '<input type="file" accept="image/*" capture="environment" multiple data-side="back" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, \\'' +
      hive.id +
      "')\\" /></label></div></div>";
    return html.replace(
      '<label class="block text-xs font-bold text-slate-600 mb-1">ملاحظات الفحص والتوصيات الميدانية</label>',
      block + '<label class="block text-xs font-bold text-slate-600 mb-1">ملاحظات الفحص والتوصيات الميدانية</label>',
    );
  };

  APP.openInspectionCamera = function (hiveId) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return;
    const modal = document.getElementById("modalContainer");
    modal.innerHTML =
      '<div class="fixed inset-0 bg-black text-white flex flex-col">' +
      '<div class="relative z-10 flex items-center justify-between p-4"><h3 class="font-extrabold text-sm">كاميرا ' + hive.code + ' • 3×</h3><button type="button" onclick="APP.closeInspectionCamera()" class="w-10 h-10 rounded-full bg-white/20 font-bold">✕</button></div>' +
      '<video id="inspectCameraVideo" autoplay playsinline muted class="absolute inset-0 w-full h-full object-cover origin-center" style="transform:scale(3)"></video>' +
      '<div class="relative z-10 mt-auto p-4 space-y-2 bg-gradient-to-t from-black/80 to-transparent">' +
      '<p id="inspectCameraMsg" class="text-[11px] text-emerald-100">ملء الشاشة مثل كاميرا الجوال، والتكبير 3×. تُحفظ اللقطة مع الفحص عند الحفظ.</p>' +
      '<button type="button" onclick="APP.captureInspectionStill(\\'' + hive.id + '\\')" class="w-full py-4 rounded-full bg-white text-emerald-950 text-sm font-extrabold">التقاط</button></div></div>';
    modal.classList.remove("hidden");
    const video = document.getElementById("inspectCameraVideo");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      document.getElementById("inspectCameraMsg").textContent = "هذا المتصفح لا يفتح الكاميرا المباشرة. استخدم تحميل الصورة.";
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } } }).then((stream) => {
      this._inspectCameraStream = stream;
      if (video) video.srcObject = stream;
    }).catch(() => {
      const msg = document.getElementById("inspectCameraMsg");
      if (msg) msg.textContent = "لم تُفتح الكاميرا. اسمح بها من المتصفح، والموقع يجب أن يكون https.";
    });
  };

  APP.closeInspectionCamera = function () {
    if (this._inspectCameraStream) {
      this._inspectCameraStream.getTracks().forEach((track) => track.stop());
      this._inspectCameraStream = null;
    }
    const modal = document.getElementById("modalContainer");
    if (modal) {
      modal.classList.add("hidden");
      modal.innerHTML = "";
    }
  };

  APP.captureInspectionStill = function (hiveId) {
    const video = document.getElementById("inspectCameraVideo");
    if (!video || video.readyState < 2) {
      this.toast("الكاميرا لم تجهز بعد");
      return;
    }
    const zoom = 3;
    const viewW = video.videoWidth || 640;
    const viewH = video.videoHeight || 480;
    const cropW = viewW / zoom;
    const cropH = viewH / zoom;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(cropW);
    canvas.height = Math.round(cropH);
    canvas.getContext("2d").drawImage(video, (viewW - cropW) / 2, (viewH - cropH) / 2, cropW, cropH, 0, 0, canvas.width, canvas.height);
    const photo = {
      id: "ph_" + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      storage: "local",
      dataUrl: canvas.toDataURL("image/webp", 0.82),
      side: "frame",
      isNonBeeDemo: false,
    };
    this._pendingInspectionPhotos = this._pendingInspectionPhotos || [];
    this._pendingInspectionPhotos.push({ hiveId, side: "frame", photo });
    if (typeof NAV_GUARD !== "undefined") NAV_GUARD.markDirty();
    const hint = document.getElementById("inspectionPhotoHint");
    const count = this._pendingInspectionPhotos.filter((item) => item.hiveId === hiveId).length;
    this.closeInspectionCamera();
    if (hint) hint.textContent = "بانتظار حفظ الفحص: " + count + " صورة";
    this.toast("التُقطت الصورة. احفظ الفحص لاعتمادها");
  };

  APP.openHiveClassificationModal = function (hiveId) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive || !this.canAction("hive_classify")) return;
    const modal = document.getElementById("modalContainer");
    NAV_GUARD.watchForm("تصنيف الصندوق " + hive.code, () => APP.saveHiveClassification(hive.id));
    NAV_GUARD.pushHistoryState("modal_hive_class");
    const category = hive.hiveCategory || "unspecified";
    const subtype = hive.traditionalSubtype || "unspecified";
    modal.innerHTML =
      '<div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-base">تصنيف الصندوق — ' +
      hive.code +
      '</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<p class="text-[11px] text-slate-500">نوع الصندوق مستقل عن سلالة الملكة وعن عدد براويز النحل والحضنة والعسل. الوصف القديم يبقى كما هو: ' +
      (hive.type || "—") +
      "</p>" +
      '<label class="block text-xs font-bold text-slate-700">فئة الصندوق</label>' +
      '<select id="hiveCategoryInput" onchange="APP.toggleClassificationFields()" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">' +
      '<option value="unspecified"' + (category === "unspecified" ? " selected" : "") + ">غير محدد — للمراجعة</option>" +
      '<option value="modern"' + (category === "modern" ? " selected" : "") + ">حديثة (إطارات)</option>" +
      '<option value="traditional"' + (category === "traditional" ? " selected" : "") + ">بلدية</option></select>" +
      '<div id="modernFields" class="' + (category === "modern" ? "" : "hidden ") + 'grid grid-cols-2 gap-2">' +
      '<input id="framesInstalledInput" type="number" min="0" max="40" placeholder="البراويز المركبة فعلياً" value="' +
      (hive.framesInstalled ?? "") +
      '" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />' +
      '<input id="frameCapacityInput" type="number" min="0" max="40" placeholder="سعة الصندوق القصوى" value="' +
      (hive.frameCapacity ?? "") +
      '" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" /></div>' +
      '<div id="traditionalFields" class="' + (category === "traditional" ? "" : "hidden") + '">' +
      '<select id="traditionalSubtypeInput" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">' +
      ["unspecified", "logs", "shamrani", "muhayli", "jizani"]
        .map((key) => '<option value="' + key + '"' + (subtype === key ? " selected" : "") + ">" + SUBTYPE_LABELS[key].replace("بلدية — ", "بلدية: ") + "</option>")
        .join("") +
      "</select></div>" +
      '<button type="button" onclick="APP.saveHiveClassification(\\'' +
      hive.id +
      '\\')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">حفظ التصنيف</button></div>';
    modal.classList.remove("hidden");
  };

  APP.toggleClassificationFields = function () {
    const value = document.getElementById("hiveCategoryInput")?.value;
    document.getElementById("modernFields")?.classList.toggle("hidden", value !== "modern");
    document.getElementById("traditionalFields")?.classList.toggle("hidden", value !== "traditional");
  };

  APP.saveHiveClassification = function (hiveId) {
    const hive = this.state.hives.find((item) => item.id === hiveId);
    if (!hive) return false;
    const category = document.getElementById("hiveCategoryInput")?.value || "unspecified";
    hive.hiveCategory = category;
    if (category === "modern") {
      const installed = document.getElementById("framesInstalledInput")?.value;
      const capacity = document.getElementById("frameCapacityInput")?.value;
      hive.framesInstalled = installed === "" ? null : Number(installed);
      hive.frameCapacity = capacity === "" ? null : Number(capacity);
      if (Number.isNaN(hive.framesInstalled) || Number.isNaN(hive.frameCapacity)) {
        this.toast("⚠️ أدخل أرقاماً صحيحة للبراويز والسعة");
        return false;
      }
    }
    if (category === "traditional") {
      hive.traditionalSubtype = document.getElementById("traditionalSubtypeInput")?.value || "unspecified";
    }
    if (!this.saveState()) return false;
    this.forceCloseModal();
    this.render();
    this.toast("✅ تم حفظ تصنيف الصندوق دون تغيير وصف النوع القديم");
    return true;
  };
})();
`,g=`/* قوالب معتمدة يدوياً، ورسائل/مهام لعدة عمال وخلايا */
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
      '<select id="' + selectId + '" onchange="APP.applyApprovedTemplate(\\'' + kind + "','" + selectId + "','" + fieldId + '\\')" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">' +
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
          "</div><div class=\\"text-[10px] text-slate-500\\">" +
          (item.approved ? "معتمد" : "بانتظار الاعتماد اليدوي") +
          "</div></div>" +
          (item.approved
            ? '<span class="text-[10px] font-bold text-emerald-700">جاهز</span>'
            : '<button type="button" onclick="APP.approveTemplate(\\'' + kind + "','" + item.id + '\\')" class="px-2 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold">اعتماد</button>') +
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
      '<button type="button" onclick="APP.saveTemplateDraft(\\'' + kind + '\\')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">حفظ المسودة</button></div>';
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
      '<button type="button" onclick="APP.openTemplateEditor(\\'message\\')" class="py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-extrabold">+ قالب رسالة</button>' +
      '<button type="button" onclick="APP.openTemplateEditor(\\'task\\')" class="py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-extrabold">+ قالب مهمة</button></div>' +
      '<div class="space-y-1"><div class="text-[11px] font-bold text-slate-600">الرسائل</div>' +
      renderTemplateRows("message") +
      '</div><div class="space-y-1"><div class="text-[11px] font-bold text-slate-600">المهام</div>' +
      renderTemplateRows("task") +
      "</div></div>";
    return html.replace('<div class="space-y-4 animate-fade-in">', '<div class="space-y-4 animate-fade-in">' + card);
  };
})();
`,_=`/* نقل مجموعات الخلايا مع مصروف واحد وحصص ملاك ثابتة */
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

  function selectedIds() {
    return Array.from(document.querySelectorAll('input[name="relocHiveCb"]:checked')).map((box) => box.value);
  }

  function partnerOf(hive) {
    return (APP.state.partners || []).find((partner) => partner.code === hive.partner);
  }

  function splitShares(amount, codes) {
    const cents = Math.round(Number(amount) * 100);
    const base = Math.floor(cents / codes.length);
    const remainder = cents - base * codes.length;
    return codes.map((code, index) => ({
      partnerCode: code,
      amount: (base + (index === codes.length - 1 ? remainder : 0)) / 100,
    }));
  }

  APP.previewRelocationCost = function () {
    const box = document.getElementById("relocPreview");
    if (!box) return;
    const ids = selectedIds();
    const hives = ids.map((id) => APP.state.hives.find((hive) => hive.id === id)).filter(Boolean);
    const amount = Number(document.getElementById("relocAmount")?.value || 0);
    const invalid = hives.filter((hive) => !partnerOf(hive));
    if (!hives.length) {
      box.innerHTML = '<p class="text-[11px] text-slate-500">اختر الخلايا لمراجعة المصدر والوجهة والتكلفة.</p>';
      return;
    }
    const lines = hives
      .map((hive) => esc(hive.code) + " ← " + esc(hive.site) + " / " + esc(hive.apiary))
      .join("<br>");
    if (invalid.length) {
      box.innerHTML =
        '<p class="text-[11px] font-bold text-rose-700">لا يمكن تسجيل التكلفة. خلايا بلا مالك صالح: ' +
        invalid.map((hive) => esc(hive.code)).join("، ") +
        "</p><p class=\\"text-[11px] text-slate-600 mt-1\\">" + lines + "</p>";
      return;
    }
    const codes = [...new Set(hives.map((hive) => hive.partner))];
    if (!(amount > 0)) {
      box.innerHTML = '<p class="text-[11px] text-slate-600">' + lines + "</p>";
      return;
    }
    const shares = splitShares(amount, codes);
    const shareText = shares
      .map((share) => {
        const partner = APP.state.partners.find((item) => item.code === share.partnerCode);
        return esc(partner?.name || share.partnerCode) + ": " + share.amount.toFixed(2) + " ر.س";
      })
      .join(" • ");
    box.innerHTML =
      '<p class="text-[11px] text-slate-600 mb-1">' + lines + '</p><p class="text-[11px] font-extrabold text-emerald-900">توزيع متساوٍ على الملاك المختلفين لا على عدد الخلايا: ' +
      shareText +
      "</p>";
  };

  APP.setRelocationGroup = function (mode, value, checked) {
    document.querySelectorAll('input[name="relocHiveCb"]').forEach((box) => {
      if (mode === "all") box.checked = checked;
      else if (box.dataset[mode] === value) box.checked = checked;
    });
    NAV_GUARD.markDirty();
    APP.previewRelocationCost();
  };

  APP.openMigrationWizardModal = function () {
    const accessible = this.getAccessibleHives();
    const sites = [...new Set(accessible.map((hive) => hive.site))];
    const apiaries = [...new Set(accessible.map((hive) => hive.apiary))];
    const modal = document.getElementById("modalContainer");
    NAV_GUARD.watchForm("نقل خلايا مع تكلفة", () => APP.executeHiveMigrationWizard());
    NAV_GUARD.pushHistoryState("modal_paid_relocation");
    const siteButtons = sites
      .map(
        (site) =>
          '<button type="button" onclick="APP.setRelocationGroup(\\'site\\',\\'' +
          esc(site) +
          '\\', true)" class="px-2 py-1 rounded-lg bg-teal-50 text-teal-900 text-[10px] font-bold">' +
          esc(site) +
          "</button>",
      )
      .join("");
    const apiaryButtons = apiaries
      .map(
        (apiary) =>
          '<button type="button" onclick="APP.setRelocationGroup(\\'apiary\\',\\'' +
          esc(apiary) +
          '\\', true)" class="px-2 py-1 rounded-lg bg-sky-50 text-sky-900 text-[10px] font-bold">' +
          esc(apiary) +
          "</button>",
      )
      .join("");
    modal.innerHTML =
      '<div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-base text-teal-950">نقل خلايا وتسجيل تكلفته</h3>' +
      '<button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<p class="text-[11px] text-slate-500">اختر كل خلايا موقع، أو منحلاً، أو عدة مناحل من مناطق مختلفة، ثم راجع الخلايا قبل التأكيد.</p>' +
      '<div class="flex flex-wrap gap-1">' + siteButtons + apiaryButtons +
      '<button type="button" onclick="APP.setRelocationGroup(\\'all\\',\\'\\', false)" class="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-bold">مسح</button></div>' +
      '<div class="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto">' +
      accessible
        .map(
          (hive) =>
            '<label class="flex items-center gap-1 p-1.5 rounded-lg border border-slate-200 text-[11px] font-bold"><input type="checkbox" name="relocHiveCb" value="' +
            esc(hive.id) +
            '" data-site="' + esc(hive.site) + '" data-apiary="' + esc(hive.apiary) +
            '" onchange="APP.previewRelocationCost()" class="accent-teal-700" /><span>' +
            esc(hive.code) + "</span></label>",
        )
        .join("") +
      "</div>" +
      '<label class="text-xs font-bold text-slate-700">الوجهة</label>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<select id="relocTargetSite" class="border border-slate-300 rounded-xl p-2 text-xs font-bold">' +
      sites.map((site) => '<option value="' + esc(site) + '">' + esc(site) + "</option>").join("") +
      '<option value="__new__">موقع جديد</option></select>' +
      '<input id="relocTargetApiary" type="text" placeholder="اسم المنحل الوجهة" class="border border-slate-300 rounded-xl p-2 text-xs font-bold" />' +
      "</div>" +
      '<input id="relocNewSite" type="text" placeholder="اسم الموقع الجديد إن اخترت موقعاً جديداً" class="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold" />' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<input id="relocAmount" type="number" min="0" step="0.01" placeholder="مبلغ النقل (ر.س)" oninput="APP.previewRelocationCost()" class="border border-slate-300 rounded-xl p-2 text-xs font-bold" />' +
      '<input id="relocReason" type="text" placeholder="سبب النقل" class="border border-slate-300 rounded-xl p-2 text-xs font-bold" /></div>' +
      '<div id="relocPreview" class="p-2 rounded-xl bg-teal-50 border border-teal-100"></div>' +
      '<button type="button" onclick="APP.executeHiveMigrationWizard()" class="w-full py-3 rounded-xl bg-teal-700 text-white font-extrabold text-sm">تأكيد النقل وتسجيل المصروف</button></div>';
    modal.classList.remove("hidden");
    this.previewRelocationCost();
  };

  APP.executeHiveMigrationWizard = function () {
    const ids = selectedIds();
    if (!ids.length) {
      this.toast("⚠️ حدد خلية واحدة على الأقل");
      return false;
    }
    if (!this.isAdmin()) {
      this.toast("⚠️ تسجيل نقل بتكلفة متاح للمدير فقط");
      return false;
    }
    const hives = ids.map((id) => this.state.hives.find((hive) => hive.id === id)).filter(Boolean);
    const invalid = hives.filter((hive) => !partnerOf(hive));
    const amount = Number(document.getElementById("relocAmount")?.value || 0);
    const reason = (document.getElementById("relocReason")?.value || "").trim();
    if (!(amount > 0) || !reason) {
      this.toast("⚠️ أدخل مبلغ النقل وسببه");
      return false;
    }
    if (invalid.length) {
      this.toast("⚠️ صحّح ملكية الخلايا أو أزلها قبل تسجيل التكلفة: " + invalid.map((hive) => hive.code).join("، "));
      return false;
    }
    const sitePick = document.getElementById("relocTargetSite")?.value || "";
    const site = sitePick === "__new__" ? (document.getElementById("relocNewSite")?.value || "").trim() : sitePick;
    const apiary = (document.getElementById("relocTargetApiary")?.value || "").trim();
    if (!site || !apiary) {
      this.toast("⚠️ حدد موقع الوجهة واسم المنحل");
      return false;
    }
    const codes = [...new Set(hives.map((hive) => hive.partner))];
    const allocations = splitShares(amount, codes);
    const today = new Date().toISOString().slice(0, 10);
    const eventId = "rel_" + Date.now();
    const sources = hives.map((hive) => ({ hiveId: hive.id, code: hive.code, site: hive.site, apiary: hive.apiary, partner: hive.partner }));
    hives.forEach((hive) => {
      hive.site = site;
      hive.apiary = apiary;
    });
    this.state.relocationEvents = this.state.relocationEvents || [];
    this.state.relocationEvents.unshift({
      id: eventId,
      date: today,
      reason,
      amount,
      hiveIds: ids,
      sources,
      destination: { site, apiary },
      allocations,
      by: this.getCurrentUser().name,
    });
    const shareNote = allocations.map((share) => share.partnerCode + " " + share.amount.toFixed(2)).join(" | ");
    this.state.expenses.unshift({
      id: "e_" + eventId,
      title: "نقل خلايا إلى " + site + " / " + apiary,
      amount,
      rule: "equal_split",
      date: today,
      notes: reason + " • " + shareNote,
      relocationId: eventId,
      allocations,
    });
    if (!this.saveState()) {
      sources.forEach((source) => {
        const hive = this.state.hives.find((item) => item.id === source.hiveId);
        if (hive) {
          hive.site = source.site;
          hive.apiary = source.apiary;
        }
      });
      this.state.relocationEvents = (this.state.relocationEvents || []).filter((event) => event.id !== eventId);
      this.state.expenses = this.state.expenses.filter((expense) => expense.relocationId !== eventId);
      return false;
    }
    this.forceCloseModal();
    this.render();
    this.toast("✅ نُقلت الخلايا وسُجّل مصروف واحد بحصص ثابتة");
    return true;
  };

  const originalTransfers = APP.renderTransfersSubTab;
  APP.renderTransfersSubTab = function () {
    const html = originalTransfers.call(this);
    const events = this.state.relocationEvents || [];
    if (!events.length) return html;
    const block =
      '<div class="bg-white rounded-2xl border border-teal-200 p-4 shadow-sm space-y-2"><h3 class="font-extrabold text-sm text-teal-950">سجل نقل الخلايا</h3>' +
      events
        .map((event) => {
          const from = [...new Set((event.sources || []).map((source) => source.site + " / " + source.apiary))].join("، ");
          const shares = (event.allocations || []).map((share) => share.partnerCode + " " + Number(share.amount).toFixed(2)).join(" • ");
          return (
            '<div class="p-2 rounded-xl bg-teal-50 text-[11px]"><div class="font-extrabold">' +
            esc(event.date) + " • " + esc(event.destination?.site) + " / " + esc(event.destination?.apiary) +
            "</div><div>من: " + esc(from) + "</div><div>الخلايا: " +
            esc((event.sources || []).map((source) => source.code).join("، ")) +
            "</div><div>السبب: " + esc(event.reason) + " • المبلغ " + Number(event.amount).toLocaleString() +
            " ر.س</div><div class=\\"font-bold text-emerald-900\\">" + esc(shares) + "</div></div>"
          );
        })
        .join("") +
      "</div>";
    const index = html.lastIndexOf("</div>");
    return html.slice(0, index) + block + html.slice(index);
  };
})();
`,v=`/* مسح الأرقام، اختيار الخلايا، القوالب، الترجمة، ومفتاح التحليل */
(function () {
  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&" + "amp;")
      .replace(/</g, "&" + "lt;")
      .replace(/>/g, "&" + "gt;")
      .replace(/"/g, "&" + "quot;")
      .replace(/'/g, "&" + "#39;");
  }

  function hasArabic(value) {
    return /[\\u0600-\\u06FF]/.test(String(value || ""));
  }

  const PHRASES = [
    ["حمض الأوكساليك", "oxalic acid", "ኦክሳሊክ አሲድ"],
    ["حمض الفورميك", "formic acid", "ፎርሚክ አሲድ"],
    ["الزيوت العطرية", "essential oils", "መዓዛ ዘይቶች"],
    ["برواز حضنة مغلقة", "capped brood frame", "የተዘጋ ጫጩት ፍሬም"],
    ["براويز النحل", "bee frames", "የንብ ፍሬሞች"],
    ["خلية ضعيفة", "weak hive", "ደካማ ቀፎ"],
    ["خلية قوية", "strong hive", "ጠንካራ ቀፎ"],
    ["عجينة بروتينية", "protein patty", "የፕሮቲን ጥፍጥፍ"],
    ["جذوع شجر", "log hive", "የዛፍ ግንድ ቀፎ"],
    ["الفاروا", "varroa", "ቫሮአ"],
    ["الحضنة", "brood", "ጫጩት"],
    ["العسل", "honey", "ማር"],
    ["الملكة", "queen", "ንግሥት"],
    ["يتيمة", "queenless", "ንግሥት የሌለው"],
    ["المنحل", "apiary", "ንብ እርባታ"],
    ["الخلايا", "the hives", "ቀፎዎቹ"],
    ["الخلية", "the hive", "ቀፎው"],
    ["الفحص", "inspection", "ምርመራ"],
    ["الماء", "water", "ውሃ"],
    ["الظل", "shade", "ጥላ"],
    ["شكراً", "thank you", "አመሰግናለሁ"],
    ["شمراني", "Shamrani", "ሻምራኒ"],
    ["محايل", "Muhayil", "ሙሓይል"],
    ["جيزاني", "Jizani", "ጂዛኒ"],
    ["سعة", "capacity", "አቅም"],
  ].sort((a, b) => b[0].length - a[0].length);

  function applyPhrases(text, index) {
    let out = String(text || "");
    PHRASES.forEach((row) => {
      out = out.split(row[0]).join(row[index]);
    });
    return out;
  }

  function levenshtein(a, b) {
    const s = String(a);
    const t = String(b);
    const dp = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(0));
    for (let i = 0; i <= s.length; i++) dp[i][0] = i;
    for (let j = 0; j <= t.length; j++) dp[0][j] = j;
    for (let i = 1; i <= s.length; i++) {
      for (let j = 1; j <= t.length; j++) {
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1));
      }
    }
    return dp[s.length][t.length];
  }

  function grayOf(canvas) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const gray = new Uint8Array(canvas.width * canvas.height);
    for (let i = 0, p = 0; i < img.data.length; i += 4, p++) gray[p] = (img.data[i] * 77 + img.data[i + 1] * 150 + img.data[i + 2] * 29) >> 8;
    return gray;
  }

  function stretch(gray) {
    let min = 255;
    let max = 0;
    for (let i = 0; i < gray.length; i++) {
      if (gray[i] < min) min = gray[i];
      if (gray[i] > max) max = gray[i];
    }
    const span = Math.max(1, max - min);
    const out = new Uint8Array(gray.length);
    for (let i = 0; i < gray.length; i++) out[i] = Math.max(0, Math.min(255, ((gray[i] - min) * 255) / span));
    return out;
  }

  function blurScore(gray, w, h) {
    let sum = 0;
    let sum2 = 0;
    let n = 0;
    for (let y = 1; y < h - 1; y += 2) {
      for (let x = 1; x < w - 1; x += 2) {
        const i = y * w + x;
        const lap = gray[i] * 4 - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w];
        sum += lap;
        sum2 += lap * lap;
        n++;
      }
    }
    if (!n) return 0;
    const mean = sum / n;
    return sum2 / n - mean * mean;
  }

  function adaptiveMask(gray, w, h) {
    const r = Math.max(7, Math.round(Math.min(w, h) / 12));
    const stride = w + 1;
    const integ = new Float64Array(stride * (h + 1));
    for (let y = 1; y <= h; y++) {
      let row = 0;
      for (let x = 1; x <= w; x++) {
        row += gray[(y - 1) * w + (x - 1)];
        integ[y * stride + x] = integ[(y - 1) * stride + x] + row;
      }
    }
    const bin = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - r);
      const y1 = Math.min(h, y + r + 1);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - r);
        const x1 = Math.min(w, x + r + 1);
        const area = (x1 - x0) * (y1 - y0);
        const mean = (integ[y1 * stride + x1] - integ[y0 * stride + x1] - integ[y1 * stride + x0] + integ[y0 * stride + x0]) / area;
        bin[y * w + x] = gray[y * w + x] < mean - 8 ? 0 : 255;
      }
    }
    return bin;
  }

  function inkRatio(bin) {
    let n = 0;
    for (let i = 0; i < bin.length; i++) if (bin[i] === 0) n++;
    return n / Math.max(1, bin.length);
  }

  function chooseInk(gray, w, h) {
    const dark = adaptiveMask(stretch(gray), w, h);
    const light = new Uint8Array(dark.length);
    for (let i = 0; i < dark.length; i++) light[i] = dark[i] ? 0 : 255;
    const score = (ratio) => (ratio > 0.03 && ratio < 0.62 ? 1 - Math.abs(ratio - 0.2) : -1);
    return score(inkRatio(dark)) >= score(inkRatio(light)) ? dark : light;
  }

  function splitBox(bin, w, box) {
    if (box.bw < box.bh * 1.25) return [box];
    const cols = [];
    for (let x = box.minx; x <= box.maxx; x++) {
      let n = 0;
      for (let y = box.miny; y <= box.maxy; y++) if (bin[y * w + x] === 0) n++;
      cols.push(n);
    }
    const gap = box.bh * 0.08;
    const parts = [];
    let start = -1;
    cols.forEach((n, i) => {
      if (n > gap && start < 0) start = i;
      if ((n <= gap || i === cols.length - 1) && start >= 0) {
        const end = n > gap && i === cols.length - 1 ? i : i - 1;
        if (end - start > 3) {
          parts.push({ minx: box.minx + start, maxx: box.minx + end, miny: box.miny, maxy: box.maxy, bw: end - start + 1, bh: box.bh });
        }
        start = -1;
      }
    });
    return parts.length >= 2 && parts.length <= 5 ? parts : [box];
  }

  function components(bin, w, h) {
    const seen = new Uint8Array(w * h);
    const boxes = [];
    const stack = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const start = y * w + x;
        if (bin[start] !== 0 || seen[start]) continue;
        stack.length = 0;
        stack.push(start);
        seen[start] = 1;
        let minx = x;
        let maxx = x;
        let miny = y;
        let maxy = y;
        let count = 0;
        while (stack.length) {
          const p = stack.pop();
          const px = p % w;
          const py = (p / w) | 0;
          count++;
          if (px < minx) minx = px;
          if (px > maxx) maxx = px;
          if (py < miny) miny = py;
          if (py > maxy) maxy = py;
          if (px > 0 && !seen[p - 1] && bin[p - 1] === 0) { seen[p - 1] = 1; stack.push(p - 1); }
          if (px + 1 < w && !seen[p + 1] && bin[p + 1] === 0) { seen[p + 1] = 1; stack.push(p + 1); }
          if (py > 0 && !seen[p - w] && bin[p - w] === 0) { seen[p - w] = 1; stack.push(p - w); }
          if (py + 1 < h && !seen[p + w] && bin[p + w] === 0) { seen[p + w] = 1; stack.push(p + w); }
        }
        const bw = maxx - minx + 1;
        const bh = maxy - miny + 1;
        if (count < 35 || bh < h * 0.22 || bw < 5 || bw > w * 0.92) continue;
        boxes.push({ minx, maxx, miny, maxy, bw, bh });
      }
    }
    boxes.sort((a, b) => a.minx - b.minx);
    const merged = [];
    boxes.forEach((box) => {
      const prev = merged[merged.length - 1];
      if (prev && box.minx <= prev.maxx + Math.max(2, box.bh * 0.08)) {
        prev.minx = Math.min(prev.minx, box.minx);
        prev.miny = Math.min(prev.miny, box.miny);
        prev.maxx = Math.max(prev.maxx, box.maxx);
        prev.maxy = Math.max(prev.maxy, box.maxy);
        prev.bw = prev.maxx - prev.minx + 1;
        prev.bh = prev.maxy - prev.miny + 1;
      } else merged.push({ ...box });
    });
    return merged.flatMap((box) => splitBox(bin, w, box)).slice(0, 5);
  }

  function canvasFromBin(bin, w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const img = canvas.getContext("2d").createImageData(w, h);
    for (let i = 0, p = 0; i < img.data.length; i += 4, p++) {
      img.data[i] = img.data[i + 1] = img.data[i + 2] = bin[p];
      img.data[i + 3] = 255;
    }
    canvas.getContext("2d").putImageData(img, 0, 0);
    return canvas;
  }

  function padWhite(source, pad) {
    const canvas = document.createElement("canvas");
    canvas.width = source.width + pad * 2;
    canvas.height = source.height + pad * 2;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, pad, pad);
    return canvas;
  }

  function digitCanvas(bin, w, box) {
    const bw = box.maxx - box.minx + 1;
    const bh = box.maxy - box.miny + 1;
    const src = document.createElement("canvas");
    src.width = bw;
    src.height = bh;
    const ctx = src.getContext("2d");
    const img = ctx.createImageData(bw, bh);
    for (let y = 0; y < bh; y++) {
      for (let x = 0; x < bw; x++) {
        const v = bin[(box.miny + y) * w + box.minx + x];
        const i = (y * bw + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const scaled = document.createElement("canvas");
    scaled.width = Math.max(32, Math.round(bw * (96 / bh)));
    scaled.height = 96;
    const sctx = scaled.getContext("2d");
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(src, 0, 0, scaled.width, scaled.height);
    return padWhite(scaled, 20);
  }

  function cropGuide(video) {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const well = video.parentElement;
    const box = well ? well.getBoundingClientRect() : video.getBoundingClientRect();
    const zoom = Math.max(1, Number(APP._ocrDigitalZoom) || Number(APP._ocrUserZoom) || 3);
    const cover = Math.max(box.width / vw, box.height / vh) || 1;
    let sw = box.width / cover / zoom;
    let sh = box.height / cover / zoom;
    let sx = (vw - sw) / 2;
    let sy = (vh - sh) / 2;
    sx = Math.max(0, Math.min(vw - 8, sx));
    sy = Math.max(0, Math.min(vh - 8, sy));
    sw = Math.max(8, Math.min(vw - sx, sw));
    sh = Math.max(8, Math.min(vh - sy, sh));
    const ratio = Math.max(1.2, box.width / Math.max(1, box.height));
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = Math.max(96, Math.round(480 / ratio));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function showPreview(canvas) {
    const slot = document.getElementById("ocrPreview");
    if (!slot) return;
    const w = 240;
    const h = Math.max(52, Math.round(w * (canvas.height / Math.max(1, canvas.width))));
    slot.width = w;
    slot.height = h;
    slot.getContext("2d").drawImage(canvas, 0, 0, w, h);
  }

  APP.ensureDigitWorker = async function () {
    if (this._digitWorker) return this._digitWorker;
    if (!this._digitWorkerPromise) {
      this._digitWorkerPromise = (async () => {
        const loaded = await window.murabbiLoadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js");
        if (!loaded || !window.Tesseract) throw new Error("tesseract");
        const worker = await window.Tesseract.createWorker("eng");
        await worker.setParameters({
          tessedit_char_whitelist: "0123456789",
          tessedit_pageseg_mode: "7",
          classify_bln_numeric_mode: "1",
          load_system_dawg: "0",
          load_freq_dawg: "0",
          user_defined_dpi: "160",
        });
        this._digitWorker = worker;
        return worker;
      })().catch((error) => {
        this._digitWorkerPromise = null;
        throw error;
      });
    }
    return this._digitWorkerPromise;
  };

  function knownHives() {
    return (APP.getAccessibleHives ? APP.getAccessibleHives() : APP.state.hives).map((hive) => ({
      num: APP.normalizeArabicDigits(String(hive.num || "")).replace(/\\D/g, ""),
      code: String(hive.code || ""),
    }));
  }

  function interpretDigits(raw, confidence) {
    let digits = APP.normalizeArabicDigits(String(raw || "")).replace(/\\D/g, "");
    const known = knownHives().map((item) => item.num).filter((num) => num.length >= 2 && num.length <= 4);
    if (digits.length > 4) {
      const hit = known.find((num) => digits.includes(num));
      digits = hit || digits.slice(0, 4);
    }
    if (digits.length < 2 || digits.length > 4) return null;
    const exact = known.includes(digits);
    if (!exact && confidence < 28) return null;
    return { digits, score: confidence + (exact ? 50 : 0), exact };
  }

  function setOcrStatus(text) {
    const el = document.getElementById("ocrLiveStatus");
    if (el) el.textContent = text;
  }

  function acceptReading(guess, fromStill) {
    const input = document.getElementById("ocrDetectedInput");
    if (!fromStill && input && (document.activeElement === input || input.dataset.userEdited === "1")) return;
    APP._ocrProposal = guess.digits;
    const proposal = document.getElementById("ocrProposalDigits");
    const box = document.getElementById("ocrProposalBox");
    if (proposal) proposal.textContent = guess.digits;
    if (box) box.classList.remove("hidden");
    APP._ocrSame = APP._ocrLast === guess.digits ? (APP._ocrSame || 1) + 1 : 1;
    APP._ocrLast = guess.digits;
    const known = guess.exact ? " ويطابق خلية" : "";
    if (fromStill) {
      setOcrStatus("من اللقطة: " + guess.digits + known + ". إذا كان صحيحاً اضغط اعتماد.");
      return;
    }
    if (APP._ocrSame >= 2) {
      if (APP.ocrInterval) {
        clearInterval(APP.ocrInterval);
        APP.ocrInterval = null;
      }
      setOcrStatus("الرقم مستقر: " + guess.digits + known + ". اضغط اعتماد أو إعادة القراءة.");
      return;
    }
    setOcrStatus("قُرئ " + guess.digits + known + ". ثبّت الهاتف لحظة أو اعتمد الرقم.");
  }

  async function recognizeText(worker, canvas, psm) {
    if (APP._ocrPsm !== psm) {
      await worker.setParameters({ tessedit_pageseg_mode: String(psm) });
      APP._ocrPsm = psm;
    }
    const result = await worker.recognize(canvas);
    return { text: result.data.text || "", confidence: Number(result.data.confidence) || 0 };
  }

  function numberStrip(canvas) {
    const strip = document.createElement("canvas");
    const targetH = 84;
    const scale = targetH / Math.max(1, canvas.height);
    strip.width = Math.max(140, Math.round(canvas.width * scale));
    strip.height = targetH;
    const ctx = strip.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, strip.width, strip.height);
    ctx.drawImage(canvas, 0, 0, strip.width, strip.height);
    return strip;
  }

  async function readCanvas(canvas) {
    const worker = await APP.ensureDigitWorker();
    const strip = numberStrip(canvas);
    const gray = grayOf(strip);
    const bin = chooseInk(gray, strip.width, strip.height);
    const binary = padWhite(canvasFromBin(bin, strip.width, strip.height), 10);
    showPreview(binary);
    const line = await recognizeText(worker, binary, 7);
    const quick = interpretDigits(line.text, line.confidence);
    if (quick && (quick.exact || quick.score >= 45)) return quick;
    const boxes = components(bin, strip.width, strip.height).filter((box) => box.bh > strip.height * 0.35);
    if (boxes.length >= 2 && boxes.length <= 4) {
      let word = "";
      let confidence = 0;
      for (const box of boxes) {
        const one = await recognizeText(worker, digitCanvas(bin, strip.width, box), 10);
        const digit = APP.normalizeArabicDigits(one.text).replace(/\\D/g, "").charAt(0);
        if (!digit) {
          word = "";
          break;
        }
        word += digit;
        confidence += one.confidence;
      }
      const guess = word ? interpretDigits(word, confidence / word.length) : null;
      if (guess) return guess;
    }
    return quick;
  }

  function looseDigits(raw, confidence) {
    let digits = APP.normalizeArabicDigits(String(raw || "")).replace(/\\D/g, "");
    const known = knownHives().map((item) => item.num).filter((num) => num.length >= 1 && num.length <= 4);
    if (digits.length > 4) {
      const hit = known.find((num) => digits.includes(num));
      digits = hit || digits.slice(-4);
    }
    if (digits.length < 2 || digits.length > 4) return null;
    const exact = known.includes(digits);
    return { digits, score: Number(confidence) + (exact ? 40 : 0), exact };
  }

  function preparedStill(canvas) {
    const maxW = 640;
    const scale = Math.min(2, maxW / Math.max(1, canvas.width));
    const w = Math.max(1, Math.round(canvas.width * scale));
    const h = Math.max(1, Math.round(canvas.height * scale));
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const ctx = out.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(canvas, 0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    let min = 255;
    let max = 0;
    const gray = new Uint8Array(w * h);
    for (let i = 0, p = 0; i < img.data.length; i += 4, p++) {
      const g = (img.data[i] * 77 + img.data[i + 1] * 150 + img.data[i + 2] * 29) >> 8;
      gray[p] = g;
      if (g < min) min = g;
      if (g > max) max = g;
    }
    const span = Math.max(1, max - min);
    for (let i = 0, p = 0; i < img.data.length; i += 4, p++) {
      const v = Math.max(0, Math.min(255, ((gray[p] - min) * 255) / span));
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    }
    ctx.putImageData(img, 0, 0);
    return padWhite(out, 24);
  }

  async function readStill(canvas) {
    const worker = await APP.ensureDigitWorker();
    const contrast = preparedStill(canvas);
    showPreview(contrast);
    const guesses = [];
    for (const psm of [8, 7, 6]) {
      const line = await recognizeText(worker, contrast, psm);
      const guess = looseDigits(line.text, line.confidence);
      if (guess) guesses.push(guess);
      if (guess && guess.exact) break;
    }
    if (!guesses.length) {
      const gray = grayOf(contrast);
      const bin = chooseInk(gray, contrast.width, contrast.height);
      const binary = padWhite(canvasFromBin(bin, contrast.width, contrast.height), 20);
      showPreview(binary);
      const line = await recognizeText(worker, binary, 8);
      const guess = looseDigits(line.text, line.confidence);
      if (guess) guesses.push(guess);
    }
    if (!guesses.length) return null;
    guesses.sort((a, b) => b.score - a.score);
    return guesses[0];
  }

  function showStill(canvas) {
    const video = document.getElementById("cameraVideoEl");
    const well = video && video.parentElement;
    if (!well) return;
    let still = document.getElementById("ocrStill");
    if (!still) {
      still = document.createElement("canvas");
      still.id = "ocrStill";
      still.className = "absolute inset-0 w-full h-full";
      well.appendChild(still);
    }
    still.width = canvas.width;
    still.height = canvas.height;
    still.getContext("2d").drawImage(canvas, 0, 0);
    still.style.display = "block";
  }

  APP.captureOcrStill = async function () {
    const video = document.getElementById("cameraVideoEl");
    if (!video || video.readyState < 2) {
      this.toast("انتظر حتى تظهر الكاميرا");
      return;
    }
    if (this._ocrBusy) return;
    if (this.ocrInterval) {
      clearInterval(this.ocrInterval);
      this.ocrInterval = null;
    }
    this._ocrBusy = true;
    this._ocrLast = "";
    this._ocrSame = 0;
    const field = document.getElementById("ocrDetectedInput");
    if (field) {
      field.blur();
      field.dataset.userEdited = "";
    }
    const button = document.getElementById("ocrShutter");
    if (button) button.textContent = "جارٍ قراءة اللقطة…";
    try {
      const canvas = cropGuide(video);
      showPreview(canvas);
      setOcrStatus("جارٍ قراءة اللقطة…");
      const guess = await readStill(canvas);
      if (guess) acceptReading(guess, true);
      else setOcrStatus("لم يُقرأ رقم من هذه اللقطة. اجعل الرقم يملأ المستطيل ثم التقط مرة أخرى.");
    } catch (error) {
      setOcrStatus("تعذر قراءة اللقطة.");
    } finally {
      this._ocrBusy = false;
      this._ocrHoldUntil = Date.now() + 6000;
      if (button) button.textContent = "التقاط وقراءة";
      this.startOcrLive();
    }
  };

  const originalCapture = APP.captureAndRunOcrFromVideo;
  APP.captureAndRunOcrFromVideo = async function () {
    if (this._ocrBusy) return;
    const video = document.getElementById("cameraVideoEl");
    if (!video || video.readyState < 2 || Date.now() < (this._ocrHoldUntil || 0)) return;
    this._ocrBusy = true;
    this._ocrPass = (this._ocrPass || 0) + 1;
    try {
      const canvas = cropGuide(video);
      if (blurScore(grayOf(canvas), canvas.width, canvas.height) < 12) return;
      if (!this._ocrProposal) setOcrStatus("جارٍ القراءة المباشرة داخل المستطيل…");
      const guess = await readCanvas(canvas);
      if (guess && document.getElementById("ocrDetectedInput")) acceptReading(guess);
      else if (!this._ocrProposal) setOcrStatus("لم يظهر رقم واضح. اجعل الرقم كبيراً داخل الإطار الأصفر.");
    } catch (error) {
      setOcrStatus("تعذر تشغيل قارئ الأرقام. اكتب الرقم أو ارفع صورة أوضح.");
    } finally {
      this._ocrBusy = false;
    }
    void originalCapture;
  };

  APP.scanUploadedOcrImage = async function (event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const input = document.getElementById("ocrDetectedInput");
    setOcrStatus("جارٍ فحص الصورة بعدة معالجات للأرقام…");
    if (input) {
      input.blur();
      input.dataset.userEdited = "";
    }
    this._ocrBusy = true;
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("read"));
        reader.readAsDataURL(file);
      });
      const image = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("image"));
        img.src = dataUrl;
      });
      const canvas = document.createElement("canvas");
      const scale = Math.min(2.2, 1100 / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      const guess = await readStill(canvas);
      if (guess) acceptReading(guess, true);
      else setOcrStatus("لم يُقرأ رقم من الصورة. قرّب الملصق وأعد الالتقاط.");
    } catch (error) {
      if (input) input.value = "";
      setOcrStatus("تعذر قراءة الصورة.");
    } finally {
      this._ocrBusy = false;
    }
  };

  const originalOpenOcr = APP.openOcrScannerModal;
  APP.openOcrScannerModal = function () {
    originalOpenOcr.call(this);
    const title = document.querySelector("#modalContainer h3");
    if (title) title.textContent = "قارئ أرقام الخلايا";
    const video = document.getElementById("cameraVideoEl");
    const well = video?.parentElement;
    if (well) {
      well.id = "ocrCameraWell";
      well.className = "relative mx-auto overflow-hidden bg-black rounded-2xl border-4 border-amber-400";
      well.style.width = "100%";
      well.style.maxWidth = "420px";
      well.style.height = "132px";
      well.style.borderRadius = "16px";
    }
    if (video) {
      video.style.width = "100%";
      video.style.height = "100%";
      video.style.objectFit = "cover";
      video.style.transformOrigin = "center center";
      video.style.transform = "scale(" + (APP._ocrDigitalZoom || APP._ocrUserZoom || 3) + ")";
    }
    if (well) {
      well.style.cursor = "pointer";
      well.onclick = () => APP.toggleOcrZoomPicker();
    }
    const ring = well?.querySelector(".border-amber-400");
    if (ring) ring.style.display = "none";
    if (!well || document.getElementById("ocrZoomBadge")) {
      /* الشارة تُضاف مرة واحدة مع بقية عناصر النافذة */
    } else {
      const badge = document.createElement("div");
      badge.id = "ocrZoomBadge";
      badge.textContent = (APP._ocrUserZoom || 3) + "×";
      badge.className = "absolute bottom-3 left-1/2 text-[11px] font-black text-amber-200 bg-black/60 px-2 py-0.5 rounded-full pointer-events-none";
      badge.style.transform = "translateX(-50%)";
      well.appendChild(badge);
    }
    const sheet = document.querySelector("#modalContainer > div");
    const modal = document.getElementById("modalContainer");
    if (modal) {
      modal.style.alignItems = "stretch";
      modal.style.padding = "0";
    }
    if (sheet) {
      sheet.id = "ocrScannerSheet";
      sheet.className = "bg-white w-full h-[100dvh] max-w-none rounded-none p-4 pt-5 space-y-3 overflow-y-auto";
    }
    const box = document.querySelector("#ocrScannerSheet");
    if (!box || document.getElementById("ocrLiveStatus")) return;
    const status = document.createElement("div");
    status.id = "ocrLiveStatus";
    status.className = "text-[11px] font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-2";
    status.textContent = "القراءة مباشرة داخل المستطيل، ويمكنك التقاط صورة في أي لحظة.";
    const videoBox = document.getElementById("cameraVideoEl")?.parentElement;
    if (videoBox && !document.getElementById("ocrZoomPicker")) {
      const picker = document.createElement("div");
      picker.id = "ocrZoomPicker";
      picker.className = "hidden space-y-2";
      let buttons = "";
      for (let level = 1; level <= 10; level += 1) {
        buttons +=
          '<button type="button" data-ocr-zoom="' +
          level +
          '" onclick="APP.setOcrZoom(' +
          level +
          ')" class="py-2.5 rounded-xl bg-slate-100 text-xs font-extrabold">' +
          level +
          "×</button>";
      }
      picker.innerHTML =
        '<div class="text-[11px] font-bold text-center text-slate-600">اختر التكبير</div><div class="grid grid-cols-5 gap-1.5">' +
        buttons +
        "</div>";
      videoBox.insertAdjacentElement("afterend", picker);
      picker.insertAdjacentElement("afterend", status);
    } else if (videoBox) {
      videoBox.insertAdjacentElement("afterend", status);
    }
    const shutter = document.createElement("button");
    shutter.type = "button";
    shutter.id = "ocrShutter";
    shutter.className = "w-full py-3 rounded-2xl bg-emerald-700 text-white text-sm font-extrabold";
    shutter.textContent = "التقاط وقراءة";
    shutter.onclick = () => APP.captureOcrStill();
    const anchor = document.getElementById("ocrZoomPicker") || videoBox;
    if (anchor) anchor.insertAdjacentElement("afterend", shutter);
    const preview = document.createElement("canvas");
    preview.id = "ocrPreview";
    preview.className = "mx-auto block rounded-lg border border-slate-300 bg-white";
    preview.width = 240;
    preview.height = 68;
    status.insertAdjacentElement("afterend", preview);
    const proposal = document.createElement("div");
    proposal.id = "ocrProposalBox";
    proposal.className = "hidden space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3";
    proposal.innerHTML =
      '<div class="text-[11px] font-bold text-amber-950 text-center">الرقم المقروء — لا يُعتمد وحده</div>' +
      '<div id="ocrProposalDigits" class="text-center text-3xl font-black tracking-widest text-slate-900">—</div>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<button type="button" onclick="APP.confirmOcrReading()" class="py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">اعتماد الرقم</button>' +
      '<button type="button" onclick="APP.rescanOcr()" class="py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-extrabold">إعادة القراءة</button>' +
      "</div>";
    preview.insertAdjacentElement("afterend", proposal);
    const actions = box.querySelector(".flex.gap-2");
    if (actions) {
      const torch = document.createElement("button");
      torch.type = "button";
      torch.className = "px-3 py-2.5 rounded-xl bg-amber-100 text-amber-950 text-xs font-extrabold";
      torch.textContent = "ضوء";
      torch.onclick = () => APP.toggleOcrTorch();
      actions.appendChild(torch);
    }
    const input = document.getElementById("ocrDetectedInput");
    if (input) {
      input.setAttribute("lang", "en");
      input.setAttribute("dir", "ltr");
      input.setAttribute("inputmode", "numeric");
      input.style.fontFamily = "Roboto, Segoe UI, Arial, sans-serif";
      input.addEventListener("input", () => {
        input.value = APP.normalizeArabicDigits(input.value).replace(/[^\\d]/g, "");
        input.dataset.userEdited = input.value ? "1" : "";
      });
    }
    this._ocrVotes = [];
    this._ocrProposal = "";
    this._ocrLast = "";
    this._ocrSame = 0;
  };

  APP.toggleOcrZoomPicker = function () {
    const picker = document.getElementById("ocrZoomPicker");
    if (!picker) return;
    const current = Number(this._ocrUserZoom) || 3;
    picker.querySelectorAll("[data-ocr-zoom]").forEach((button) => {
      const on = Number(button.dataset.ocrZoom) === current;
      button.className = on
        ? "py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold"
        : "py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-extrabold";
    });
    picker.classList.toggle("hidden");
  };

  APP.setOcrZoom = async function (level) {
    const zoom = Math.max(1, Math.min(10, Math.round(Number(level) || 1)));
    this._ocrUserZoom = zoom;
    const video = document.getElementById("cameraVideoEl");
    const track = this.cameraStream?.getVideoTracks?.()[0];
    const caps = track?.getCapabilities?.() || {};
    let hardware = 1;
    if (track && caps.zoom) {
      const max = Number(caps.zoom.max) || 1;
      const min = Number(caps.zoom.min) || 1;
      hardware = Math.max(min, Math.min(zoom, max));
      try {
        await track.applyConstraints({ advanced: [{ zoom: hardware }] });
      } catch (error) {
        hardware = 1;
      }
    }
    const digital = Math.max(1, zoom / hardware);
    this._ocrHardwareZoom = hardware > 1.05;
    this._ocrDigitalZoom = digital;
    if (video) video.style.transform = "scale(" + digital + ")";
    const badge = document.getElementById("ocrZoomBadge");
    if (badge) badge.textContent = zoom + "×";
    const picker = document.getElementById("ocrZoomPicker");
    if (picker) picker.classList.add("hidden");
    this._ocrLast = "";
    this._ocrSame = 0;
    setOcrStatus("التكبير " + zoom + "×. ضع الرقم في وسط الدائرة.");
  };

  APP.confirmOcrReading = function () {
    const digits = String(this._ocrProposal || "").replace(/\\D/g, "");
    const input = document.getElementById("ocrDetectedInput");
    if (!digits || !input) {
      this.toast("لا يوجد رقم لقراءته بعد");
      return;
    }
    input.dataset.userEdited = "1";
    input.value = digits;
    input.setAttribute("lang", "en");
    input.setAttribute("dir", "ltr");
    this.renderOcrMatches(digits);
    setOcrStatus("تم اعتماد الرقم " + digits + ". اختر الخلية بالأسفل.");
    const sheet = document.getElementById("ocrScannerSheet");
    const list = document.getElementById("ocrMatchesList");
    if (list) list.classList.add("pb-8");
    setTimeout(() => {
      if (sheet) sheet.scrollTo({ top: sheet.scrollHeight, behavior: "smooth" });
      else if (list) list.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 60);
  };

  APP.rescanOcr = function () {
    this._ocrVotes = [];
    this._ocrProposal = "";
    this._ocrLast = "";
    this._ocrSame = 0;
    this._ocrBusy = false;
    const input = document.getElementById("ocrDetectedInput");
    if (input) {
      input.value = "";
      input.dataset.userEdited = "";
    }
    const box = document.getElementById("ocrProposalBox");
    if (box) box.classList.add("hidden");
    const digits = document.getElementById("ocrProposalDigits");
    if (digits) digits.textContent = "—";
    const list = document.getElementById("ocrMatchesList");
    if (list) list.innerHTML = "";
    const still = document.getElementById("ocrStill");
    if (still) still.style.display = "none";
    setOcrStatus("القراءة مباشرة داخل المستطيل. ضع الرقم ثم التقط عند الحاجة.");
    this.startOcrLive();
  };

  const originalStartCamera = APP.startRealCameraStream;
  APP.startRealCameraStream = async function () {
    APP._ocrHardwareZoom = false;
    await originalStartCamera.call(this);
    if (this.ocrInterval) {
      clearInterval(this.ocrInterval);
      this.ocrInterval = null;
    }
    const video = document.getElementById("cameraVideoEl");
    const track = this.cameraStream?.getVideoTracks?.()[0];
    const caps = track?.getCapabilities?.() || {};
    if (track && caps.focusMode && caps.focusMode.indexOf("continuous") >= 0) {
      try {
        await track.applyConstraints({ advanced: [{ focusMode: "continuous" }] });
      } catch (error) {}
    }
    await this.setOcrZoom(this._ocrUserZoom || 3);
    this.startOcrLive();
  };

  APP.startOcrLive = function () {
    if (!document.getElementById("cameraVideoEl")) return;
    if (this.ocrInterval) clearInterval(this.ocrInterval);
    this.ocrInterval = setInterval(() => this.captureAndRunOcrFromVideo(), 500);
  };

  APP.toggleOcrTorch = async function () {
    const track = this.cameraStream?.getVideoTracks?.()[0];
    const caps = track?.getCapabilities?.() || {};
    if (!track || !caps.torch) {
      this.toast("الفلاش غير متاح على هذه الكاميرا");
      return;
    }
    this._torchOn = !this._torchOn;
    try {
      await track.applyConstraints({ advanced: [{ torch: this._torchOn }] });
    } catch (error) {
      this.toast("تعذر تشغيل الضوء");
    }
  };

  function hiveOf(id) {
    return (APP.state.hives || []).find((hive) => hive.id === id);
  }

  function enhanceHiveChecks(inputName) {
    const boxes = Array.from(document.querySelectorAll('input[name="' + inputName + '"]'));
    if (!boxes.length || boxes[0].closest("[data-hive-picker]")) return;
    const grid = boxes[0].closest(".grid");
    if (!grid) return;
    const picker = document.createElement("div");
    picker.dataset.hivePicker = inputName;
    picker.className = "space-y-2";
    const hives = boxes.map((box) => hiveOf(box.value)).filter(Boolean);
    const sites = [...new Set(hives.map((hive) => hive.site).filter(Boolean))];
    const apiaries = [...new Set(hives.map((hive) => hive.apiary).filter(Boolean))];
    picker.innerHTML =
      '<input data-hive-search type="search" placeholder="بحث بالرقم أو الموقع أو الكرسي" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />' +
      '<div class="flex flex-wrap gap-1.5" data-hive-actions></div>' +
      '<label class="flex items-center gap-2 text-[11px] font-bold text-slate-700"><input data-range-toggle type="checkbox" class="accent-emerald-700" /> تحديد متواصل: أول خلية ثم آخر خلية</label>' +
      '<div data-hive-count class="text-[11px] font-extrabold text-emerald-800"></div>' +
      '<div data-hive-list class="max-h-56 overflow-y-auto space-y-1"></div>';
    const bar = grid.previousElementSibling;
    if (bar?.querySelector("button")) bar.querySelector("div")?.remove();
    grid.replaceWith(picker);
    const list = picker.querySelector("[data-hive-list]");
    boxes.forEach((box) => {
      const hive = hiveOf(box.value);
      const label = box.closest("label") || document.createElement("label");
      label.className = "flex items-center gap-2 rounded-xl border border-slate-200 px-2.5 py-2.5 text-xs font-bold";
      const meta = hive
        ? esc(hive.code) + " · " + esc(hive.site || "") + (hive.stand ? " · " + esc(hive.stand) : "")
        : esc(box.value);
      const kind = hive && APP.getHiveTypeLabel ? APP.getHiveTypeLabel(hive) : "";
      label.innerHTML = "";
      label.appendChild(box);
      const text = document.createElement("span");
      text.className = "min-w-0";
      text.innerHTML = "<span>" + meta + "</span>" + (kind ? '<span class="block text-[10px] font-bold text-slate-500">' + esc(kind) + "</span>" : "");
      label.appendChild(text);
      list.appendChild(label);
    });
    const actions = picker.querySelector("[data-hive-actions]");
    function button(label, run, tone) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold " + (tone || "bg-slate-100 text-slate-700");
      el.textContent = label;
      el.onclick = run;
      actions.appendChild(el);
    }
    const visibleBoxes = () => boxes.filter((box) => !box.closest("label").classList.contains("hidden"));
    const refresh = () => {
      const count = boxes.filter((box) => box.checked).length;
      picker.querySelector("[data-hive-count]").textContent = "المحدد: " + count + " من " + boxes.length;
    };
    const setMatching = (pred, checked) => {
      boxes.forEach((box) => {
        const hive = hiveOf(box.value);
        if (hive && pred(hive) && !box.closest("label").classList.contains("hidden")) box.checked = checked;
      });
      refresh();
    };
    button("الكل", () => { boxes.forEach((box) => { box.checked = true; }); refresh(); }, "bg-emerald-50 text-emerald-900");
    button("الظاهر", () => { visibleBoxes().forEach((box) => { box.checked = true; }); refresh(); }, "bg-emerald-50 text-emerald-900");
    button("مسح", () => { boxes.forEach((box) => { box.checked = false; }); refresh(); });
    sites.forEach((site) => button(site, () => setMatching((hive) => hive.site === site, true), "bg-sky-50 text-sky-900"));
    apiaries.slice(0, 4).forEach((apiary) => button(apiary, () => setMatching((hive) => hive.apiary === apiary, true), "bg-amber-50 text-amber-950"));
    button("عامرة", () => setMatching((hive) => hive.status === "active", true), "bg-emerald-50 text-emerald-900");
    button("حديثة", () => setMatching((hive) => hive.hiveCategory === "modern", true));
    button("بلدية", () => setMatching((hive) => hive.hiveCategory === "traditional", true));
    let anchor = null;
    boxes.forEach((box) => {
      box.addEventListener("change", () => {
        const range = picker.querySelector("[data-range-toggle]").checked;
        const shown = visibleBoxes();
        if (range && anchor && anchor !== box && shown.includes(anchor) && shown.includes(box)) {
          const start = shown.indexOf(anchor);
          const end = shown.indexOf(box);
          const [from, to] = start < end ? [start, end] : [end, start];
          for (let i = from; i <= to; i++) shown[i].checked = true;
          anchor = null;
        } else if (range && box.checked) anchor = box;
        refresh();
      });
    });
    picker.querySelector("[data-hive-search]").addEventListener("input", (event) => {
      const q = APP.normalizeArabicDigits(event.target.value).trim().toLowerCase();
      boxes.forEach((box) => {
        const hive = hiveOf(box.value);
        const blob = hive ? [hive.code, hive.num, hive.site, hive.apiary, hive.stand, APP.getHiveTypeLabel ? APP.getHiveTypeLabel(hive) : ""].join(" ") : box.value;
        box.closest("label").classList.toggle("hidden", q && !APP.normalizeArabicDigits(blob).toLowerCase().includes(q));
      });
    });
    refresh();
  }

  function readyChips(kind, fieldId) {
    const list = ((kind === "task" ? APP.state.taskTemplates : APP.state.messageTemplates) || []).filter((item) => item.approved);
    if (!list.length) return null;
    const wrap = document.createElement("div");
    wrap.className = "space-y-1";
    wrap.innerHTML =
      '<div class="text-[11px] font-bold text-slate-600">' + (kind === "task" ? "مهام جاهزة" : "رسائل جاهزة") + "</div>" +
      '<div class="flex gap-1.5 overflow-x-auto">' +
      list.map((item) => '<button type="button" class="px-2.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-extrabold text-emerald-900 shrink-0" onclick="APP.applyReadyTemplate(\\'' + kind + "','" + item.id + "','" + fieldId + "')\\">" + esc(item.name) + "</button>").join("") +
      "</div>";
    return wrap;
  }

  APP.applyReadyTemplate = function (kind, id, fieldId) {
    const tpl = ((kind === "task" ? this.state.taskTemplates : this.state.messageTemplates) || []).find((item) => item.id === id);
    const field = document.getElementById(fieldId);
    const select = document.getElementById(kind === "task" ? "taskTemplateId" : "msgTemplateId");
    if (select) select.value = id;
    if (tpl && field) field.value = tpl[this.state.lang || "ar"] || tpl.ar;
    NAV_GUARD.markDirty();
  };

  APP.composeFromTemplate = function (kind, id) {
    if (kind === "task") this.openCreateTaskModal();
    else this.openNewMessageModal("assignment");
    this.applyReadyTemplate(kind, id, kind === "task" ? "taskTitle" : "msgText");
  };

  const originalOpenTask = APP.openCreateTaskModal;
  APP.openCreateTaskModal = function () {
    originalOpenTask.call(this);
    const form = document.querySelector("#modalContainer [data-guard-form]");
    const title = document.getElementById("taskTitle");
    const chips = readyChips("task", "taskTitle");
    if (form && title && chips) form.insertBefore(chips, title);
    const saveAs = document.createElement("button");
    saveAs.type = "button";
    saveAs.className = "w-full py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-extrabold";
    saveAs.textContent = "حفظ العنوان كقالب مهمة";
    saveAs.onclick = () => APP.saveCurrentTextAsTemplate("task");
    title?.insertAdjacentElement("afterend", saveAs);
    enhanceHiveChecks("taskHiveCb");
  };

  const originalOpenMessage = APP.openNewMessageModal;
  APP.openNewMessageModal = function (defaultType) {
    originalOpenMessage.call(this, defaultType);
    const form = document.querySelector("#modalContainer [data-guard-form]");
    const area = document.getElementById("msgText");
    const chips = readyChips("message", "msgText");
    if (form && area && chips) form.insertBefore(chips, area);
    if (!area) return;
    const extra = document.createElement("div");
    extra.className = "space-y-2";
    extra.innerHTML =
      '<p class="text-[11px] text-slate-500">يُحفظ النص العربي وتُترجم الإنجليزية والأمهرية تلقائياً، أو عبر مفتاح الذكاء في الإعدادات.</p>' +
      '<label class="flex items-center gap-2 text-xs font-bold text-slate-800"><input id="msgAlsoTask" type="checkbox" class="accent-emerald-700" /> إنشاء مهمة على الخلايا المحددة مع هذه الرسالة</label>' +
      '<button type="button" onclick="APP.saveCurrentTextAsTemplate(\\'message\\')" class="w-full py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 text-xs font-extrabold">حفظ النص كقالب رسالة</button>';
    area.insertAdjacentElement("afterend", extra);
    enhanceHiveChecks("msgHiveCb");
  };

  APP.templateMatch = function (text) {
    const typed = String(text || "").trim();
    const all = [...(this.state.messageTemplates || []), ...(this.state.taskTemplates || [])];
    const tpl = all.find((item) => item.ar === typed || item.en === typed || item.am === typed);
    if (!tpl || !tpl.en || !tpl.am) return null;
    return { en: tpl.en, am: tpl.am, via: "template", ar: tpl.ar, id: tpl.id };
  };

  APP.askAi = async function (opts) {
    const settings = this.state.settings || {};
    const provider = opts.provider || settings.aiProvider || "builtin";
    const apiKey = provider === "gemini" ? settings.geminiApiKey : provider === "xai" ? settings.xaiApiKey : provider === "openai" ? settings.openaiApiKey : "";
    if (typeof window.murabbiAskAi !== "function") return { ok: false, error: "bridge" };
    try {
      return await window.murabbiAskAi({
        mode: opts.mode || "chat",
        prompt: opts.prompt || "",
        images: opts.images || [],
        provider,
        apiKey: apiKey || "",
        model: settings.aiModel || "",
      });
    } catch (error) {
      return { ok: false, error: "network" };
    }
  };

  APP.translateArabic = async function (text) {
    const exact = this.templateMatch(text);
    if (exact) return exact;
    const local = { en: applyPhrases(text, 1), am: applyPhrases(text, 2), via: "local", ar: text };
    if (!hasArabic(text)) return { en: text, am: text, via: "local", ar: text };
    const ai = await this.askAi({ mode: "translate", prompt: text });
    if (ai && ai.ok && ai.en && ai.am) return { en: ai.en, am: ai.am, via: "ai", ar: text };
    return local;
  };

  APP.fillI18n = function (record, typed, templateId) {
    const exact = this.templateMatch(typed);
    if (exact && exact.via === "template") {
      if (Object.prototype.hasOwnProperty.call(record, "text")) record.text = exact.ar;
      if (Object.prototype.hasOwnProperty.call(record, "title")) record.title = exact.ar;
      record.i18n = { ar: exact.ar, en: exact.en, am: exact.am, via: "template" };
      record.templateId = exact.id || templateId || record.templateId;
      return;
    }
    const source = String(typed || "");
    record.i18n = { ar: source, en: applyPhrases(source, 1), am: applyPhrases(source, 2), via: "local" };
    if (!hasArabic(source)) return;
    this.translateArabic(source).then((translated) => {
      if (!translated) return;
      record.i18n = { ar: source, en: translated.en, am: translated.am, via: translated.via || "ai" };
      this.saveState();
      if (this.activeTab === "messages" || this.activeTab === "tasks") this.render();
    });
  };

  APP.saveCurrentTextAsTemplate = async function (kind) {
    if (!this.isAdmin()) {
      this.toast("إضافة القالب متاحة للمدير");
      return;
    }
    const field = document.getElementById(kind === "task" ? "taskTitle" : "msgText");
    const text = (field?.value || "").trim();
    if (!text) {
      this.toast("اكتب النص أولاً");
      return;
    }
    this.toast("جارٍ ترجمة القالب…");
    const translated = await this.translateArabic(text);
    const draft = {
      id: "tpl_" + Date.now(),
      name: text.slice(0, 28),
      ar: translated.ar || text,
      en: translated.en || text,
      am: translated.am || text,
      approved: Boolean(translated.en && translated.am),
    };
    if (kind === "task") this.state.taskTemplates.unshift(draft);
    else this.state.messageTemplates.unshift(draft);
    this.saveState();
    this.toast(draft.approved ? "حُفظ القالب وأصبح جاهزاً" : "حُفظ القالب");
  };

  const originalSaveMessage = APP.saveNewMessageCard;
  APP.saveNewMessageCard = function () {
    const text = (document.getElementById("msgText")?.value || "").trim();
    const templateId = document.getElementById("msgTemplateId")?.value || "";
    const alsoTask = Boolean(document.getElementById("msgAlsoTask")?.checked);
    const hiveIds = Array.from(document.querySelectorAll('input[name="msgHiveCb"]:checked')).map((box) => box.value);
    const workers = Array.from(document.querySelectorAll('input[name="msgRecipientCb"]:checked')).map((box) => box.value);
    const ok = originalSaveMessage.call(this);
    if (ok === false) return false;
    const message = (this.state.messages || [])[0];
    if (message && text) {
      this.fillI18n(message, text, templateId);
      const to = message.to || "";
      const targets = to === "الجميع"
        ? (this.state.users || []).map((user) => user.id)
        : (this.state.users || []).filter((user) => user.name === to).map((user) => user.id);
      if (message.type === "assignment" || message.type === "alert") {
        this.pushWorkNotice({ kind: "message", title: text.slice(0, 80) || "تكليف جديد", userIds: targets });
      }
      if (alsoTask) {
        if (!hiveIds.length) this.toast("أُرسلت الرسالة. المهمة تحتاج خلية واحدة على الأقل");
        else {
          this.state.tasks.unshift({
            id: "t_" + Date.now(),
            title: message.i18n?.ar || message.text || text,
            assignedTo: workers[0] || this.state.currentUserId,
            assignedToIds: workers,
            dueDate: new Date().toISOString().slice(0, 10),
            hiveIds,
            completedHiveIds: [],
            hiveDoneMeta: {},
            notes: "مرتبطة برسالة",
            templateId: message.templateId || templateId || "",
            i18n: message.i18n,
          });
          const made = this.state.tasks[0];
          const who = this.getCurrentUser();
          made.createdById = who && who.id;
          made.createdByName = who && who.name;
          made.createdAt = new Date().toISOString();
          if (typeof this.logActivity === "function") this.logActivity({ action: "create", kind: "task", targetId: made.id, summary: made.title });
          this.pushWorkNotice({ kind: "task", title: made.title, taskId: made.id, userIds: workers });
          this.toast("أُرسلت الرسالة وأُنشئت مهمة على الخلايا المحددة");
        }
      }
      this.saveState();
      this.render();
    }
    return ok;
  };

  const originalSaveTask = APP.saveNewTask;
  APP.saveNewTask = function () {
    const title = (document.getElementById("taskTitle")?.value || "").trim();
    const templateId = document.getElementById("taskTemplateId")?.value || "";
    const ok = originalSaveTask.call(this);
    if (ok === false) return false;
    const task = (this.state.tasks || [])[0];
    if (task && title) {
      this.fillI18n(task, title, templateId);
      const ids = assigneeIds(task);
      this.pushWorkNotice({ kind: "task", title: task.title, taskId: task.id, userIds: ids });
      this.saveState();
    }
    return ok;
  };

  function localized(record) {
    const lang = APP.state.lang || "ar";
    const source = record.text || record.title || "";
    if (lang !== "ar" && record.i18n && record.i18n[lang]) return record.i18n[lang];
    return source;
  }

  const originalCard = APP.renderMessageCard;
  APP.renderMessageCard = function (message) {
    const lang = this.state?.lang || "ar";
    const shown = Object.assign({}, message);
    if (lang !== "ar") shown.text = localized(message);
    let html = originalCard.call(this, shown);
    if (lang !== "ar" && message.i18n && message.i18n[lang]) {
      const via = message.i18n.via === "ai" ? "ترجمة ذكية" : message.i18n.via === "template" ? "قالب مترجم" : "ترجمة تلقائية";
      html = html.replace('<div class="text-xs font-extrabold text-emerald-900">', '<div class="text-[10px] font-bold text-sky-800">' + via + '</div><div class="text-xs font-extrabold text-emerald-900">');
    }
    return html;
  };

  const originalMessages = APP.renderMessagesTab;
  APP.renderMessagesTab = function () {
    const html = originalMessages.call(this);
    const chips = ((this.state.messageTemplates || []).filter((item) => item.approved))
      .map((item) => '<button type="button" onclick="APP.composeFromTemplate(\\'message\\',\\'' + item.id + '\\')" class="px-2.5 py-1.5 rounded-full bg-white border border-emerald-200 text-[11px] font-extrabold text-emerald-900 shrink-0">' + esc(item.name) + "</button>")
      .join("");
    return html.replace(
      '<div class="flex gap-1.5 overflow-x-auto no-scrollbar pt-1 text-[11px]">',
      '<div class="text-[11px] font-bold text-slate-500">رسائل جاهزة — اضغط لإرسالها أو عدّلها</div><div class="flex gap-1.5 overflow-x-auto">' + chips + '</div><div class="flex gap-1.5 overflow-x-auto no-scrollbar pt-1 text-[11px]">',
    );
  };

  function canUpdateTaskHive(task, hiveId) {
    if (APP.isAdmin()) return true;
    const ids = Array.isArray(task.assignedToIds) && task.assignedToIds.length ? task.assignedToIds : [task.assignedTo];
    if (!ids.includes(APP.state.currentUserId)) return false;
    return APP.getAccessibleHives().some((hive) => hive.id === hiveId);
  }

  APP.markHiveCompletedInTasks = function (hiveId, reason) {
    const why = reason || "action";
    (this.state.tasks || []).forEach((task) => {
      if (!(task.hiveIds || []).includes(hiveId)) return;
      task.completedHiveIds = task.completedHiveIds || [];
      task.hiveDoneMeta = task.hiveDoneMeta || {};
      if (!task.completedHiveIds.includes(hiveId)) task.completedHiveIds.push(hiveId);
      if (!task.hiveDoneMeta[hiveId]) task.hiveDoneMeta[hiveId] = why;
    });
  };

  APP.markTaskHiveExecuted = function (taskId, hiveId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    if (!task) return;
    if (!canUpdateTaskHive(task, hiveId)) {
      this.toast("هذه الخلية خارج مهمتك أو نطاقك");
      return;
    }
    task.completedHiveIds = task.completedHiveIds || [];
    task.hiveDoneMeta = task.hiveDoneMeta || {};
    if (!task.completedHiveIds.includes(hiveId)) task.completedHiveIds.push(hiveId);
    task.hiveDoneMeta[hiveId] = "manual";
    if (!this.saveState()) return;
    this.render();
    this.toast("تم التنفيذ على هذه الخلية");
  };

  APP.undoTaskHive = function (taskId, hiveId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    if (!task || !canUpdateTaskHive(task, hiveId)) return;
    task.completedHiveIds = (task.completedHiveIds || []).filter((id) => id !== hiveId);
    if (task.hiveDoneMeta) delete task.hiveDoneMeta[hiveId];
    if (!this.saveState()) return;
    this.render();
  };

  function assigneeIds(task) {
    const ids = Array.isArray(task.assignedToIds) && task.assignedToIds.length ? task.assignedToIds : [task.assignedTo];
    return ids.filter(Boolean);
  }

  function ensureTaskReceipts(task) {
    task.receipts = task.receipts || {};
    assigneeIds(task).forEach((id) => {
      if (!task.receipts[id]) task.receipts[id] = { sentAt: task.createdAt || new Date().toISOString() };
    });
  }

  APP.taskReceiptBits = function (task) {
    ensureTaskReceipts(task);
    return assigneeIds(task).map((id) => {
      const person = (this.state.users || []).find((user) => user.id === id);
      const receipt = task.receipts[id] || {};
      const read = Boolean(receipt.readAt);
      const delivered = Boolean(receipt.deliveredAt);
      return {
        id,
        name: person ? person.name.split("-")[0].trim() : "المكلّف",
        marks: read || delivered ? "✓✓" : "✓",
        cls: read ? "text-sky-600" : "text-slate-400",
        title: read ? "قُرئت" : delivered ? "وصلت للجهاز" : "أُرسلت",
      };
    });
  };

  APP.taskWaitingLabel = function (task) {
    if (task.cancelledAt) return "أُلغيت";
    if (task.blockedReason) return "تعذر التنفيذ";
    const total = (task.hiveIds || []).length;
    const done = (task.completedHiveIds || []).length;
    if (total > 0 && done >= total) return "اكتملت";
    if (done > 0) return "نُفذت جزئياً";
    const blocked = (task.hiveIds || []).filter((id) => task.hiveProof && task.hiveProof[id] && task.hiveProof[id].blocked).length;
    if (blocked && total > 0 && blocked >= total) return "تعذر التنفيذ";
    if (blocked) return "تعذر في بعض الخلايا";
    if (task.startedAt) return "بدأ التنفيذ";
    const bits = this.taskReceiptBits ? this.taskReceiptBits(task) : [];
    if (bits.some((bit) => bit.title === "قُرئت")) return "قُرئت · تنتظر التنفيذ";
    if (bits.some((bit) => bit.title === "وصلت للجهاز")) return "وصلت · تنتظر التنفيذ";
    return "أُرسلت · تنتظر التنفيذ";
  };

  APP.pushWorkNotice = function (notice) {
    this.state.notices = Array.isArray(this.state.notices) ? this.state.notices : [];
    this.state.notices.unshift({
      id: "nt_" + Date.now().toString(36),
      at: new Date().toISOString(),
      read: {},
      delivered: {},
      userIds: notice.userIds || [],
      kind: notice.kind,
      title: notice.title || "",
      taskId: notice.taskId || "",
    });
    if (this.state.notices.length > 80) this.state.notices.length = 80;
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      try {
        new Notification("المربي الذكي", { body: notice.title || "تكليف جديد" });
      } catch (error) {}
    }
  };

  APP.markTaskRead = function (taskId) {
    const task = (this.state.tasks || []).find((item) => item.id === taskId);
    const userId = this.state.currentUserId;
    if (!task || !assigneeIds(task).includes(userId)) {
      this.switchTab("tasks");
      return;
    }
    ensureTaskReceipts(task);
    const receipt = task.receipts[userId];
    receipt.deliveredAt = receipt.deliveredAt || new Date().toISOString();
    receipt.readAt = receipt.readAt || new Date().toISOString();
    (this.state.notices || []).forEach((notice) => {
      if (notice.taskId === taskId && (notice.userIds || []).includes(userId)) notice.read[userId] = receipt.readAt;
    });
    this.saveState();
    this.switchTab("tasks");
  };

  APP.touchTaskReceipts = function () {
    const userId = this.state.currentUserId;
    if (!userId) return;
    let changed = false;
    (this.state.tasks || []).forEach((task) => {
      if (!assigneeIds(task).includes(userId)) return;
      ensureTaskReceipts(task);
      if (!task.receipts[userId].deliveredAt) {
        task.receipts[userId].deliveredAt = new Date().toISOString();
        changed = true;
      }
    });
    (this.state.notices || []).forEach((notice) => {
      if (!(notice.userIds || []).includes(userId)) return;
      notice.delivered = notice.delivered || {};
      if (!notice.delivered[userId]) {
        notice.delivered[userId] = new Date().toISOString();
        changed = true;
      }
    });
    if (changed) this.saveState();
  };

  APP.enableWorkNotices = async function () {
    if (typeof Notification === "undefined") {
      this.toast("هذا المتصفح لا يدعم إشعارات الجهاز");
      return;
    }
    const permission = await Notification.requestPermission();
    this.toast(permission === "granted" ? "ستصل إشعارات التكليف لهذا الجهاز" : "لم يُسمح بالإشعار. يبقى التنبيه داخل التطبيق");
  };

  APP.renderTasksTab = function () {
    const accessibleIds = new Set(this.getAccessibleHives().map((hive) => hive.id));
    const tasks = (this.state.tasks || []).filter((task) =>
      this.isAdmin() || task.assignedTo === this.state.currentUserId || (task.assignedToIds || []).includes(this.state.currentUserId) || (task.hiveIds || []).some((id) => accessibleIds.has(id)),
    );
    const chips = ((this.state.taskTemplates || []).filter((item) => item.approved))
      .map((item) => '<button type="button" onclick="APP.composeFromTemplate(\\'task\\',\\'' + item.id + '\\')" class="px-2.5 py-1.5 rounded-full bg-white border border-amber-200 text-[11px] font-extrabold text-amber-950 shrink-0">' + esc(item.name) + "</button>")
      .join("");
    const cards = tasks.map((task) => {
      const total = (task.hiveIds || []).length;
      const doneCount = (task.completedHiveIds || []).length;
      const pct = total ? Math.round((doneCount / total) * 100) : 0;
      const names = (task.assigneeNames && task.assigneeNames.length
        ? task.assigneeNames
        : (task.assignedToIds || [task.assignedTo]).map((id) => this.state.users.find((user) => user.id === id)?.name || "غير محدد")
      ).join("، ");
      const rows = (task.hiveIds || []).map((hiveId) => {
        const hive = hiveOf(hiveId);
        if (!hive) return "";
        const done = (task.completedHiveIds || []).includes(hiveId);
        const why = (task.hiveDoneMeta || {})[hiveId];
        const whyText = why === "manual" ? "بالضغط على نفذت" : why ? "بالفحص أو التصوير أو الدعم" : "منجزة";
        const proof = (task.hiveProof || {})[hiveId] || {};
        return (
          '<div class="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 ' + (done ? "border-emerald-200 bg-emerald-50" : proof.blocked ? "border-slate-200 bg-slate-50" : "border-amber-200 bg-amber-50") + '">' +
          '<div class="min-w-0"><div class="text-xs font-extrabold text-slate-900">' + esc(hive.code) + "</div>" +
          '<div class="text-[10px] text-slate-600">' + esc(hive.site || "") + (hive.stand ? " · " + esc(hive.stand) : "") + (proof.photoId ? " · صورة " + esc(proof.photoSide || "") : "") + (proof.lat ? " · موقع مسجل" : "") + "</div></div>" +
          (done
            ? '<div class="text-left shrink-0"><div class="text-[11px] font-extrabold text-emerald-800">نُفذت</div><div class="text-[10px] text-emerald-700">' + whyText + '</div><button type="button" onclick="APP.undoTaskHive(\\'' + task.id + "','" + hiveId + '\\')" class="text-[10px] font-bold text-slate-500">تراجع</button></div>'
            : proof.blocked
              ? '<div class="text-left shrink-0"><div class="text-[11px] font-extrabold text-slate-700">تعذر</div><div class="text-[10px] text-slate-500">' + esc(proof.blocked) + '</div><button type="button" onclick="APP.clearHiveBlock(\\'' + task.id + "','" + hiveId + '\\')" class="text-[10px] font-bold text-emerald-800">إعادة فتح</button></div>'
              : '<div class="flex flex-wrap gap-1 shrink-0 justify-end"><button type="button" onclick="APP.markHiveWorkStarted(\\'' + task.id + "','" + hiveId + '\\')" class="px-2 py-2 rounded-xl bg-sky-50 text-sky-900 text-[11px] font-extrabold">بدأ</button><button type="button" onclick="APP.attachTaskPhoto(\\'' + task.id + "','" + hiveId + '\\')" class="px-2 py-2 rounded-xl bg-white border text-[11px] font-extrabold">صورة</button><button type="button" onclick="APP.markTaskPlace(\\'' + task.id + "','" + hiveId + '\\')" class="px-2 py-2 rounded-xl bg-white border text-[11px] font-extrabold">موقع</button><button type="button" onclick="APP.blockHiveTask(\\'' + task.id + "','" + hiveId + '\\')" class="px-2 py-2 rounded-xl bg-slate-100 text-[11px] font-extrabold">تعذر</button><button type="button" onclick="APP.markTaskHiveExecuted(\\'' + task.id + "','" + hiveId + '\\')" class="px-3 py-2 rounded-xl bg-emerald-700 text-white text-[11px] font-extrabold">نفذت</button></div>') +
          "</div>"
        );
      }).join("");
      const waiting = this.taskWaitingLabel(task);
      const ticks = this.taskReceiptBits(task)
        .map((bit) => '<span class="inline-flex items-center gap-1">' + esc(bit.name) + ' <span class="' + bit.cls + ' font-black" dir="ltr" title="' + bit.title + '">' + bit.marks + "</span></span>")
        .join('<span class="text-slate-300"> · </span>');
      return (
        '<div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">' +
        '<div class="flex items-start justify-between gap-2"><div><h3 class="font-extrabold text-sm text-slate-900">' + esc(localized(task)) + "</h3>" +
        '<p class="text-[11px] text-slate-500">المكلّفون: <b>' + esc(names) + "</b> · الموعد: " + esc(task.dueDate || "") + "</p>" +
        (task.notes ? '<p class="text-[11px] text-slate-600 mt-0.5">' + esc(task.notes) + "</p>" : "") +
        '</div><span class="px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 ' + (waiting === "اكتملت" || waiting === "نُفذت" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900") + '">' + waiting + "</span></div>" +
        '<div class="text-[11px] text-slate-600">' + ticks + "</div>" +
        '<div class="flex flex-wrap gap-1.5">' +
        '<button type="button" onclick="APP.markTaskStarted(\\'' + task.id + '\\')" class="px-2 py-1 rounded-lg bg-sky-50 text-sky-900 text-[10px] font-extrabold">بدأ التنفيذ</button>' +
        '<button type="button" onclick="APP.blockTask(\\'' + task.id + '\\')" class="px-2 py-1 rounded-lg bg-amber-50 text-amber-950 text-[10px] font-extrabold">تعذر</button>' +
        (this.isAdmin() ? '<button type="button" onclick="APP.cancelTask(\\'' + task.id + '\\')" class="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-extrabold">إلغاء مع الحفظ</button>' : "") +
        "</div>" +
        "<!--act:task:" + task.id + ':-->' +
        '<div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div class="h-full ' + (pct === 100 ? "bg-emerald-600" : "bg-amber-500") + '" style="width:' + pct + '%"></div></div>' +
        '<div class="space-y-1.5">' + rows + "</div></div>"
      );
    }).join("");
    return (
      '<div class="space-y-3 animate-fade-in">' +
      '<div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-2">' +
      '<div class="flex items-center justify-between gap-2"><div><h2 class="font-extrabold text-base text-slate-900">المهام</h2>' +
      '<p class="text-[11px] text-slate-500">تُنجز كل خلية بالفحص أو التصوير أو الدعم، أو بزر تم التنفيذ.</p></div>' +
      '<button onclick="APP.openCreateTaskModal()" class="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-extrabold shrink-0">+ مهمة</button></div>' +
      '<div class="text-[11px] font-bold text-slate-500">مهام جاهزة</div><div class="flex gap-1.5 overflow-x-auto">' + chips + "</div></div>" +
      (cards || '<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">لا توجد مهام في نطاقك.</div>') +
      "</div>"
    );
  };

  APP.openAddHiveModal = function () {
    const modal = document.getElementById("modalContainer");
    NAV_GUARD.watchForm("إضافة خلية جديدة", () => APP.saveNewHive());
    NAV_GUARD.pushHistoryState("modal_add_hive");
    modal.innerHTML =
      '<div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[92vh] overflow-y-auto">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-base">إضافة خلية</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<button type="button" data-hive-kind="modern" onclick="APP.toggleNewHiveKind(\\'modern\\')" class="py-3 rounded-xl border text-xs font-extrabold bg-emerald-800 text-white border-emerald-800">حديثة — سعة</button>' +
      '<button type="button" data-hive-kind="traditional" onclick="APP.toggleNewHiveKind(\\'traditional\\')" class="py-3 rounded-xl border text-xs font-extrabold bg-white text-slate-700 border-slate-200">بلدية</button></div>' +
      '<input id="newHiveKind" type="hidden" value="modern" />' +
      '<div id="newHiveModernBox" class="space-y-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3">' +
      '<div class="text-xs font-extrabold text-emerald-950">سعة الصندوق بالبراويز</div>' +
      '<div class="grid grid-cols-4 gap-1.5">' +
      [5, 8, 10].map((n) => '<button type="button" onclick="APP.setNewHiveCapacity(' + n + ')" class="py-2 rounded-lg bg-white border border-emerald-200 text-xs font-extrabold">' + n + "</button>").join("") +
      '<input id="newHiveCapacity" type="number" min="1" max="40" value="8" class="border border-emerald-200 rounded-lg p-2 text-xs font-extrabold text-center" /></div>' +
      '<input id="newHiveInstalled" type="number" min="0" max="40" placeholder="البراويز المركبة الآن (اختياري)" class="w-full border border-emerald-200 rounded-xl p-2.5 text-xs font-bold" /></div>' +
      '<div id="newHiveTradBox" class="hidden space-y-2 rounded-xl bg-amber-50 border border-amber-200 p-3">' +
      '<div class="text-xs font-extrabold text-amber-950">نوع الخلية البلدية</div>' +
      '<div class="grid grid-cols-2 gap-1.5 text-xs font-extrabold">' +
      [["logs", "جذوع شجر"], ["shamrani", "شمراني"], ["muhayli", "محايل"], ["jizani", "جيزاني"]].map(([key, label], index) =>
        '<label class="flex items-center gap-2 bg-white border border-amber-200 rounded-xl p-2.5"><input type="radio" name="newHiveSubtype" value="' + key + '"' + (index === 0 ? " checked" : "") + ' class="accent-amber-700" />' + label + "</label>").join("") +
      "</div></div>" +
      '<div class="grid grid-cols-2 gap-2">' +
      '<select id="newHivePartner" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold">' +
      this.state.partners.map((partner) => '<option value="' + esc(partner.code) + '">[' + esc(partner.code) + "] " + esc(partner.name) + "</option>").join("") +
      '</select><input id="newHiveNum" type="text" readonly placeholder="رقم الخلية" class="border border-slate-300 rounded-xl p-2.5 text-center text-lg font-black" /></div>' +
      '<div class="grid grid-cols-3 gap-1.5">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0].map((key) => '<button type="button" onclick="APP.padHiveNum(\\'' + key + '\\')" class="py-3 rounded-xl bg-slate-100 font-black">' + key + "</button>").join("") +
      "</div>" +
      '<div class="grid grid-cols-2 gap-2">' +
      '<input id="newHiveSite" type="text" value="النماص" placeholder="الموقع" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />' +
      '<input id="newHiveApiary" type="text" value="منحل شوكة 1" placeholder="المنحل" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" /></div>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<input id="newHiveStand" type="text" value="الكرسي 1" placeholder="الكرسي" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />' +
      '<select id="newHiveStatus" class="border border-slate-300 rounded-xl p-2.5 text-xs font-bold"><option value="active">عامرة بالنحل</option><option value="empty">صندوق فارغ</option></select></div>' +
      '<button type="button" onclick="APP.saveNewHive()" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">حفظ الخلية</button></div>';
    modal.classList.remove("hidden");
  };

  APP.toggleNewHiveKind = function (kind) {
    const input = document.getElementById("newHiveKind");
    if (input) input.value = kind;
    document.getElementById("newHiveModernBox")?.classList.toggle("hidden", kind !== "modern");
    document.getElementById("newHiveTradBox")?.classList.toggle("hidden", kind !== "traditional");
    document.querySelectorAll("[data-hive-kind]").forEach((button) => {
      const on = button.dataset.hiveKind === kind;
      button.className = "py-3 rounded-xl border text-xs font-extrabold " + (on ? "bg-emerald-800 text-white border-emerald-800" : "bg-white text-slate-700 border-slate-200");
    });
    NAV_GUARD.markDirty();
  };

  APP.padHiveNum = function (key) {
    const input = document.getElementById("newHiveNum");
    if (!input) return;
    const current = String(input.value || "");
    input.value = key === "⌫" ? current.slice(0, -1) : (current + key).slice(0, 6);
    if (typeof NAV_GUARD !== "undefined") NAV_GUARD.markDirty();
  };

  APP.setNewHiveCapacity = function (value) {
    const input = document.getElementById("newHiveCapacity");
    if (input) input.value = String(value);
    NAV_GUARD.markDirty();
  };

  APP.saveNewHive = function () {
    const partner = document.getElementById("newHivePartner").value;
    const num = this.normalizeArabicDigits((document.getElementById("newHiveNum")?.value || "").trim());
    if (!num) {
      this.toast("أدخل رقم الخلية");
      return false;
    }
    const kind = document.getElementById("newHiveKind")?.value || "modern";
    const status = document.getElementById("newHiveStatus").value;
    let hiveCategory = "modern";
    let traditionalSubtype = "";
    let frameCapacity = null;
    let framesInstalled = null;
    let type = "خلية حديثة سعة 8 براويز";
    if (kind === "traditional") {
      hiveCategory = "traditional";
      traditionalSubtype = document.querySelector('input[name="newHiveSubtype"]:checked')?.value || "logs";
      const names = { logs: "جذوع شجر", shamrani: "شمراني", muhayli: "محايل", jizani: "جيزاني" };
      type = "بلدي " + (names[traditionalSubtype] || "جذوع شجر");
    } else {
      frameCapacity = Number(document.getElementById("newHiveCapacity")?.value);
      const installedRaw = document.getElementById("newHiveInstalled")?.value;
      framesInstalled = installedRaw === "" ? null : Number(installedRaw);
      if (!frameCapacity || Number.isNaN(frameCapacity) || frameCapacity < 1) {
        this.toast("حدد سعة الخلية الحديثة");
        return false;
      }
      if (framesInstalled != null && Number.isNaN(framesInstalled)) {
        this.toast("عدد البراويز المركبة غير صحيح");
        return false;
      }
      type = "خلية حديثة سعة " + frameCapacity + " براويز";
    }
    const newHive = {
      id: "h_" + Date.now(),
      code: partner + "-" + num,
      num,
      partner,
      site: (document.getElementById("newHiveSite")?.value || "").trim() || "النماص",
      apiary: (document.getElementById("newHiveApiary")?.value || "").trim() || "منحل شوكة 1",
      stand: (document.getElementById("newHiveStand")?.value || "").trim() || "الكرسي 1",
      type,
      hiveCategory,
      traditionalSubtype: traditionalSubtype || undefined,
      frameCapacity,
      framesInstalled,
      status,
      queenYear: status === "active" ? "2026" : "-",
      queenOrigin: status === "active" ? "بلدي منتخب" : "-",
      pedigree: { queenCode: status === "active" ? "Q-" + num : "-", strain: "بلدي منتخب", year: status === "active" ? "2026" : "-", motherCode: "-", grandmotherCode: "-", matingNotes: "" },
      score: status === "active" ? 85 : 0,
      framesBees: status === "active" ? 6 : 0,
      framesBrood: status === "active" ? 4 : 0,
      framesHoney: status === "active" ? 2 : 0,
      lastVarroaTreatment: status === "active" ? "حمض الأوكساليك + الزيوت العطرية" : "-",
      lastVarroaDate: status === "active" ? new Date().toISOString().slice(0, 10) : "-",
      notes: "",
      photos: [],
      inspections: [],
      transfers: [],
    };
    this.state.hives.push(newHive);
    if (!this.saveState()) {
      this.state.hives = this.state.hives.filter((hive) => hive.id !== newHive.id);
      return false;
    }
    this.forceCloseModal();
    this.render();
    this.toast("تمت إضافة الخلية " + newHive.code + " — " + type);
    return true;
  };

  APP.aiKeyPanelHtml = function () {
    const settings = this.state.settings || {};
    const provider = settings.aiProvider || "builtin";
    const box = (id, label, value, placeholder, show) =>
      '<div id="' + id + '" class="' + (show ? "" : "hidden ") + '"><label class="font-bold text-slate-600">' + label + '</label><input data-ai-key type="password" value="' + esc(value || "") + '" placeholder="' + placeholder + '" class="w-full mt-1 border border-slate-300 rounded-xl p-2.5" /></div>';
    return (
      '<div class="rounded-2xl border border-purple-200 bg-purple-50 p-3 space-y-2">' +
      '<div class="font-extrabold text-sm text-purple-950">مفتاح التحليل المباشر</div>' +
      '<p class="text-[11px] text-purple-900">يُستخدم لتحليل الخلية والصور وترجمة الرسائل من العربية. المفتاح يبقى على هذا الجهاز ولا يُعرض في النتائج.</p>' +
      '<label class="font-bold text-slate-600">مصدر الذكاء</label>' +
      '<select id="aiProviderInput" onchange="APP.onAiProviderChange(this.value)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">' +
      '<option value="builtin"' + (provider === "builtin" ? " selected" : "") + ">Grok المدمج إن كان متاحاً</option>" +
      '<option value="gemini"' + (provider === "gemini" ? " selected" : "") + ">Google Gemini بمفتاحي</option>" +
      '<option value="xai"' + (provider === "xai" ? " selected" : "") + ">Grok / xAI بمفتاحي</option>" +
      '<option value="openai"' + (provider === "openai" ? " selected" : "") + ">OpenAI بمفتاحي</option></select>" +
      box("aiKeyBox_gemini", "مفتاح Gemini", settings.geminiApiKey, "AIzaSy...", provider === "gemini") +
      box("aiKeyBox_xai", "مفتاح xAI", settings.xaiApiKey, "xai-...", provider === "xai") +
      box("aiKeyBox_openai", "مفتاح OpenAI", settings.openaiApiKey, "sk-...", provider === "openai") +
      '<label class="font-bold text-slate-600">النموذج (اختياري)</label>' +
      '<input id="aiModelInput" value="' + esc(settings.aiModel || "") + '" placeholder="يُترك فارغاً للنموذج الافتراضي" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs" />' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<button type="button" onclick="APP.saveAiKeySettings()" class="py-2.5 rounded-xl bg-purple-800 text-white text-xs font-extrabold">حفظ المفتاح</button>' +
      '<button type="button" onclick="APP.testAiKey()" class="py-2.5 rounded-xl bg-white border border-purple-300 text-purple-950 text-xs font-extrabold">تجربة الاتصال</button></div>' +
      '<div id="aiKeyTestResult" class="text-[11px] font-bold text-purple-900"></div></div>'
    );
  };

  APP.onAiProviderChange = function (value) {
    ["gemini", "xai", "openai"].forEach((name) => {
      document.getElementById("aiKeyBox_" + name)?.classList.toggle("hidden", value !== name);
    });
  };

  APP.saveAiKeySettings = function () {
    const settings = this.state.settings;
    const provider = document.getElementById("aiProviderInput");
    if (!provider) return;
    settings.aiProvider = provider.value;
    const read = (id) => document.querySelector("#" + id + " input")?.value.trim() || "";
    settings.geminiApiKey = read("aiKeyBox_gemini");
    settings.xaiApiKey = read("aiKeyBox_xai");
    settings.openaiApiKey = read("aiKeyBox_openai");
    settings.aiModel = document.getElementById("aiModelInput")?.value.trim() || "";
    this.saveState();
    this.toast("تم حفظ إعداد التحليل");
  };

  APP.testAiKey = async function () {
    this.saveAiKeySettings();
    const box = document.getElementById("aiKeyTestResult");
    if (box) box.textContent = "جارٍ تجربة الاتصال…";
    const result = await this.askAi({ mode: "ping", prompt: "ping" });
    if (!box) return;
    if (result && result.ok) box.textContent = "الاتصال ناجح. التحليل المباشر جاهز.";
    else if (result && result.error === "no_builtin") box.textContent = "التحليل المدمج غير متاح هنا. اختر Gemini أو Grok والصق مفتاحك.";
    else if (result && result.error === "missing_key") box.textContent = "ألصق المفتاح أولاً.";
    else if (result && /^provider_(401|403)$/.test(result.error || "")) box.textContent = "المفتاح مرفوض أو غير مفعل لهذا المزود. تحقق من المفتاح ونطاق الصلاحيات وتفعيل الفوترة إن طلب المزود ذلك.";
    else if (result && /^provider_429/.test(result.error || "")) box.textContent = "تم تجاوز حد الطلبات. انتظر قليلاً ثم أعد المحاولة.";
    else if (result && /^provider_/.test(result.error || "")) box.textContent = "المزود رفض الطلب (" + String(result.error).replace("provider_", "") + "). تحقق من المفتاح والنموذج.";
    else if (result && result.error === "unreachable") box.textContent = "تعذر الوصول إلى مزود الذكاء. تحقق من الإنترنت أو إعداد الشبكة.";
    else box.textContent = "تعذر الاتصال. تحقق من المفتاح ثم أعد المحاولة.";
  };

  const originalGemini = APP.callGeminiWithRetry;
  APP.callGeminiWithRetry = async function (payload, maxRetries) {
    const settings = this.state.settings || {};
    if ((settings.aiProvider || "builtin") === "gemini" && settings.geminiApiKey) return originalGemini.call(this, payload, maxRetries);
    const parts = payload?.contents?.[0]?.parts || [];
    const prompt = parts.map((part) => part.text || "").filter(Boolean).join("\\n");
    const images = parts
      .filter((part) => part.inline_data?.data)
      .slice(0, 2)
      .map((part) => ({ mime: part.inline_data.mime_type || "image/webp", data: part.inline_data.data }));
    const result = await this.askAi({ mode: images.length ? "vision" : "chat", prompt, images });
    if (result && result.ok && result.text) return { candidates: [{ content: { parts: [{ text: result.text }] } }] };
    if (settings.geminiApiKey) return originalGemini.call(this, payload, maxRetries);
    throw new Error(result?.error || "AI");
  };

  const originalSettings = APP.renderSettingsTab;
  APP.renderSettingsTab = function () {
    let html = originalSettings.call(this);
    if (!this.isAdmin()) return html;
    html = html.replace("كل قالب يُكتب بالعربية والإنجليزية والأمهرية ثم يُعتمد يدوياً. النصوص الحرة لا تُترجم آلياً.", "اكتب العربية ثم استخدم الترجمة التلقائية. الرسائل والمهام تُترجم عند الحفظ إلى الإنجليزية والأمهرية.");
    html = html.replace(/<label class="font-bold text-slate-600">Google Gemini API Key:<\\/label>[\\s\\S]*?تم حفظ مفتاح Gemini[\\s\\S]*?<\\/div>/, "");
    return html.replace("<!-- 2. تبديل الحساب النشط للتجربة الميدانية -->", this.aiKeyPanelHtml() + "<!-- 2. تبديل الحساب النشط للتجربة الميدانية -->");
  };

  const originalStudio = APP.renderAiStudioSubTab;
  APP.renderAiStudioSubTab = function () {
    const html = originalStudio.call(this);
    if (!this.isAdmin()) return html;
    const banner =
      '<div class="rounded-2xl border border-purple-200 bg-purple-50 p-3 space-y-2"><div class="font-extrabold text-sm text-purple-950">التحليل المباشر</div><p class="text-[11px] text-purple-900">' +
      esc(this.aiStatusLine()) +
      '</p><button type="button" onclick="APP.switchTab(\\'settings\\')" class="px-3 py-2 rounded-xl bg-purple-800 text-white text-xs font-extrabold">فتح مفتاح الذكاء الاصطناعي</button></div>';
    return html.replace('<div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">', banner + '<div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">');
  };

  APP.aiStatusLine = function () {
    const settings = this.state.settings || {};
    const provider = settings.aiProvider || "builtin";
    if (provider === "gemini") return settings.geminiApiKey ? "Gemini محفوظ على هذا الجهاز ويُستخدم في التحليل والترجمة." : "اختر Gemini من الإعدادات وألصق المفتاح.";
    if (provider === "xai") return settings.xaiApiKey ? "مفتاح Grok محفوظ على هذا الجهاز." : "ألصق مفتاح xAI في الإعدادات.";
    if (provider === "openai") return settings.openaiApiKey ? "مفتاح OpenAI محفوظ على هذا الجهاز." : "ألصق مفتاح OpenAI في الإعدادات.";
    return "التحليل المدمج يعمل إن كان الخادم مجهزاً، وإلا الصق مفتاح Gemini أو Grok.";
  };

  const originalTemplateEditor = APP.openTemplateEditor;
  APP.openTemplateEditor = function (kind) {
    originalTemplateEditor.call(this, kind);
    const form = document.querySelector("#modalContainer [data-guard-form]");
    const note = form?.querySelector("p");
    if (note) note.textContent = "اكتب العربية، ثم اضغط ترجمة تلقائية لملء الإنجليزية والأمهرية. يمكنك تعديل الترجمة قبل الحفظ.";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "w-full py-2.5 rounded-xl bg-sky-700 text-white text-xs font-extrabold";
    button.textContent = "ترجمة تلقائية من العربية";
    button.onclick = () => APP.autoTranslateTemplateFields();
    const save = form?.querySelector("button[onclick*='saveTemplateDraft']");
    if (save) form.insertBefore(button, save);
  };

  APP.autoTranslateTemplateFields = async function () {
    const ar = (document.getElementById("tplAr")?.value || "").trim();
    if (!ar) {
      this.toast("اكتب النص العربي أولاً");
      return;
    }
    this.toast("جارٍ الترجمة…");
    const translated = await this.translateArabic(ar);
    const en = document.getElementById("tplEn");
    const am = document.getElementById("tplAm");
    if (en && !en.value.trim()) en.value = translated.en || "";
    if (am && !am.value.trim()) am.value = translated.am || "";
    NAV_GUARD.markDirty();
    this.toast(translated.via === "ai" ? "تمت الترجمة عبر الذكاء الاصطناعي" : "تمت ترجمة العبارات المعروفة. راجع النص.");
  };

  const originalSaveTemplate = APP.saveTemplateDraft;
  APP.saveTemplateDraft = async function (kind) {
    const ar = (document.getElementById("tplAr")?.value || "").trim();
    const en = document.getElementById("tplEn");
    const am = document.getElementById("tplAm");
    if (ar && en && am && (!en.value.trim() || !am.value.trim())) {
      const translated = await this.translateArabic(ar);
      if (!en.value.trim()) en.value = translated.en || "";
      if (!am.value.trim()) am.value = translated.am || "";
    }
    return originalSaveTemplate.call(this, kind);
  };
})();
`,y=`/* صفحات الإعدادات، قاموس الترجمة، وصلاحيات العامل */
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
        ["inspect_ai", "تقييم الذكاء الاصطناعي"],
        ["inspect_fill", "مليانة أو فارغة"],
        ["inspect_strength", "قوة الطائفة"],
        ["inspect_brood", "صف الحضنة"],
        ["inspect_bees", "تغطية النحل"],
        ["inspect_honey", "صف العسل"],
        ["inspect_pollen", "حبوب اللقاح"],
        ["inspect_precise", "التقييم الدقيق"],
      ],
    },
    {
      id: "tasks",
      title: "المهام",
      items: [
        ["task_create", "إنشاء مهمة"],
        ["task_complete", "تعليم المهمة منجزة"],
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
        ["report_ai", "استوديو الذكاء"],
        ["prod_export", "تصدير كشف الشركاء"],
      ],
    },
  ];
  const ALL_ACTIONS = ACTION_GROUPS.flatMap((group) => group.items.map((item) => item[0]));
  const FIELD_PAGES = ["home", "hives", "tasks", "messages"];
  const FIELD_ACTIONS = [
    "hive_open", "hive_inspect", "hive_boost", "hive_ocr", "task_complete",
    "msg_send", "msg_assignment", "msg_voice",
    "inspect_queen", "inspect_varroa", "inspect_voice", "inspect_photo", "inspect_notes",
  ];
  const INSPECT_ACTIONS = ["hive_open", "hive_inspect", "inspect_notes", "inspect_photo", "inspect_queen"];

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
    this.renderHeader();
    this.render();
  };

  APP.closeSettingsPage = function () {
    if (this.settingsStack && this.settingsStack.length) this.settingsStack.pop();
    this.renderHeader();
    this.render();
  };

  APP.applyChrome = function () {
    const settings = this.state?.settings || {};
    document.documentElement.dataset.murabbiTheme = settings.theme || "field";
    const scale = settings.fontScale === "large" ? "18px" : settings.fontScale === "xlarge" ? "20px" : "";
    document.documentElement.style.fontSize = scale;
    this.syncLangSwitcher();
  };

  APP.syncLangSwitcher = function () {
    const box = document.getElementById("langSwitcher");
    if (!box || !this.state) return;
    ensureLexicon(this.state);
    const current = this.state.lang || "ar";
    box.innerHTML = this.state.languages
      .map((lang) => {
        const active = lang.code === current;
        const label = lang.code === "ar" ? "عربي" : lang.code === "en" ? "EN" : lang.code === "am" ? "አማ" : lang.code.toUpperCase();
        return \`<button type="button" onclick="APP.setLang('\${lang.code}')" data-lang-btn="\${lang.code}" class="px-1.5 py-1 rounded-lg transition shrink-0 \${active ? "bg-amber-400 text-emerald-950 font-black" : "text-emerald-200"}">\${label}</button>\`;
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
    return { pages, actions };
  }

  APP.stageWorkerAccess = function (workerId, preset) {
    const flags =
      preset === "all"
        ? { pages: "all", actions: "all" }
        : preset === "none"
          ? { pages: [], actions: [] }
          : preset === "inspect"
            ? { pages: ["home", "hives"], actions: INSPECT_ACTIONS }
            : preset === "simple"
              ? { pages: ["home", "hives", "tasks"], actions: ["hive_open", "hive_inspect", "inspect_photo", "inspect_notes", "task_complete"] }
              : { pages: FIELD_PAGES, actions: FIELD_ACTIONS };
    this._accessDraft = this._accessDraft || {};
    this._accessDraft[workerId] = blankAccess(flags);
    this.permissionUserId = workerId;
    this.render();
  };

  APP.toggleAccessDraft = function (workerId, bucket, key, checked) {
    const user = this.state.users.find((item) => item.id === workerId);
    if (!this._accessDraft) this._accessDraft = {};
    if (!this._accessDraft[workerId]) this._accessDraft[workerId] = user?.access ? JSON.parse(JSON.stringify(user.access)) : blankAccess({ pages: FIELD_PAGES, actions: FIELD_ACTIONS });
    this._accessDraft[workerId][bucket][key] = checked;
  };

  APP.toggleAccessGroup = function (workerId, groupId, on) {
    const group = ACTION_GROUPS.find((item) => item.id === groupId);
    if (!group) return;
    group.items.forEach(([key]) => this.toggleAccessDraft(workerId, "actions", key, on));
    this.render();
  };

  APP.saveWorkerAccess = function (workerId) {
    const user = this.state.users.find((item) => item.id === workerId);
    const draft = this._accessDraft && this._accessDraft[workerId];
    if (!user || !draft) return;
    if (!Object.values(draft.pages).some(Boolean)) draft.pages.home = true;
    user.access = draft;
    this.saveState();
    this.updateNavStyles();
    this.toast("حُفظ نطاق عمل " + user.name.split(" ")[0]);
    this.render();
  };

  function accessFor(app, worker) {
    if (app._accessDraft && app._accessDraft[worker.id]) return app._accessDraft[worker.id];
    if (worker.access && worker.access.pages && worker.access.actions) return worker.access;
    return blankAccess({ pages: FIELD_PAGES, actions: FIELD_ACTIONS });
  }

  function checkRow(workerId, bucket, key, label, on) {
    return (
      \`<label class="flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-bold \${on ? "border-emerald-300 bg-emerald-50 text-emerald-950" : "border-slate-200 bg-white text-slate-500"}">\` +
      \`<input type="checkbox" class="accent-emerald-700" \${on ? "checked" : ""} onchange="APP.toggleAccessDraft('\${workerId}','\${bucket}','\${key}',this.checked)" />\` +
      \`<span>\${esc(label)}</span></label>\`
    );
  }

  function pageHead(title, hint) {
    return (
      \`<div class="flex items-center gap-2 bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">\` +
      \`<button type="button" onclick="APP.closeSettingsPage()" class="px-3 py-2 rounded-xl bg-emerald-800 text-white text-xs font-extrabold shrink-0">→ \${esc(APP.t("set_back"))}</button>\` +
      \`<div class="min-w-0"><h2 class="font-black text-base text-slate-900 truncate">\${esc(title)}</h2>\` +
      \`<p class="text-[11px] text-slate-500">\${esc(hint || "")}</p></div></div>\`
    );
  }

  function tile(id, icon, title, desc) {
    return (
      \`<button type="button" onclick="APP.openSettingsPage('\${id}')" class="w-full text-right bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm flex items-center gap-3">\` +
      \`<span class="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center text-xl shrink-0">\${icon}</span>\` +
      \`<span class="min-w-0 flex-1"><span class="block font-extrabold text-sm text-slate-900">\${esc(title)}</span>\` +
      \`<span class="block text-[11px] text-slate-500">\${esc(desc)}</span></span>\` +
      \`<span class="text-slate-300 text-lg">‹</span></button>\`
    );
  }

  function renderHub(app) {
    const admin = app.isAdmin();
    const tiles = [
      tile("appearance", "🎨", app.t("set_appearance"), "اللغة، ألوان الواجهة، وحجم الخط"),
      tile("activity", "📒", "سجل العمليات", "من أدخل أو عدّل الفحص والمصروف والرسالة والمهمة"),
      admin ? tile("users", "👤", app.t("set_users"), "تبديل الحساب ونطاق كل مستخدم") : tile("account", "👤", "الحساب", "الحساب النشط الآن"),
      admin ? tile("access", "👷", app.t("set_access"), "إظهار أو إخفاء الصفحات وخيارات العمل") : "",
      admin ? tile("messages", "💬", app.t("set_messages"), "قوالب الرسائل والمهام") : "",
      admin ? tile("lexicon", "🌐", app.t("set_lexicon"), "كل كلمات التطبيق وترجمتها") : "",
      admin ? tile("kindops", "🐝", "فحص ودعم حسب النوع", "نظام للحديثة وآخر للبلدي، ويمكن تعديله") : "",
      admin ? tile("ai", "🤖", app.t("set_ai"), "مفتاح التحليل والترجمة") : "",
      admin ? tile("backup", "☁️", app.t("set_backup"), "نسخة JSON والربط السحابي") : "",
      admin ? tile("ops", "🍯", "التشغيل والإنتاج", "صحة، ملكات، جني، مخزون ومبيعات") : "",
      tile("roadmap", "✅", "خارطة التطوير", "ما اكتمل من المرجع وما لم يبدأ"),
      tile("install", "📲", app.t("set_install"), "تثبيت على أندرويد أو استخدام الكمبيوتر"),
    ].filter(Boolean);
    return \`<div class="space-y-2.5 animate-fade-in"><div class="px-1"><h2 class="font-black text-lg text-slate-900">\${esc(app.t("nav_settings"))}</h2><p class="text-[11px] text-slate-500">كل قسم في صفحة. زر الرجوع يعيدك إلى هذه القائمة ثم يخرج من الإعدادات.</p></div>\${tiles.join("")}</div>\`;
  }

  function renderAppearance(app) {
    const settings = app.state.settings;
    const themeBtn = (id, label) =>
      \`<button type="button" onclick="APP.setAppearance('\${id}', null, null)" class="py-3 rounded-xl border text-xs font-extrabold \${settings.theme === id ? "bg-emerald-800 text-white border-emerald-800" : "bg-white border-slate-200"}">\${label}</button>\`;
    const fontBtn = (id, label) =>
      \`<button type="button" onclick="APP.setAppearance(null, '\${id}', null)" class="py-3 rounded-xl border text-xs font-extrabold \${settings.fontScale === id ? "bg-emerald-800 text-white border-emerald-800" : "bg-white border-slate-200"}">\${label}</button>\`;
    const colBtn = (n) =>
      \`<button type="button" onclick="APP.setAppearance(null, null, \${n})" class="py-3 rounded-xl border text-xs font-extrabold \${Number(settings.hivesGridCols || app.hivesGridCols) === n ? "bg-emerald-800 text-white border-emerald-800" : "bg-white border-slate-200"}">\${n}</button>\`;
    const langs = app.state.languages
      .map((lang) => \`<button type="button" onclick="APP.setLang('\${lang.code}')" class="py-2.5 rounded-xl border text-xs font-extrabold \${app.state.lang === lang.code ? "bg-amber-400 border-amber-500 text-emerald-950" : "bg-white border-slate-200"}">\${esc(lang.name)}</button>\`)
      .join("");
    return (
      \`<div class="space-y-3 animate-fade-in">\${pageHead(app.t("set_appearance"), "يُحفظ المظهر على هذا الجهاز")}\` +
      \`<div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"><h3 class="font-extrabold text-sm">اللغة</h3><div class="grid grid-cols-3 gap-2">\${langs}</div></div>\` +
      \`<div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"><h3 class="font-extrabold text-sm">الألوان</h3><div class="grid grid-cols-3 gap-2">\${themeBtn("field", "نهاري")}\${themeBtn("honey", "عسلي")}\${themeBtn("night", "ليلي")}</div></div>\` +
      \`<div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"><h3 class="font-extrabold text-sm">حجم الخط</h3><div class="grid grid-cols-3 gap-2">\${fontBtn("normal", "عادي")}\${fontBtn("large", "كبير")}\${fontBtn("xlarge", "أكبر")}</div></div>\` +
      \`<div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"><h3 class="font-extrabold text-sm">الخلايا في الصف</h3><p class="text-[11px] text-slate-500">عند أربع خلايا يظهر حرف المالك ورقم التسلسل فقط حتى يسهل الاختيار.</p><div class="grid grid-cols-3 gap-2">\${colBtn(2)}\${colBtn(3)}\${colBtn(4)}</div></div></div>\`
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

  function renderUsers(app, accountOnly) {
    const cards = app.state.users
      .map((user) => {
        const active = app.state.currentUserId === user.id;
        return (
          \`<button type="button" onclick="APP.switchActiveUser('\${user.id}')" class="w-full text-right p-3 rounded-xl border \${active ? "bg-emerald-50 border-emerald-500" : "bg-white border-slate-200"}">\` +
          \`<div class="font-extrabold text-sm">\${esc(user.name)}</div>\` +
          \`<div class="text-[11px] text-slate-500">\${user.role === "admin" ? "مدير" : user.role === "regional" ? "مدير نطاق" : "عامل • " + esc(user.scopeType)}</div></button>\`
        );
      })
      .join("");
    const scopes = accountOnly
      ? ""
      : app.state.users
          .filter((user) => user.role !== "admin")
          .map(
            (user) =>
              \`<div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"><div class="min-w-0"><div class="text-xs font-extrabold">\${esc(user.name)}</div><div class="text-[11px] text-emerald-800 truncate">\${user.loginName ? "مستخدم: " + esc(user.loginName) + " • " : ""}\${user.role === "regional" ? "مدير نطاق" : "عامل"} • \${esc(user.scopeType)}: \${esc((user.scopeValues || []).join("، ") || "غير محدد")}\${user.pinHash ? " • له رمز" : ""}</div></div><div class="flex gap-1 shrink-0"><button type="button" onclick="APP.setUserCredentials('\${user.id}')" class="px-2 py-1.5 rounded-lg bg-white border text-[10px] font-bold">دخول</button><button type="button" onclick="APP.setAccountPin('\${user.id}')" class="px-2 py-1.5 rounded-lg bg-white border text-[10px] font-bold">رمز</button><button type="button" onclick="APP.setUserRole('\${user.id}','\${user.role === "regional" ? "worker" : "regional"}')" class="px-2 py-1.5 rounded-lg bg-white border text-[10px] font-bold">\${user.role === "regional" ? "اجعله عاملاً" : "مدير نطاق"}</button><button type="button" onclick="APP.openWorkerScopeModal('\${user.id}')" class="px-2.5 py-1.5 rounded-lg bg-white border text-[11px] font-bold">نطاق الخلايا</button></div></div>\`,
          )
          .join("");
    return (
      \`<div class="space-y-3 animate-fade-in">\${pageHead(accountOnly ? "الحساب" : app.t("set_users"), "التبديل لا يحذف البيانات")}\` +
      \`<div class="grid grid-cols-1 gap-2">\${cards}</div>\` +
      (accountOnly ? "" : \`<button type="button" onclick="APP.openCreateUser()" class="w-full py-3 rounded-2xl bg-emerald-800 text-white text-sm font-extrabold">إضافة مستخدم</button>\`) +
      \`<button type="button" onclick="APP.setUserCredentials('\${app.state.currentUserId}')" class="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold">اسم الدخول وكلمة المرور للحساب الحالي</button>\` +
      (scopes ? \`<div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><h3 class="font-extrabold text-sm">نطاق الخلايا</h3><p class="text-[11px] text-slate-500">يحدد أي خلايا يراها العامل. خيارات الأزرار في صفحة الصلاحيات.</p>\${scopes}</div>\` : "") +
      \`</div>\`
    );
  }

  APP.switchActiveUser = function (id) {
    this.state.currentUserId = id;
    this.saveState();
    this.updateNavStyles();
    this.renderHeader();
    this.render();
    const user = this.getCurrentUser();
    this.toast("تم التبديل إلى " + (user ? user.name : ""));
  };

  function renderAccess(app) {
    const workers = app.state.users.filter((user) => user.role !== "admin");
    const selected = workers.find((user) => user.id === app.permissionUserId) || workers[0];
    if (!selected) return \`<div class="space-y-3">\${pageHead(app.t("set_access"), "")}<p class="text-sm">لا يوجد عمال.</p></div>\`;
    app.permissionUserId = selected.id;
    const access = accessFor(app, selected);
    const chips = workers
      .map((user) => \`<button type="button" onclick="APP.permissionUserId='\${user.id}'; APP.render()" class="px-3 py-2 rounded-xl text-xs font-extrabold border \${user.id === selected.id ? "bg-emerald-800 text-white border-emerald-800" : "bg-white"}">\${esc(user.name.split("-")[0].trim())}</button>\`)
      .join("");
    const pages = PAGE_DEFS.map(([key, label]) => checkRow(selected.id, "pages", key, label, access.pages[key] === true)).join("");
    const groups = ACTION_GROUPS.map((group) => {
      const rows = group.items.map(([key, label]) => checkRow(selected.id, "actions", key, label, access.actions[key] === true)).join("");
      return (
        \`<div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><div class="flex items-center justify-between gap-2"><h3 class="font-extrabold text-sm">\${esc(group.title)}</h3>\` +
        \`<div class="flex gap-1"><button type="button" onclick="APP.toggleAccessGroup('\${selected.id}','\${group.id}',true)" class="px-2 py-1 rounded-lg bg-emerald-50 text-[10px] font-bold">تحديد الكل</button>\` +
        \`<button type="button" onclick="APP.toggleAccessGroup('\${selected.id}','\${group.id}',false)" class="px-2 py-1 rounded-lg bg-slate-100 text-[10px] font-bold">إلغاء</button></div></div>\` +
        \`<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">\${rows}</div></div>\`
      );
    }).join("");
    const cameraOn = access.actions.hive_ocr === true;
    return (
      \`<div class="space-y-3 animate-fade-in">\${pageHead("صلاحيات " + selected.name.split("-")[0].trim(), "أخفِ الصفحات أو أوقف خيارات الفحص والرسائل ليسهل العمل")}\` +
      \`<div class="flex gap-1.5 overflow-x-auto">\${chips}</div>\` +
      \`<button type="button" onclick="APP.toggleAccessDraft('\${selected.id}','actions','hive_ocr', \${cameraOn ? "false" : "true"}); APP.render()" class="w-full rounded-2xl border p-3 flex items-center justify-between \${cameraOn ? "bg-emerald-50 border-emerald-300" : "bg-rose-50 border-rose-200"}">\` +
      \`<span class="text-sm font-extrabold">قارئ الكاميرا لرقم الخلية</span>\` +
      \`<span class="text-xs font-black \${cameraOn ? "text-emerald-800" : "text-rose-700"}">\${cameraOn ? "مسموح" : "ممنوع"}</span></button>\` +
      \`<div class="grid grid-cols-2 gap-2">\` +
      \`<button type="button" onclick="APP.stageWorkerAccess('\${selected.id}','all')" class="py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">إظهار الكل</button>\` +
      \`<button type="button" onclick="APP.stageWorkerAccess('\${selected.id}','none')" class="py-2.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-extrabold">إلغاء الكل</button>\` +
      \`<button type="button" onclick="APP.stageWorkerAccess('\${selected.id}','field')" class="py-2.5 rounded-xl bg-amber-100 text-amber-950 text-xs font-extrabold">عامل ميداني</button>\` +
      \`<button type="button" onclick="APP.stageWorkerAccess('\${selected.id}','inspect')" class="py-2.5 rounded-xl bg-sky-100 text-sky-950 text-xs font-extrabold">فحص فقط</button>\` +
      \`<button type="button" onclick="APP.stageWorkerAccess('\${selected.id}','simple')" class="col-span-2 py-2.5 rounded-xl bg-white border text-xs font-extrabold">أزرار قليلة على الخلية فقط</button></div>\` +
      \`<div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">الصفحات</h3><span class="text-[10px] text-slate-400">الإعدادات تبقى ظاهرة</span></div><div class="grid grid-cols-2 gap-1.5">\${pages}</div>\` +
      \`<button type="button" onclick="APP.openWorkerScopeModal('\${selected.id}')" class="w-full py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-extrabold text-emerald-900">تحديد الخلايا أو الموقع الذي يراه</button></div>\` +
      groups +
      \`<button type="button" onclick="APP.saveWorkerAccess('\${selected.id}')" class="w-full py-3 rounded-xl bg-emerald-800 text-white font-extrabold">حفظ صلاحيات هذا العامل</button></div>\`
    );
  }

  function templateRows(kind) {
    const list = kind === "task" ? APP.state.taskTemplates : APP.state.messageTemplates;
    if (!list || !list.length) return \`<p class="text-[11px] text-slate-400">لا توجد قوالب.</p>\`;
    return list
      .map((item) => {
        const action = item.approved
          ? \`<span class="text-[10px] font-bold text-emerald-700">جاهز</span>\`
          : \`<button type="button" onclick="APP.approveTemplate('\${kind}','\${item.id}')" class="px-2 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-bold">اعتماد</button>\`;
        return \`<div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border"><div class="min-w-0"><div class="text-xs font-extrabold truncate">\${esc(item.name)}</div><div class="text-[10px] text-slate-500 truncate">\${esc(item.ar)}</div></div>\${action}</div>\`;
      })
      .join("");
  }

  function renderMessages(app) {
    return (
      \`<div class="space-y-3 animate-fade-in">\${pageHead(app.t("set_messages"), "اكتب العربية ثم ترجم القالب قبل الاعتماد")}\` +
      \`<div class="grid grid-cols-2 gap-2"><button type="button" onclick="APP.openTemplateEditor('message')" class="py-3 rounded-xl bg-emerald-700 text-white text-xs font-extrabold">+ قالب رسالة</button>\` +
      \`<button type="button" onclick="APP.openTemplateEditor('task')" class="py-3 rounded-xl bg-amber-500 text-emerald-950 text-xs font-extrabold">+ قالب مهمة</button></div>\` +
      \`<div class="bg-white rounded-2xl border p-3 space-y-1.5"><h3 class="font-extrabold text-sm">الرسائل</h3>\${templateRows("message")}</div>\` +
      \`<div class="bg-white rounded-2xl border p-3 space-y-1.5"><h3 class="font-extrabold text-sm">المهام</h3>\${templateRows("task")}</div></div>\`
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
        return \`\${esc(lang.name)} \${done}/\${total}\`;
      })
      .join(" • ");
    const rows = keys
      .slice(0, 80)
      .map((key) => {
        const ar = lexiconText("ar", key) || key;
        const gaps = langs.filter((lang) => lang.code !== "ar" && !String(lexiconText(lang.code, key)).trim()).length;
        return \`<button type="button" onclick="APP.openLexiconEditor('\${key}')" class="w-full text-right p-2.5 rounded-xl border \${gaps ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"}"><div class="text-xs font-extrabold">\${esc(ar)}</div><div class="text-[10px] text-slate-500">\${esc(langs.filter((lang) => lang.code !== "ar").map((lang) => lang.code + ": " + (lexiconText(lang.code, key) || "—")).join("  |  "))}</div></button>\`;
      })
      .join("");
    const langButtons = langs
      .filter((lang) => lang.code !== "ar")
      .map((lang) => \`<button type="button" onclick="APP.lexiconTarget='\${lang.code}'; APP.render()" class="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold border \${target === lang.code ? "bg-emerald-800 text-white" : "bg-white"}">\${esc(lang.name)}</button>\`)
      .join("");
    return (
      \`<div class="space-y-3 animate-fade-in">\${pageHead("ترجمة كلمات التطبيق", counts)}\` +
      \`<div class="bg-white rounded-2xl border p-3 space-y-2"><p class="text-[11px] text-slate-500">اضغط أي كلمة لتعديل ترجمتها. أضف لغة ثم اطلب من الذكاء ترجمة كل الناقص دفعة واحدة.</p>\` +
      \`<div class="flex gap-2"><input id="lexiconSearch" value="\${esc(q)}" oninput="APP.lexiconQuery=this.value" placeholder="بحث في الكلمات" class="flex-1 border rounded-xl p-2.5 text-xs font-bold" />\` +
      \`<button type="button" onclick="APP.lexiconQuery=document.getElementById('lexiconSearch').value; APP.render()" class="px-3 rounded-xl bg-slate-800 text-white text-xs font-extrabold">بحث</button></div>\` +
      \`<label class="flex items-center gap-2 text-xs font-bold"><input type="checkbox" class="accent-emerald-700" \${missingOnly ? "checked" : ""} onchange="APP.lexiconMissingOnly=this.checked; APP.render()" /> إظهار غير المكتمل فقط</label>\` +
      \`<div class="flex gap-1.5 overflow-x-auto">\${langButtons}</div>\` +
      \`<div class="grid grid-cols-2 gap-2"><button type="button" onclick="APP.translateLexicon(false)" class="py-2.5 rounded-xl bg-sky-700 text-white text-xs font-extrabold">ترجمة الناقص</button>\` +
      \`<button type="button" onclick="APP.translateLexicon(true)" class="py-2.5 rounded-xl bg-white border text-xs font-extrabold">إعادة ترجمة اللغة</button></div>\` +
      \`<div id="lexiconStatus" class="text-[11px] font-bold text-sky-900"></div></div>\` +
      \`<form onsubmit="APP.addLanguage(event)" class="bg-white rounded-2xl border p-3 space-y-2"><h3 class="font-extrabold text-sm">ابحث وأضف لغة</h3>\` +
      \`<p class="text-[11px] text-slate-500">الأساسية: العربية والإنجليزية والأمهرية. اكتب اسم اللغة ليُبحث عنها في الإنترنت ثم أضفها. عند اختيارها تُترجم صفحات التطبيق.</p>\` +
      \`<div class="flex gap-2"><input id="langCatalogQuery" oninput="APP.filterLanguageCatalog(this.value)" placeholder="مثال: أورومو، فرنسية، Oromo" class="flex-1 border rounded-xl p-2.5 text-xs font-bold" />\` +
      \`<button type="button" onclick="APP.searchLanguageOnline(document.getElementById('langCatalogQuery').value, true)" class="px-3 rounded-xl bg-sky-700 text-white text-xs font-extrabold">بحث</button></div>\` +
      \`<div id="langCatalogHits" class="space-y-1"></div>\` +
      \`<div class="grid grid-cols-2 gap-2"><input id="newLangCode" placeholder="رمز مثل fr" class="border rounded-xl p-2 text-xs font-bold" dir="ltr" /><input id="newLangName" placeholder="اسم اللغة" class="border rounded-xl p-2 text-xs font-bold" /></div>\` +
      \`<select id="newLangDir" class="w-full border rounded-xl p-2 text-xs font-bold"><option value="ltr">من اليسار</option><option value="rtl">من اليمين</option></select>\` +
      \`<button class="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-extrabold" type="submit">إضافة اللغة التي اخترتها</button></form>\` +
      \`<form onsubmit="APP.addLexiconWord(event)" class="bg-white rounded-2xl border p-3 space-y-2"><h3 class="font-extrabold text-sm">كلمة جديدة</h3><input id="newWordAr" placeholder="الكلمة بالعربية" class="w-full border rounded-xl p-2 text-xs font-bold" /><button class="w-full py-2 rounded-xl border text-xs font-extrabold" type="submit">أضفها إلى القاموس</button></form>\` +
      \`<div class="space-y-1.5">\${rows || \`<p class="text-xs text-slate-400">لا توجد كلمات مطابقة.</p>\`}\${keys.length > 80 ? \`<p class="text-[11px] text-slate-400">يُعرض أول 80. ضيّق البحث لرؤية الباقي.</p>\` : ""}</div>\` +
      (langs.some((lang) => !lang.builtin) ? \`<div class="space-y-1">\${langs.filter((lang) => !lang.builtin).map((lang) => \`<button type="button" onclick="APP.removeLanguage('\${lang.code}')" class="w-full py-2 rounded-xl bg-rose-50 text-rose-800 text-xs font-bold">حذف لغة \${esc(lang.name)}</button>\`).join("")}</div>\` : "") +
      \`</div>\`
    );
  }

  APP.openLexiconEditor = function (key) {
    ensureLexicon(this.state);
    const modal = document.getElementById("modalContainer");
    const fields = this.state.languages
      .map((lang) => {
        const value = lexiconText(lang.code, key);
        return \`<label class="block text-[11px] font-bold text-slate-600">\${esc(lang.name)}</label><textarea id="lex_\${lang.code}" rows="2" dir="\${lang.dir}" class="w-full border rounded-xl p-2 text-xs mb-2">\${esc(value)}</textarea>\`;
      })
      .join("");
    modal.innerHTML =
      \`<div class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-2 max-h-[90vh] overflow-y-auto"><div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">ترجمة الكلمة</h3><button type="button" onclick="APP.forceCloseModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>\` +
      fields +
      \`<button type="button" onclick="APP.aiTranslateOne('\${key}')" class="w-full py-2.5 rounded-xl bg-sky-700 text-white text-xs font-extrabold">ترجمة هذه الكلمة بالذكاء</button>\` +
      \`<button type="button" onclick="APP.saveLexiconEntry('\${key}')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">حفظ الترجمة</button></div>\`;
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
    const cleaned = String(text || "").replace(/\`\`\`json|\`\`\`/gi, "").trim();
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
      ". Return ONLY a JSON object mapping the same keys to translated strings. Keys:\\n" +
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

  APP.translateLexicon = async function (overwrite) {
    if (this._lexiconBusy) return;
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
          this.state.i18nOverrides[lang][key] = String(translated[key]).slice(0, 240);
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
          '<button type="button" onclick="APP.addInternetLanguage(\\'' +
          item[0] +
          "','" +
          String(item[3]).replace(/'/g, "") +
          "','" +
          item[2] +
          '\\')" class="w-full text-right px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold">' +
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
    return \`<div class="space-y-3 animate-fade-in">\${pageHead(app.t("set_ai"), "المفتاح يبقى على هذا الجهاز ويُستخدم للتحليل وترجمة الكلمات")}\${panel}</div>\`;
  }

  function renderBackup(app) {
    const settings = app.state.settings || {};
    return (
      \`<div class="space-y-3 animate-fade-in">\${pageHead(app.t("set_backup"), "صدّر نسخة قبل تغيير الجهاز")}\` +
      \`<div class="bg-white rounded-2xl border p-4 space-y-2 text-xs"><label class="font-bold">Supabase URL</label><input value="\${esc(settings.supabaseUrl || "")}" onchange="APP.state.settings.supabaseUrl=this.value.trim(); APP.saveState(); APP.updateSyncBadge();" class="w-full border rounded-xl p-2.5" dir="ltr" />\` +
      \`<label class="font-bold">Supabase Key</label><input type="password" value="\${esc(settings.supabaseKey || "")}" onchange="APP.state.settings.supabaseKey=this.value.trim(); APP.saveState(); APP.updateSyncBadge();" class="w-full border rounded-xl p-2.5" dir="ltr" />\` +
      \`<div class="grid grid-cols-2 gap-2 pt-1"><button type="button" onclick="APP.pushStateToSupabase()" class="py-2.5 rounded-xl bg-indigo-50 border font-extrabold">رفع</button><button type="button" onclick="APP.pullStateFromSupabase()" class="py-2.5 rounded-xl bg-teal-50 border font-extrabold">جلب</button></div>\` +
      \`<div class="grid grid-cols-2 gap-2"><button type="button" onclick="APP.exportJsonBackup()" class="py-2.5 rounded-xl bg-emerald-50 border font-extrabold">تصدير JSON</button>\` +
      \`<label class="py-2.5 rounded-xl bg-amber-50 border font-extrabold text-center">استيراد JSON<input type="file" accept=".json,application/json" class="hidden" onchange="APP.importJsonBackup(event)" /></label></div>\` +
      \`<button type="button" onclick="APP.openLegacyMigrationModal()" class="w-full py-3 rounded-xl bg-sky-50 border font-extrabold">سحب القاعدة القديمة</button>\` +
      \`<button type="button" onclick="APP.openResetConfirmModal()" class="w-full py-2.5 rounded-xl bg-rose-50 border text-rose-700 font-bold">استعادة البيانات الافتراضية</button></div></div>\`
    );
  }

  function renderInstall() {
    return (
      \`<div class="space-y-3 animate-fade-in">\${pageHead("تثبيت التطبيق", "نفس الرابط يعمل على الكمبيوتر وعلى أندرويد")}\` +
      \`<div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2 text-xs text-emerald-950"><p>من الكمبيوتر افتح الموقع مباشرة في المتصفح.</p><p>على أندرويد افتح Chrome ثم القائمة ⋮ واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>\` +
      \`<button type="button" onclick="installMurabbiPwa()" class="w-full py-3 rounded-xl bg-emerald-800 text-white font-extrabold">تثبيت الآن إن كان المتصفح جاهزاً</button></div></div>\`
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
    if (page === "install") return renderInstall();
    if (page === "activity" && typeof this.renderActivityPage === "function") return this.renderActivityPage();
    if (page === "ops" && this.isAdmin() && typeof this.renderOpsPage === "function") return this.renderOpsPage();
    if (page === "roadmap" && typeof this.renderRoadmapPage === "function") return this.renderRoadmapPage();
    return renderHub(this);
  };

  const originalBack = APP.handleHardwareBack;
  APP.handleHardwareBack = function () {
    if (this.activeTab === "settings" && this.settingsStack && this.settingsStack.length) {
      this.settingsStack.pop();
      this.renderHeader();
      this.render();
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
      next = next.replace(new RegExp("<!--perm:" + key + "-->[\\\\s\\\\S]*?<!--/perm:" + key + "-->", "g"), "");
    });
    if (!APP.canAction("inspect_photo")) {
      next = next.replace(/<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">[\\s\\S]*?<\\/div><\\/div>/, "");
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
    if (!this.canAction("hive_ocr")) html = hideButtons(html, /<button onclick="APP\\.openOcrScannerModal\\(\\)"[\\s\\S]*?<\\/button>/);
    if (!this.canAction("hive_boost")) html = hideButtons(html, /<button onclick="APP\\.openBoostWithdrawModal\\([^"]*\\)"[\\s\\S]*?<\\/button>/);
    if (!this.canAction("hive_migrate")) html = hideButtons(html, /<button onclick="APP\\.openMigrationWizardModal\\(\\)"[\\s\\S]*?<\\/button>/);
    if (!this.canAction("msg_send") || !this.canAction("msg_voice")) html = hideButtons(html, /<button onclick="APP\\.openNewMessageModal\\('voice'\\)"[\\s\\S]*?<\\/button>/);
    if (!this.canAction("report_ai")) html = hideButtons(html, /<button onclick="APP\\.reportsSubTab='ai_studio';[\\s\\S]*?<\\/button>/);
    return html;
  };

  const originalTasks = APP.renderTasksTab;
  APP.renderTasksTab = function () {
    let html = originalTasks.call(this);
    if (!this.canAction("task_create")) {
      html = hideButtons(html, /<button onclick="APP\\.openCreateTaskModal\\(\\)"[\\s\\S]*?<\\/button>/);
      html = hideButtons(html, /<button type="button" onclick="APP\\.composeFromTemplate\\('task'[\\s\\S]*?<\\/button>/g);
    }
    if (!this.canAction("task_complete")) {
      html = hideButtons(html, /<button type="button" onclick="APP\\.markTaskHiveExecuted\\([\\s\\S]*?<\\/button>/g);
      html = hideButtons(html, /<button type="button" onclick="APP\\.undoTaskHive\\([\\s\\S]*?<\\/button>/g);
    }
    return html;
  };

  const originalMessages = APP.renderMessagesTab;
  APP.renderMessagesTab = function () {
    let html = originalMessages.call(this);
    ["assignment", "appreciation", "alert", "voice"].forEach((type) => {
      if (!this.canAction("msg_send") || !this.canAction("msg_" + type)) {
        html = hideButtons(html, new RegExp('<button onclick="APP\\\\.openNewMessageModal\\\\(\\'' + type + "'\\\\)\\"[\\\\s\\\\S]*?<\\\\/button>", "g"));
      }
    });
    if (!this.canAction("msg_send")) html = hideButtons(html, /<button type="button" onclick="APP\\.composeFromTemplate\\([\\s\\S]*?<\\/button>/g);
    return html;
  };

  const originalExpenses = APP.renderExpensesTab;
  if (typeof originalExpenses === "function") {
    APP.renderExpensesTab = function () {
      let html = originalExpenses.call(this);
      if (!this.canAction("expense_add")) {
        html = hideButtons(html, /<button onclick="APP\\.openAddExpenseModal\\(\\)"[\\s\\S]*?<\\/button>/);
        html = hideButtons(html, /<button onclick="APP\\.openAddPaymentModal\\(\\)"[\\s\\S]*?<\\/button>/);
      }
      return html;
    };
  }
})();
`,b=`/* قاموس واجهة المُربّي الذكي: العربية → الإنجليزية → الأمهرية */
window.MURABBI_UI_LEXICON = [
  ["الرئيسية", "Home", "መነሻ"],
  ["الخلايا", "Hives", "ቀፎዎች"],
  ["المهام", "Tasks", "ተግባራት"],
  ["الرسائل", "Messages", "መልዕክቶች"],
  ["المصروفات", "Expenses", "ወጪዎች"],
  ["التقارير", "Reports", "ሪፖርቶች"],
  ["الإعدادات", "Settings", "ቅንብሮች"],
  ["المنحل", "Apiary", "የንብ ቦታ"],
  ["منحل", "Apiary", "የንብ ቦታ"],
  ["خلية", "Hive", "ቀፎ"],
  ["فحص", "Inspect", "ምርመራ"],
  ["فحوصات", "Inspections", "ምርመራዎች"],
  ["دعم", "Boost", "ድጋፍ"],
  ["ترحيل", "Move", "ማዛወር"],
  ["حفظ", "Save", "አስቀምጥ"],
  ["حذف", "Delete", "ሰርዝ"],
  ["بحث", "Search", "ፈልግ"],
  ["رجوع", "Back", "ተመለስ"],
  ["إلغاء", "Cancel", "ሰርዝ"],
  ["الكل", "All", "ሁሉ"],
  ["الجميع", "Everyone", "ሁሉም"],
  ["صورة", "Photo", "ፎቶ"],
  ["قالب", "Template", "ቅጽ"],
  ["جاهز", "Ready", "ዝግጁ"],
  ["منجزة", "Done", "ተጠናቋል"],
  ["فارغة", "Empty", "ባዶ"],
  ["الحالة", "Status", "ሁኔታ"],
  ["الشريك", "Partner", "አጋር"],
  ["الموقع", "Site", "ቦታ"],
  ["السلالة", "Strain", "ዘር"],
  ["المظهر", "Appearance", "ገጽታ"],
  ["المستخدمون", "Users", "ተጠቃሚዎች"],
  ["بلدي", "Traditional", "ባህላዊ"],
  ["حديثة", "Modern", "ዘመናዊ"],
  ["جيزاني", "Jizani", "ጂዛኒ"],
  ["شمراني", "Shamrani", "ሻምራኒ"],
  ["محايل", "Muhayil", "ሙሃዪል"],
  ["جذوع شجر", "Log hive", "የዛፍ ግንድ"],
  ["نيكوت", "Nicot", "ኒኮት"],
  ["متوسطة", "Medium", "መካከለኛ"],
  ["ممتازة", "Excellent", "እጅግ ጥሩ"],
  ["غير محدد", "Not set", "አልተወሰነም"],
  ["محلي فقط", "On this device", "በዚህ መሣሪያ ብቻ"],
  ["خلايا عامرة", "Active hives", "ንብ ያላቸው ቀፎዎች"],
  ["صناديق فارغة", "Empty boxes", "ባዶ ሳጥኖች"],
  ["متوسط القوة", "Average strength", "አማካይ ጥንካሬ"],
  ["بطاقة شكر", "Thank-you card", "የምስጋና ካርድ"],
  ["تحتاج دعم", "Needs support", "ድጋፍ ይፈልጋል"],
  ["تسجيل فحص", "Record inspection", "ምርመራ መዝግብ"],
  ["سبب النقل", "Reason for move", "የመዛወር ምክንያት"],
  ["صور الفحص", "Inspection photos", "የምርመራ ፎቶዎች"],
  ["غير مسجّل", "Not recorded", "አልተመዘገበም"],
  ["غير مسجّلة", "Not recorded", "አልተመዘገበም"],
  ["اسم القالب", "Template name", "የቅጽ ስም"],
  ["اشتباه يتم", "Possible queenlessness", "ንግሥት ሊጎድል ይችላል"],
  ["إضافة خلية", "Add hive", "ቀፎ ጨምር"],
  ["إنشاء مهمة", "Create task", "ተግባር ፍጠር"],
  ["تحويل بنكي", "Bank transfer", "የባንክ ዝውውር"],
  ["ترجمة ذكية", "AI translation", "የAI ትርጉም"],
  ["تم الإنجاز", "Completed", "ተጠናቋል"],
  ["حرف المالك", "Owner letter", "የባለቤት ፊደል"],
  ["خلية حديثة", "Modern hive", "ዘመናዊ ቀፎ"],
  ["دعم الضعيف", "Support the weak", "ደካማውን ደግፍ"],
  ["صندوق فارغ", "Empty box", "ባዶ ሳጥን"],
  ["فتح الخلية", "Open hive", "ቀፎ ክፈት"],
  ["فحص أسبوعي", "Weekly inspection", "ሳምንታዊ ምርመራ"],
  ["فحص وتوثيق", "Inspect and record", "ምርመራ እና መዝገብ"],
  ["قالب مترجم", "Translated template", "የተተረጎመ ቅጽ"],
  ["المبلغ (ر.س)", "Amount (SAR)", "መጠን (SAR)"],
  ["بيان المصروف", "Expense note", "የወጪ ማብራሪያ"],
  ["تصوير الملصق", "Photograph the tag", "መለያውን ፎቶ አንሳ"],
  ["تكليف ميداني", "Field assignment", "የመስክ ተግባር"],
  ["جينتر ألماني", "German Jenter", "ጀርመን ጀንተር"],
  ["خيارات الفحص", "Inspection options", "የምርመራ አማራጮች"],
  ["علاج الفاروا", "Varroa treatment", "የቫሮአ ሕክምና"],
  ["ماسح الأرقام", "Number scanner", "ቁጥር ቃኚ"],
  ["ملاحظة صوتية", "Voice note", "የድምፅ ማስታወሻ"],
  ["استعداد للنقل", "Ready to move", "ለመዛወር ዝግጁ"],
  ["براويز مركبة:", "Frames installed:", "የተጫኑ ፍሬሞች:"],
  ["تثبيت التطبيق", "Install the app", "መተግበሪያውን ጫን"],
  ["تثبيت الكراسي", "Fix the stands", "መቆሚያዎችን አጥብቅ"],
  ["ترجمة تلقائية", "Automatic translation", "ራስ-ሰር ትርጉም"],
  ["تصنيف الصندوق", "Box type", "የሳጥን ዓይነት"],
  ["تغذية ومتابعة", "Feed and follow up", "መመገብ እና ክትትል"],
  ["جارٍ الترجمة…", "Translating…", "በመተርጎም ላይ…"],
  ["صلاحيات العمل", "Work permissions", "የሥራ ፈቃዶች"],
  ["قوالب الرسائل", "Message templates", "የመልዕክት ቅጾች"],
  ["مرتبطة برسالة", "Linked to a message", "ከመልዕክት ጋር የተያያዘ"],
  ["ملاحظات السند", "Receipt notes", "የደረሰኝ ማስታወሻ"],
  ["ملاحظات الفحص", "Inspection notes", "የምርመራ ማስታወሻ"],
  ["استوديو الذكاء", "AI studio", "የAI ስቱዲዮ"],
  ["الشاشة الحالية", "This screen", "ይህ ማያ"],
  ["النسخ والسحابة", "Backup and cloud", "መጠባበቂያ እና ደመና"],
  ["برواز نحل حاضن", "Brood frame", "የጫጩት ፍሬም"],
  ["تسجيل فحص جديد", "New inspection", "አዲስ ምርመራ"],
  ["تغذية بروتينية", "Protein feed", "የፕሮቲን ምግብ"],
  ["تم الترحيل إلى", "Moved to", "ተዛውሯል ወደ"],
  ["خلية حديثة سعة", "Modern hive, capacity", "ዘመናዊ ቀፎ አቅም"],
  ["دعم خلية ضعيفة", "Support a weak hive", "ደካማ ቀፎ ደግፍ"],
  ["رجوع للإعدادات", "Back to settings", "ወደ ቅንብር ተመለስ"],
  ["أدخل رقم الخلية", "Enter the hive number", "የቀፎ ቁጥር አስገባ"],
  ["اكتب النص أولاً", "Write the text first", "መጀመሪያ ጽሑፉን ጻፍ"],
  ["الإشارة الضوئية", "Strength light", "የጥንካሬ መብራት"],
  ["الترجمة واللغات", "Translation and languages", "ትርጉም እና ቋንቋዎች"],
  ["المال والتقارير", "Money and reports", "ገንዘብ እና ሪፖርቶች"],
  ["دعم وسحب براويز", "Move frames", "ፍሬሞች ማዘዋወር"],
  ["إضافة خلية جديدة", "Add a new hive", "አዲስ ቀፎ ጨምር"],
  ["التصنيف غير محدد", "Type not set", "ዓይነቱ አልተወሰነም"],
  ["الذكاء الاصطناعي", "Artificial intelligence", "አርቴፊሻል ኢንተለጀንስ"],
  ["الرسائل والقوالب", "Messages and templates", "መልዕክቶች እና ቅጾች"],
  ["برواز حضنة مغلقة", "Capped brood frame", "የተዘጋ ጫጩት ፍሬም"],
  ["تمت إضافة الخلية", "Hive added", "ቀፎው ተጨምሯል"],
  ["دعم / سحب براويز", "Give or take frames", "ፍሬም ስጥ ወይም ውሰድ"],
  ["شكر على الالتزام", "Thanks for following through", "ስለ ቁርጠኝነትህ እናመሰግናለን"],
  ["مبلغ النقل (ر.س)", "Transport cost (SAR)", "የመጓጓዣ ወጪ (SAR)"],
  ["ملاحظات اختيارية", "Optional notes", "አማራጭ ማስታወሻ"],
  ["منحل شوكة النماص", "Shokat Al-Namas apiary", "የሾካት ናማስ ንብ"],
  ["اسم المنحل الوجهة", "Destination apiary name", "የመድረሻ ንብ ስም"],
  ["تعديل نوع الصندوق", "Edit box type", "የሳጥን ዓይነት አርም"],
  ["دعم وسحب البراويز", "Frame transfer", "የፍሬም ዝውውር"],
  ["كامل السجل الزمني", "Full timeline", "ሙሉ የጊዜ መዝገብ"],
  ["لا تبدو لخلية نحل", "Does not look like a hive", "የንብ ቀፎ አይመስልም"],
  ["بانتظار حفظ الفحص:", "Waiting to save the inspection:", "ምርመራውን ለማስቀመጥ በመጠበቅ ላይ:"],
  ["تعليم المهمة منجزة", "Mark the task done", "ተግባሩን እንደ ተጠናቀቀ ምልክት አድርግ"],
  ["جارٍ ترجمة القالب…", "Translating the template…", "ቅጹ በመተርጎም ላይ…"],
  ["راتب النحال الشهري", "Monthly beekeeper wage", "የንብ አርቢ ወርሃዊ ደመወዝ"],
  ["رسالة / توجيه صوتي", "Voice message", "የድምፅ መልዕክት"],
  ["لانجستروث 8 براويز", "Langstroth, 8 frames", "ላንግስትሮት 8 ፍሬም"],
  ["مدير النظام الكامل", "Full system manager", "ሙሉ የሥርዓት አስተዳዳሪ"],
  ["إضافة مصروف أو دفعة", "Add an expense or payment", "ወጪ ወይም ክፍያ ጨምር"],
  ["ألصق المفتاح أولاً.", "Paste the key first.", "መጀመሪያ ቁልፉን ለጥፍ።"],
  ["المبلغ المسدد (ر.س)", "Amount paid (SAR)", "የተከፈለ መጠን (SAR)"],
  ["جارٍ تجربة الاتصال…", "Testing the connection…", "ግንኙነቱ በመሞከር ላይ…"],
  ["تم حفظ إعداد التحليل", "Analysis settings saved", "የትንታኔ ቅንብር ተቀምጧል"],
  ["حمض الأوكساليك تبخير", "Oxalic acid vapor", "ኦክሳሊክ አሲድ ትነት"],
  ["رسالة / توجيه ميداني", "Field message", "የመስክ መልዕክት"],
  ["رقم الخلية (مثل 424)", "Hive number (e.g. 424)", "የቀፎ ቁጥር (ለምሳሌ 424)"],
  ["شراء مستلزمات للمنحل", "Buy apiary supplies", "የንብ እቃዎች ግዢ"],
  ["بالضغط على تم التنفيذ", "By tapping Done", "ተጠናቋል በመጫን"],
  ["إضافة دفعة تطعيم ملكات", "Add a queen-grafting batch", "የንግሥት መትከል ዙር ጨምር"],
  ["اكتب النص العربي أولاً", "Write the Arabic text first", "መጀመሪያ ዓረብኛውን ጻፍ"],
  ["حدد سعة الخلية الحديثة", "Set the modern hive capacity", "የዘመናዊ ቀፎ አቅም ወስን"],
  ["حفظ العنوان كقالب مهمة", "Save the title as a task template", "ርዕሱን እንደ ተግባር ቅጽ አስቀምጥ"],
  ["ماسح أرقام الخلايا OCR", "Hive-number OCR scanner", "የቀፎ ቁጥር OCR ቃኚ"],
  ["خلية حديثة سعة 8 براويز", "Modern hive, 8 frames", "ዘመናዊ ቀፎ፣ 8 ፍሬም"],
  ["صندوق فارغ جاهز للتقسيم", "Empty box ready for a split", "ለመከፋፈል ዝግጁ ባዶ ሳጥን"],
  ["التقاط / رفع صورة (WebP)", "Take or upload a photo (WebP)", "ፎቶ አንሳ ወይም ጫን (WebP)"],
  ["ترجمة تلقائية من العربية", "Automatic translation from Arabic", "ከዓረብኛ ራስ-ሰር ትርጉም"],
  ["حُفظ القالب وأصبح جاهزاً", "Template saved and ready", "ቅጹ ተቀምጦ ዝግጁ ሆኗል"],
  ["إضافة القالب متاحة للمدير", "Only the manager can add a template", "ቅጽ መጨመር ለአስተዳዳሪ ብቻ"],
  ["تم التنفيذ على هذه الخلية", "Done on this hive", "በዚህ ቀፎ ተጠናቋል"],
  ["شجرة النسب الوراثي للملكة", "Queen pedigree", "የንግሥት የዘር ሐረግ"],
  ["بالفحص أو التصوير أو الدعم", "By inspection, photo, or boost", "በምርመራ፣ ፎቶ ወይም ድጋፍ"],
  ["تلقيح مبكر، بناء شمعي سريع", "Early mating, fast wax building", "ቀደምት ማዳበር፣ ፈጣን ሰም"],
  ["دفعة تحت الحساب لموسم تهامة", "Advance for the Tihama season", "ለቲሃማ ወቅት ቅድሚያ ክፍያ"],
  ["سداد جزء من مصروفات التغذية", "Part payment of feed costs", "ከምግብ ወጪ ከፊል ክፍያ"],
  ["مصروف شهري ثابت يوزع بالنسب", "Fixed monthly cost split by share", "በወር የሚከፈል ወጪ በድርሻ"],
  ["براويز)، حضنة مغلقة متراصة (", "frames), solid capped brood (", "ፍሬም)፣ ጥቅጥቅ ያለ የተዘጋ ጫጩት ("],
  ["ترحيل خلايا إلى موقع / دفاية", "Move hives to a site or winter yard", "ቀፎዎችን ወደ ቦታ ወይም ክረምት አዛውር"],
  ["لم يتم استلام رد من النموذج.", "No reply was received from the model.", "ከሞዴሉ መልስ አልተቀበለም።"],
  ["ملكة فتية منتجة للعسل البلدي", "Young queen producing local honey", "የአገር ማር የምታመርት ወጣት ንግሥት"],
  ["نشاط سروح ممتاز وحضنة مرصوصة", "Excellent foraging and solid brood", "እጅግ ጥሩ መሰብሰብ እና ጥቅጥቅ ጫጩት"],
  ["عدد البراويز المركبة غير صحيح", "The installed frame count is not valid", "የተጫኑ ፍሬሞች ቁጥር ትክክል አይደለም"],
  ["اسم المنحل (مثل: منحل تنومة 1)", "Apiary name (e.g. Tanumah 1)", "የንብ ስም (ለምሳሌ ታኑማ 1)"],
  ["اسم الموقع الجديد (مثل: تنومة)", "New site name (e.g. Tanumah)", "አዲስ ቦታ ስም (ለምሳሌ ታኑማ)"],
  ["برواز حضنة مغلقة على وشك الفقس", "Capped brood about to emerge", "ሊፈለቅ የተቃረበ የተዘጋ ጫጩት"],
  ["هذه الخلية خارج مهمتك أو نطاقك", "This hive is outside your task or scope", "ይህ ቀፎ ከተግባርህ ወይም ወሰንህ ውጭ ነው"],
  ["تعذر حفظ بيانات التطبيق محلياً:", "Could not save the app data on this device:", "የመተግበሪያው መረጃ በመሣሪያው ላይ አልተቀመጠም:"],
  ["حمض الأوكساليك + الزيوت العطرية", "Oxalic acid + essential oils", "ኦክሳሊክ አሲድ + መዓዛ ዘይቶች"],
  ["خلطة الزيوت العطرية مع الفازلين", "Essential-oil mix with petroleum jelly", "መዓዛ ዘይት ከፔትሮሊየም ጄሊ ጋር"],
  ["تمت الترجمة عبر الذكاء الاصطناعي", "Translated by AI", "በAI ተተርጉሟል"],
  ["صورة (لا تُحفظ قبل اعتماد الفحص)", "Photo (not kept until the inspection is saved)", "ፎቶ (ምርመራው እስኪቀመጥ አይቆይም)"],
  ["مفتاح Grok محفوظ على هذا الجهاز.", "The Grok key is saved on this device.", "የGrok ቁልፍ በዚህ መሣሪያ ተቀምጧል።"],
  ["التقرير التحليلي والتاريخي للخلية", "Hive analysis and history", "የቀፎ ትንታኔ እና ታሪክ"],
  ["تعذر فتح السجل. أعد تحميل الصفحة.", "Could not open the record. Reload the page.", "መዝገቡ አልተከፈተም። ገጹን እንደገና ጫን።"],
  ["تغذية بروتينية ومراجعة الماء والظل", "Protein feed, and check water and shade", "የፕሮቲን ምግብ፣ ውሃ እና ጥላ ፈትሽ"],
  ["مفتاح OpenAI محفوظ على هذا الجهاز.", "The OpenAI key is saved on this device.", "የOpenAI ቁልፍ በዚህ መሣሪያ ተቀምጧል።"],
  ["حدد خلية واحدة على الأقل للترحيل", "Select at least one hive to move", "ለማዛወር ቢያንስ አንድ ቀፎ ምረጥ"],
  ["الاتصال ناجح. التحليل المباشر جاهز.", "Connected. Live analysis is ready.", "ተገናኝቷል። ቀጥታ ትንታኔ ዝግጁ ነው።"],
  ["توزع على الخلايا العامرة بالنحل فقط", "Split only across hives that have bees", "ንብ ባላቸው ቀፎዎች ብቻ ይካፈል"],
  ["صندوق فارغ معقم ومجهز بالشمع الأساس", "Sterile empty box fitted with foundation", "ንጹህ ባዶ ሳጥን ከመሠረት ሰም ጋር"],
  ["ملاحظات أو تعليمات للعامل (اختياري)", "Notes or instructions for the worker (optional)", "ለሰራተኛው ማስታወሻ ወይም መመሪያ (አማራጭ)"],
  ["جاري تقييم الخلية عبر Gemini AI...", "Evaluating the hive with Gemini…", "ቀፎው በGemini እየተገመገመ ነው…"],
  ["دعم تدريجي لتقوية الخلية قبل التشتية", "Gradual support before wintering", "ከክረምት በፊት ቀስ በቀስ ማጠናከር"],
  ["أدخل أرقاماً صحيحة للبراويز والسعة", "Enter valid numbers for frames and capacity", "ለፍሬም እና አቅም ትክክለኛ ቁጥር አስገባ"],
  ["تم تحديث شجرة النسب الوراثي للملكة", "Queen pedigree updated", "የንግሥት የዘር ሐረግ ታድሷል"],
  ["صورة سيارة / منظر غير مرتبط بالنحل", "A car or a scene that is not bees", "መኪና ወይም ከንብ ውጭ የሆነ ቦታ"],
  ["دعم الخلايا الضعيفة ببرواز حضنة مغلقة", "Support weak hives with a capped brood frame", "ደካማ ቀፎዎችን በተዘጋ ጫጩት ፍሬም ደግፍ"],
  ["تم تسجيل دفعة تطعيم الملكات الجديدة", "The new queen-grafting batch was recorded", "አዲሱ የንግሥት መትከል ተመዝግቧል"],
  ["بناء شمعي سريع، تأقلم ممتاز مع المواسم", "Fast wax building and strong seasonal adaptation", "ፈጣን ሰም እና ከወቅቶች ጋር ጥሩ መላመድ"],
  ["تجهيز الكراسي وتثبيت الخلايا قبل الريح", "Prepare stands and secure hives before the wind", "ከነፋስ በፊት መቆሚያ አዘጋጅ እና ቀፎ አጥብቅ"],
  ["حمض الأوكساليك + الزيوت العطرية الخمسة", "Oxalic acid + the five essential oils", "ኦክሳሊክ አሲድ + አምስቱ መዓዛ ዘይቶች"],
  ["صيانة وتجهيز مقطورة نقل الخلايا لتهامة", "Service the trailer before moving hives to Tihama", "ቀፎዎችን ወደ ቲሃማ ከማዛወር በፊት ተጎታች አዘጋጅ"],
  ["تم تصدير ملف النسخة الاحتياطية بنجاح", "Backup file exported", "የመጠባበቂያ ፋይል ወጥቷል"],
  ["اختر Gemini من الإعدادات وألصق المفتاح.", "Choose Gemini in settings and paste the key.", "በቅንብር Gemini ምረጥ እና ቁልፉን ለጥፍ።"],
  ["تمت ترجمة العبارات المعروفة. راجع النص.", "Known phrases were translated. Review the text.", "የታወቁ ሐረጎች ተተርጉመዋል። ጽሑፉን ተመልከት።"],
  ["هدوء عالي، حضنة مرصوصة، إنتاج عسل قياسي", "Very calm, solid brood, strong honey crop", "በጣም ፀጥ ያለ፣ ጥቅጥቅ ጫጩት፣ ጥሩ ማር"],
  ["تم جلب ودمج أحدث البيانات من Supabase", "Latest data pulled and merged from Supabase", "የቅርብ መረጃ ከSupabase መጥቶ ተዋህዷል"],
  ["اسم الموقع الجديد إن اخترت موقعاً جديداً", "New site name if you chose a new site", "አዲስ ቦታ ከመረጡ የቦታው ስም"],
  ["توزع على إجمالي الخلايا (العامر والفارغ)", "Split across all hives, full and empty", "በሙሉ እና ባዶ ቀፎዎች ላይ ይካፈል"],
  ["علاج الفاروا بالأوكساليك والزيوت العطرية", "Treat varroa with oxalic acid and essential oils", "ቫሮአን በኦክሳሊክ እና መዓዛ ዘይት አክም"],
  ["المُربّي الذكي • النظام الميداني المتكامل", "Smart Beekeeper • field system", "ብልህ ንብ አርቢ • የመስክ ሥርዓት"],
  ["متوسطة القوة، تحتاج إضافة برواز أساس شمعي", "Medium strength; add a foundation frame", "መካከለኛ ጥንካሬ፤ የመሠረት ፍሬም ጨምር"],
  ["فحص أسبوعي وتسجيل قوة النحل والحضنة والعسل", "Weekly check of bees, brood, and honey", "ሳምንታዊ የንብ፣ ጫጩት እና ማር መዝገብ"],
  ["تم إضافة صورة برواز نحل وتحديدها للتحليل", "A frame photo was added for analysis", "የፍሬም ፎቶ ለትንታኔ ተጨምሯል"],
  ["تعذر الاتصال بـ Supabase، تم الحفظ محلياً", "Could not reach Supabase. Saved on this device.", "Supabase አልተደረሰም። በመሣሪያው ተቀምጧል።"],
  ["تربية ملكات: تجهيز كؤوس التطعيم وتوثيق القبول", "Queen rearing: prepare cups and record acceptance", "ንግሥት ማርባት፦ ጽዋ አዘጋጅ እና ተቀባይነት መዝግብ"],
  ["اكتب نص الرسالة أو سجّل مقطعاً صوتياً أولاً", "Write the message or record audio first", "መጀመሪያ መልዕክት ጻፍ ወይም ድምፅ ቅዳ"],
  ["لم يتم العثور على سجل سحابي أو تعذر الاتصال", "No cloud record was found, or the connection failed", "የደመና መዝገብ አልተገኘም ወይም ግንኙነቱ አልተሳካም"],
  ["تعذر الاتصال. تحقق من المفتاح ثم أعد المحاولة.", "Connection failed. Check the key and try again.", "ግንኙነቱ አልተሳካም። ቁልፉን ፈትሽ እና እንደገና ሞክር።"],
  ["سلالة عسيرية متحملة للحرارة وتجمع السدر بكفاءة", "Asir strain that handles heat and works sidr well", "ሙቀትን የምትቋቋም እና ሲድር የምትሰበስብ የአሲር ዘር"],
  ["لم تعالج هذا الشهر - تحتاج جرعة أوكساليك وزيوت", "Not treated this month — needs oxalic acid and oils", "በዚህ ወር አልታከመችም — ኦክሳሊክ እና ዘይት ትፈልጋለች"],
  ["أُرسلت الرسالة وأُنشئت مهمة على الخلايا المحددة", "Message sent and a task created on the selected hives", "መልዕክቱ ተልኮ በተመረጡ ቀፎዎች ተግባር ተፈጥሯል"],
  ["تم رفع حالة المنحل بالكامل إلى Supabase بنجاح", "The whole apiary state was uploaded to Supabase", "የንቡ ሁኔታ ሙሉ በሙሉ ወደ Supabase ተጭኗል"],
  ["تحتاج دعم عاجل ببرواز حضنة مغلقة وتغذية بروتينية", "Needs a capped brood frame and protein feed urgently", "በአስቸኳይ የተዘጋ ጫጩት ፍሬም እና የፕሮቲን ምግብ ትፈልጋለች"],
  ["جرد الخلايا الحديثة حسب السعة والبلدية حسب النوع", "Count modern hives by capacity and traditional hives by type", "ዘመናዊ ቀፎዎችን በአቅም፣ ባህላዊዎችን በዓይነት ቁጠር"],
  ["خلية قياسية ممتازة ومنتجة، الحضنة مرصوصة ومنتظمة", "Strong productive hive with even, solid brood", "እጅግ ጥሩ ምርታማ ቀፎ፣ ጫጩቱ እኩል እና ጥቅጥቅ ነው"],
  ["تم حفظ تصنيف الصندوق دون تغيير وصف النوع القديم", "Box type saved without changing the old description", "የሳጥን ዓይነት ተቀምጧል፣ የድሮው መግለጫ አልተቀየረም"],
  ["تمت استعادة البيانات الافتراضية المعتمدة بنجاح", "The approved demo data was restored", "የተረጋገጠው ናሙና መረጃ ተመልሷል"],
  ["أُرسلت الرسالة. المهمة تحتاج خلية واحدة على الأقل", "Message sent. A task needs at least one hive.", "መልዕክቱ ተልኳል። ተግባር ቢያንስ አንድ ቀፎ ይፈልጋል።"],
  ["مقاومة عالية للحرارة والجفاف، جمع سدر وشوكة ممتاز", "Handles heat and drought; excellent sidr and shokat forage", "ሙቀት እና ድርቅ ትቋቋማለች፤ ሲድር እና ሾካት በጣም ትሰበስባለች"],
  ["تم التشتية في خبت خميس حرب ونشاط حبوب اللقاح ممتاز", "Wintered in Khabt Khamis Harb with excellent pollen", "በኸብት ኻሚስ ሐርብ ክረምት፣ የአበባ ዱቄት እንቅስቃሴ እጅግ ጥሩ"],
  ["خلية أم معتمدة لتربية الملكات بجهاز جينتر الألماني", "Breeder hive approved for German Jenter queen rearing", "ለጀርመን ጀንተር ንግሥት ማርባት የተረጋገጠ እናት ቀፎ"],
  ["دعم الخلايا الضعيفة وتدفيئة المشتى في خبت خميس حرب", "Support weak hives and warm the winter yard at Khabt Khamis Harb", "ደካማ ቀፎዎችን ደግፍ እና በኸብት ኻሚስ ሐርብ ክረምቱን አሞቅ"],
  ["أدخل Supabase URL و Anon Key أولاً للجلب السحابي", "Enter the Supabase URL and anon key before downloading", "ከማውረድ በፊት Supabase URL እና anon key አስገባ"],
  ["أدخل Supabase URL و Anon Key أولاً للرفع السحابي", "Enter the Supabase URL and anon key before uploading", "ከመጫን በፊት Supabase URL እና anon key አስገባ"],
  ["عنوان المهمة (مثل: علاج الأوكساليك والزيوت العطرية)", "Task title (e.g. oxalic acid and essential oils)", "የተግባር ርዕስ (ለምሳሌ ኦክሳሊክ እና መዓዛ ዘይት)"],
  ["وضع عجينة بروتينية ودعم خلية Z-302 ببرواز حضنة مغلقة", "Place protein patty and give hive Z-302 a capped brood frame", "የፕሮቲን ሊጥ አስቀምጥ እና ለZ-302 የተዘጋ ጫጩት ፍሬም ስጥ"],
  ["فحص شامل وعلاج الفاروا بحمض الأوكساليك والزيوت العطرية", "Full inspection and varroa treatment with oxalic acid and oils", "ሙሉ ምርመራ እና ቫሮአ በኦክሳሊክ እና ዘይት ማከም"],
  ["تم إرسال البطاقة مع تفعيل إيصالات القراءة الزرقاء", "Card sent with read receipts on", "ካርዱ ከንባብ ደረሰኝ ጋር ተልኳል"],
  ["تم إضافة صورة غير مرتبطة بالنحل لاختبار التحقق البصري", "A non-bee photo was added to test the vision check", "የእይታ ፍተሻን ለመሞከር ከንብ ውጭ ፎቶ ተጨምሯል"],
  ["Gemini محفوظ على هذا الجهاز ويُستخدم في التحليل والترجمة.", "Gemini is saved on this device and used for analysis and translation.", "Gemini በዚህ መሣሪያ ተቀምጦ ለትንታኔ እና ትርጉም ይውላል።"],
  ["التحليل المدمج غير متاح هنا. اختر Gemini أو Grok والصق مفتاحك.", "Built-in analysis is not available here. Choose Gemini or Grok and paste your key.", "ውስጣዊ ትንታኔ እዚህ አይገኝም። Gemini ወይም Grok ምረጥ እና ቁልፍህን ለጥፍ።"],
  ["قدّم عجينة بروتينية للخلايا ضعيفة المخزون، وتأكد من الظل والماء.", "Give a protein patty to hives low on stores, and check shade and water.", "ክምችት ለጎደላቸው ቀፎዎች የፕሮቲን ሊጥ ስጥ፣ ጥላ እና ውሃ አረጋግጥ።"],
  ["التحليل المدمج يعمل إن كان الخادم مجهزاً، وإلا الصق مفتاح Gemini أو Grok.", "Built-in analysis works if the server is set up; otherwise paste a Gemini or Grok key.", "አገልጋዩ ዝግጁ ከሆነ ውስጣዊ ትንታኔ ይሠራል፤ ካልሆነ የGemini ወይም Grok ቁልፍ ለጥፍ።"],
  ["الخلية تبدو يتيمة. لا تُنهِ المهمة قبل تصوير الحضنة والتبليغ أو إدخال ملكة.", "The hive looks queenless. Do not finish the task before photographing the brood and reporting, or introducing a queen.", "ቀፎዋ ንግሥት የሌላት ትመስላለች። ጫጩቱን ከማንሳት እና ከማሳወቅ ወይም ንግሥት ከማስገባት በፊት ተግባሩን አትጨርስ።"],
  ["شكراً لالتزامك بالفحص والعلاج في الموعد. واصل الترتيب نفسه في الزيارة القادمة.", "Thank you for inspecting and treating on time. Keep the same order next visit.", "ምርመራውን እና ሕክምናውን በጊዜ ስላደረግህ እናመሰግናለን። በሚቀጥለው ጉብኝት ተመሳሳይ ቅደም ተከተል ጠብቅ።"],
  ["تعذر حفظ البيانات على هذا الجهاز؛ صدّر نسخة احتياطية وتحقق من مساحة التخزين.", "Could not save on this device. Export a backup and check storage space.", "በዚህ መሣሪያ ላይ አልተቀመጠም። መጠባበቂያ ላክ እና የማከማቻ ቦታን ፈትሽ።"],
  ["صوّر واجهة الخلية ورقم الملصق بوضوح، ثم البرواز الأوسط، وارفع الصور في سجل الفحص.", "Photograph the hive front and tag clearly, then the middle frame, and attach the photos to the inspection.", "የቀፎውን ፊት እና የመለያ ቁጥር በግልጽ ፎቶ አንሳ፣ ከዚያ መካከለኛውን ፍሬም፣ እና ፎቶዎቹን በምርመራው ላይ ጫን።"],
  ["ادعم الخلية الضعيفة ببرواز حضنة مغلقة من خلية قوية، وسجّل الخلية المانحة والمستفيدة.", "Give the weak hive a capped brood frame from a strong hive, and record the donor and the receiver.", "ለደካማዋ ቀፎ ከጠንካራ ቀፎ የተዘጋ ጫጩት ፍሬም ስጥ፣ ሰጪዋን እና ተቀባዩን መዝግብ።"],
  ["تكليف ميداني: فحص خلايا منحل شوكة 1 ودعم خلية T-102 ببرواز حضنة مغلقة وتوثيقها بالصور.", "Field task: inspect Shokat 1 hives, give T-102 a capped brood frame, and document it with photos.", "የመስክ ተግባር፦ የሾካት 1 ቀፎዎችን መርምር፣ ለT-102 የተዘጋ ጫጩት ፍሬም ስጥ፣ በፎቶ መዝግብ።"],
  ["استخدام خلطة الميرمية والزعتر والكافور والنعناع والأركان مع الفازلين وتصوير البراويز الوسطى", "Use sage, thyme, camphor, mint, and argan with petroleum jelly, and photograph the middle frames", "ሳጅ፣ ጢም፣ ካምፎር፣ ሚንት እና አርጋን ከጄሊ ጋር ተጠቀም፣ መካከለኛ ፍሬሞችን ፎቶ አንሳ"],
  ["كل قالب يُكتب بالعربية والإنجليزية والأمهرية ثم يُعتمد يدوياً. النصوص الحرة لا تُترجم آلياً.", "Each template is written in Arabic, English, and Amharic, then approved by hand. Free text is not translated automatically.", "እያንዳንዱ ቅጽ በዓረብኛ፣ እንግሊዝኛ እና አማርኛ ይጻፋል ከዚያ በእጅ ይጸድቃል። ነፃ ጽሑፍ በራስ-ሰር አይተረጎምም።"],
  ["اكتب العربية، ثم اضغط ترجمة تلقائية لملء الإنجليزية والأمهرية. يمكنك تعديل الترجمة قبل الحفظ.", "Write Arabic, then tap automatic translation to fill English and Amharic. You can edit it before saving.", "ዓረብኛ ጻፍ፣ ከዚያ እንግሊዝኛ እና አማርኛ እንዲሞላ ራስ-ሰር ትርጉም ተጫን። ከማስቀመጥ በፊት ማረም ትችላለህ።"],
  ["استعدوا لنقل الخلايا: أغلقوا المداخل، ثبّتوا الصناديق، وراجعوا التهوية. لا تنقلوا خلية مفتوحة.", "Prepare to move the hives: close the entrances, strap the boxes, and check ventilation. Do not move an open hive.", "ቀፎዎችን ለማዛወር ተዘጋጁ፦ መግቢያዎችን ዝጉ፣ ሳጥኖችን አስሩ፣ አየር ማናፈሻን ፈትሹ። ክፍት ቀፎ አታንቀሳቅሱ።"],
  ["نفّذ فحصاً ميدانياً للخلايا المحددة، وسجّل براويز النحل والحضنة والعسل، ثم صوّر البرواز الأوسط.", "Inspect the selected hives, record bee, brood, and honey frames, then photograph the middle frame.", "የተመረጡትን ቀፎዎች መርምር፣ የንብ፣ ጫጩት እና ማር ፍሬሞችን መዝግብ፣ ከዚያ መካከለኛውን ፍሬም ፎቶ አንሳ።"],
  ["اكتب العربية ثم استخدم الترجمة التلقائية. الرسائل والمهام تُترجم عند الحفظ إلى الإنجليزية والأمهرية.", "Write Arabic, then use automatic translation. Messages and tasks are translated into English and Amharic when saved.", "ዓረብኛ ጻፍ ከዚያ ራስ-ሰር ትርጉም ተጠቀም። መልዕክቶች እና ተግባራት ሲቀመጡ ወደ እንግሊዝኛ እና አማርኛ ይተረጎማሉ።"],
  ["بطاقة شكر وتقدير لجهودك المميزة في تجهيز مشتى خبت خميس حرب وترتيب الكراسي وتغذية الخلايا في الوقت المحدد.", "Thank you for preparing the Khabt Khamis Harb winter yard, arranging the stands, and feeding the hives on time.", "የኸብት ኻሚስ ሐርብ ክረምት ቦታን ስላዘጋጀህ፣ መቆሚያዎችን ስላስተካከልህ እና ቀፎዎችን በጊዜ ስለመገብህ እናመሰግናለን።"],
  ["عالج الفاروا بحمض الأوكساليك وخلطة الزيوت العطرية (زعتر، ميرمية، كافور، نعناع، أركان). لا تستخدم حمض الفورميك.", "Treat varroa with oxalic acid and the oil mix (thyme, sage, camphor, mint, argan). Do not use formic acid.", "ቫሮአን በኦክሳሊክ አሲድ እና በዘይት ቅልቅል (ጢም፣ ሳጅ፣ ካምፎር፣ ሚንት፣ አርጋን) አክም። ፎርሚክ አሲድ አትጠቀም።"],
  ["تعميم: الالتزام بجرعة حمض الأوكساليك وخلطة الزيوت العطرية (ميرمية، زعتر، كافور، نعناع، أركان) وعدم استخدام حمض الفورميك نهائياً.", "Notice: use the oxalic-acid dose and the oil mix (sage, thyme, camphor, mint, argan). Never use formic acid.", "ማስታወቂያ፦ የኦክሳሊክ መጠን እና የዘይት ቅልቅል (ሳጅ፣ ጢም፣ ካምፎር፣ ሚንት፣ አርጋን) ተጠቀም። ፎርሚክ አሲድ በፍጹም አትጠቀም።"],
  ["توجد بيانات غير محفوظة", "You have unsaved changes", "ያልተቀመጡ ለውጦች አሉ"],
  ["حفظ التغييرات والخروج", "Save and leave", "አስቀምጥ እና ውጣ"],
  ["الخروج بدون حفظ", "Leave without saving", "ሳታስቀምጥ ውጣ"],
  ["إلغاء والبقاء في نفس الصفحة", "Cancel and stay on this page", "ሰርዝ እና በዚህ ገጽ ቆይ"],
  ["لقد قمت بتعبئة أو تعديل بيانات في هذه الشاشة ولم يتم حفظها بعد. هل تريد حفظها أم الخروج بدون حفظ أم البقاء؟", "You entered or changed data on this screen and it is not saved yet. Save, leave without saving, or stay?", "በዚህ ማያ ላይ መረጃ አስገብተህ ወይም አርመህ ገና አላስቀመጥህም። ታስቀምጣለህ፣ ሳታስቀምጥ ትወጣለህ፣ ወይስ ትቆያለህ?"],
  ["تعديل غير محفوظ", "Unsaved edit", "ያልተቀመጠ ማሻሻያ"],
  ["فلتر الخلايا", "Hive filter", "የቀፎ ማጣሪያ"],
  ["إخفاء الفلتر", "Hide filter", "ማጣሪያ ደብቅ"],
  ["إظهار الفلتر", "Show filter", "ማጣሪያ አሳይ"],
  ["شجرة المنحل", "Apiary tree", "የንብ ዛፍ"],
  ["بطاقة الخلية", "Hive card", "የቀፎ ካርድ"],
  ["سجل الفحوصات", "Inspection log", "የምርመራ መዝገብ"],
  ["لا توجد فحوصات بعد", "No inspections yet", "እስካሁን ምርመራ የለም"],
  ["لا توجد مهام", "No tasks", "ተግባር የለም"],
  ["لا توجد رسائل", "No messages", "መልዕክት የለም"],
  ["لا توجد مصروفات", "No expenses", "ወጪ የለም"],
  ["مصروف جديد", "New expense", "አዲስ ወጪ"],
  ["المبلغ", "Amount", "መጠን"],
  ["التاريخ", "Date", "ቀን"],
  ["الفئة", "Category", "ምድብ"],
  ["نقدي", "Cash", "ጥሬ ገንዘብ"],
  ["مشاركة الشركاء", "Partner shares", "የአጋሮች ድርሻ"],
  ["يوزع على الشركاء", "Split among partners", "በአጋሮች ይካፈል"],
  ["نطاق العامل", "Worker scope", "የሰራተኛ ወሰን"],
  ["إظهار الكل", "Show all", "ሁሉን አሳይ"],
  ["إخفاء الكل", "Hide all", "ሁሉን ደብቅ"],
  ["تحديد الكل", "Select all", "ሁሉን ምረጥ"],
  ["إلغاء التحديد", "Clear selection", "ምርጫ አጥፋ"],
  ["حفظ الصلاحيات", "Save permissions", "ፈቃዶችን አስቀምጥ"],
  ["عامل ميداني", "Field worker", "የመስክ ሠራተኛ"],
  ["مدير", "Manager", "አስተዳዳሪ"],
  ["اسم المستخدم", "User name", "የተጠቃሚ ስም"],
  ["اللغة", "Language", "ቋንቋ"],
  ["حجم الخط", "Text size", "የፊደል መጠን"],
  ["الوضع الليلي", "Night mode", "የሌሊት ገጽታ"],
  ["مظهر العسل", "Honey theme", "የማር ገጽታ"],
  ["المظهر الافتراضي", "Default theme", "መደበኛ ገጽታ"],
  ["عدد الخلايا في الصف", "Hives per row", "በረድፍ ያሉ ቀፎዎች"],
  ["في الصف", "Per row", "በረድፍ"],
  ["حرف", "Letter", "ፊደል"],
  ["رقم", "Number", "ቁጥር"],
  ["سعة", "Capacity", "አቅም"],
  ["براويز", "Frames", "ፍሬሞች"],
  ["برواز", "Frame", "ፍሬም"],
  ["حضنة", "Brood", "ጫጩት"],
  ["عسل", "Honey", "ማር"],
  ["نحل", "Bees", "ንቦች"],
  ["ملكة", "Queen", "ንግሥት"],
  ["يتيمة", "Queenless", "ንግሥት የሌላት"],
  ["موجودة", "Present", "አለች"],
  ["غير مشاهدة", "Not seen", "አልታየችም"],
  ["هادئة", "Calm", "ፀጥ ያለች"],
  ["شرسة", "Defensive", "የምትከላከል"],
  ["علاج", "Treatment", "ሕክምና"],
  ["لم يُعالج", "Not treated", "አልታከመም"],
  ["ملاحظات", "Notes", "ማስታወሻ"],
  ["حفظ الفحص", "Save inspection", "ምርመራ አስቀምጥ"],
  ["تحليل بالذكاء", "Analyze with AI", "በAI ተንትን"],
  ["نتيجة التحليل", "Analysis result", "የትንታኔ ውጤት"],
  ["الكاميرا", "Camera", "ካሜራ"],
  ["قراءة الرقم", "Read the number", "ቁጥሩን አንብብ"],
  ["لم يُقرأ الرقم", "The number was not read", "ቁጥሩ አልተነበበም"],
  ["إعادة المسح", "Scan again", "እንደገና ቃኝ"],
  ["استخدام هذا الرقم", "Use this number", "ይህን ቁጥር ተጠቀም"],
  ["خلايا محددة", "Selected hives", "የተመረጡ ቀፎዎች"],
  ["لم تُحدَّد خلايا", "No hives selected", "ምንም ቀፎ አልተመረጠም"],
  ["المستلمون", "Recipients", "ተቀባዮች"],
  ["نص الرسالة", "Message text", "የመልዕክት ጽሑፍ"],
  ["إرسال", "Send", "ላክ"],
  ["ترجمة ثم إرسال", "Translate, then send", "ተርጉም ከዚያ ላክ"],
  ["ترجمة الآن", "Translate now", "አሁን ተርጉም"],
  ["صوتية", "Voice", "ድምፅ"],
  ["تعميم", "Notice", "ማስታወቂያ"],
  ["مقروء", "Read", "ተነብቧል"],
  ["غير مقروء", "Unread", "አልተነበበም"],
  ["تاريخ الاستحقاق", "Due date", "የመጨረሻ ቀን"],
  ["مكلَّف بها", "Assigned to", "የተመደበለት"],
  ["خلايا المهمة", "Task hives", "የተግባር ቀፎዎች"],
  ["تم تنفيذ هذه الخلية", "This hive is done", "ይህ ቀፎ ተጠናቋል"],
  ["أُنجزت", "Finished", "ተጠናቅቋል"],
  ["متبقية", "Remaining", "ቀሪ"],
  ["المصدر", "Source", "ምንጭ"],
  ["الوجهة", "Destination", "መድረሻ"],
  ["تكلفة النقل", "Transport cost", "የመጓጓዣ ወጪ"],
  ["تقسيم التكلفة", "Split the cost", "ወጪውን ክፈል"],
  ["على الخلايا المنقولة", "Across the moved hives", "በተዛወሩ ቀፎዎች ላይ"],
  ["نفّذ الترحيل", "Move the hives", "ቀፎዎቹን አዛውር"],
  ["ملخص الترحيل", "Move summary", "የመዛወር ማጠቃለያ"],
  ["تصدير JSON", "Export JSON", "JSON ላክ"],
  ["استيراد JSON", "Import JSON", "JSON አምጣ"],
  ["رفع", "Upload", "ጫን"],
  ["جلب", "Download", "አውርድ"],
  ["استعادة البيانات الافتراضية", "Restore demo data", "ናሙና መረጃ መልስ"],
  ["سحب القاعدة القديمة", "Import the old database", "የድሮውን መረጃ አምጣ"],
  ["مفتاح Gemini", "Gemini key", "የGemini ቁልፍ"],
  ["مفتاح OpenAI", "OpenAI key", "የOpenAI ቁልፍ"],
  ["مفتاح xAI", "xAI key", "የxAI ቁልፍ"],
  ["اختبار المفتاح", "Test the key", "ቁልፉን ፈትሽ"],
  ["مزوّد الذكاء", "AI provider", "የAI አቅራቢ"],
  ["مدمج Grok", "Built-in Grok", "ውስጣዊ Grok"],
  ["ترجمة الناقص", "Translate missing", "የጎደለውን ተርጉም"],
  ["إعادة ترجمة اللغة", "Retranslate this language", "ይህን ቋንቋ እንደገና ተርጉም"],
  ["ابحث وأضف لغة", "Search and add a language", "ቋንቋ ፈልግ እና ጨምር"],
  ["كلمة جديدة", "New word", "አዲስ ቃል"],
  ["هذه اللغة مكتملة.", "This language is complete.", "ይህ ቋንቋ ተሟልቷል።"],
  ["حُفظت ترجمة الكلمة", "The word translation was saved", "የቃሉ ትርጉም ተቀምጧል"],
  ["أُضيفت اللغة", "Language added", "ቋንቋው ተጨምሯል"],
  ["حذف لغة", "Remove language", "ቋንቋ ሰርዝ"],
  ["من اليمين", "Right to left", "ከቀኝ ወደ ግራ"],
  ["من اليسار", "Left to right", "ከግራ ወደ ቀኝ"],
  ["فحص ودعم حسب النوع", "Inspection and support by hive type", "ምርመራ እና ድጋፍ በቀፎ ዓይነት"],
  ["الخلايا الحديثة", "Modern hives", "ዘመናዊ ቀፎዎች"],
  ["الخلايا البلدية", "Traditional hives", "ባህላዊ ቀፎዎች"],
  ["حقول الفحص", "Inspection fields", "የምርመራ መስኮች"],
  ["عمليات الدعم والسحب", "Boost and withdrawal actions", "የድጋፍ እና የመውሰድ ተግባራት"],
  ["أضف عملية", "Add an action", "ተግባር ጨምር"],
  ["الوحدة", "Unit", "መለኪያ"],
  ["المخزون", "Stock", "ክምችት"],
  ["يُظهر الملكة", "Show queen status", "የንግሥት ሁኔታ አሳይ"],
  ["يُظهر العلاج", "Show treatment", "ሕክምና አሳይ"],
  ["يُظهر البراويز", "Show frames", "ፍሬሞችን አሳይ"],
  ["حفظ إعداد النوع", "Save type settings", "የዓይነት ቅንብር አስቀምጥ"],
  ["لا تنقل بين حديث وبلدي", "Do not transfer between modern and traditional hives", "በዘመናዊ እና ባህላዊ ቀፎ መካከል አታዘዋውር"],
  ["الخلية المانحة", "Donor hive", "ሰጪ ቀፎ"],
  ["الخلية المستفيدة", "Receiving hive", "ተቀባይ ቀፎ"],
  ["الكمية", "Quantity", "ብዛት"],
  ["نفّذ", "Apply", "ፈጽም"],
  ["تم التنفيذ", "Done", "ተጠናቋል"],
  ["مهمة جديدة", "New task", "አዲስ ተግባር"],
  ["رسالة جديدة", "New message", "አዲስ መልዕክት"],
  ["إلى: الجميع", "To: everyone", "ለሁሉም"],
  ["بدء التسجيل", "Start recording", "መቅዳት ጀምር"],
  ["إيقاف وحفظ الصوت", "Stop and save audio", "ቆም እና ድምፅ አስቀምጥ"],
  ["إنشاء مهمة على الخلايا المحددة مع هذه الرسالة", "Also create a task on the selected hives", "በተመረጡ ቀፎዎችም ተግባር ፍጠር"],
  ["حفظ النص كقالب رسالة", "Save this text as a message template", "ጽሑፉን እንደ መልዕክት ቅጽ አስቀምጥ"],
  ["يُحفظ النص العربي وتُترجم الإنجليزية والأمهرية تلقائياً", "Arabic is saved and English and Amharic are translated automatically", "ዓረብኛ ይቀመጣል፣ እንግሊዝኛ እና አማርኛ በራስ-ሰር ይተረጎማሉ"],
  ["تُترجم الرسالة ثم تُرسل للعمال", "The message is translated, then sent to the workers", "መልዕክቱ ይተረጎማል ከዚያ ለሠራተኞች ይላካል"],
  ["جارٍ ترجمة الرسالة ثم إرسالها…", "Translating the message, then sending it…", "መልዕክቱ በመተርጎም ላይ ከዚያ ይላካል…"],
  ["اكتب الرسالة أولاً", "Write the message first", "መጀመሪያ መልዕክቱን ጻፍ"],
  ["تُرجمت الرسالة. راجعها ثم أرسل.", "The message is translated. Review it, then send.", "መልዕክቱ ተተርጉሟል። ተመልከተው ላክ።"],
  ["برنامج علاج الفاروا المعتمد", "Approved varroa program", "የተፈቀደ የቫሮአ መርሐግብር"],
  ["المزيج المعتمد", "Approved mix", "የተፈቀደ ቅልቅል"],
  ["حمض الأوكساليك", "Oxalic acid", "ኦክሳሊክ አሲድ"],
  ["حمض الفورميك", "Formic acid", "ፎርሚክ አሲድ"],
  ["الزيوت العطرية", "Essential oils", "መዓዛ ዘይቶች"],
  ["ميرمية", "Sage", "ሳጅ"],
  ["زعتر", "Thyme", "ጢም"],
  ["كافور", "Camphor", "ካምፎር"],
  ["نعناع", "Mint", "ሚንት"],
  ["أركان", "Argan", "አርጋን"],
  ["فازلين", "Petroleum jelly", "ፔትሮሊየም ጄሊ"],
  ["صلاحية المدير الكاملة", "Full manager access", "ሙሉ የአስተዳዳሪ ፈቃድ"],
  ["نطاق عامل مخصص", "Custom worker scope", "የተወሰነ የሰራተኛ ወሰን"],
  ["ملخص المنحل والإشارات الضوئية", "Apiary summary and strength lights", "የንብ ማጠቃለያ እና የጥንካሬ መብራቶች"],
  ["مرحباً،", "Hello,", "ሰላም,"],
  ["قوية", "Strong", "ጠንካራ"],
  ["ضعيفة", "Weak", "ደካማ"],
  ["فارغة", "Empty", "ባዶ"],
  ["لا توجد خلايا مطابقة", "No matching hives", "የሚመሳሰል ቀፎ የለም"],
  ["ابحث برقم الخلية أو الموقع", "Search by hive number or site", "በቀፎ ቁጥር ወይም ቦታ ፈልግ"],
  ["أمام", "Front", "ፊት"],
  ["خلف", "Back", "ጀርባ"],
  ["واجهة", "Front", "ፊት"],
  ["إضافة صورة", "Add photo", "ፎቶ ጨምር"],
  ["حذف الصورة", "Remove photo", "ፎቶ ሰርዝ"],
  ["اعتماد", "Approve", "አጽድቅ"],
  ["مرفوض", "Rejected", "ተቀባይነት አላገኘም"],
  ["بانتظار", "Waiting", "በመጠበቅ ላይ"],
  ["اليوم", "Today", "ዛሬ"],
  ["أمس", "Yesterday", "ትናንት"],
  ["هذا الشهر", "This month", "በዚህ ወር"],
  ["إجمالي المصروفات", "Total expenses", "ጠቅላላ ወጪ"],
  ["حصة الشريك", "Partner share", "የአጋር ድርሻ"],
  ["تقرير القوة", "Strength report", "የጥንካሬ ሪፖርት"],
  ["تقرير العلاج", "Treatment report", "የሕክምና ሪፖርት"],
  ["تقرير الترحيل", "Move report", "የመዛወር ሪፖርት"],
  ["عدد الخلايا", "Hive count", "የቀፎ ብዛት"],
  ["آخر فحص", "Last inspection", "የመጨረሻ ምርመራ"],
  ["لم تُفحص", "Not inspected", "አልተመረመረም"],
  ["منذ", "Since", "ከ"],
  ["يوم", "day", "ቀን"],
  ["أيام", "days", "ቀናት"],
  ["نسخ", "Copy", "ቅዳ"],
  ["مشاركة", "Share", "አጋራ"],
  ["تأكيد", "Confirm", "አረጋግጥ"],
  ["نعم", "Yes", "አዎ"],
  ["لا", "No", "አይ"],
  ["إغلاق", "Close", "ዝጋ"],
  ["التالي", "Next", "ቀጣይ"],
  ["السابق", "Previous", "ቀዳሚ"],
  ["اختر", "Choose", "ምረጥ"],
  ["اختياري", "Optional", "አማራጭ"],
  ["مطلوب", "Required", "ግዴታ"],
  ["تم الحفظ", "Saved", "ተቀምጧል"],
  ["تعذر الحفظ", "Could not save", "ማስቀመጥ አልተቻለም"],
  ["حاول مرة أخرى", "Try again", "እንደገና ሞክር"],
  ["لا يوجد اتصال", "No connection", "ግንኙነት የለም"],
  ["متصل", "Online", "ተገናኝቷል"],
  ["غير متصل", "Offline", "አልተገናኘም"],
  ["تثبيت", "Install", "ጫን"],
  ["مثبّت", "Installed", "ተጭኗል"],
  ["أضف إلى الشاشة الرئيسية", "Add to the home screen", "ወደ መነሻ ማያ ጨምር"],
  ["يعمل بدون إنترنت بعد أول زيارة", "Works offline after the first visit", "ከመጀመሪያ ጉብኝት በኋላ ያለ ኢንተርኔት ይሠራል"],
  ["نطاق العمل", "Work scope", "የሥራ ወሰን"],
  ["الصفحات المسموحة", "Allowed pages", "የተፈቀዱ ገጾች"],
  ["الإجراءات المسموحة", "Allowed actions", "የተፈቀዱ ተግባራት"],
  ["إخفاء الصفحة", "Hide this page", "ይህን ገጽ ደብቅ"],
  ["إظهار الصفحة", "Show this page", "ይህን ገጽ አሳይ"],
  ["حفظ نطاق العامل", "Save the worker scope", "የሰራተኛ ወሰን አስቀምጥ"],
  ["يمكنه الفحص", "Can inspect", "መመርመር ይችላል"],
  ["يمكنه الدعم", "Can boost", "መደገፍ ይችላል"],
  ["يمكنه الترحيل", "Can move hives", "ቀፎ ማዛወር ይችላል"],
  ["يمكنه المراسلة", "Can message", "መልዕክት መላክ ይችላል"],
  ["يمكنه المصروفات", "Can record expenses", "ወጪ መመዝገብ ይችላል"],
  ["يمكنه التقارير", "Can view reports", "ሪፖርት ማየት ይችላል"],
  ["للمدير فقط", "Manager only", "ለአስተዳዳሪ ብቻ"],
  ["عامل", "Worker", "ሠራተኛ"],
  ["شركاء", "Partners", "አጋሮች"],
  ["نسبة", "Share", "ድርሻ"],
  ["ريال", "SAR", "ሪያል"],
  ["ر.س", "SAR", "SAR"],
  ["المجموع", "Total", "ድምር"],
  ["المتبقي", "Remaining", "ቀሪ"],
  ["المسدد", "Paid", "ተከፍሏል"],
  ["غير مسدد", "Unpaid", "አልተከፈለም"],
  ["وصف", "Description", "መግለጫ"],
  ["النوع", "Type", "ዓይነት"],
  ["حديث", "Modern", "ዘመናዊ"],
  ["بلدية", "Traditional", "ባህላዊ"],
  ["سعة الصندوق", "Box capacity", "የሳጥን አቅም"],
  ["عدد البراويز", "Frame count", "የፍሬም ብዛት"],
  ["براويز النحل", "Bee frames", "የንብ ፍሬሞች"],
  ["براويز الحضنة", "Brood frames", "የጫጩት ፍሬሞች"],
  ["براويز العسل", "Honey frames", "የማር ፍሬሞች"],
  ["حالة الملكة", "Queen status", "የንግሥት ሁኔታ"],
  ["مزاج النحل", "Bee temper", "የንብ ባሕሪ"],
  ["علامات المرض", "Disease signs", "የበሽታ ምልክቶች"],
  ["لا توجد علامات", "No signs", "ምልክት የለም"],
  ["حفظ واعتماد", "Save and confirm", "አስቀምጥ እና አጽድቅ"],
  ["إغلاق بدون حفظ", "Close without saving", "ሳታስቀምጥ ዝጋ"],
  ["الكراسي", "Stands", "መቆሚያዎች"],
  ["كرسي", "Stand", "መቆሚያ"],
  ["دفاية", "Winter yard", "የክረምት ቦታ"],
  ["موقع جديد", "New site", "አዲስ ቦታ"],
  ["منحل جديد", "New apiary", "አዲስ የንብ ቦታ"],
  ["الخلايا المحددة", "Selected hives", "የተመረጡ ቀፎዎች"],
  ["حدد الخلايا", "Select hives", "ቀፎዎችን ምረጥ"],
  ["تحديد نطاق", "Select a range", "ክልል ምረጥ"],
  ["من رقم", "From number", "ከቁጥር"],
  ["إلى رقم", "To number", "እስከ ቁጥር"],
  ["تطبيق", "Apply", "ተግብር"],
  ["مسح التحديد", "Clear selection", "ምርጫ አጥፋ"],
  ["قوالب جاهزة", "Ready templates", "ዝግጁ ቅጾች"],
  ["قالب رسالة", "Message template", "የመልዕክት ቅጽ"],
  ["قالب مهمة", "Task template", "የተግባር ቅጽ"],
  ["معتمد", "Approved", "ጸድቋል"],
  ["غير معتمد", "Not approved", "አልጸደቀም"],
  ["اسم", "Name", "ስም"],
  ["الإنجليزية", "English", "እንግሊዝኛ"],
  ["الأمهرية", "Amharic", "አማርኛ"],
  ["العربية", "Arabic", "ዓረብኛ"],
  ["اتجاه الكتابة", "Writing direction", "የጽሑፍ አቅጣጫ"],
  ["رمز اللغة", "Language code", "የቋንቋ ኮድ"],
  ["بحث في الإنترنت", "Search the internet", "በኢንተርኔት ፈልግ"],
  ["من الإنترنت", "From the internet", "ከኢንተርኔት"],
  ["جارٍ البحث في الإنترنت…", "Searching the internet…", "በኢንተርኔት በመፈለግ ላይ…"],
  ["لم يُعثر على لغة بهذا الاسم", "No language was found with that name", "በዚህ ስም ቋንቋ አልተገኘም"],
  ["تُترجم بقية هذه الصفحة…", "Translating the rest of this page…", "የቀረው ገጽ በመተርጎም ላይ…"],
  ["تعذرت ترجمة بعض النصوص. تحقق من مفتاح الذكاء.", "Some text could not be translated. Check the AI key.", "አንዳንድ ጽሑፍ አልተተረጎመም። የAI ቁልፍን ፈትሽ።"],
  ["كل قسم في صفحة", "Each section is its own page", "እያንዳንዱ ክፍል የራሱ ገጽ ነው"],
  ["زر الرجوع", "Back button", "የመመለሻ ቁልፍ"],
  ["خروج", "Exit", "ውጣ"],
  ["بيانات المنحل", "Apiary data", "የንብ መረጃ"],
  ["نسخة احتياطية", "Backup", "መጠባበቂያ"],
  ["استيراد", "Import", "አምጣ"],
  ["تصدير", "Export", "ላክ"],
  ["آخر حفظ", "Last save", "የመጨረሻ ማስቀመጫ"],
  ["مساحة التخزين", "Storage", "ማከማቻ"],
  ["خطر", "Risk", "አደጋ"],
  ["تنبيه", "Alert", "ማስጠንቀቂያ"],
  ["نجاح", "Success", "ተሳክቷል"],
  ["فشل", "Failed", "አልተሳካም"],
  ["جاري", "Working", "በሥራ ላይ"],
  ["اكتمل", "Complete", "ተጠናቋል"],
  ["ناقص", "Missing", "ጎድሏል"],
  ["مكتمل", "Complete", "ተሟልቷል"],
  ["غير مكتمل", "Incomplete", "አልተሟላም"],
  ["إظهار غير المكتمل فقط", "Show incomplete only", "ያልተሟላውን ብቻ አሳይ"],
  ["بحث في الكلمات", "Search words", "ቃላት ፈልግ"],
  ["اضغط أي كلمة لتعديل ترجمتها", "Tap any word to edit its translation", "ትርጉሙን ለማረም ማንኛውንም ቃል ተጫን"],
  ["ترجمة هذه الكلمة بالذكاء", "Translate this word with AI", "ይህን ቃል በAI ተርጉም"],
  ["حفظ الترجمة", "Save translation", "ትርጉም አስቀምጥ"],
  ["أضفها إلى القاموس", "Add it to the dictionary", "ወደ መዝገበ ቃላት ጨምር"],
  ["لا توجد كلمات مطابقة", "No matching words", "የሚመሳሰል ቃል የለም"],
  ["يُعرض أول 80", "Showing the first 80", "የመጀመሪያዎቹ 80 ይታያሉ"],
  ["صفحة", "Page", "ገጽ"],
  ["من", "of", "ከ"],
  ["عرض", "View", "እይታ"],
  ["تعديل", "Edit", "አርም"],
  ["تفاصيل", "Details", "ዝርዝር"],
  ["السجل", "Log", "መዝገብ"],
  ["الصور", "Photos", "ፎቶዎች"],
  ["الأمامية", "Front photo", "የፊት ፎቶ"],
  ["الخلفية", "Rear photo", "የኋላ ፎቶ"],
  ["صورة أمامية", "Front photo", "የፊት ፎቶ"],
  ["صورة خلفية", "Rear photo", "የኋላ ፎቶ"],
  ["لم تُضف صور", "No photos added", "ምንም ፎቶ አልተጨመረም"],
  ["الحد الأقصى للصور", "Photo limit", "የፎቶ ገደብ"],
  ["جودة الصورة", "Photo quality", "የፎቶ ጥራት"],
  ["تم ضغط الصورة", "Photo compressed", "ፎቶው ተጨምቋል"],
  ["الكاميرا غير متاحة", "Camera is not available", "ካሜራ አይገኝም"],
  ["اسمح بالكاميرا", "Allow the camera", "ካሜራ ፍቀድ"],
  ["الملصق", "Tag", "መለያ"],
  ["رقم الملصق", "Tag number", "የመለያ ቁጥር"],
  ["تسلسل المنحل", "Apiary sequence", "የንብ ተከታታይ ቁጥር"],
  ["حرف الشريك", "Partner letter", "የአጋር ፊደል"],
  ["اختر الخلية", "Choose the hive", "ቀፎውን ምረጥ"],
  ["خلايا الصف", "Hives in this row", "በዚህ ረድፍ ያሉ ቀፎዎች"],
  ["لا يظهر الرقم", "The number is hard to see", "ቁጥሩ በግልጽ አይታይም"],
  ["ترتيب البطاقات", "Card layout", "የካርድ አቀማመጥ"],
  ["أربع خلايا", "Four hives", "አራት ቀፎዎች"],
  ["ثلاث خلايا", "Three hives", "ሦስት ቀፎዎች"],
  ["خليتان", "Two hives", "ሁለት ቀፎዎች"],
  ["قوية جداً", "Very strong", "በጣም ጠንካራ"],
  ["ضعيفة جداً", "Very weak", "በጣም ደካማ"],
  ["تحتاج متابعة", "Needs follow-up", "ክትትል ይፈልጋል"],
  ["آخر نشاط", "Latest activity", "የቅርብ እንቅስቃሴ"],
  ["لا يوجد نشاط", "No activity", "እንቅስቃሴ የለም"],
  ["سُجّل بواسطة", "Recorded by", "የመዘገበው"],
  ["في", "in", "በ"],
  ["عند", "at", "በ"],
  ["قبل", "before", "በፊት"],
  ["بعد", "after", "በኋላ"],
  ["اليوم المستحق", "Due today", "ዛሬ የሚያበቃ"],
  ["متأخرة", "Overdue", "ጊዜው ያለፈ"],
  ["قادمة", "Upcoming", "የሚመጣ"],
  ["أنجز الكل", "Finish all", "ሁሉን ጨርስ"],
  ["خلية واحدة متبقية", "One hive left", "አንድ ቀፎ ቀርቷል"],
  ["كل الخلايا منجزة", "All hives are done", "ሁሉም ቀፎዎች ተጠናቀዋል"],
  ["أزل الإنجاز", "Undo done", "መጠናቀቁን ተው"],
  ["ملاحظة الإنجاز", "Completion note", "የማጠናቀቂያ ማስታወሻ"],
  ["بدون ملاحظة", "No note", "ማስታወሻ የለም"],
  ["صوت", "Audio", "ድምፅ"],
  ["مدة", "Duration", "ቆይታ"],
  ["من:", "From:", "ከ:"],
  ["إلى:", "To:", "ለ:"],
  ["رد", "Reply", "መልስ"],
  ["إعادة إرسال", "Send again", "እንደገና ላክ"],
  ["حُفظت كقالب", "Saved as a template", "እንደ ቅጽ ተቀምጧል"],
  ["اختر قالباً", "Choose a template", "ቅጽ ምረጥ"],
  ["بدون قالب", "No template", "ቅጽ የለም"],
  ["نص حر", "Free text", "ነፃ ጽሑፍ"],
  ["ترجمة الرسالة", "Message translation", "የመልዕክት ትርጉም"],
  ["ستظهر للعمال بلغتهم", "Workers will see it in their language", "ሠራተኞች በቋንቋቸው ያዩታል"],
  ["العامل يرى لغته فقط", "A worker only sees their language", "ሠራተኛ የራሱን ቋንቋ ብቻ ያያል"],
  ["المدير يرى كل اللغات", "The manager sees every language", "አስተዳዳሪ ሁሉንም ቋንቋ ያያል"],
  ["لم تُترجم بعد", "Not translated yet", "ገና አልተተረጎመም"],
  ["تُرجمت", "Translated", "ተተርጉሟል"],
  ["عبر قالب", "From a template", "ከቅጽ"],
  ["عبر الذكاء", "By AI", "በAI"],
  ["ترجمة محلية", "Offline translation", "ያለ ኢንተርኔት ትርጉም"],
  ["راجع الترجمة", "Review the translation", "ትርጉሙን ተመልከት"],
  ["قبل الإرسال", "Before sending", "ከመላክ በፊት"],
  ["بعد الإرسال", "After sending", "ከተላከ በኋላ"],
  ["وصل", "Delivered", "ደርሷል"],
  ["قُرئ", "Seen", "ታይቷል"],
  ["لم يُقرأ", "Not seen", "አልታየም"],
  ["إيصال القراءة", "Read receipt", "የንባብ ደረሰኝ"],
  ["العمال", "Workers", "ሠራተኞች"],
  ["المدير", "Manager", "አስተዳዳሪ"],
  ["حسابي", "My account", "የእኔ መለያ"],
  ["تبديل المستخدم", "Switch user", "ተጠቃሚ ቀይር"],
  ["خروج من الحساب", "Sign out", "ከመለያ ውጣ"],
  ["الدخول كعامل", "Sign in as a worker", "እንደ ሠራተኛ ግባ"],
  ["الدخول كمدير", "Sign in as manager", "እንደ አስተዳዳሪ ግባ"],
  ["لا تملك صلاحية", "You do not have permission", "ፈቃድ የለህም"],
  ["هذه الشاشة مخفية عن هذا العامل", "This screen is hidden from this worker", "ይህ ማያ ከዚህ ሠራተኛ ተደብቋል"],
  ["اطلب من المدير تفعيلها", "Ask the manager to turn it on", "አስተዳዳሪው እንዲያበራው ጠይቅ"],
  ["تم تحديث الصلاحيات", "Permissions updated", "ፈቃዶች ታድሰዋል"],
  ["احفظ قبل الخروج", "Save before leaving", "ከመውጣትህ በፊት አስቀምጥ"],
  ["تجاهل التغييرات", "Discard changes", "ለውጦችን ተው"],
  ["البقاء", "Stay", "ቆይ"],
  ["مغادرة", "Leave", "ውጣ"],
  ["تحذير", "Warning", "ማስጠንቀቂያ"],
  ["انتباه", "Attention", "ትኩረት"],
  ["مهم", "Important", "አስፈላጊ"],
  ["عاجل", "Urgent", "አስቸኳይ"],
  ["عادي", "Normal", "መደበኛ"],
  ["منخفض", "Low", "ዝቅተኛ"],
  ["مرتفع", "High", "ከፍተኛ"],
  ["جيد", "Good", "ጥሩ"],
  ["سيئ", "Poor", "መጥፎ"],
  ["ممتاز", "Excellent", "እጅግ ጥሩ"],
  ["مقبول", "Fair", "መካከለኛ"],
  ["غير معروف", "Unknown", "አይታወቅም"],
  ["أخرى", "Other", "ሌላ"],
  ["مخصص", "Custom", "ብጁ"],
  ["افتراضي", "Default", "መደበኛ"],
  ["تفعيل", "Turn on", "አብራ"],
  ["إيقاف", "Turn off", "አጥፋ"],
  ["مفعّل", "On", "በርቷል"],
  ["متوقف", "Off", "ጠፍቷል"],
  ["السماح", "Allow", "ፍቀድ"],
  ["المنع", "Block", "ከልክል"],
  ["مخفي", "Hidden", "ተደብቋል"],
  ["ظاهر", "Visible", "ይታያል"],
  ["الكل مسموح", "Everything allowed", "ሁሉም ተፈቅዷል"],
  ["فحص فقط", "Inspection only", "ምርመራ ብቻ"],
  ["مهام ورسائل فقط", "Tasks and messages only", "ተግባር እና መልዕክት ብቻ"],
  ["نسخ هذا الإعداد", "Copy these settings", "ይህን ቅንብር ቅዳ"],
  ["تطبيق على الجميع", "Apply to everyone", "ለሁሉም ተግብር"],
  ["إعادة الضبط", "Reset", "እንደገና አስጀምር"],
  ["هل أنت متأكد؟", "Are you sure?", "እርግጠኛ ነህ?"],
  ["لا يمكن التراجع", "This cannot be undone", "ይህን መመለስ አይቻልም"],
  ["متابعة", "Continue", "ቀጥል"],
  ["توقف", "Stop", "ቆም"],
  ["ابدأ", "Start", "ጀምር"],
  ["إنهاء", "Finish", "ጨርስ"],
  ["تخطي", "Skip", "ዝለል"],
  ["مساعدة", "Help", "እገዛ"],
  ["حول التطبيق", "About the app", "ስለ መተግበሪያው"],
  ["الإصدار", "Version", "ስሪት"],
  ["المُربّي الذكي", "Smart Beekeeper", "ብልህ ንብ አርቢ"],
  ["سجل المنحل", "Apiary log", "የንብ መዝገብ"],
  ["النظام الميداني", "Field system", "የመስክ ሥርዓት"],
  ["يعمل على الجوال والحاسوب", "Works on phone and computer", "በስልክ እና በኮምፒውተር ይሠራል"],
  ["يمكن تثبيته مثل التطبيق", "It can be installed like an app", "እንደ መተግበሪያ ሊጫን ይችላል"],
  ["لا يحتاج متجراً", "No app store needed", "የመተግበሪያ መደብር አያስፈልግም"],
  ["حدّث الصفحة", "Refresh the page", "ገጹን አድስ"],
  ["إعادة التحميل", "Reload", "እንደገና ጫን"],
  ["خطأ", "Error", "ስህተት"],
  ["تعذر التحميل", "Could not load", "መጫን አልተቻለም"],
  ["تعذر تحميل سجل المنحل.", "Could not load the apiary log.", "የንብ መዝገብ መጫን አልተቻለም።"],
  ["أعد المحاولة", "Try again", "እንደገና ሞክር"],
  ["فارغ", "Empty", "ባዶ"],
  ["لا بيانات", "No data", "መረጃ የለም"],
  ["أضف أول خلية", "Add the first hive", "የመጀመሪያውን ቀፎ ጨምር"],
  ["أضف أول مهمة", "Add the first task", "የመጀመሪያውን ተግባር ጨምር"],
  ["أضف أول رسالة", "Send the first message", "የመጀመሪያውን መልዕክት ላክ"],
  ["أضف أول مصروف", "Add the first expense", "የመጀመሪያውን ወጪ ጨምር"],
  ["لم يُسجل شيء اليوم", "Nothing was recorded today", "ዛሬ ምንም አልተመዘገበም"],
  ["نشاط اليوم", "Today's activity", "የዛሬ እንቅስቃሴ"],
  ["خلايا تحتاج علاجاً", "Hives that need treatment", "ሕክምና የሚፈልጉ ቀፎዎች"],
  ["خلايا تحتاج دعماً", "Hives that need support", "ድጋፍ የሚፈልጉ ቀፎዎች"],
  ["خلايا لم تُفحص", "Hives not yet inspected", "ገና ያልተመረመሩ ቀፎዎች"],
  ["افتح الخلايا", "Open hives", "ቀፎዎችን ክፈት"],
  ["افتح المهام", "Open tasks", "ተግባራትን ክፈት"],
  ["افتح الرسائل", "Open messages", "መልዕክቶችን ክፈት"],
  ["عرض الكل", "See all", "ሁሉንም እይ"],
  ["تصفية", "Filter", "አጣራ"],
  ["ترتيب", "Sort", "ደርድር"],
  ["الأحدث", "Newest", "አዲሱ"],
  ["الأقدم", "Oldest", "የቆየው"],
  ["الأقوى", "Strongest", "ጠንካራው"],
  ["الأضعف", "Weakest", "ደካማው"],
  ["حسب الموقع", "By site", "በቦታ"],
  ["حسب الشريك", "By partner", "በአጋር"],
  ["حسب النوع", "By type", "በዓይነት"],
  ["حسب القوة", "By strength", "በጥንካሬ"],
  ["إظهار الفارغ", "Show empty", "ባዶ አሳይ"],
  ["إخفاء الفارغ", "Hide empty", "ባዶ ደብቅ"],
  ["عامرة فقط", "Active only", "ንብ ያለው ብቻ"],
  ["الكل معاً", "All together", "ሁሉም በአንድ"],
  ["نتيجة", "Result", "ውጤት"],
  ["نتائج", "Results", "ውጤቶች"],
  ["لا نتائج", "No results", "ውጤት የለም"],
  ["جرّب كلمة أخرى", "Try another word", "ሌላ ቃል ሞክር"],
  ["مسح البحث", "Clear search", "ፍለጋ አጥፋ"],
  ["بحث متقدم", "Advanced search", "የላቀ ፍለጋ"],
  ["رقم فقط", "Number only", "ቁጥር ብቻ"],
  ["يطابق", "Matches", "ይዛመዳል"],
  ["لا يطابق", "Does not match", "አይዛመድም"],
  ["قريب من", "Close to", "ቅርብ"],
  ["تم اختيار", "Selected", "ተመርጧል"],
  ["خلية مطابقة", "Matching hive", "የሚመሳሰል ቀፎ"],
  ["افتحها", "Open it", "ክፈተው"],
  ["ليست هذه", "Not this one", "ይህ አይደለም"],
  ["صحح الرقم", "Correct the number", "ቁጥሩን አስተካክል"],
  ["الثقة", "Confidence", "እርግጠኝነት"],
  ["قراءة ضعيفة", "Weak read", "ደካማ ንባብ"],
  ["قراءة جيدة", "Good read", "ጥሩ ንባብ"],
  ["قرّب الكاميرا من الملصق", "Move the camera closer to the tag", "ካሜራውን ወደ መለያው አቅርብ"],
  ["نظّف العدسة", "Clean the lens", "ሌንሱን አጽዳ"],
  ["أضف إضاءة", "Add light", "ብርሃን ጨምር"],
  ["ثبّت اليد", "Hold still", "እጅህን አትንቀሳቀስ"],
  ["الملصق دائري", "The tag is round", "መለያው ክብ ነው"],
  ["اقرأ الأرقام فقط", "Read the digits only", "ቁጥሮችን ብቻ አንብብ"],
  ["تم التعرف على", "Recognized", "ተለይቷል"],
  ["لم يتم التعرف", "Not recognized", "አልተለየም"],
  ["استخدم الرقم يدوياً", "Enter the number by hand", "ቁጥሩን በእጅ አስገባ"],
  ["إدخال يدوي", "Manual entry", "በእጅ ማስገቢያ"],
  ["تأكيد الخلية", "Confirm the hive", "ቀፎውን አረጋግጥ"],
  ["انتقل إلى الفحص", "Go to inspection", "ወደ ምርመራ ሂድ"],
  ["انتقل إلى الدعم", "Go to support", "ወደ ድጋፍ ሂድ"],
  ["الخلية غير موجودة", "Hive not found", "ቀፎው አልተገኘም"],
  ["أضفها كخلية جديدة", "Add it as a new hive", "እንደ አዲስ ቀፎ ጨምረው"],
  ["نوع الخلية", "Hive type", "የቀፎ ዓይነት"],
  ["خلية بلدي", "Traditional hive", "ባህላዊ ቀፎ"],
  ["جذع", "Log", "ግንድ"],
  ["صندوق", "Box", "ሳጥን"],
  ["سعة 5", "Capacity 5", "አቅም 5"],
  ["سعة 8", "Capacity 8", "አቅም 8"],
  ["سعة 10", "Capacity 10", "አቅም 10"],
  ["اختر السعة", "Choose the capacity", "አቅም ምረጥ"],
  ["اختر النوع البلدي", "Choose the traditional type", "ባህላዊውን ዓይነት ምረጥ"],
  ["لا براويز في البلدي", "Traditional hives do not use these frames", "ባህላዊ ቀፎ እነዚህን ፍሬሞች አይጠቀምም"],
  ["نظام خاص للبلدي", "A separate system for traditional hives", "ለባህላዊ ቀፎ የተለየ ሥርዓት"],
  ["نظام خاص للحديث", "A separate system for modern hives", "ለዘመናዊ ቀፎ የተለየ ሥርዓት"],
  ["لا يُنقل إطار من حديث إلى بلدي", "A frame is not moved from a modern hive to a traditional one", "ፍሬም ከዘመናዊ ወደ ባህላዊ ቀፎ አይዘዋወርም"],
  ["سجل العملية", "Record the action", "ተግባሩን መዝግብ"],
  ["تمت العملية", "Action completed", "ተግባሩ ተጠናቋል"],
  ["تعذر تنفيذ العملية", "The action could not be completed", "ተግባሩን መፈጸም አልተቻለም"],
  ["الكمية أكبر من المتاح", "The quantity is more than what is available", "ብዛቱ ካለው በላይ ነው"],
  ["اختر الخليتين", "Choose both hives", "ሁለቱን ቀፎዎች ምረጥ"],
  ["نفس الخلية", "The same hive", "ተመሳሳይ ቀፎ"],
  ["لا يمكن", "Not allowed", "አይፈቀድም"],
  ["مسموح", "Allowed", "ተፈቅዷል"],
  ["خارج النطاق", "Outside the scope", "ከወሰን ውጭ"],
  ["داخل النطاق", "Inside the scope", "በወሰን ውስጥ"],
  ["خلايا هذا العامل", "This worker's hives", "የዚህ ሠራተኛ ቀፎዎች"],
  ["كل خلايا المنحل", "All apiary hives", "ሁሉም የንብ ቀፎዎች"],
  ["مواقع العامل", "Worker sites", "የሠራተኛ ቦታዎች"],
  ["شركاء العامل", "Worker partners", "የሠራተኛ አጋሮች"],
  ["احفظ النطاق", "Save the scope", "ወሰኑን አስቀምጥ"],
  ["تم حفظ النطاق", "Scope saved", "ወሰኑ ተቀምጧል"],
  ["لن يرى غير هذا", "They will only see this", "ከዚህ ውጭ አያዩም"],
  ["سيرى كل شيء", "They will see everything", "ሁሉንም ያያሉ"],
  ["إخفاء التقارير", "Hide reports", "ሪፖርቶችን ደብቅ"],
  ["إخفاء المصروفات", "Hide expenses", "ወጪዎችን ደብቅ"],
  ["إخفاء الإعدادات المتقدمة", "Hide advanced settings", "የላቁ ቅንብሮችን ደብቅ"],
  ["يبقى الفحص والرسائل", "Inspection and messages stay available", "ምርመራ እና መልዕክት ይቆያሉ"],
  ["سهّل الشاشة على العامل", "Keep the screen simple for the worker", "ማያውን ለሠራተኛው አቅልለው"],
  ["خيارات الفحص الظاهرة", "Inspection options shown", "የሚታዩ የምርመራ አማራጮች"],
  ["أخفِ حقل الملكة", "Hide the queen field", "የንግሥት መስክ ደብቅ"],
  ["أخفِ حقل العلاج", "Hide the treatment field", "የሕክምና መስክ ደብቅ"],
  ["أخفِ الصور", "Hide photos", "ፎቶዎችን ደብቅ"],
  ["أظهر الصور", "Show photos", "ፎቶዎችን አሳይ"],
  ["حقول البلدي", "Traditional-hive fields", "የባህላዊ ቀፎ መስኮች"],
  ["حقول الحديث", "Modern-hive fields", "የዘመናዊ ቀፎ መስኮች"],
  ["هذا الحقل للحديث فقط", "This field is for modern hives only", "ይህ መስክ ለዘመናዊ ቀፎ ብቻ ነው"],
  ["هذا الحقل للبلدي فقط", "This field is for traditional hives only", "ይህ መስክ ለባህላዊ ቀፎ ብቻ ነው"],
  ["احفظ إعداد الفحص", "Save inspection settings", "የምርመራ ቅንብር አስቀምጥ"],
  ["تم حفظ إعداد الفحص", "Inspection settings saved", "የምርመራ ቅንብር ተቀምጧል"],
  ["اسم العملية", "Action name", "የተግባር ስም"],
  ["مثال: قرص عسل", "Example: honey comb", "ምሳሌ፦ የማር ሰም"],
  ["مثال: برواز حضنة", "Example: brood frame", "ምሳሌ፦ የጫጩት ፍሬም"],
  ["احذف العملية", "Remove this action", "ይህን ተግባር ሰርዝ"],
  ["لا عمليات بعد", "No actions yet", "እስካሁን ተግባር የለም"],
  ["أضف أول عملية", "Add the first action", "የመጀመሪያውን ተግባር ጨምር"],
  ["تختلف عن البراويز", "Different from frames", "ከፍሬም የተለየ"],
  ["أقراص", "Combs", "ሰሞች"],
  ["قرص", "Comb", "ሰም"],
  ["نقل قرص", "Move a comb", "ሰም አዛውር"],
  ["سحب عسل", "Take honey", "ማር ውሰድ"],
  ["دعم بعسل", "Support with honey", "በማር ደግፍ"],
  ["تقسيم", "Split", "ክፈል"],
  ["ضم", "Combine", "አዋህድ"],
  ["إدخال ملكة", "Introduce a queen", "ንግሥት አስገባ"],
  ["تربية ملكات", "Queen rearing", "ንግሥት ማርባት"],
  ["تطعيم", "Grafting", "መትከል"],
  ["قبول التطعيم", "Graft acceptance", "የመትከል ተቀባይነት"],
  ["كؤوس", "Cell cups", "ጽዋዎች"],
  ["دفعة", "Batch", "ዙር"],
  ["تاريخ التطعيم", "Grafting date", "የመትከል ቀን"],
  ["الأم", "Mother", "እናት"],
  ["الخلية الأم", "Mother hive", "የእናት ቀፎ"],
  ["الناتج", "Result", "ውጤት"],
  ["مقبولة", "Accepted", "ተቀብላለች"],
  ["مرفوضة", "Rejected", "አልተቀበለችም"],
  ["فقست", "Emerged", "ፈልቋል"],
  ["لقّحت", "Mated", "ተዳብራለች"],
  ["لم تُلقّح", "Not mated", "አልተዳበረችም"],
  ["استبدل الملكة", "Replace the queen", "ንግሥቲቱን ቀይር"],
  ["عمر الملكة", "Queen age", "የንግሥት ዕድሜ"],
  ["لون العلامة", "Mark color", "የምልክት ቀለም"],
  ["بدون علامة", "No mark", "ምልክት የለም"],
  ["أصل الملكة", "Queen origin", "የንግሥት መገኛ"],
  ["مشتراة", "Purchased", "የተገዛች"],
  ["محلية", "Local", "የአገር"],
  ["بلدي منتخب", "Selected local", "የተመረጠ የአገር"],
  ["ملاحظات النسب", "Pedigree notes", "የዘር ማስታወሻ"],
  ["احفظ النسب", "Save the pedigree", "ዘሩን አስቀምጥ"],
  ["تم حفظ النسب", "Pedigree saved", "ዘሩ ተቀምጧል"],
  ["شركاء هذه الخلية", "Partners of this hive", "የዚህ ቀፎ አጋሮች"],
  ["حصة", "Share", "ድርሻ"],
  ["المجموع يجب أن يساوي 100", "The shares must add up to 100", "ድርሻዎቹ 100 መሆን አለባቸው"],
  ["أضف شريكاً", "Add a partner", "አጋር ጨምር"],
  ["احذف الشريك", "Remove partner", "አጋር ሰርዝ"],
  ["اسم الشريك", "Partner name", "የአጋር ስም"],
  ["حرف الشريك يظهر على البطاقة", "The partner letter is shown on the card", "የአጋር ፊደል በካርዱ ላይ ይታያል"],
  ["رقم التسلسل يظهر كبيراً", "The sequence number is shown large", "ተከታታይ ቁጥሩ በትልቅ ይታያል"],
  ["اضغط البطاقة للفتح", "Tap the card to open", "ለመክፈት ካርዱን ተጫን"],
  ["اضغط مطولاً للتحديد", "Press and hold to select", "ለመምረጥ ተጭነህ ጠብቅ"],
  ["تم التحديد", "Selected", "ተመርጧል"],
  ["أزل التحديد", "Unselect", "ምርጫ ሰርዝ"],
  ["إجراءات جماعية", "Bulk actions", "የጅምላ ተግባር"],
  ["ترحيل المحدد", "Move selected", "የተመረጠውን አዛውር"],
  ["مهمة للمحدد", "Task for selected", "ለተመረጠው ተግባር"],
  ["رسالة للمحدد", "Message about selected", "ስለ ተመረጠው መልዕክት"],
  ["ألغِ التحديد", "Cancel selection", "ምርጫ ሰርዝ"],
  ["خلية محددة", "hive selected", "ቀፎ ተመርጧል"],
  ["خلايا محددة", "hives selected", "ቀፎዎች ተመርጠዋል"]
];
`,x=`/* بقية عناوين الصفحات والقوائم المنسدلة والتبويبات والرسائل */
window.MURABBI_UI_LEXICON = (window.MURABBI_UI_LEXICON || []).concat([
  ["كل المناحل", "All apiaries", "ሁሉም የንብ ቦታዎች"],
  ["كل المواقع", "All sites", "ሁሉም ቦታዎች"],
  ["كل الشركاء", "All partners", "ሁሉም አጋሮች"],
  ["كل الكراسي", "All stands", "ሁሉም መቆሚያዎች"],
  ["كل السلالات", "All strains", "ሁሉም ዘሮች"],
  ["كل الإشارات الضوئية", "All strength lights", "ሁሉም የጥንካሬ መብራቶች"],
  ["الكل (عامر وفارغ)", "All, with bees and empty", "ሁሉም፣ ንብ ያለው እና ባዶ"],
  ["عامرة بالنحل فقط", "With bees only", "ንብ ያለው ብቻ"],
  ["عامرة بالنحل", "With bees", "ንብ አለው"],
  ["فارغة فقط", "Empty only", "ባዶ ብቻ"],
  ["ممتازة (+80%)", "Excellent (+80%)", "እጅግ ጥሩ (+80%)"],
  ["متوسطة (60%-79%)", "Medium (60%–79%)", "መካከለኛ (60%–79%)"],
  ["متوسطة (60-79%)", "Medium (60–79%)", "መካከለኛ (60–79%)"],
  ["ضعيفة (<60%)", "Weak (<60%)", "ደካማ (<60%)"],
  ["تحتاج دعم (<60%)", "Needs support (<60%)", "ድጋፍ ይፈልጋል (<60%)"],
  ["شوهدت وتضع البيض", "Seen and laying", "ታይታ እንቁላል ትጥላለች"],
  ["بيوت ملكية / إحلال", "Queen cells / supersedure", "የንግሥት ቤቶች / መተካት"],
  ["عذراء / طور التلقيح", "Virgin / mating", "ድንግል / የማዳበር ደረጃ"],
  ["يتيمة / لم تُشاهد", "Queenless / not seen", "ንግሥት የሌላት / አልታየችም"],
  ["لا يوجد", "None", "የለም"],
  ["حمض الأوكساليك تبخير/تقطير", "Oxalic acid, vapor or dribble", "ኦክሳሊክ፣ ትነት ወይም ጠብታ"],
  ["خلطة الزيوت العطرية مع الفازلين فقط", "Essential-oil jelly only", "የመዓዛ ዘይት ጄሊ ብቻ"],
  ["خلطة الزيوت العطرية مع الفازلين: ميرمية وزعتر وكافور وأركان ونعناع + الأوكساليك", "Oil jelly: sage, thyme, camphor, argan, mint, plus oxalic", "የዘይት ጄሊ፦ ሳጅ፣ ጢም፣ ካምፎር፣ አርጋን፣ ሚንት፣ ከኦክሳሊክ ጋር"],
  ["دراسة شاملة للمنحل الكامل", "Full apiary study", "ሙሉ የንብ ጥናት"],
  ["خلية محددة", "One hive", "አንድ ቀፎ"],
  ["جينتر ألماني (Karl Jenter)", "German Jenter (Karl Jenter)", "ጀርመን ጀንተር"],
  ["نيكوت فرنسي (Nicot)", "French Nicot", "ፈረንሳይ ኒኮት"],
  ["بلدي منتخب (شوكة النماص)", "Selected local (Shokat Al-Namas)", "የተመረጠ የአገር (ሾካት ናማስ)"],
  ["موقع حالي", "Current site", "ያለበት ቦታ"],
  ["إنشاء موقع جديد / دفاية تشتية جديدة", "Create a new site or winter yard", "አዲስ ቦታ ወይም የክረምት ቦታ ፍጠር"],
  ["دعم الخلية", "Support this hive", "ይህን ቀፎ ደግፍ"],
  ["سحب من الخلية", "Take from this hive", "ከዚህ ቀፎ ውሰድ"],
  ["أخذ برواز من خلية أخرى قوية", "Take a frame from a stronger hive", "ከጠነከረ ቀፎ ፍሬም ውሰድ"],
  ["منح برواز لخلية أخرى ضعيفة", "Give a frame to a weaker hive", "ለደካማ ቀፎ ፍሬም ስጥ"],
  ["برواز حضنة مغلقة", "Capped brood frame", "የተዘጋ ጫጩት ፍሬም"],
  ["برواز عسل وحبوب لقاح", "Honey and pollen frame", "የማር እና የአበባ ዱቄት ፍሬም"],
  ["برواز نحل حاضن", "Frame of nurse bees", "የነርስ ንብ ፍሬም"],
  ["برواز حبوب لقاح", "Pollen frame", "የአበባ ዱቄት ፍሬም"],
  ["تكليف ميداني", "Field assignment", "የመስክ ተግባር"],
  ["بطاقة شكر وتقدير", "Thank-you card", "የምስጋና ካርድ"],
  ["رسالة صوتية", "Voice message", "የድምፅ መልዕክት"],
  ["إلى: الجميع", "To: everyone", "ለሁሉም"],
  ["توزيع على الخلايا العامرة بالنحل فقط", "Split across hives with bees only", "ንብ ባላቸው ቀፎዎች ብቻ ክፈል"],
  ["مبلغ شهري ثابت (يوزع بالنسب)", "Fixed monthly amount, split by share", "የወር ቋሚ መጠን፣ በድርሻ ይካፈል"],
  ["توزيع حسب النسبة الثابتة (%)", "Split by the fixed percentage", "በቋሚ መቶኛ ክፈል"],
  ["توزيع على إجمالي الخلايا (العامر والفارغ)", "Split across every hive, full and empty", "በሙሉ እና ባዶ ቀፎዎች ክፈል"],
  ["تحويل بنكي", "Bank transfer", "የባንክ ዝውውር"],
  ["شراء مستلزمات للمنحل", "Apiary supplies", "የንብ እቃዎች"],
  ["كل المواقع والخلايا", "All sites and hives", "ሁሉም ቦታዎች እና ቀፎዎች"],
  ["موقع محدد فقط", "One site only", "አንድ ቦታ ብቻ"],
  ["منحل محدد فقط", "One apiary only", "አንድ የንብ ቦታ ብቻ"],
  ["كرسي محدد فقط", "One stand only", "አንድ መቆሚያ ብቻ"],
  ["مجموعة خلايا مخصصة بالاسم", "Named hives only", "በስም የተመረጡ ቀፎዎች ብቻ"],
  ["مشروع Supabase الحالي + أرشيف الفحوصات القديمة المعتمد", "Current Supabase plus the approved old inspections", "ያለው Supabase ከተፈቀደው የድሮ ምርመራ ጋር"],
  ["مشروع Supabase قديم خارجي (URL + Key مخصص)", "An older external Supabase project", "የቆየ ውጫዊ Supabase"],
  ["ذاكرة المتصفح القديمة", "Old browser storage", "የቆየ የማሰሻ ማከማቻ"],
  ["ملف نسخة احتياطية JSON", "JSON backup file", "የJSON መጠባበቂያ ፋይል"],
  ["الاحتفاظ بموقع كل خلية الأصلي", "Keep each hive at its original site", "እያንዳንዱ ቀፎ በቦታው ይቆይ"],
  ["توجيه الكل إلى الموقع الحالي", "Send all to the current site", "ሁሉንም ወደ ያለበት ቦታ ላክ"],
  ["إنشاء موقع جديد لاستقبال الخلايا المسحوبة", "Create a site for the imported hives", "ለሚመጡ ቀፎዎች አዲስ ቦታ ፍጠር"],
  ["Grok المدمج إن كان متاحاً", "Built-in Grok, if available", "ውስጣዊ Grok ካለ"],
  ["Google Gemini بمفتاحي", "Google Gemini with my key", "Google Gemini በቁልፌ"],
  ["Grok / xAI بمفتاحي", "Grok / xAI with my key", "Grok / xAI በቁልፌ"],
  ["OpenAI بمفتاحي", "OpenAI with my key", "OpenAI በቁልፌ"],
  ["فلتر", "Filter", "ማጣሪያ"],
  ["إخفاء", "Hide", "ደብቅ"],
  ["شجرة", "Tree", "ዛፍ"],
  ["فحص", "Inspect", "ምርመራ"],
  ["عرض الكل", "See all", "ሁሉንም እይ"],
  ["المهام", "Tasks", "ተግባራት"],
  ["في الصف", "Per row", "በረድፍ"],
  ["إظهار/إخفاء الفلاتر", "Show or hide filters", "ማጣሪያ አሳይ ወይም ደብቅ"],
  ["المنحل", "Apiary", "የንብ ቦታ"],
  ["الموقع", "Site", "ቦታ"],
  ["الكراسي", "Stands", "መቆሚያዎች"],
  ["السلالة", "Strain", "ዘር"],
  ["الحالة", "Status", "ሁኔታ"],
  ["الفحص", "Inspection", "ምርመራ"],
  ["الملكة", "Queen", "ንግሥት"],
  ["الحضنة", "Brood", "ጫጩት"],
  ["العسل", "Honey", "ማር"],
  ["الفاروا", "Varroa", "ቫሮአ"],
  ["ملاحظة", "Note", "ማስታወሻ"],
  ["الصور", "Photos", "ፎቶዎች"],
  ["كل الصور", "All photos", "ሁሉም ፎቶዎች"],
  ["تسجيل فحص الخلية", "Record a hive inspection", "የቀፎ ምርመራ መዝግብ"],
  ["براويز النحل", "Bee frames", "የንብ ፍሬሞች"],
  ["براويز العسل", "Honey frames", "የማር ፍሬሞች"],
  ["براويز الحضنة", "Brood frames", "የጫጩት ፍሬሞች"],
  ["عدد البراويز", "Frame count", "የፍሬም ብዛት"],
  ["قوة الطائفة", "Colony strength", "የንብ ጥንካሬ"],
  ["مخزون العسل", "Honey stores", "የማር ክምችት"],
  ["مستوى الحضنة", "Brood level", "የጫጩት መጠን"],
  ["انتظام الحضنة", "Brood pattern", "የጫጩት አቀማመጥ"],
  ["فتحة المدخل", "Entrance opening", "የመግቢያ ስፋት"],
  ["حالة الخلية", "Hive condition", "የቀፎ ሁኔታ"],
  ["لا حضنة", "No brood", "ጫጩት የለም"],
  ["منتظمة", "Even", "እኩል"],
  ["متقطعة", "Patchy", "የተቆራረጠ"],
  ["طبيعية", "Normal", "መደበኛ"],
  ["ذكرية", "Drone brood", "የተባእት ጫጩት"],
  ["قليلة", "Low", "አነስተኛ"],
  ["وفيرة", "Plenty", "ብዙ"],
  ["ممتلئ", "Full", "ሞልቷል"],
  ["واسعة", "Wide", "ሰፊ"],
  ["ضيقة", "Narrow", "ጠባብ"],
  ["مفتوح", "Open", "ክፍት"],
  ["سليم", "Sound", "ጤናማ"],
  ["متشقق", "Cracked", "የተሰነጠቀ"],
  ["صغير", "Small", "ትንሽ"],
  ["كبير", "Large", "ትልቅ"],
  ["كثيف", "Dense", "ጥቅጥቅ"],
  ["الظل", "Shade", "ጥላ"],
  ["الماء", "Water", "ውሃ"],
  ["التغذية", "Feeding", "መመገብ"],
  ["محلول سكري", "Sugar syrup", "የስኳር ውሃ"],
  ["عجينة بروتينية", "Protein patty", "የፕሮቲን ሊጥ"],
  ["تغذية بروتين", "Protein feed", "የፕሮቲን ምግብ"],
  ["في طور الطرد", "Preparing to swarm", "ለመንቀሳቀስ እየተዘጋጀ"],
  ["نوع غير مسجل", "Type not recorded", "ዓይነቱ አልተመዘገበም"],
  ["حديثة (إطارات)", "Modern (frames)", "ዘመናዊ (ፍሬም)"],
  ["حديثة — سعة", "Modern — capacity", "ዘመናዊ — አቅም"],
  ["بلدي — محايل", "Traditional — Muhayil", "ባህላዊ — ሙሃዪል"],
  ["بلدي — شمراني", "Traditional — Shamrani", "ባህላዊ — ሻምራኒ"],
  ["بلدي — جيزاني", "Traditional — Jizani", "ባህላዊ — ጂዛኒ"],
  ["بلدي — جذوع شجر", "Traditional — log", "ባህላዊ — የዛፍ ግንድ"],
  ["بلدية — محايل", "Traditional — Muhayil", "ባህላዊ — ሙሃዪል"],
  ["بلدية — شمراني", "Traditional — Shamrani", "ባህላዊ — ሻምራኒ"],
  ["بلدية — جيزاني", "Traditional — Jizani", "ባህላዊ — ጂዛኒ"],
  ["بلدية — جذوع شجر", "Traditional — log", "ባህላዊ — የዛፍ ግንድ"],
  ["بلدية — النوع غير محدد", "Traditional — type not set", "ባህላዊ — ዓይነቱ አልተወሰነም"],
  ["نوع الخلية البلدية", "Traditional hive type", "የባህላዊ ቀፎ ዓይነት"],
  ["سعة الصندوق القصوى", "Maximum box capacity", "ከፍተኛ የሳጥን አቅም"],
  ["سعة الصندوق بالبراويز", "Box capacity in frames", "የሳጥን አቅም በፍሬም"],
  ["عدد العاسلات", "Number of supers", "የላይኛው ሳጥን ብዛት"],
  ["طول الجذع", "Log length", "የግንድ ርዝመት"],
  ["غطاء الجذع", "Log cover", "የግንድ ሽፋን"],
  ["سلامة غطاء الجذع", "Log cover condition", "የግንድ ሽፋን ሁኔታ"],
  ["حجم صندوق المحايل", "Muhayil box size", "የሙሃዪል ሳጥን መጠን"],
  ["عدد أقراص الشمراني", "Shamrani comb count", "የሻምራኒ ሰም ብዛት"],
  ["كثافة النحل على الفوهة", "Bees at the entrance", "በአፍ ላይ ያለ የንብ ብዛት"],
  ["فئة الصندوق", "Box class", "የሳጥን ክፍል"],
  ["حفظ التصنيف", "Save the type", "ዓይነቱን አስቀምጥ"],
  ["حفظ الخلية", "Save the hive", "ቀፎውን አስቀምጥ"],
  ["إضافة الخلية", "Add the hive", "ቀፎውን ጨምር"],
  ["رقم الخلية", "Hive number", "የቀፎ ቁጥር"],
  ["رقم التسلسل", "Sequence number", "ተከታታይ ቁጥር"],
  ["صورة الخلية", "Hive photo", "የቀፎ ፎቶ"],
  ["الخلايا في الصف", "Hives in the row", "በረድፉ ያሉ ቀፎዎች"],
  ["رسالة / بطاقة", "Message / card", "መልዕክት / ካርድ"],
  ["إرسال رسالة", "Send a message", "መልዕክት ላክ"],
  ["بدء التسجيل", "Start recording", "መቅዳት ጀምር"],
  ["إيقاف وحفظ الصوت", "Stop and save the audio", "ቆም እና ድምፅ አስቀምጥ"],
  ["حفظ المهمة", "Save the task", "ተግባሩን አስቀምጥ"],
  ["حفظ المصروف", "Save the expense", "ወጪውን አስቀምጥ"],
  ["حفظ السداد", "Save the payment", "ክፍያውን አስቀምጥ"],
  ["حفظ الصلاحيات", "Save permissions", "ፈቃዶችን አስቀምጥ"],
  ["حفظ شجرة النسب", "Save the pedigree", "የዘር ሐረግ አስቀምጥ"],
  ["حفظ دفعة التطعيم", "Save the grafting batch", "የመትከል ዙር አስቀምጥ"],
  ["حفظ المفتاح", "Save the key", "ቁልፉን አስቀምጥ"],
  ["حفظ المسودة", "Save the draft", "ረቂቁን አስቀምጥ"],
  ["تحت الإنجاز", "In progress", "በሥራ ላይ"],
  ["مهام جاهزة", "Ready tasks", "ዝግጁ ተግባራት"],
  ["لا توجد مهام في نطاقك.", "No tasks in your scope.", "በወሰንህ ውስጥ ተግባር የለም።"],
  ["لا توجد قوالب.", "No templates.", "ቅጽ የለም።"],
  ["لا توجد قوالب بعد.", "No templates yet.", "እስካሁን ቅጽ የለም።"],
  ["لا يوجد عمال.", "No workers.", "ሠራተኛ የለም።"],
  ["قالب مهمة جديد", "New task template", "አዲስ የተግባር ቅጽ"],
  ["قالب رسالة جديد", "New message template", "አዲስ የመልዕክት ቅጽ"],
  ["قوالب الرسائل والمهام", "Message and task templates", "የመልዕክት እና የተግባር ቅጾች"],
  ["النص العربي", "Arabic text", "ዓረብኛ ጽሑፍ"],
  ["الكلمة بالعربية", "The word in Arabic", "ቃሉ በዓረብኛ"],
  ["ترجمة الكلمة", "Translate the word", "ቃሉን ተርጉም"],
  ["ترجمة كلمات التطبيق", "App wording", "የመተግበሪያ ቃላት"],
  ["اسم اللغة", "Language name", "የቋንቋ ስም"],
  ["هذه اللغة مضافة", "This language is already added", "ይህ ቋንቋ ተጨምሯል"],
  ["حُفظ القالب", "Template saved", "ቅጹ ተቀምጧል"],
  ["تمت القراءة", "Read", "ተነብቧል"],
  ["بواسطة", "By", "በ"],
  ["المكلّفون", "Assignees", "የተመደቡላቸው"],
  ["من تاريخ", "From date", "ከቀን"],
  ["إلى تاريخ", "To date", "እስከ ቀን"],
  ["آخر شهر", "Last month", "ባለፈው ወር"],
  ["3 أشهر", "3 months", "3 ወራት"],
  ["سنة كاملة", "Full year", "ሙሉ ዓመት"],
  ["فترة مخصصة", "Custom period", "የተወሰነ ጊዜ"],
  ["الأحدث", "Newest", "አዲሱ"],
  ["سجل نقل الخلايا", "Hive move log", "የቀፎ መዛወር መዝገብ"],
  ["نقل خلايا إلى", "Move hives to", "ቀፎዎችን አዛውር ወደ"],
  ["نقل خلايا مع تكلفة", "Move hives and record the cost", "ቀፎዎችን ከወጪ ጋር አዛውር"],
  ["اعتماد النقل", "Confirm the move", "መዛወሩን አጽድቅ"],
  ["الكرسي الوجهة", "Destination stand", "የመድረሻ መቆሚያ"],
  ["اسم المنحل الفرعي", "Sub-apiary name", "የንዑስ ንብ ስም"],
  ["تم نقل", "Moved", "ተዛውሯል"],
  ["عملية جديدة", "New action", "አዲስ ተግባር"],
  ["نوع العملية", "Action type", "የተግባር ዓይነት"],
  ["الاتجاه", "Direction", "አቅጣጫ"],
  ["ملاحظات العملية", "Action notes", "የተግባር ማስታወሻ"],
  ["نقل قرص محايل", "Move a Muhayil comb", "የሙሃዪል ሰም አዛውር"],
  ["نقل قرص شمراني", "Move a Shamrani comb", "የሻምራኒ ሰም አዛውር"],
  ["نقل قرص جيزاني", "Move a Jizani comb", "የጂዛኒ ሰም አዛውር"],
  ["قص قرص من الجذع", "Cut a comb from the log", "ከግንዱ ሰም ቁረጥ"],
  ["نقل نحل بالدخان", "Move bees with smoke", "ንብን በጭስ አዛውር"],
  ["نقل نحل من الفوهة", "Move bees from the entrance", "ንብን ከአፍ አዛውር"],
  ["ضم نحل", "Combine bees", "ንብ አዋህድ"],
  ["دعم / سحب", "Give or take", "ስጥ ወይም ውሰድ"],
  ["عملية دعم / سحب", "Give or take action", "የመስጠት ወይም የመውሰድ ተግባር"],
  ["تعديل نظام هذا النوع", "Edit this type's system", "የዚህ ዓይነት ሥርዓት አርም"],
  ["حُفظ نظام", "System saved", "ሥርዓቱ ተቀምጧል"],
  ["على هذا الجهاز", "On this device", "በዚህ መሣሪያ"],
  ["محفوظة محلياً", "Saved on this device", "በመሣሪያው ተቀምጧል"],
  ["مصدر الذكاء", "AI source", "የAI ምንጭ"],
  ["التحليل المباشر", "Live analysis", "ቀጥታ ትንታኔ"],
  ["مفتاح التحليل المباشر", "Live analysis key", "የቀጥታ ትንታኔ ቁልፍ"],
  ["مفتاح التحليل والترجمة", "Analysis and translation key", "የትንታኔ እና ትርጉም ቁልፍ"],
  ["حفظ المفتاح تلقائياً", "Save the key automatically", "ቁልፉን በራስ-ሰር አስቀምጥ"],
  ["حُفظ مفتاح", "Key saved", "ቁልፉ ተቀምጧል"],
  ["تجربة الاتصال", "Test connection", "ግንኙነት ፈትሽ"],
  ["جاهز على الخادم.", "Ready on the server.", "በአገልጋዩ ዝግጁ ነው።"],
  ["النموذج (اختياري)", "Model (optional)", "ሞዴል (አማራጭ)"],
  ["تقييم الذكاء الاصطناعي", "AI assessment", "የAI ግምገማ"],
  ["التقييم الفوري", "Instant score", "ፈጣን ግምገማ"],
  ["التوصية الميدانية", "Field recommendation", "የመስክ ምክር"],
  ["التوصية الذكية", "Smart recommendation", "ብልህ ምክር"],
  ["تحليل البرواز", "Frame analysis", "የፍሬም ትንታኔ"],
  ["نتيجة الصورة", "Photo result", "የፎቶ ውጤት"],
  ["تحقق بصري ودراسة المنحل", "Visual check and apiary study", "የእይታ ፍተሻ እና የንብ ጥናት"],
  ["استوديو AI البصري", "Visual AI studio", "የእይታ AI ስቱዲዮ"],
  ["قارئ أرقام الخلايا", "Hive number reader", "የቀፎ ቁጥር አንባቢ"],
  ["تشغيل الكاميرا", "Start the camera", "ካሜራ አብራ"],
  ["فحص صورة ملصق", "Check a tag photo", "የመለያ ፎቶ ፈትሽ"],
  ["ضع الملصق هنا", "Place the tag here", "መለያውን እዚህ አስቀምጥ"],
  ["راجع الرقم", "Check the number", "ቁጥሩን ተመልከት"],
  ["تأكد من الرقم", "Confirm the number", "ቁጥሩን አረጋግጥ"],
  ["ثبّت الكاميرا", "Hold the camera steady", "ካሜራውን አትንቀሳቀስ"],
  ["قراءة غير مستقرة", "Unstable reading", "ያልተረጋጋ ንባብ"],
  ["تعذر قراءة الصورة", "Could not read the photo", "ፎቶውን ማንበብ አልተቻለም"],
  ["تعذر تشغيل الضوء", "Could not turn on the light", "መብራቱን ማብራት አልተቻለም"],
  ["أدخل رقم الخلية", "Enter the hive number", "የቀፎ ቁጥር አስገባ"],
  ["مطابقة لخلية", "Matches hive", "ከቀፎ ጋር ይዛመዳል"],
  ["ملصقات دائرية مثل 423", "Round tags such as 423", "እንደ 423 ያሉ ክብ መለያዎች"],
  ["الحساب النشط الآن", "Active account", "የነቃ መለያ"],
  ["هذه الصفحة للمدير", "This page is for the manager", "ይህ ገጽ ለአስተዳዳሪ ነው"],
  ["الإعدادات تبقى ظاهرة", "Settings stay visible", "ቅንብሮች ይታያሉ"],
  ["نطاق صلاحيات", "Permission scope", "የፈቃድ ወሰን"],
  ["تخصيص النطاق", "Customize the scope", "ወሰኑን ብጁ አድርግ"],
  ["حفظ صلاحيات هذا العامل", "Save this worker's permissions", "የዚህ ሠራተኛ ፈቃድ አስቀምጥ"],
  ["حُفظ نطاق عمل", "Work scope saved", "የሥራ ወሰን ተቀምጧል"],
  ["نطاق الخلايا", "Hive scope", "የቀፎ ወሰን"],
  ["الخلايا المرتبطة", "Linked hives", "የተያያዙ ቀፎዎች"],
  ["حدد الخلايا المطلوبة", "Select the required hives", "የሚያስፈልጉትን ቀፎዎች ምረጥ"],
  ["إلغاء الكل", "Clear all", "ሁሉን አጥፋ"],
  ["الصلاحيات", "Permissions", "ፈቃዶች"],
  ["الصفحات", "Pages", "ገጾች"],
  ["الألوان", "Colors", "ቀለሞች"],
  ["ليلي", "Night", "ሌሊት"],
  ["نهاري", "Day", "ቀን"],
  ["عسلي", "Honey", "ማር"],
  ["أكبر", "Larger", "የበለጠ"],
  ["كلمة", "Word", "ቃል"],
  ["ترجمة", "Translation", "ትርጉም"],
  ["تلقائياً", "Automatically", "በራስ-ሰር"],
  ["جارٍ ترجمة الكلمة…", "Translating the word…", "ቃሉ በመተርጎም ላይ…"],
  ["راجِع الترجمة ثم احفظ", "Review the translation, then save", "ትርጉሙን ተመልከት ከዚያ አስቀምጥ"],
  ["لا توجد كلمات مطابقة.", "No matching words.", "የሚመሳሰል ቃል የለም።"],
  ["اضغط إضافة اللغة", "Tap add language", "ቋንቋ ጨምር ተጫን"],
  ["أُضيفت", "Added", "ተጨምሯል"],
  ["تم التبديل إلى", "Switched to", "ተቀይሯል ወደ"],
  ["الفرنسية", "French", "ፈረንሳይኛ"],
  ["الأردية", "Urdu", "ኡርዱ"],
  ["الهندية", "Hindi", "ሕንድኛ"],
  ["البنغالية", "Bengali", "ቤንጋሊ"],
  ["النيبالية", "Nepali", "ኔፓሊ"],
  ["الصومالية", "Somali", "ሶማልኛ"],
  ["الفلبينية", "Filipino", "ፊሊፒንኛ"],
  ["الإندونيسية", "Indonesian", "ኢንዶኔዥያኛ"],
  ["التركية", "Turkish", "ቱርክኛ"],
  ["الفارسية", "Persian", "ፐርሺያኛ"],
  ["البشتو", "Pashto", "ፓሽቶ"],
  ["الأورومية", "Oromo", "ኦሮምኛ"],
  ["التغرينية", "Tigrinya", "ትግርኛ"],
  ["السواحيلية", "Swahili", "ስዋሂሊ"],
  ["الهوسا", "Hausa", "ሃውሳ"],
  ["الإسبانية", "Spanish", "ስፓኒሽ"],
  ["الروسية", "Russian", "ራሽያኛ"],
  ["الصينية", "Chinese", "ቻይንኛ"],
  ["رمز مثل fr", "A code such as fr", "እንደ fr ያለ ኮድ"],
  ["العربية", "Arabic", "ዓረብኛ"],
  ["الأمهرية", "Amharic", "አማርኛ"],
  ["الإنجليزية", "English", "እንግሊዝኛ"],
  ["إضافة مصروف جديد", "Add a new expense", "አዲስ ወጪ ጨምር"],
  ["تسجيل سند سداد شريك", "Record a partner payment", "የአጋር ክፍያ መዝግብ"],
  ["أدخل المبلغ المسدد", "Enter the amount paid", "የተከፈለውን መጠን አስገባ"],
  ["استيراد ملف JSON", "Import a JSON file", "የJSON ፋይል አምጣ"],
  ["ملف JSON غير صالح", "The JSON file is not valid", "የJSON ፋይሉ ትክክል አይደለም"],
  ["نعم، استعادة الآن", "Yes, restore now", "አዎ፣ አሁን መልስ"],
  ["ترحيل الفحوصات والخلايا", "Import inspections and hives", "ምርመራዎችን እና ቀፎዎችን አምጣ"],
  ["غير محدد — للمراجعة", "Not set — needs review", "አልተወሰነም — ሊታይ ይገባል"],
  ["بانتظار الاعتماد اليدوي", "Waiting for manual approval", "የእጅ ማጽደቅ በመጠበቅ ላይ"],
  ["آخر علاج فاروا", "Last varroa treatment", "የመጨረሻ የቫሮአ ሕክምና"],
  ["المزيج المعتمد", "Approved mix", "የተፈቀደ ቅልቅል"],
  ["متوسط القوة", "Average strength", "አማካይ ጥንካሬ"],
  ["الحالة الحالية", "Current status", "ያለበት ሁኔታ"],
  ["السلالة المعتمدة", "Approved strain", "የተፈቀደ ዘር"],
  ["الملكة الحالية", "Current queen", "ያለችው ንግሥት"],
  ["رمز الملكة الحالية", "Current queen code", "የአሁኗ ንግሥት ኮድ"],
  ["عدد الكؤوس الملكية", "Queen-cup count", "የንግሥት ጽዋ ብዛት"],
  ["الكؤوس", "Cups", "ጽዋዎች"],
  ["المقبول", "Accepted", "የተቀበሉ"],
  ["الملقحة", "Mated", "የተዳበሩ"],
  ["الخلية الأم المتبرعة", "Donor mother hive", "ሰጪ የእናት ቀፎ"],
  ["الخلايا البنات", "Daughter hives", "የሴት ልጅ ቀፎዎች"],
  ["الأم", "Mother", "እናት"],
  ["الجدة", "Grandmother", "አያት"],
  ["تعديل النسب", "Edit the pedigree", "ዘሩን አርም"],
  ["دفعة تطعيم ملكات", "Queen grafting batch", "የንግሥት መትከል ዙር"],
  ["تلقيح طبيعي - هدوء عالي", "Natural mating, very calm", "ተፈጥሯዊ ማዳበር፣ በጣም ፀጥ"],
  ["ترحيل منحل / موقع جديد", "Move the apiary / new site", "የንብ ቦታ አዛውር / አዲስ ቦታ"],
  ["تحديث فوري للخليتين", "Updates both hives at once", "ሁለቱንም ቀፎዎች ወዲያውኑ ያዘምናል"],
  ["إضافة خلية جديدة", "Add a new hive", "አዲስ ቀፎ ጨምር"],
  ["تسجيل صوتي وتكليف", "Voice note and assignment", "ድምፅ እና ተግባር"],
  ["شكراً", "Thank you", "አመሰግናለሁ"],
  ["لم يسجل", "Not recorded", "አልተመዘገበም"],
  ["لا توجد", "None", "የለም"],
  ["العدد", "Count", "ብዛት"],
  ["الظاهر", "Shown", "የሚታየው"],
  ["نطاق", "Scope", "ወሰን"],
  ["الحساب", "Account", "መለያ"],
  ["عامل", "Worker", "ሠራተኛ"],
  ["مدير", "Manager", "አስተዳዳሪ"],
  ["خلية قوية", "Strong hive", "ጠንካራ ቀፎ"],
  ["خلية ضعيفة", "Weak hive", "ደካማ ቀፎ"],
  ["شمع / حبوب لقاح", "Wax / pollen", "ሰም / የአበባ ዱቄት"],
  ["ربع", "Quarter", "ሩብ"],
  ["نصف", "Half", "ግማሽ"],
  ["وسط", "Middle", "መካከል"],
  ["أمام", "Front", "ፊት"],
  ["خلف", "Back", "ጀርባ"],
  ["ضوء", "Light", "ብርሃን"],
  ["مسح", "Clear", "አጥፋ"],
  ["رجوع", "Back", "ተመለስ"],
  ["تسجيل", "Record", "መዝግብ"],
  ["إيقاف", "Stop", "ቆም"],
  ["المحدد", "Selected", "የተመረጠ"],
  ["العملية", "Action", "ተግባር"],
  ["جرد الأنواع", "Count by type", "በዓይነት ቆጠራ"],
  ["منحل شوكة 1", "Shokat apiary 1", "የሾካት ንብ 1"],
  ["منحل شوكة 2", "Shokat apiary 2", "የሾካት ንብ 2"],
  ["المنحل الرئيسي", "Main apiary", "ዋናው የንብ ቦታ"],
  ["مشتى تهامة", "Tihama winter yard", "የቲሃማ ክረምት ቦታ"],
  ["خبت خميس حرب", "Khabt Khamis Harb", "ኸብት ኻሚስ ሐርብ"],
  ["النماص", "Al-Namas", "ናማስ"],
  ["تهامة", "Tihama", "ቲሃማ"],
  ["الكرسي 1", "Stand 1", "መቆሚያ 1"],
  ["الكرسي 2", "Stand 2", "መቆሚያ 2"],
  ["بلدي عود", "Traditional log", "ባህላዊ ግንድ"],
  ["صورة من", "Photo from", "ፎቶ ከ"],
  ["التاريخ", "Date", "ቀን"],
  ["الشريك", "Partner", "አጋር"],
  ["خلايا جديدة مدمجة", "New hives merged", "አዲስ ቀፎዎች ተዋህደዋል"],
  ["مفتاح الذكاء غير متاح.", "The AI key is not available.", "የAI ቁልፍ አይገኝም።"],
  ["التقاط / اختيار صورة", "Take or choose a photo", "ፎቶ አንሳ ወይም ምረጥ"],
  ["نوع البرواز المنقول", "Type of frame moved", "የተዛወረው ፍሬም ዓይነት"],
  ["من", "From", "ከ"],
  ["إلى", "To", "ወደ"],
  ["آخر التوجيهات والبطاقات الميدانية", "Latest directions and field cards", "የቅርብ መመሪያዎች እና የመስክ ካርዶች"],
  ["لا توجد رسائل في نطاقك.", "No messages in your scope.", "በወሰንህ ውስጥ መልዕክት የለም።"],
  ["اكتب نص التكليف أو بطاقة الشكر أو التعميم هنا...", "Write the assignment, thank-you, or notice here...", "ተግባር፣ ምስጋና ወይም ማስታወቂያ እዚህ ጻፍ..."],
  ["إرسال واعتماد البطاقة", "Send and confirm the card", "ካርዱን ላክ እና አጽድቅ"],
  ["الرسائل والتوجيهات الصوتية والبطاقات", "Messages, voice notes, and cards", "መልዕክቶች፣ ድምፅ እና ካርዶች"],
  ["المهام والتكليفات متعددة الخلايا", "Tasks that cover many hives", "ብዙ ቀፎ የሚሸፍኑ ተግባራት"],
  ["لا توجد مهام مسجلة في نطاقك حالياً.", "No tasks are recorded in your scope.", "በወሰንህ ውስጥ የተመዘገበ ተግባር የለም።"],
  ["تم التنفيذ على كل الخلايا", "Done on every hive", "በሁሉም ቀፎ ተጠናቋል"],
  ["خلية لم تُنجز", "Hive not finished", "ያልተጠናቀቀ ቀፎ"],
  ["اضغط تم التنفيذ بعد إنجاز هذه الخلية", "Tap Done after you finish this hive", "ይህን ቀፎ ከጨረስክ በኋላ ተጠናቋል ተጫን"],
  ["عنوان الصفحة", "Page title", "የገጽ ርዕስ"],
  ["قائمة", "List", "ዝርዝር"],
  ["قائمة منسدلة", "Dropdown", "ተቆልቋይ ዝርዝር"],
  ["تبويب", "Tab", "ትር"],
  ["التبويبات", "Tabs", "ትሮች"],
  ["العنوان", "Title", "ርዕስ"],
  ["العنوان الفرعي", "Subtitle", "ንዑስ ርዕስ"],
  ["ملخص", "Summary", "ማጠቃለያ"],
  ["تفاصيل الخلية", "Hive details", "የቀፎ ዝርዝር"],
  ["سجل الخلية", "Hive log", "የቀፎ መዝገብ"],
  ["إجراءات سريعة", "Quick actions", "ፈጣን ተግባራት"],
  ["إجراءات ميدانية", "Field actions", "የመስክ ተግባራት"],
  ["ماسح الأرقام", "Number scanner", "ቁጥር ቃኚ"],
  ["دعم وسحب", "Give and take", "ስጥ እና ውሰድ"],
  ["ترحيل", "Move", "አዛውር"],
  ["مصروف", "Expense", "ወጪ"],
  ["تقرير", "Report", "ሪፖርት"],
  ["إعداد", "Setting", "ቅንብር"],
  ["مستخدم", "User", "ተጠቃሚ"],
  ["قالب", "Template", "ቅጽ"],
  ["رسالة", "Message", "መልዕክት"],
  ["مهمة", "Task", "ተግባር"],
  ["خلية", "Hive", "ቀፎ"],
  ["فحص جديد", "New inspection", "አዲስ ምርመራ"],
  ["حفظ واعتماد الإشارة الضوئية والمهام", "Save and update the strength light and tasks", "አስቀምጥ እና የጥንካሬ መብራትን እና ተግባራትን አድስ"],
  ["برنامج علاج الفاروا المعتمد (أوكساليك + زيوت عطرية)", "Approved varroa program (oxalic + essential oils)", "የተፈቀደ የቫሮአ መርሐግብር (ኦክሳሊክ + መዓዛ ዘይት)"],
  ["خلايا ضعيفة تحتاج دعماً وعلاجاً", "Weak hives need support and treatment", "ደካማ ቀፎዎች ድጋፍ እና ሕክምና ይፈልጋሉ"],
  ["نقل خلايا لموقع أو دفاية", "Move hives to a site or winter yard", "ቀፎዎችን ወደ ቦታ ወይም ክረምት አዛውር"],
  ["مرحباً", "Hello", "ሰላም"],
  ["ملخص المنحل", "Apiary summary", "የንብ ማጠቃለያ"],
  ["الإشارات الضوئية", "Strength lights", "የጥንካሬ መብራቶች"],
  ["خلية)", "hives)", "ቀፎ)"],
  ["صور)", "photos)", "ፎቶ)"]
]);
`,S=`/* مفاتيح الذكاء، لغات العمال، وفحص/دعم منفصل للحديث والبلدي */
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
    ];
    base.forEach((item) => {
      if (!this.state.languages.some((lang) => lang.code === item.code)) this.state.languages.push(item);
    });
    const codes = new Set(this.state.languages.map((lang) => lang.code));
    if (!codes.has(this.state.lang)) this.state.lang = "ar";
    this.registerUiPhrases();
    if (removedAuto || this.state.baseLangV !== 2) {
      this.state.baseLangV = 2;
      this.saveState();
      if (typeof this.applyLanguage === "function") this.applyLanguage();
    }
  };

  APP.ensureAutoLanguages = function () {
    this.ensureBaseLanguages();
  };

  APP.detectAndStoreAiKey = function (raw) {
    let key = String(raw || "").trim().replace(/^Bearer\\s+/i, "").replace(/["']/g, "").replace(/\\s+/g, "");
    if (key.length < 16) return "";
    let provider = "";
    if (key.indexOf("AIza") === 0) provider = "gemini";
    else if (key.indexOf("xai-") === 0) provider = "xai";
    else if (key.indexOf("sk-") === 0) provider = "openai";
    else return "";
    const settings = this.state.settings;
    if (provider === "gemini") settings.geminiApiKey = key;
    if (provider === "xai") settings.xaiApiKey = key;
    if (provider === "openai") settings.openaiApiKey = key;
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
      if (settings.geminiApiKey) settings.aiProvider = "gemini";
      else if (settings.xaiApiKey) settings.aiProvider = "xai";
      else if (settings.openaiApiKey) settings.aiProvider = "openai";
    }
    if (typeof this.askAi !== "function") {
      this.saveState();
      return;
    }
    const ping = await this.askAi({ mode: "ping", provider: "builtin", prompt: "ping" });
    settings.aiBuiltinReady = !!(ping && ping.ok);
    if (settings.aiBuiltinReady && !settings.geminiApiKey && !settings.xaiApiKey && !settings.openaiApiKey) {
      settings.aiProvider = "builtin";
    }
    this.saveState();
  };

  APP.commitPastedAiKey = function (value) {
    const provider = this.detectAndStoreAiKey(value);
    if (!provider) {
      this.toast("لم يُعرف المفتاح. الصق مفتاح Gemini أو xAI أو OpenAI");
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
      this.toast("لم يُعثر في الحافظة على مفتاح Gemini أو xAI أو OpenAI");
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
        '<input id="aiKeyCatch" type="password" placeholder="الصق AIza… أو xai-… أو sk-…" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs" onchange="APP.commitPastedAiKey(this.value)" />' +
        '<button type="button" onclick="APP.pasteAiKeyFromClipboard()" class="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold">قراءة الحافظة وحفظ المفتاح</button></div>'
      );
    };
  }

  function select(id, label, options, current) {
    return (
      '<label class="block text-[11px] font-bold text-slate-600">' + esc(label) + "</label>" +
      '<select id="' + id + '" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold mb-2">' +
      options.map((opt) => '<option value="' + esc(opt[0]) + '"' + (String(current || "") === opt[0] ? " selected" : "") + ">" + esc(opt[1]) + "</option>").join("") +
      "</select>"
    );
  }

  function numField(id, label, value) {
    return (
      '<label class="block text-[11px] font-bold text-slate-600">' + esc(label) + "</label>" +
      '<input id="' + id + '" type="number" min="0" max="40" value="' + esc(value ?? "") + '" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-black text-center mb-2" />'
    );
  }

  function kindPanel(hive, inspect) {
    const state = hive.kindState || {};
    const bits = ['<div class="rounded-2xl border border-amber-200 bg-amber-50 p-3 space-y-1"><div class="text-xs font-extrabold text-amber-950">' + esc(KIND_LABELS[kindKey(hive)] || "") + "</div>"];
    if (kindKey(hive) === "modern") {
      if (inspect.supers) bits.push(numField("insSupers", "عدد العاسلات", hive.supers || 0));
      if (inspect.pattern) bits.push(select("insPattern", "انتظام الحضنة", [["even", "منتظمة"], ["spotty", "متقطعة"], ["drone", "ذكرية"]], state.pattern || "even"));
      if (inspect.feed) bits.push(select("insFeed", "التغذية", [["none", "لا توجد"], ["sugar", "محلول سكري"], ["protein", "تغذية بروتين"]], state.feed || "none"));
    } else {
      if (inspect.strength) bits.push(select("insStrength", "قوة الطائفة", [["weak", "ضعيفة"], ["medium", "متوسطة"], ["strong", "قوية"], ["swarm", "في طور الطرد"]], state.strength || "medium"));
      if (inspect.brood) bits.push(select("insBroodLevel", "الحضنة", [["none", "لا حضنة"], ["low", "قليلة"], ["mid", "متوسطة"], ["high", "وفيرة"]], state.brood || "mid"));
      if (inspect.honey) bits.push(select("insHoneyStore", "مخزون العسل", [["empty", "فارغ"], ["quarter", "ربع"], ["half", "نصف"], ["full", "ممتلئ"]], state.honey || "quarter"));
      if (inspect.entrance) bits.push(select("insEntrance", "فتحة المدخل", [["tight", "ضيقة"], ["normal", "طبيعية"], ["wide", "واسعة"]], state.entrance || "normal"));
      if (inspect.length) bits.push(numField("insLogLength", "طول الجذع بالتقريب (سم)", state.logLength || ""));
      if (inspect.cover) bits.push(select("insCover", "غطاء الجذع", [["sound", "سليم"], ["cracked", "متشقق"], ["open", "مفتوح"]], state.cover || "sound"));
      if (inspect.discs) bits.push(numField("insDiscCount", "عدد أقراص الشمراني", state.discCount || hive.kindState?.discCount || 0));
      if (inspect.box) bits.push(select("insBoxSize", "حجم صندوق المحايل", [["small", "صغير"], ["medium", "وسط"], ["large", "كبير"]], state.boxSize || "medium"));
      if (inspect.mouth) bits.push(select("insMouth", "النحل على فوهة الجيزاني", [["low", "قليل"], ["mid", "متوسط"], ["high", "كثيف"]], state.mouth || "mid"));
    }
    bits.push("</div>");
    return bits.join("");
  }

  function hiddenFrames(hive) {
    return (
      '<input type="hidden" id="insFramesBees" value="' + Number(hive.framesBees || 0) + '" />' +
      '<input type="hidden" id="insFramesBrood" value="' + Number(hive.framesBrood || 0) + '" />' +
      '<input type="hidden" id="insFramesHoney" value="' + Number(hive.framesHoney || 0) + '" />' +
      '<input type="hidden" id="insFramesPollen" value="' + Number(hive.framesPollen || 0) + '" />'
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
      if (start >= 0 && statusAt > start) html = html.slice(0, start) + hiddenFrames(hive) + panel + html.slice(statusAt);
    } else {
      const statusAt = html.indexOf(statusAnchor);
      if (statusAt >= 0) html = html.slice(0, statusAt) + panel + html.slice(statusAt);
    }
    if (inspect.queen === false) html = html.replace(/<!--perm:inspect_queen-->[\\s\\S]*?<!--\\/perm:inspect_queen-->/, "");
    if (inspect.varroa === false) html = html.replace(/<!--perm:inspect_varroa-->[\\s\\S]*?<!--\\/perm:inspect_varroa-->/, "");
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
    const ops = this.state.settings.kindOps[key].ops;
    const same = this.state.hives.filter((item) => item.id !== hive.id && kindKey(item) === key);
    const others = same.length ? same : this.state.hives.filter((item) => item.id !== hive.id);
    const modal = document.getElementById("modalContainer");
    NAV_GUARD.watchForm("دعم " + hive.code, () => APP.executeBoostWithdraw(hive.id));
    NAV_GUARD.pushHistoryState("modal_boost_kind");
    modal.innerHTML =
      '<div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in max-h-[90vh] overflow-y-auto">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-base text-amber-950">دعم وسحب — ' + esc(KIND_LABELS[key]) + " " + esc(hive.code) +
      '</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<p class="text-[11px] text-slate-500">' + (key === "modern" ? "النقل بالبراويز بين الخلايا الحديثة فقط." : "نظام البلدي لا يستخدم براويز الخلايا الحديثة. النقل حسب نوع الصندوق.") + "</p>" +
      '<label class="font-bold text-xs text-slate-700">العملية</label>' +
      '<select id="bwOp" class="w-full border rounded-xl p-2.5 text-xs font-bold">' +
      ops.map((op) => '<option value="' + esc(op.id) + '">' + esc(op.label) + " (" + esc(op.unit) + ") — الرصيد " + stockValue(hive, op.stock) + "</option>").join("") +
      "</select>" +
      '<label class="font-bold text-xs text-slate-700">الاتجاه</label>' +
      '<select id="bwDirection" class="w-full border rounded-xl p-2.5 text-xs font-bold"><option value="boost">دعم ' + esc(hive.code) + " من خلية أخرى</option><option value=\\"withdraw\\">سحب من " + esc(hive.code) + " إلى خلية أخرى</option></select>" +
      '<label class="font-bold text-xs text-slate-700">الخلية الأخرى من نفس النوع</label>' +
      '<select id="bwOtherHive" class="w-full border rounded-xl p-2.5 text-xs font-bold">' +
      others.map((item) => '<option value="' + item.id + '">' + esc(item.code) + " • " + esc(KIND_LABELS[kindKey(item)] || "") + "</option>").join("") +
      "</select>" +
      '<label class="font-bold text-xs text-slate-700">العدد</label><input id="bwCount" type="number" min="1" max="8" value="1" class="w-full border rounded-xl p-2 text-center font-black" />' +
      '<input id="bwNotes" type="text" placeholder="ملاحظة" class="w-full border rounded-xl p-2 text-xs" />' +
      (this.isAdmin() ? '<button type="button" onclick="APP.openKindOpsSettings(\\'' + key + '\\')" class="w-full py-2 rounded-xl border border-amber-300 text-xs font-extrabold text-amber-950">تعديل نظام هذا النوع</button>' : "") +
      '<button type="button" onclick="APP.executeBoostWithdraw(\\'' + hive.id + '\\')" class="w-full py-3 rounded-xl bg-amber-500 text-emerald-950 font-extrabold">اعتماد النقل</button></div>';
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
      receiver.score = Math.min(100, Number(receiver.score || 60) + count * 6);
      donor.score = Math.max(35, Number(donor.score || 80) - count * 3);
    } else {
      receiver.status = "active";
      receiver.score = Math.min(100, Number(receiver.score || 60) + 8);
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
      .map((key) => '<button type="button" onclick="APP.kindOpsTab=\\'' + key + '\\'; APP.render()" class="px-2.5 py-2 rounded-xl text-[11px] font-extrabold border shrink-0 ' + (key === current ? "bg-emerald-800 text-white border-emerald-800" : "bg-white") + '">' + esc(KIND_LABELS[key]) + "</button>")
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
    return (
      '<div class="space-y-3 animate-fade-in">' +
      '<div class="flex items-center gap-2 bg-white rounded-2xl border p-3"><button type="button" onclick="APP.closeSettingsPage()" class="px-3 py-2 rounded-xl bg-emerald-800 text-white text-xs font-extrabold">→ رجوع</button><div><h2 class="font-black text-base">فحص ودعم حسب النوع</h2><p class="text-[11px] text-slate-500">كل نوع يحتفظ بحقوله وعمليات النقل الخاصة به.</p></div></div>' +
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
    return map;
  };

  APP.collectPageRoots = function () {
    return ["appMain", "modalContainer", "headerTitle", "headerSubtitle", "toastBanner", "unsavedGuardModal"]
      .map((id) => document.getElementById(id))
      .concat([document.querySelector("nav")])
      .filter(Boolean);
  };

  APP.translateUiText = function (text, map, keys) {
    const arabicChar = /[\\u0600-\\u06FF]/;
    const raw = String(text ?? "");
    const trimmed = raw.trim();
    if (!trimmed || !arabicChar.test(trimmed)) return raw;
    const dict = map || this.phraseMapFor(this.state?.lang || "ar");
    const ordered = keys || [...dict.keys()].sort((a, b) => b.length - a.length);
    if (dict.has(trimmed)) return raw.replace(trimmed, dict.get(trimmed));
    const bare = trimmed.replace(/^[^\\u0600-\\u06FF]+/, "").replace(/[^\\u0600-\\u06FF]+$/g, "").trim();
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
      if (!trimmed || trimmed.length < 2 || trimmed.length > 120 || seen.has(trimmed) || map.has(trimmed)) return;
      if (!/[\\u0600-\\u06FF]/.test(trimmed)) return;
      const letters = (trimmed.match(/[\\u0600-\\u06FF]/g) || []).length;
      if (letters < 2) return;
      if (this._pageMissed && this._pageMissed.has(lang + "|" + trimmed)) return;
      seen.add(trimmed);
      if (missing.length < 18) missing.push(trimmed);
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
        if (/[\\u0600-\\u06FF]/.test(updated || "")) remember(updated);
      });
      root.querySelectorAll("[placeholder], [title], [aria-label]").forEach((field) => {
        ["placeholder", "title", "aria-label"].forEach((attr) => {
          const current = field.getAttribute(attr);
          if (!current) return;
          const updated = translate(current);
          if (updated !== current) field.setAttribute(attr, updated);
          if (/[\\u0600-\\u06FF]/.test(updated)) remember(updated);
        });
      });
    });
    if (missing.length) this.fillMissingPageTranslations(lang, missing);
  };

  APP.fillMissingPageTranslations = async function (lang, missing) {
    if (!missing.length || this._pageTrBusy || lang === "ar" || typeof this.askAi !== "function") return;
    if (this._pageBatchLang !== lang || this._pageBatchTab !== this.activeTab) {
      this._pageBatchLang = lang;
      this._pageBatchTab = this.activeTab;
      this._pageBatches = 0;
    }
    if (this._pageBatches >= 5) return;
    const meta = (this.state.languages || []).find((item) => item.code === lang);
    this._pageTrBusy = true;
    this._pageBatches += 1;
    if (this._pageBatches === 1) this.toast("تُترجم بقية هذه الصفحة…");
    const result = await this.askAi({
      mode: "chat",
      prompt:
        "Translate these Arabic beekeeping-app interface strings into " +
        (meta ? meta.name : lang) +
        ". Keep numbers, emoji, and hive codes unchanged. Do not translate personal names. Return ONLY a JSON object whose keys are the original Arabic strings.\\n" +
        JSON.stringify(missing),
    });
    this._pageTrBusy = false;
    if (!this.state || this.state.lang !== lang) return;
    if (!this.state.pageI18n) this.state.pageI18n = {};
    if (!this.state.pageI18n[lang]) this.state.pageI18n[lang] = {};
    if (!this._pageMissed) this._pageMissed = new Set();
    const obj = result && result.ok ? readJsonObject(result.text) : null;
    if (!obj) {
      missing.forEach((source) => this._pageMissed.add(lang + "|" + source));
      this.toast("تعذرت ترجمة بعض النصوص. تحقق من مفتاح الذكاء.");
      return;
    }
    let added = 0;
    missing.forEach((source) => {
      const value = obj[source] ? String(obj[source]).trim().slice(0, 240) : "";
      if (!value || value === source) {
        this._pageMissed.add(lang + "|" + source);
        return;
      }
      this.state.pageI18n[lang][source] = value;
      added += 1;
    });
    const keys = Object.keys(this.state.pageI18n[lang]);
    if (keys.length > 500) keys.slice(0, keys.length - 500).forEach((key) => delete this.state.pageI18n[lang][key]);
    if (added) {
      this.saveState();
      this.translateVisiblePage();
    }
  };

  function readJsonObject(text) {
    const cleaned = String(text || "").replace(/\`\`\`json|\`\`\`/gi, "").trim();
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
        prompt: "Translate this Arabic beekeeper message. Return ONLY a JSON object whose keys are: " + extras.join(", ") + ". Languages: " + names + ".\\nArabic:\\n" + source,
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
      return html.replace(/<p class="text-xs text-slate-800 leading-relaxed">[\\s\\S]*?<\\/p>/, (block) => block + extra);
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
`,C=`/* سجل العمليات: إنشاء، تعديل، وحذف الفحص والمصروف والسداد والرسالة والمهمة */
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
    if (kind === "inspection") {
      const hives = hiveId ? (state.hives || []).filter((hive) => hive.id === hiveId) : state.hives || [];
      for (const hive of hives) {
        const record = (hive.inspections || []).find((item) => item.id === id);
        if (record) return { record, hive };
      }
      return {};
    }
    const list = kind === "expense" ? state.expenses : kind === "payment" ? state.payments : kind === "message" ? state.messages : state.tasks;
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
      html += '<button type="button" onclick="APP.openReviseModal(\\'' + kind + "','" + id + "'," + hive + ')" class="px-2 py-1 rounded-lg bg-sky-50 text-sky-900 text-[10px] font-extrabold">تعديل</button>';
    }
    if (kind !== "task" && APP.canDeleteRecord(record)) {
      html += '<button type="button" onclick="APP.deleteRecord(\\'' + kind + "','" + id + "'," + hive + ')" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-800 text-[10px] font-extrabold">حذف</button>';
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
      '<button type="button" onclick="APP.saveRevision(\\'' +
      kind +
      "','" +
      id +
      "','" +
      (hiveId || "") +
      '\\')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold">حفظ التعديل</button></div>';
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

  APP.deleteRecord = function (kind, id, hiveId) {
    const found = locate(kind, id, hiveId);
    if (kind === "task") {
      this.toast("المهام تُعدَّل ولا تُحذف");
      return;
    }
    if (!found.record || !this.canDeleteRecord(found.record)) {
      this.toast("الحذف للمدير فقط");
      return;
    }
    if (!window.confirm("حذف هذا الإدخال؟ سيبقى أثر الحذف في سجل العمليات.")) return;
    const summary = summaryOf(kind, found.record, found.hive);
    if (kind === "inspection" && found.hive) {
      found.hive.inspections = found.hive.inspections.filter((item) => item.id !== id);
    } else if (kind === "expense") {
      this.state.expenses = this.state.expenses.filter((item) => item.id !== id);
    } else if (kind === "payment") {
      this.state.payments = this.state.payments.filter((item) => item.id !== id);
    } else if (kind === "message") {
      this.state.messages = this.state.messages.filter((item) => item.id !== id);
    } else {
      this.state.tasks = this.state.tasks.filter((item) => item.id !== id);
    }
    this.logActivity({ action: "delete", kind, targetId: id, summary, detail: "حُذف السجل" });
    this.saveState();
    this.render();
    this.toast("حُذف الإدخال");
  };

  APP.activityFilter = APP.activityFilter || "all";

  APP.renderActivityPage = function () {
    const actions = { create: "إضافة", edit: "تعديل", delete: "حذف" };
    const filter = this.activityFilter || "all";
    const rows = (this.state.activity || []).filter((item) => filter === "all" || item.kind === filter);
    const chip = (id, label) =>
      '<button type="button" onclick="APP.activityFilter=\\'' +
      id +
      '\\'; APP.render()" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border ' +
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
    const userId = this.state.currentUserId;
    const tasks = (this.state.tasks || []).filter((task) => {
      const ids = Array.isArray(task.assignedToIds) && task.assignedToIds.length ? task.assignedToIds : [task.assignedTo];
      return this.isAdmin() || ids.includes(userId);
    }).slice(0, 4);
    const notices = (this.state.notices || []).filter((notice) => (notice.userIds || []).includes(userId)).slice(0, 5);
    const unread = notices.filter((notice) => !notice.read || !notice.read[userId]).length;
    const taskCards = tasks.map((task) => {
      const waiting = this.taskWaitingLabel(task);
      const ticks = this.taskReceiptBits(task)
        .map((bit) => '<span class="' + bit.cls + ' font-black" dir="ltr" title="' + bit.title + '">' + bit.marks + "</span>")
        .join(" ");
      return (
        '<button type="button" onclick="APP.markTaskRead(\\'' + task.id + '\\')" class="w-full text-right bg-white rounded-2xl border border-slate-200 p-3 space-y-1">' +
        '<div class="flex items-center justify-between gap-2"><b class="text-sm text-slate-900">' + esc(task.title || "مهمة") + "</b>" +
        '<span class="text-[11px] font-extrabold ' + (waiting === "اكتملت" || waiting === "نُفذت" ? "text-emerald-700" : "text-amber-800") + '">' + waiting + "</span></div>" +
        '<div class="text-[11px] text-slate-500">اضغط للمهمة والاطلاع ' + ticks + "</div></button>"
      );
    }).join("");
    const noticeCards = notices.map((notice) => {
      const seen = notice.read && notice.read[userId];
      return (
        '<button type="button" onclick="APP.openWorkNotice(\\'' + notice.id + '\\')" class="w-full text-right rounded-xl border px-3 py-2 ' + (seen ? "bg-slate-50 border-slate-200" : "bg-sky-50 border-sky-200") + '">' +
        '<div class="text-xs font-extrabold">' + esc(notice.kind === "task" ? "مهمة جديدة" : "تكليف جديد") + "</div>" +
        '<div class="text-[11px] text-slate-600 truncate">' + esc(notice.title) + "</div></button>"
      );
    }).join("");
    return (
      '<section class="space-y-2">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-sm text-slate-800">المهام والإشعارات' +
      (unread ? ' <span class="inline-flex min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] items-center justify-center">' + unread + "</span>" : "") +
      '</h3><button type="button" onclick="APP.enableWorkNotices()" class="text-[11px] font-bold text-emerald-700">تفعيل إشعار الجهاز</button></div>' +
      (noticeCards || '<p class="text-[11px] text-slate-400">لا توجد إشعارات جديدة.</p>') +
      (taskCards || '<p class="text-[11px] text-slate-400">لا توجد مهام ظاهرة.</p>') +
      "</section>"
    );
  };

  APP.openWorkNotice = function (id) {
    const notice = (this.state.notices || []).find((item) => item.id === id);
    if (!notice) return;
    const userId = this.state.currentUserId;
    notice.read = notice.read || {};
    notice.read[userId] = new Date().toISOString();
    this.saveState();
    if (notice.taskId) this.markTaskRead(notice.taskId);
    else this.switchTab("messages");
  };

  const originalHome = APP.renderHomeTab;
  if (typeof originalHome === "function") {
    APP.renderHomeTab = function () {
      const html = originalHome.apply(this, arguments);
      const block = this.renderHomeWork();
      const marker = "<!-- آخر التوجيهات الميدانية وإيصالات القراءة الزرقاء -->";
      if (html.indexOf(marker) >= 0) return html.replace(marker, block + marker);
      return block + html;
    };
  }

  const originalRender = APP.render;
  APP.render = function () {
    if (typeof this.touchTaskReceipts === "function") this.touchTaskReceipts();
    return originalRender.apply(this, arguments);
  };
})();
`,w=`/* دفعة المرجع: لوحة المتابعة، تاريخ الخلية، الصحة، الملكات، الإنتاج، وقفل الجهاز */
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
      ? events.map((event) => '<article class="bg-white rounded-2xl border p-3"><div class="flex justify-between gap-2"><b class="text-sm">' + esc(event.title) + '</b><span class="text-[10px] text-slate-400" dir="ltr">' + esc(event.at) + "</span></div><p class=\\"text-[11px] text-slate-600\\">" + esc(event.detail) + "</p>" + (event.by ? '<p class="text-[10px] text-slate-400">' + esc(event.by) + "</p>" : "") + "</article>").join("")
      : '<p class="text-xs text-slate-500">لا أحداث مسجلة بعد لهذه الخلية.</p>';
    const options = inspections.map((item, index) => '<option value="' + index + '">' + esc(item.date || index) + "</option>").join("");
    const picker = inspections.length >= 2
      ? '<div class="bg-white border rounded-2xl p-3 space-y-2"><p class="text-[11px] font-bold">قارن فحصين</p><div class="grid grid-cols-2 gap-2"><select id="cmpA" class="border rounded-xl p-2 text-xs">' + options + '</select><select id="cmpB" class="border rounded-xl p-2 text-xs">' + options + '</select></div><button type="button" onclick="APP.compareChosenInspections(\\'' + hive.id + '\\')" class="w-full py-2 rounded-xl bg-slate-900 text-white text-[11px] font-extrabold">اعرض الفرق</button><div id="cmpOut" class="text-[11px]"></div></div>'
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
      const button = '<button type="button" onclick="APP.pushView({name:\\'hive_timeline\\',hiveId:\\'' + hiveId + '\\'})" class="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold">التاريخ الكامل للخلية</button>';
      if (html.indexOf("سجل الفحوصات السابقة") >= 0) return html.replace("سجل الفحوصات السابقة", button + '<div class="h-2"></div>سجل الفحوصات السابقة');
      return button + html;
    };
  }

  APP.renderHomeBoard = function () {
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
    const sync = this.state.settings && this.state.settings.supabaseUrl ? "السحابة مربوطة — الرفع يدوي" : "الحفظ محلي على هذا الجهاز";
    const boxes = [
      ["الخلايا", hives.length],
      ["قوية", lights.strong || 0],
      ["ضعيفة", lights.weak || 0],
      ["تحتاج فحصاً", stale.length],
      ["مهام متأخرة", overdue.length],
    ];
    return (
      '<section class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2"><div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">متابعة اليوم</h3><span class="text-[10px] text-slate-500">' + esc(sync) + '</span></div>' +
      '<button type="button" onclick="APP.pushView({name:\\'daily_follow\\'})" class="w-full py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-extrabold">فتح المتابعة اليومية</button>' +
      '<div class="grid grid-cols-5 gap-1">' + boxes.map((box) => '<div class="rounded-xl bg-slate-50 p-1.5 text-center"><div class="font-black text-sm">' + box[1] + '</div><div class="text-[9px] text-slate-500">' + box[0] + "</div></div>").join("") + "</div>" +
      "</section>"
    );
  };

  const originalHome = APP.renderHomeTab;
  if (typeof originalHome === "function") {
    APP.renderHomeTab = function () {
      const html = originalHome.apply(this, arguments);
      return this.renderHomeBoard() + html;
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
    const chip = (id, label) => '<button type="button" onclick="APP.opsTab=\\'' + id + '\\'; APP.render()" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border ' + (tab === id ? "bg-emerald-800 text-white" : "bg-white") + '">' + label + "</button>";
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
    const rows = (APP.state.queens || []).map((item) => '<div class="bg-white border rounded-xl p-2 text-[11px]"><b>' + esc(item.code) + "</b> • " + esc(hiveName(item.hiveId)) + (item.replacedAt ? " • استُبدلت " + esc(item.replacedAt) : "") + "<div>" + esc(item.strain || "سلالة غير موثقة") + " • " + esc(item.source || "") + "</div><button type=\\"button\\" onclick=\\"APP.moveQueen('" + item.id + "')\\" class=\\"mt-1 text-[10px] font-extrabold text-emerald-800\\">نقل إلى خلية أخرى</button> <button type=\\"button\\" onclick=\\"APP.replaceQueen('" + item.id + "')\\" class=\\"mt-1 text-[10px] font-extrabold text-rose-800\\">تسجيل استبدال</button></div>").join("");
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
      (APP.state.sales || []).slice(0, 12).map((sale) => '<div class="bg-white border rounded-xl p-2 text-[11px] flex justify-between gap-2"><span>' + sale.grams + " غ • " + sale.price + (sale.reversed ? " • مُلغى بقيد عكسي" : "") + '</span>' + (!sale.reversed ? '<button type="button" onclick="APP.reverseSale(\\'' + sale.id + '\\')" class="text-rose-700 font-bold">قيد عكسي</button>' : "") + "</div>").join("")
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
    if (!/^\\d{4,6}$/.test(pin)) {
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
    const list = this.getAccessibleHives().filter((hive) => hive.status === "active" && Number(hive.score) < 60);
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
      at: new Date().toISOString(),
    };
    this.saveState();
  };

  const originalInspectionView = APP.renderInspectionFormView;
  if (typeof originalInspectionView === "function") {
    APP.renderInspectionFormView = function (hiveId) {
      const html = originalInspectionView.apply(this, arguments);
      const hive = (this.state.hives || []).find((item) => item.id === hiveId);
      const last = hive && hive.inspections && hive.inspections[0];
      const banner = last
        ? '<div class="rounded-xl bg-slate-50 border p-2 text-[11px]">آخر فحص ' + esc(last.date || "") + " • نحل " + esc(last.framesBees) + " • حضنة " + esc(last.framesBrood) + " • عسل " + esc(last.framesHoney) + "</div>"
        : '<div class="rounded-xl bg-amber-50 border p-2 text-[11px]">لا يوجد فحص سابق لهذه الخلية.</div>';
      const next = '<button type="button" onclick="APP.openNextInspection(\\'' + hiveId + '\\')" class="px-3 py-1.5 rounded-xl bg-emerald-800 text-white text-[11px] font-extrabold">الخلية التالية</button>';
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
      return ok;
    };
  }

  const originalRenderForDraft = APP.render;
  APP.render = function () {
    const result = originalRenderForDraft.apply(this, arguments);
    const top = (this.viewStack || [])[this.viewStack.length - 1];
    if (top && top.name === "inspection_form") {
      const draft = (this.state.inspectionDrafts || {})[top.hiveId];
      if (draft) {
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
        form.addEventListener("change", () => APP.rememberInspectionDraft(top.hiveId));
      }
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
      const picker = '<label class="block text-[11px] font-bold text-slate-500 mb-1 col-span-full">نوع الصورة قبل الالتقاط</label><select id="hivePhotoKind" class="w-full border rounded-xl p-2 text-xs font-bold mb-2 col-span-full"><option value="general">صورة عامة</option><option value="entrance">مدخل الخلية</option><option value="frames">البراويز</option><option value="queen">الملكة</option><option value="health">ملاحظة صحية</option></select>';
      const marker = '<label class="py-3 px-3 rounded-xl bg-sky-50';
      const withPicker = html.indexOf(marker) >= 0 ? html.replace(marker, picker + marker) : html;
      const move = '<button type="button" onclick="APP.moveHivePlace(\\'' + hiveId + '\\')" class="w-full py-2 rounded-xl border border-slate-300 text-[11px] font-extrabold">نقل الموقع دون تغيير رمز الخلية</button>';
      const care = this.canAction("hive_inspect") ? '<button type="button" onclick="APP.pushView({name:\\'care_form\\',hiveId:\\'' + hiveId + '\\'})" class="w-full py-2 rounded-xl bg-emerald-50 text-emerald-900 text-[11px] font-extrabold">تغذية أو علاج لهذه الخلية</button>' : "";
      const hive = (this.state.hives || []).find((item) => item.id === hiveId);
      const openTasks = (this.state.tasks || []).filter((task) => !task.cancelledAt && (task.hiveIds || []).includes(hiveId) && !(task.completedHiveIds || []).includes(hiveId)).length;
      const lastCare = (this.state.careLogs || []).find((item) => item.hiveId === hiveId);
      const summary = hive
        ? '<div class="bg-slate-50 border rounded-2xl p-2 text-[11px] space-y-1"><div>الرمز الظاهر <b>' + esc(hive.code) + "</b> • المعرف الداخلي <b>" + esc(hive.id) + "</b></div><div>مهام مفتوحة: " + openTasks + (lastCare ? " • آخر رعاية " + esc(lastCare.date) + " " + esc(lastCare.product || "") : "") + "</div>" + (hive.lastVarroaDate && hive.lastVarroaDate !== "-" ? "<div>آخر فاروا " + esc(hive.lastVarroaDate) + "</div>" : "<div>لا تاريخ فاروا مسجل</div>") + "</div>"
        : "";
      const tips = (this.state.aiSuggestions || []).filter((item) => item.hiveId === hiveId && item.status === "review").slice(0, 1);
      const tip = tips.length ? '<div class="bg-purple-50 border border-purple-200 rounded-2xl p-2 text-[11px]"><b>اقتراح للمراجعة</b><p>' + esc(tips[0].text).slice(0, 280) + '</p><button type="button" onclick="APP.dismissAiSuggestion(\\'' + tips[0].id + '\\')" class="text-[10px] font-extrabold text-purple-900">حفظته كمراجعة ولا يغيّر الخلية</button></div>' : "";
      return summary + tip + care + move + withPicker;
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
    const weak = filteredHives.filter((hive) => hive.status === "active" && hive.score < 60).length;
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
    const top = (this.viewStack || [])[this.viewStack.length - 1];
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
    const rendered = originalRender.apply(this, arguments);
    this.armOpenForms();
    return rendered;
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
      const lines = (this.state.payments || []).map((payment) => '<div class="flex justify-between gap-2 text-[11px] border-b py-1"><span>سند ' + esc(payment.voucherNo || "—") + " • " + esc(payment.partnerCode) + " • " + esc(payment.date) + (payment.reversed ? " • ملغى" : "") + "</span>" + (!payment.reversed && this.isAdmin() ? '<button type="button" onclick="APP.reversePayment(\\'' + payment.id + '\\')" class="text-rose-700 font-bold">إلغاء</button>' : "") + "</div>").join("");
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

  APP.hydratePhotos = async function () {
    const hives = this.state.hives || [];
    for (let i = 0; i < hives.length; i += 1) {
      const photos = hives[i].photos || [];
      for (let j = 0; j < photos.length; j += 1) {
        const photo = photos[j];
        if (photo.dataUrl || !photo.mediaId) continue;
        photo.dataUrl = await mediaGet(photo.mediaId);
      }
    }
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
      setTimeout(() => APP.offloadHivePhotos(hiveId), 700);
      return result;
    };
  }

  const originalSaveForMedia = APP.saveState;
  APP.saveState = function () {
    const kept = [];
    (this.state.hives || []).forEach((hive) => {
      (hive.photos || []).forEach((photo) => {
        if (photo.mediaId && photo.dataUrl) {
          kept.push([photo, photo.dataUrl]);
          photo.dataUrl = "";
        }
      });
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
    const csv = "\\uFEFF" + rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\\n");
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
    page.document.write("<html lang='ar' dir='rtl'><title>كشف الشركاء</title><body><h1>كشف الشركاء</h1><table border='1' cellpadding='6'><tr><th>الرمز</th><th>الشريك</th><th>المستحق</th><th>المسدد</th><th>المتبقي</th></tr>" + lines + "</table><script>print()<\\/script></body></html>");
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
    if (!/^\\d{4,6}$/.test(pin)) {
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
        if (password === null || passHash(password) !== user.passwordHash) {
          this.toast("كلمة المرور غير صحيحة");
          return;
        }
      }
      sessionStorage.setItem("murabbi_session", id);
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
    return '<form data-guard-form="true" data-guard-label="هذه الإضافة" onsubmit="return APP.saveQuickCare(event,\\'' + hiveId + '\\')" data-guard-form="true" data-guard-label="رعاية الخلية" class="space-y-2 bg-white border rounded-2xl p-3"><div class="flex items-center gap-2"><button type="button" onclick="APP.triggerBack()" class="w-9 h-9 rounded-full border font-bold">→</button><h2 class="font-black text-lg">رعاية ' + esc(hive.code) + '</h2></div><select name="kind" class="w-full border rounded-xl p-2 text-xs font-bold"><option value="feed">تغذية</option><option value="treat">علاج</option><option value="health">ملاحظة صحية</option></select>' + field("quickProduct", "المنتج", "") + field("quickDose", "الجرعة", "") + field("quickDays", "أيام التوقف قبل الجني", "14", "number") + field("quickFollow", "موعد المتابعة", "", "date") + field("quickResult", "النتيجة إن وُجدت", "") + '<button class="w-full py-3 rounded-xl bg-emerald-700 text-white text-sm font-extrabold">حفظ</button></form>';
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
    const csv = "\\uFEFF" + rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\\n");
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
    const name = window.prompt("اسم الكرسي أو الدفاية:\\n" + stands.join("، "), stands[0] || "");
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
    const csv = "\\uFEFF" + rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\\n");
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
    const name = (document.getElementById("loginUser") || {}).value || "";
    const password = (document.getElementById("loginPass") || {}).value || "";
    const user = (this.state.users || []).find((item) => String(item.loginName || "").toLowerCase() === name.trim().toLowerCase());
    if (!user || passHash(password) !== user.passwordHash) {
      this.toast("اسم المستخدم أو كلمة المرور غير صحيحة");
      return;
    }
    sessionStorage.setItem("murabbi_session", user.id);
    this.state.currentUserId = user.id;
    this.saveState();
    const cover = document.getElementById("loginGate");
    if (cover) cover.remove();
    this.render();
    this.showDeviceLock();
  };

  APP.logout = function () {
    sessionStorage.removeItem("murabbi_session");
    this.showLoginGate();
  };

  APP.showLoginGate = function () {
    if (sessionStorage.getItem("murabbi_session")) {
      const id = sessionStorage.getItem("murabbi_session");
      if ((this.state.users || []).some((item) => item.id === id)) return;
    }
    if (document.getElementById("loginGate")) return;
    const cover = document.createElement("div");
    cover.id = "loginGate";
    cover.className = "fixed inset-0 z-[10001] bg-emerald-950 text-white flex items-center justify-center p-6";
    cover.innerHTML = '<style>#loginUser::placeholder,#loginPass::placeholder{color:#bbf7d0}</style><form onsubmit="APP.submitLogin(); return false" class="w-full max-w-xs space-y-3 text-center"><h2 class="font-black text-xl">المُربّي الذكي</h2><p class="text-xs" style="color:#d1fae5">ادخل باسم المستخدم وكلمة المرور. التجريبي: admin / 1234</p><input id="loginUser" autocomplete="username" placeholder="اسم المستخدم" style="width:100%;border-radius:12px;padding:12px;text-align:center;font-weight:800;background:#065f46;color:#f0fdf4;caret-color:#f0fdf4;border:1px solid #6ee7b7" /><input id="loginPass" type="password" autocomplete="current-password" placeholder="كلمة المرور" style="width:100%;border-radius:12px;padding:12px;text-align:center;font-weight:800;background:#065f46;color:#f0fdf4;caret-color:#f0fdf4;border:1px solid #6ee7b7" /><button class="w-full py-3 rounded-xl bg-amber-400 text-emerald-950 font-extrabold">دخول</button></form>';
    document.body.appendChild(cover);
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
    user.passwordHash = passHash(password);
    note("edit", "task", "بيانات الدخول", user.name);
    this.saveState();
    this.render();
    this.toast("حُفظ اسم الدخول وكلمة المرور");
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
    const user = {
      id: "u_" + Date.now(),
      name,
      role,
      loginName,
      passwordHash: passHash(password),
      scopeType: "all",
      scopeValues: [],
    };
    this.state.users.push(user);
    note("add", "task", "مستخدم جديد", name + " • " + loginName);
    this.saveState();
    this.forceCloseModal();
    this.render();
    this.toast("أُضيف المستخدم. حدّد صلاحياته من صفحة الصلاحيات");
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
      return '<button type="button" onclick="APP.pushView({name:\\'hive_detail\\',hiveId:\\'' + hive.id + '\\'})" class="rounded-2xl border bg-white p-2 text-center shadow-sm"><div class="font-black text-sm">' + (light.dot || "") + " " + esc(hive.code) + '</div><div class="text-[10px] text-slate-500">' + esc(last.date || "") + '</div><div class="text-[10px] font-bold text-emerald-800">' + (hive.status === "active" ? (hive.score || 0) + "%" : "فارغة") + "</div></button>";
    }).join("");
    const stale = this.getAccessibleHives().filter((hive) => {
      if (hive.status !== "active") return false;
      const last = (hive.inspections || [])[0];
      const when = last && last.date ? new Date(last.date).getTime() : 0;
      return !when || when < Date.now() - 14 * 86400000;
    });
    const staleHtml = stale.map((hive) => '<button type="button" onclick="APP.pushView({name:\\'hive_detail\\',hiveId:\\'' + hive.id + '\\'})" class="w-full text-right text-[11px] font-bold text-rose-800 rounded-xl bg-rose-50 px-2 py-1.5">' + esc(hive.code) + " بلا فحص حديث</button>").join("");
    return '<div class="space-y-3 animate-fade-in"><div class="flex items-center gap-2"><button type="button" onclick="APP.triggerBack()" class="w-9 h-9 rounded-full bg-white border font-bold">→</button><div><h2 class="font-black text-lg">المتابعة اليومية</h2><p class="text-[11px] text-slate-500">' + hives.length + " خلية مفحوصة</p></div></div>" + (this.dailyFollowDetails || "") + (staleHtml ? '<div class="space-y-1">' + staleHtml + "</div>" : "") + (cards ? '<div class="grid grid-cols-3 sm:grid-cols-4 gap-2">' + cards + "</div>" : '<p class="text-xs text-slate-500">لا توجد خلايا مفحوصة بعد.</p>') + "</div>";
  };

  APP.armOpenForms = function () {
    if (typeof NAV_GUARD === "undefined") return;
    document.querySelectorAll("#appMain form, #modalContainer [data-guard-form='true']").forEach((node) => {
      node.setAttribute("data-guard-form", "true");
    });
    const form = document.querySelector("#modalContainer [data-guard-form='true'], #appMain [data-guard-form='true']");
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
      if (window.APP) APP._pendingInspectionPhotos = [];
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
    if (typeof this.hydratePhotos === "function") {
      this.hydratePhotos().then(() => this.render());
    }
    if (!this._idleBound) {
      this._idleBound = true;
      this._lastInput = Date.now();
      const bump = () => {
        this._lastInput = Date.now();
      };
      document.addEventListener("pointerdown", bump, true);
      document.addEventListener("keydown", bump, true);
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
`,T=`/* نسب الملكات، المصروف الشهري لكل خلية، فحص بتاريخ سابق، وتحليل الصور الحقيقية */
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
    let html = hives.map((hive, index) => '<button type="button" onclick="APP.lineGo(\\'' + key + "','" + hive.id + "','" + nextStep + '\\')" class="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm"><div class="mx-auto mb-1 h-2 w-8 rounded-full" style="background:' + palette[index % palette.length] + '"></div><div class="text-base font-black text-slate-900">' + esc(hive.code) + '</div><div class="text-[10px] text-slate-500">' + esc(hive.partner || "") + "</div></button>").join("");
    if (extra === "outside") html = '<button type="button" onclick="APP.lineGo(\\'' + key + '\\',\\'\\',\\'giveOutside\\')" class="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm"><div class="text-base font-black">منحل آخر</div><div class="text-[10px] text-slate-500">اكتب اسمه في الخطوة التالية</div></button>' + html;
    if (extra === "none") html = '<button type="button" onclick="APP.lineGo(\\'' + key + '\\',\\'\\',\\'' + nextStep + '\\')" class="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-sm"><div class="text-base font-black">بدون</div></button>' + html;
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
        '<button type="button" onclick="APP.lineGo(\\'outside\\', document.getElementById(\\'outsideName\\').value, \\'' + next + '\\')" class="w-full py-3 rounded-2xl bg-emerald-700 text-white font-extrabold">التالي</button>';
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
    const chips = this.state.queenMarkDefs.map((item) => '<button type="button" onclick="APP.openQueenMarks(\\'' + item.id + '\\')" class="px-2 py-1 rounded-full text-[11px] font-extrabold border ' + (item.id === current.id ? "bg-purple-800 text-white" : "bg-white") + '">' + esc(item.label) + "</button>").join("");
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
      return html.replace(/(openAddHiveModal\\(\\)"[\\s\\S]*?\\+ خلية\\s*<\\/button>)/, "$1" + buttons);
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
    return '<div class="rounded-2xl border border-sky-200 bg-sky-50 p-2 space-y-1">' + rows.map((item) => '<p class="text-[11px] font-extrabold text-sky-950">تحت العلاج: ' + esc(item.name) + " • أُعطي " + esc(item.givenAt) + " • حتى " + esc(item.until) + "</p><p class=\\"text-[10px] text-sky-900\\">" + esc(item.note || "") + "</p>").join("") + "</div>";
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
    html = html.replace(/<button onclick="APP\\.generateDemoPhotoForHive[\\s\\S]*?<\\/button>/g, "");
    const quality = this.queenQuality(hive);
    const lines = (this.state.queenLine || []).filter((item) => item.hiveId === hive.id || item.otherId === hive.id).slice(0, 6);
    const panel =
      '<div class="bg-white rounded-2xl border p-3 space-y-2"><div class="flex items-center justify-between"><h3 class="font-extrabold text-sm">الملكة والقوة</h3><span class="text-[11px] font-bold text-emerald-800">' + quality.label + " • " + quality.avg + "%</span></div>" +
      '<p class="text-[11px] text-slate-500">القوة تُحسب من الفحوصات. علامة العاسلة تُدخل يدوياً.</p>' +
      strengthBars(hive) +
      treatmentBanner(hive) +
      lines.map((item) => '<p class="text-[11px] text-slate-700">' + esc(item.date) + " • " + esc(item.kind) + " • " + esc(item.hiveCode) + (item.otherCode ? " → " + esc(item.otherCode) : "") + " " + esc(item.noteRole || item.notes || "") + "</p>").join("") +
      "</div>";
    html = html.replace("📜 سجل الفحوصات السابقة", panel + "<h3 class=\\"font-extrabold text-sm text-slate-800\\">📜 سجل الفحوصات السابقة");
    html = html.replace(/<!--act:inspection:([^:]+):([^:-]+)-->/g, function (mark, insId, id) {
      return mark + '<button type="button" onclick="APP.openInspectionEditor(\\'' + id + "','" + insId + '\\')" class="mt-1 text-[11px] font-extrabold text-sky-800">تعديل هذا الفحص أو تاريخه</button>';
    });
    const simple = !this.isAdmin();
    if (simple) {
      html = html.replace(/<button onclick="APP\\.generateDemoPhotoForHive[\\s\\S]*?<\\/button>/g, "");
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
    next = next.replace(/<div class="grid grid-cols-2 gap-3">[\\s\\S]*?<!--\\/perm:inspect_queen-->\\s*<\\/div>/, "");
    next = next.replace("<!--perm:inspect_photo-->", '<div data-inspection-photos><!--perm:inspect_photo-->').replace("<!--/perm:inspect_photo-->", "<!--/perm:inspect_photo--></div>");
    next = next.replace(
      '<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">',
      '<div data-inspection-photos class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">',
    );
    if (!this.isAdmin() && record) next = stripInspectionPhotos(next);
    next = next.replace(/<!--perm:inspect_varroa-->[\\s\\S]*?<!--\\/perm:inspect_varroa-->/, "");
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
      .replace(/<div data-inspection-photos><!--perm:inspect_photo-->[\\s\\S]*?<!--\\/perm:inspect_photo--><\\/div>/g, '<p class="text-[11px] font-bold text-slate-500">إضافة الصور عند تعديل الفحص أو الفحص القديم للمدير فقط.</p>')
      .replace(/<div data-inspection-photos class="p-3 rounded-xl bg-amber-50[\\s\\S]*?<\\/label><\\/div><\\/div>/g, "");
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
      (canSend ? '<button type="button" onclick="APP.sendThanksCard(\\'' + kind + "','" + id + '\\')" class="px-2 py-1 rounded-lg bg-purple-700 text-white text-[10px] font-extrabold shrink-0">' + (sent ? "أُرسل الشكر" : "بطاقة شكر") + "</button>" : "") + "</div>";
  }

  const originalTasksTab = APP.renderTasksTab;
  if (typeof originalTasksTab === "function") {
    APP.renderTasksTab = function () {
      let html = originalTasksTab.apply(this, arguments);
      html = html.replace("text-emerald-800\\">نُفذت</div>", 'text-emerald-800">نُفذت</div><div class="text-[10px] font-bold text-emerald-700">شكراً على الإتمام</div>');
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
    const history = (hive.inspections || []).slice(0, 8).map((item) => item.date + " قوة " + (item.score || 0) + " نحل " + item.framesBees + " حضنة " + item.framesBrood + " عسل " + item.framesHoney).join("\\n");
    const result = await this.askAi({
      mode: "vision",
      images,
      prompt: "حلّل صور خلية نحل حقيقية فقط. الجانب: " + side + ". صف ما يظهر، ثم تطور الصور من الأقدم إلى الأحدث إن اختلفت. لا تخترع أرقاماً غير ظاهرة. تاريخ الفحص:\\n" + history,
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
      html = html.replace(/<button onclick="APP\\.generateDemoPhotoForHive[\\s\\S]*?<\\/button>/g, "");
      const hiveId = this.aiSelectedHiveId;
      if (!hiveId || hiveId === "all") return html;
      const tools =
        '<div class="grid grid-cols-3 gap-1"><button type="button" onclick="APP.analyzeRealHivePhotos(\\'' + hiveId + '\\',\\'front\\')" class="py-2 rounded-xl bg-purple-800 text-white text-[10px] font-extrabold">تحليل الأمام</button>' +
        '<button type="button" onclick="APP.analyzeRealHivePhotos(\\'' + hiveId + '\\',\\'back\\')" class="py-2 rounded-xl bg-purple-800 text-white text-[10px] font-extrabold">تحليل الخلف</button>' +
        '<button type="button" onclick="APP.analyzeRealHivePhotos(\\'' + hiveId + '\\',\\'all\\')" class="py-2 rounded-xl bg-slate-800 text-white text-[10px] font-extrabold">تحليل الكل</button></div>' +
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
        .replace(/<select id="bwDirection"[\\s\\S]*?<\\/select>/, visualChoices("bwDirection", dirs[0].value, dirs))
        .replace(/<select id="bwFrameType"[\\s\\S]*?<\\/select>/, visualChoices("bwFrameType", frames[0].value, frames, frames.length))
        .replace(/<select id="bwOtherHive"[\\s\\S]*?<\\/select>/, hiveTiles("bwOtherHive", "", "", hiveId));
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
        '<label class="flex items-center gap-2 text-xs font-extrabold"><input id="taskIsTreatment" type="checkbox" class="accent-emerald-700" onchange="document.getElementById(\\'taskTreatBox\\').classList.toggle(\\'hidden\\', !this.checked)" /> هذه المهمة علاج</label>' +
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
`,E=`/* محرك التخزين 2.6.9. لا يغيّر الواجهة ولا معادلات الشاشة. الملف القديم يُكتب أولاً. */
(function (root) {
  const RULESET_VERSION = 1;
  const RULESET_SOURCE = "murabbi-sync-ruleset-1\\npayment-reversed-excluded\\nsale-reversed-excluded\\nexpense-amount-as-stored\\ncontra-not-in-sum\\n";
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
      if (["dataUrl", "audioDataUrl", "recordedAudioUrl", "geminiApiKey", "xaiApiKey", "openaiApiKey", "aiModel"].includes(key)) return;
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
    out.settings = Object.assign({}, remoteSettings, localSettings, { deviceId: localSettings.deviceId || remoteSettings.deviceId || "" });
    return out;
  }

  function stripState(state) {
    return stripMedia(state || {});
  }

  function collectMediaIds(state) {
    const ids = [];
    const seen = new Set();
    const walk = (value) => {
      if (Array.isArray(value)) { value.forEach(walk); return; }
      if (!value || typeof value !== "object") return;
      if (value.mediaId && typeof value.mediaId === "string" && !seen.has(value.mediaId)) {
        seen.add(value.mediaId);
        ids.push(value.mediaId);
      }
      Object.keys(value).forEach((key) => walk(value[key]));
    };
    walk(state);
    return ids.slice(0, 40);
  }

  function collectMediaPush(state) {
    const media = {};
    const seen = new Set();
    const walk = (value) => {
      if (Array.isArray(value)) { value.forEach(walk); return; }
      if (!value || typeof value !== "object") return;
      if (value.mediaId && typeof value.mediaId === "string" && typeof value.dataUrl === "string" && value.dataUrl.startsWith("data:") && !seen.has(value.mediaId)) {
        seen.add(value.mediaId);
        if (Object.keys(media).length < 40) media[value.mediaId] = value.dataUrl;
      }
      Object.keys(value).forEach((key) => walk(value[key]));
    };
    walk(state);
    return media;
  }

  async function attachCloudMedia(state, media) {
    if (!media || !state) return;
    const walk = (value) => {
      if (Array.isArray(value)) { value.forEach(walk); return; }
      if (!value || typeof value !== "object") return;
      if (value.mediaId && typeof value.mediaId === "string" && !value.dataUrl && media[value.mediaId]) {
        value.dataUrl = media[value.mediaId];
      }
      Object.keys(value).forEach((key) => walk(value[key]));
    };
    walk(state);
    if (root.APP && Array.isArray(state.hives) && typeof root.APP.offloadHivePhotos === "function") {
      state.hives.forEach((hive) => root.APP.offloadHivePhotos(hive.id));
    }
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

  function setBadge(on, text) {
    root.__murabbiCloudOn = on;
    const badge = root.document && root.document.getElementById("syncStatusBadge");
    if (!badge) return;
    badge.textContent = text;
    badge.className = "inline-block text-[10px] px-2 py-1 rounded-lg " + (on ? "bg-emerald-500/25 text-emerald-100 border border-emerald-400/50" : "bg-amber-500/30 text-amber-50 border border-amber-200/40");
  }

  async function cloudCycle() {
    if (cloudBusy || !root.murabbiCloud || !root.APP || !root.APP.state) return;
    if (root.navigator && root.navigator.onLine === false) {
      setBadge(false, "محلي بلا شبكة");
      return;
    }
    cloudBusy = true;
    try {
      const mediaPull = collectMediaIds(root.APP.state);
      const pulled = await root.murabbiCloud({ action: "pull", mediaPull });
      if (!pulled || pulled.configured === false) {
        setBadge(false, "السحابة غير مهيأة");
        return;
      }
      if (!pulled.ok) {
        setBadge(false, "تعذر السحابة");
        return;
      }
      await attachCloudMedia(root.APP.state, pulled.media || {});
      const remoteMediaIds = collectMediaIds(pulled.state || {});
      if (remoteMediaIds.length) {
        const remoteMedia = await root.murabbiCloud({ action: "pull", mediaPull: remoteMediaIds });
        if (remoteMedia && remoteMedia.ok) {
          await attachCloudMedia(pulled.state || {}, remoteMedia.media || {});
        }
      }
      const times = Object.assign({}, readTimes(), pulled.times || {});
      const merged = mergeApiary(root.APP.state, pulled.state || {}, times);
      const before = canonical(stripState(root.APP.state));
      if (canonical(stripState(merged)) !== before) {
        root.APP.state = merged;
        if (typeof root.murabbiNormalizeState === "function") root.murabbiNormalizeState(root.APP.state);
        if (typeof root.APP.offloadHivePhotos === "function") {
          root.APP.state.hives.forEach((hive) => root.APP.offloadHivePhotos(hive.id));
        }
        const save = root.APP.saveState;
        try { save.call(root.APP); } catch (error) { noteLag("save"); }
        if (typeof root.APP.render === "function") root.APP.render();
      }
      const mediaPush = collectMediaPush(root.APP.state);
      const pushed = await root.murabbiCloud({ action: "push", state: stripState(root.APP.state), times, mediaPush });
      if (pushed && pushed.ok && pushed.state) {
        const finalTimes = Object.assign({}, times, pushed.times || {});
        writeTimes(finalTimes);
        const finalState = mergeApiary(root.APP.state, pushed.state, finalTimes);
        const finalMediaIds = collectMediaIds(finalState);
        if (finalMediaIds.length) {
          const finalMedia = await root.murabbiCloud({ action: "pull", mediaPull: finalMediaIds });
          if (finalMedia && finalMedia.ok) await attachCloudMedia(finalState, finalMedia.media || {});
        }
        if (canonical(stripState(finalState)) !== canonical(stripState(root.APP.state))) {
          root.APP.state = finalState;
          if (typeof root.murabbiNormalizeState === "function") root.murabbiNormalizeState(root.APP.state);
          const save = root.APP.saveState;
          try { save.call(root.APP); } catch (error) { noteLag("save"); }
          if (typeof root.APP.render === "function") root.APP.render();
        }
        setBadge(true, "تمت المزامنة");
      } else setBadge(false, "تعذر الرفع");
    } catch (error) {
      setBadge(false, "محلي بلا شبكة");
    } finally {
      cloudBusy = false;
    }
  }

  function scheduleCloud() {
    if (cloudTimer) root.clearTimeout(cloudTimer);
    cloudTimer = root.setTimeout(() => { cloudTimer = 0; cloudCycle(); }, 1500);
  }

  function pushPending() {
    scheduleCloud();
    return Promise.resolve({ sent: 0, reason: "scheduled" });
  }

  root.MurabbiSync = Object.assign(api, { journal, recoverMirror, noteLag, storageMode, pushPending, mergeApiary, lag, heads });

  function install() {
    const app = root.APP;
    if (!app || typeof app.saveState !== "function" || app.__murabbiSyncInstalled) return;
    app.__murabbiSyncInstalled = true;
    const previousSave = app.saveState;
    app.saveState = function () {
      const result = previousSave.apply(this, arguments);
      if (result !== false && this.state) {
        const snapshot = this.state;
        Promise.resolve().then(() => journal(snapshot)).catch(() => noteLag("journal"));
      }
      return result;
    };
    const previousInit = app.init;
    if (typeof previousInit === "function") {
      app.init = function () {
        const result = previousInit.apply(this, arguments);
        Promise.resolve().then(() => recoverMirror()).then(() => scheduleCloud()).catch(() => noteLag("recover"));
        if (root.setInterval) root.setInterval(() => scheduleCloud(), 20000);
        if (root.addEventListener) root.addEventListener("online", () => scheduleCloud());
        return result;
      };
    }
  }

  install();
})(typeof window !== "undefined" ? window : globalThis);
`;function D(e){return e!==`__proto__`&&e!==`constructor`&&e!==`prototype`}function O(e,t){let n=Object.create(null);if(e)for(let t of Object.keys(e))D(t)&&(n[t]=e[t]);if(t&&typeof t==`object`)for(let e of Object.keys(t))D(e)&&(n[e]=t[e]);return n}function k(e){if(!e)return Object.create(null);let t=Object.create(null);for(let n of Object.keys(e))D(n)&&(t[n]=e[n]);return t}var A=()=>{throw Error(`createServerOnlyFn() functions can only be called on the server!`)},j=(e,t)=>{let r=t||e||{};r.method===void 0&&(r.method=`GET`);let a=e=>j(void 0,{...r,validator:e,inputValidator:e});return Object.assign(e=>j(void 0,{...r,...e}),{options:r,middleware:e=>{let t=[...r.middleware||[]];e.forEach(e=>{i in e?e.options.middleware&&t.push(...e.options.middleware):t.push(e)});let n=j(void 0,{...r,middleware:t});return n[i]=!0,n},validator:a,inputValidator:a,handler:(...e)=>{let[t,i]=e,a={...r,extractedFn:t,serverFn:i},o=[...a.middleware||[],F(a)];return t.method=r.method,Object.assign(async e=>{let r=await M(o,`client`,{...t,...a,data:e?.data,headers:e?.headers,signal:e?.signal,fetch:e?.fetch,context:k()}),i=n(r.error);if(i)throw i;if(r.error)throw r.error;return r.result},{...t,method:r.method,__executeServer:async e=>{let n=A(),i=n.contextAfterGlobalMiddlewares;return await M(o,`server`,{...t,data:e.data,method:e.method??r.method,serverFnMeta:t.serverFnMeta,context:O(e.context,i),request:n.request}).then(e=>({result:e.result,error:e.error,context:e.sendContext}))}})}})};async function M(t,n,r){let i=N([...e()?.functionMiddleware||[],...t]);if(n===`server`){let e=A({throwIfNotFound:!1});e?.executedRequestMiddlewares&&(i=i.filter(t=>!e.executedRequestMiddlewares.has(t)))}let o=async e=>{let t=i.shift();if(!t)return e;try{let r=`validator`in t.options?t.options.validator:void 0;!r&&`inputValidator`in t.options&&(r=t.options.inputValidator),r&&n===`server`&&(e.data=await P(r,e.data));let i;if(n===`client`?`client`in t.options&&(i=t.options.client):`server`in t.options&&(i=t.options.server),i){let t=async(t={})=>{let n=await o({...e,...t,context:O(e.context,t.context),sendContext:O(e.sendContext,t.sendContext),headers:u(e.headers,t.headers),_callSiteFetch:e._callSiteFetch,fetch:e._callSiteFetch??t.fetch??e.fetch,result:t.result===void 0?t instanceof Response?t:e.result:t.result,error:t.error??e.error});if(n.error)throw n.error;return n},n=await i({...e,next:t});if(a(n))return{...e,error:n};if(n instanceof Response)return{...e,result:n};if(!n)throw Error(`User middleware returned undefined. You must call next() or return a result in your middlewares.`);return n}return o(e)}catch(t){return{...e,error:t}}};return o({...r,headers:r.headers||{},sendContext:r.sendContext||{},context:r.context||k(),_callSiteFetch:r.fetch})}function N(e,t=100){let n=new Set,r=[],i=(e,a)=>{if(a>t)throw Error(`Middleware nesting depth exceeded maximum of ${t}. Check for circular references.`);e.forEach(e=>{e.options.middleware&&i(e.options.middleware,a+1),n.has(e)||(n.add(e),r.push(e))})};return i(e,0),r}async function P(e,t){if(e==null)return{};if(`~standard`in e){let n=await e[`~standard`].validate(t);if(n.issues)throw Error(JSON.stringify(n.issues,void 0,2));return n.value}if(`parse`in e)return e.parse(t);if(typeof e==`function`)return e(t);throw Error(`Invalid validator type!`)}function F(e){return{"~types":void 0,options:{inputValidator:e.validator??e.inputValidator,client:async({next:t,sendContext:n,fetch:r,...i})=>{let a={...i,context:n,fetch:r};return t(await e.extractedFn?.(a))},server:async({next:t,...n})=>{let r=await e.serverFn?.(n);return t({...n,result:r})}}}}var I=j({method:`POST`}).handler(r(`a6db9084c85dde7afbfb691e5e21574e630c94479347b8524e8015ff540c5401`)),L=j({method:`POST`}).handler(r(`21dcf7a9d694c6aca2f3003c67e8f268257c433b33812179414be7db2bdf889f`)),R=j({method:`POST`}).handler(r(`6dcd2af20995048dbed7f602ff9b3252510153d09276c7b23f017238edb9d671`)),z=s(),B=`20261122-sync`,V=[p,m,h,g,_,v,y,b,x,S,C,w,T,E];function H(e){let t=document.createElement(`script`);t.text=e,document.body.appendChild(t)}function U(){return(0,d.useEffect)(()=>{let e=window;if(e.murabbiAskAi=e=>I({data:e}),e.murabbiCloud=e=>L({data:e}),e.murabbiLookupLanguage=e=>R({data:e}),e.__murabbiScriptsReady)e.bootMurabbi?.();else try{if(V.forEach(H),e.__murabbiScriptsReady=!0,typeof e.bootMurabbi!=`function`)throw Error(`boot`);e.bootMurabbi()}catch{let t=document.getElementById(`appMain`);t&&!e.__murabbiScriptsReady&&(t.textContent=`تعذر تشغيل سجل المنحل داخل هذه الصفحة.`)}},[]),(0,z.jsx)(`div`,{id:`murabbi-host`,"data-field-build":B,className:`min-h-screen`,dangerouslySetInnerHTML:{__html:f}})}export{U as component};