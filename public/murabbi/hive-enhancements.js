/* تصنيف الصندوق، سعة البراويز، وصور أمام/خلف فحص البلدي */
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
          '<button type="button" onclick="APP.openInspectionPhoto(\'' + hive.id + "','" + id + '\')" class="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">' +
          '<img data-photo="' + id + '" src="' + (photo.dataUrl || "") + '" alt="صورة ' + side + '" class="w-full h-full object-cover" />' +
          '<span class="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1 rounded">' + side + "</span></button>"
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
            time: new Date().toTimeString().slice(0, 5),
            storage: "local",
            dataUrl,
            side: side || "frame",
            isNonBeeDemo: false,
          };
          APP._pendingInspectionPhotos.push({ hiveId, side, photo });
          if (typeof APP.persistInspectionDraft === "function") APP.persistInspectionDraft(hiveId);
          if (typeof APP.paintPendingInspectionPhotos === "function") APP.paintPendingInspectionPhotos(hiveId);
          const hint = document.getElementById("inspectionPhotoHint");
          const count = APP._pendingInspectionPhotos.filter((item) => item.hiveId === hiveId).length;
          if (hint && typeof APP.paintPendingInspectionPhotos !== "function") hint.textContent = "بانتظار حفظ الفحص: " + count + " صورة (لا تُحفظ قبل اعتماد الفحص)";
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
    if (!hive || hive.hiveCategory !== "traditional" || hive.webpCapture === false || (typeof APP.canAction === "function" && !APP.canAction("inspect_photo"))) {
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
      '<input type="file" accept="image/*" capture="environment" multiple data-side="front" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, \'' +
      hive.id +
      "')\" /></label>" +
      '<label class="py-6 rounded-2xl bg-amber-500 text-emerald-950 text-center cursor-pointer"><div class="text-3xl">▣</div><div class="text-sm font-extrabold mt-1">خلف</div>' +
      '<input type="file" accept="image/*" capture="environment" multiple data-side="back" class="hidden" onchange="APP.handleHivePhotoWebpLocalSave(event, \'' +
      hive.id +
      "')\" /></label></div></div>";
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
      '<div class="relative z-10 flex items-center justify-between px-3 py-2"><h3 class="font-extrabold text-sm">كاميرا ' + hive.code + ' • <span id="inspectZoomLabel">3×</span></h3><button type="button" onclick="APP.closeInspectionCamera()" class="w-10 h-10 rounded-full bg-white/20 font-bold">✕</button></div>' +
      '<video id="inspectCameraVideo" autoplay playsinline muted class="absolute inset-0 w-full h-full object-cover origin-center" style="transform:scale(3)"></video>' +
      '<div class="relative z-10 mt-auto p-3 space-y-2 bg-gradient-to-t from-black/80 to-transparent">' +
      '<div class="flex justify-center gap-1">' +
      [1, 2, 3, 5, 8].map((level) => '<button type="button" data-cam-zoom="' + level + '" onclick="APP.setInspectionCameraZoom(' + level + ')" class="min-w-11 px-2 py-2 rounded-full text-xs font-black" style="background:' + (level === 3 ? "#34d399" : "rgba(255,255,255,.18)") + ";color:" + (level === 3 ? "#052e16" : "#fff") + '">' + level + "×</button>").join("") +
      "</div>" +
      '<p id="inspectCameraMsg" class="text-[11px] text-center text-emerald-100">اختر التكبير ثم التقط. الافتراضي 3×.</p>' +
      '<button type="button" onclick="APP.captureInspectionStill(\'' + hive.id + '\')" class="w-full py-4 rounded-full bg-white text-emerald-950 text-sm font-extrabold">التقاط</button></div></div>';
    modal.classList.remove("hidden");
    const video = document.getElementById("inspectCameraVideo");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      document.getElementById("inspectCameraMsg").textContent = "هذا المتصفح لا يفتح الكاميرا المباشرة. استخدم تحميل الصورة.";
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } } }).then((stream) => {
      this._inspectCameraStream = stream;
      if (video) video.srcObject = stream;
      this.setInspectionCameraZoom(this._inspectZoom || 3);
    }).catch(() => {
      const msg = document.getElementById("inspectCameraMsg");
      if (msg) msg.textContent = "لم تُفتح الكاميرا. اسمح بها من المتصفح، والموقع يجب أن يكون https.";
    });
  };

  APP.setInspectionCameraZoom = function (level) {
    const steps = [1, 2, 3, 5, 8];
    const zoom = steps.indexOf(Number(level)) >= 0 ? Number(level) : 3;
    this._inspectZoom = zoom;
    const video = document.getElementById("inspectCameraVideo");
    const track = this._inspectCameraStream && this._inspectCameraStream.getVideoTracks ? this._inspectCameraStream.getVideoTracks()[0] : null;
    const caps = track && track.getCapabilities ? track.getCapabilities() : {};
    let hardware = 1;
    if (track && caps.zoom) {
      const max = Number(caps.zoom.max) || zoom;
      const min = Number(caps.zoom.min) || 1;
      hardware = Math.max(min, Math.min(zoom, max));
      track.applyConstraints({ advanced: [{ zoom: hardware }] }).catch(function () {});
    }
    const digital = Math.max(1, zoom / (hardware || 1));
    this._inspectDigitalZoom = digital;
    if (video) video.style.transform = "scale(" + digital + ")";
    document.querySelectorAll("[data-cam-zoom]").forEach(function (button) {
      const on = Number(button.getAttribute("data-cam-zoom")) === zoom;
      button.style.background = on ? "#34d399" : "rgba(255,255,255,.18)";
      button.style.color = on ? "#052e16" : "#fff";
    });
    const label = document.getElementById("inspectZoomLabel");
    if (label) label.textContent = zoom + "×";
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
    const zoom = Math.max(1, Number(this._inspectDigitalZoom) || Number(this._inspectZoom) || 3);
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
      '<button type="button" onclick="APP.saveHiveClassification(\'' +
      hive.id +
      '\')" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">حفظ التصنيف</button></div>';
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
