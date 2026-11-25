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

const FIELD_BUILD = "20261125-inspect";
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
    win.murabbiAskAi = (payload) => murabbiAiComplete({ data: payload as never });
    win.murabbiCloud = (payload) => murabbiCloud({ data: payload as never });
    win.murabbiLookupLanguage = (payload) => murabbiLookupLanguage({ data: payload as never });
    if (win.__murabbiScriptsReady) {
      win.bootMurabbi?.();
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
  }, []);

  return (
    <div id="murabbi-host" ref={hostRef} data-field-build={FIELD_BUILD} className="min-h-screen" />
  );
}
