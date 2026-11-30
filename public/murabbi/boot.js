/* مرجع التشغيل الوحيد للواجهة الحالية. لا يحمّل صفحة V3 القديمة. */
(function () {
  const VERSION = "20261130-root-sync";
  const FILES = [
    "/murabbi/engine.js",
    "/murabbi/domain-core.js",
    "/murabbi/hive-enhancements.js",
    "/murabbi/comms-enhancements.js",
    "/murabbi/migration-enhancements.js",
    "/murabbi/field-upgrades.js",
    "/murabbi/settings-workspace.js",
    "/murabbi/ui-lexicon.js",
    "/murabbi/ui-lexicon-more.js",
    "/murabbi/kind-ops.js",
    "/murabbi/activity-log.js",
    "/murabbi/program-build.js",
    "/murabbi/sync-engine.js",
  ];

  function inject(src) {
    return new Promise(function (resolve, reject) {
      const existing = document.querySelector('script[data-murabbi="' + src + '"]');
      if (existing) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.dataset.murabbi = src;
      script.onload = function () { resolve(); };
      script.onerror = function () { reject(new Error(src)); };
      document.body.appendChild(script);
    });
  }

  window.murabbiBootField = function () {
    const host = document.getElementById("murabbi-host");
    if (host) host.setAttribute("data-field-build", VERSION);
    return FILES.reduce(function (chain, file) {
      return chain.then(function () { return inject(file + "?v=" + VERSION); });
    }, Promise.resolve());
  };
})();
