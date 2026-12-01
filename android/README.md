# تطبيق Android للمربي الذكي

هذا المشروع هو Android WebView wrapper لنفس PWA الموجود على https://bees-tau.vercel.app، ويضيف WorkManager لرفع العمليات المحلية عند توفر الإنترنت.

## الميزات
- فتح PWA داخل التطبيق.
- تخزين العمليات المعلقة في SharedPreferences/native queue.
- إرسال دفعات صغيرة من 20 عملية عبر `/api/murabbi-sync`.
- WorkManager فورياً وعند توفر الشبكة ودوريًا كل 15 دقيقة عند السماح.
- لا يتطلب مكوّنًا جديدًا أو قاعدة بيانات Android منفصلة للعرض.

## البناء
1. افتح مجلد `android` في Android Studio.
2. انقر Sync Project with Gradle Files.
3. إذا طلبت توقيع التطبيق، أنشئ keystore مخصصًا لاستراد المشروع.
4. شغّل التطبيق على جهاز Android.

لا تضع مفاتيح R2 أو DATABASE_URL في Android. الخادم يقرأها من Vercel فقط.

## مهمة المزامنة
- JavaScript يستدعي `AndroidSync.saveAuth(login, hash, actorId)` عند الجلسة النشطة.
- كل عملية تستدعي `AndroidSync.enqueueOperation(JSON.stringify(operation))`.
- `SyncWorker` يرسل دفعات POST إلى `https://bees-tau.vercel.app/api/murabbi-sync`.
- عند نجاح الاستجابة تُحذف الدفعة من الصف.

## حدود Android
- `WorkManager` لا يضمن التنفيذ في أقل ثانية عند إغلاق التطبيق تمامًا؛ لكنه يضمن جدولة مع الشبكة ويحاول الإرسال مع القيود.
- Android قد يؤجل العمل للتوفير بالبطارية أو وضع الإغلاق القاسي.
- بدون تشغيل التطبيق لا تزال المهمة محفوظة على الجهاز وستحاول عند توفر الشبكة.
