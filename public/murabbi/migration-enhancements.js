/* نقل مجموعات الخلايا مع مصروف واحد وحصص ملاك ثابتة */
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
        "</p><p class=\"text-[11px] text-slate-600 mt-1\">" + lines + "</p>";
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
          '<button type="button" onclick="APP.setRelocationGroup(\'site\',\'' +
          esc(site) +
          '\', true)" class="px-2 py-1 rounded-lg bg-teal-50 text-teal-900 text-[10px] font-bold">' +
          esc(site) +
          "</button>",
      )
      .join("");
    const apiaryButtons = apiaries
      .map(
        (apiary) =>
          '<button type="button" onclick="APP.setRelocationGroup(\'apiary\',\'' +
          esc(apiary) +
          '\', true)" class="px-2 py-1 rounded-lg bg-sky-50 text-sky-900 text-[10px] font-bold">' +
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
      '<button type="button" onclick="APP.setRelocationGroup(\'all\',\'\', false)" class="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-bold">مسح</button></div>' +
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
            " ر.س</div><div class=\"font-bold text-emerald-900\">" + esc(shares) + "</div></div>"
          );
        })
        .join("") +
      "</div>";
    const index = html.lastIndexOf("</div>");
    return html.slice(0, index) + block + html.slice(index);
  };
})();
