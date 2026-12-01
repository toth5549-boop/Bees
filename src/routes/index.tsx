import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import shellHtml from "../murabbi/shell.html?raw";
import { murabbiAiComplete } from "@/lib/murabbi-ai";
import { murabbiLookupLanguage } from "@/lib/language-lookup";

const FIELD_BUILD = "20261121-field";
const BOOT = "/murabbi/boot.js?v=" + FIELD_BUILD;

function loadBoot() {
  return new Promise<void>((resolve, reject) => {
    const marker = `script[data-murabbi="${BOOT}"]`;
    if (document.querySelector(marker)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = BOOT;
    script.async = false;
    script.dataset.murabbi = BOOT;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(BOOT));
    document.body.appendChild(script);
  });
}

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  useEffect(() => {
    let cancelled = false;
    const win = window as Window & {
      murabbiBootField?: () => Promise<void>;
      bootMurabbi?: () => void;
      murabbiAskAi?: (payload: unknown) => Promise<unknown>;
      murabbiLookupLanguage?: (payload: unknown) => Promise<unknown>;
    };
    win.murabbiAskAi = (payload) => murabbiAiComplete({ data: payload as never });
    win.murabbiLookupLanguage = (payload) => murabbiLookupLanguage({ data: payload as never });
    loadBoot()
      .then(() => win.murabbiBootField?.())
      .then(() => {
        if (cancelled) return;
        if (typeof win.bootMurabbi !== "function") throw new Error("boot");
        win.bootMurabbi();
      })
      .catch(() => {
        const main = document.getElementById("appMain");
        if (main) main.textContent = "تعذر تحميل واجهة المنحل الحالية. أعد نشر هذه النسخة كاملة.";
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div id="murabbi-host" data-field-build={FIELD_BUILD} className="min-h-screen" dangerouslySetInnerHTML={{ __html: shellHtml }} />
  );
}
