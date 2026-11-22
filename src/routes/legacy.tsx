import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/legacy")({ component: Legacy });

function Legacy() {
  return (
    <main className="mx-auto max-w-lg p-6 text-right">
      <h1 className="text-xl font-black">النسخة القديمة V3 + V4</h1>
      <p className="mt-2 text-sm text-slate-600">هذه ليست واجهة العمل. التطبيق الحالي يفتح من الصفحة الرئيسية فقط.</p>
      <p className="mt-4"><a className="font-bold text-emerald-800 underline" href="/legacy/v3.html">فتح الملف القديم في مسار منفصل</a></p>
      <p className="mt-2"><a className="font-bold underline" href="/">العودة إلى التطبيق الحالي</a></p>
    </main>
  );
}
