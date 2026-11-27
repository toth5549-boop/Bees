import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import shellHtml from "../murabbi/shell.html?raw";
import engineSource from "../../public/murabbi/engine.js?raw";
import domainSource from "../../public/murabbi/domain-core.js?raw";
import hiveSource from "../../public/murabbi/hive-enhancements.js?raw";
import commsSource from "../../public/murabbi/comms-enhancements.js?raw";
import migrationSource from "../../public/murabbi/migration-enhancements.js?raw";
import fieldSource from "../../public/murabbi/field-upgrades.js?raw";
import settingsSource from "../../public/murabbi/settings-workspace.js?raw";
import lexiconSource from "../../public/murabbi/ui-lexicon.js?raw";
import lexiconMoreSource from "../../public/murabbi/ui-lexicon-more.js?raw";
import kindSource from "../../public/murabbi/kind-ops.js?raw";
import activitySource from "../../public/murabbi/activity-log.js?raw";
import programSource from "../../public/murabbi/program-build.js?raw";
import fieldOpsSource from "../../public/murabbi/field-ops.js?raw";
import syncSource from "../../public/murabbi/sync-engine.js?raw";
import { murabbiAiComplete } from "@/lib/murabbi-ai";
import { murabbiCloud } from "@/lib/murabbi-cloud";
import { murabbiLookupLanguage } from "@/lib/language-lookup";

const FIELD_BUILD = "v45";
const TOKEN_KEY = "murabbi_api_token";
let promptedThisSession = false;

function readToken(): string {
  try {
    return (window.localStorage.getItem(TOKEN_KEY) || "").trim();
  } catch {
    return "";
  }
}

function storeToken(value: string) {
  try {
    window.localStorage.setItem(TOKEN_KEY, value.trim());
  } catch {
    /* التخزين غير متاح: يُطلب الرمز من جديد في الجلسة التالية */
  }
}

type GuardedResult = { error?: string } | null | undefined;

async function callGuarded<T extends GuardedResult>(run: (payload: Record<string, unknown>) => Promise<T>, payload: unknown): Promise<T> {
  const base = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  let result = await run({ ...base, token: readToken() });
  if (result && result.error === "unauthorized" && !promptedThisSession && typeof window.prompt === "function") {
    promptedThisSession = true;
    const entered = window.prompt("رمز الاتصال بالخادم (يعطيه لك مدير المنحل):", "");
    if (entered && entered.trim()) {
      storeToken(entered);
      result = await run({ ...base, token: readToken() });
    }
  }
  return result;
}

const SOURCES = [
  engineSource,
  domainSource,
  hiveSource,
  commsSource,
  migrationSource,
  fieldSource,
  settingsSource,
  lexiconSource,
  lexiconMoreSource,
  kindSource,
  activitySource,
  programSource,
  fieldOpsSource,
  syncSource,
];

function runClassic(source: string) {
  const script = document.createElement("script");
  script.text = source;
  document.body.appendChild(script);
}

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (host && !host.querySelector("#appMain")) host.innerHTML = shellHtml;
    const win = window as Window & {
      __murabbiScriptsReady?: boolean;
      bootMurabbi?: () => void;
      murabbiAskAi?: (payload: unknown) => Promise<unknown>;
      murabbiCloud?: (payload: unknown) => Promise<unknown>;
      murabbiLookupLanguage?: (payload: unknown) => Promise<unknown>;
    };
    win.murabbiAskAi = (payload) => callGuarded((body) => murabbiAiComplete({ data: body as never }), payload);
    win.murabbiCloud = (payload) => callGuarded((body) => murabbiCloud({ data: body as never }), payload);
    win.murabbiLookupLanguage = (payload) => murabbiLookupLanguage({ data: payload as never });
    if (win.__murabbiScriptsReady) {
      win.bootMurabbi?.();
      document.getElementById("murabbiSplash")?.remove();
      return;
    }
    try {
      SOURCES.forEach(runClassic);
      win.__murabbiScriptsReady = true;
      if (typeof win.bootMurabbi !== "function") throw new Error("boot");
      win.bootMurabbi();
    } catch {
      const main = document.getElementById("appMain");
      if (main && !win.__murabbiScriptsReady) main.textContent = "تعذر تشغيل سجل المنحل داخل هذه الصفحة.";
    }
    document.getElementById("murabbiSplash")?.remove();
  }, []);

  return (
    <>
      <div id="murabbiSplash" className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4 bg-emerald-950 text-white">
        <img src="/icon-192.png" alt="" width={112} height={112} className="h-28 w-28 rounded-3xl bg-white object-contain shadow-lg" />
        <h1 className="text-2xl font-black tracking-tight">المربي الذكي</h1>
      </div>
      <div id="murabbi-host" ref={hostRef} data-field-build={FIELD_BUILD} className="min-h-screen" />
    </>
  );
}
