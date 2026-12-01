/* مسح الأرقام، اختيار الخلايا، القوالب، الترجمة، ومفتاح التحليل */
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
    return /[\u0600-\u06FF]/.test(String(value || ""));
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
      num: APP.normalizeArabicDigits(String(hive.num || "")).replace(/\D/g, ""),
      code: String(hive.code || ""),
    }));
  }

  function interpretDigits(raw, confidence) {
    let digits = APP.normalizeArabicDigits(String(raw || "")).replace(/\D/g, "");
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
        const digit = APP.normalizeArabicDigits(one.text).replace(/\D/g, "").charAt(0);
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
    let digits = APP.normalizeArabicDigits(String(raw || "")).replace(/\D/g, "");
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
        input.value = APP.normalizeArabicDigits(input.value).replace(/[^\d]/g, "");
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
    const digits = String(this._ocrProposal || "").replace(/\D/g, "");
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
      list.map((item) => '<button type="button" class="px-2.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-extrabold text-emerald-900 shrink-0" onclick="APP.applyReadyTemplate(\'' + kind + "','" + item.id + "','" + fieldId + "')\">" + esc(item.name) + "</button>").join("") +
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
      '<button type="button" onclick="APP.saveCurrentTextAsTemplate(\'message\')" class="w-full py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 text-xs font-extrabold">حفظ النص كقالب رسالة</button>';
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

  async function askProvider(app, opts, provider) {
    const settings = app.state.settings || {};
    const apiKey = provider === "gemini" ? settings.geminiApiKey : provider === "xai" ? settings.xaiApiKey : provider === "openai" ? settings.openaiApiKey : provider === "openrouter" ? settings.openrouterApiKey : provider === "groq" ? settings.groqApiKey : "";
    if (typeof window.murabbiAskAi !== "function") return { ok: false, error: "bridge" };
    try {
      return await window.murabbiAskAi({
        mode: opts.mode || "chat",
        prompt: opts.prompt || "",
        images: opts.images || [],
        provider,
        apiKey: provider === "builtin" ? "" : (apiKey || ""),
        model: settings.aiModel || "",
      });
    } catch (error) {
      return { ok: false, error: "network" };
    }
  }

  APP.askAi = async function (opts) {
    const settings = this.state.settings || {};
    const provider = opts.provider || settings.aiProvider || "builtin";
    const first = await askProvider(this, opts, provider);
    if (first && first.ok) return first;
    const builtinMiss = !first || first.error === "no_builtin" || first.error === "missing_key";
    if (provider === "builtin" && builtinMiss) {
      if (settings.groqApiKey) {
        const routed = await askProvider(this, opts, "groq");
        if (routed && routed.ok) return routed;
        if (!settings.openrouterApiKey && !settings.xaiApiKey) return routed || first;
      }
      if (settings.openrouterApiKey) {
        const routed = await askProvider(this, opts, "openrouter");
        if (routed && routed.ok) return routed;
        if (!settings.xaiApiKey) return routed || first;
      }
      if (settings.xaiApiKey) {
        const saved = await askProvider(this, opts, "xai");
        if (saved && saved.ok) return saved;
        return saved || first;
      }
    }
    return first;
  };

  APP.translateArabic = async function (text) {
    const exact = this.templateMatch(text);
    if (exact) return exact;
    const local = { en: applyPhrases(text, 1), am: applyPhrases(text, 2), via: "local", ar: text };
    if (!hasArabic(text)) return { en: text, am: text, via: "local", ar: text };
    const ai = await this.askAi({ mode: "translate", prompt: text });
    if (ai && ai.ok && ai.en && ai.am) return { en: ai.en, am: ai.am, via: "ai", ar: text };
    if (typeof this.webTranslate === "function") {
      const en = await this.webTranslate(text, "en");
      const am = await this.webTranslate(text, "am");
      if (en || am) return { en: en || local.en, am: am || local.am, via: "web", ar: text };
    }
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
            requirePhoto: /تصوير|صورة/.test(text),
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
    const requirePhoto = Boolean(document.getElementById("taskRequirePhoto") && document.getElementById("taskRequirePhoto").checked);
    const ok = originalSaveTask.call(this);
    if (ok === false) return false;
    const task = (this.state.tasks || [])[0];
    if (task && title) {
      task.requirePhoto = requirePhoto || /تصوير|صورة/.test(title + " " + (task.notes || ""));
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
    if (this.canSee && !this.canSee("view_messages_compose")) return html;
    if (this.canAction && !this.canAction("msg_templates")) return html;
    const chips = ((this.state.messageTemplates || []).filter((item) => item.approved))
      .map((item) => '<button type="button" onclick="APP.composeFromTemplate(\'message\',\'' + item.id + '\')" class="px-2.5 py-1.5 rounded-full bg-white border border-emerald-200 text-[11px] font-extrabold text-emerald-900 shrink-0">' + esc(item.name) + "</button>")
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

  APP.notifyTaskProgress = function (task) {
    const total = (task.hiveIds || []).length;
    const done = (task.completedHiveIds || []).length;
    if (!total || !done) return;
    const partial = done < total;
    const title = (partial ? "تنفيذ جزئي " + done + " من " + total + ": " : "اكتملت المهمة: ") + (task.title || "تكليف");
    const ids = []
      .concat(task.createdById || [])
      .concat(assigneeIds(task))
      .concat((this.state.users || []).filter((user) => user.role === "admin").map((user) => user.id));
    this.pushWorkNotice({ kind: partial ? "task-partial" : "task-done", title, taskId: task.id, userIds: Array.from(new Set(ids.filter(Boolean))) });
  };

  APP.markHiveCompletedInTasks = function (hiveId, reason) {
    const why = reason || "action";
    (this.state.tasks || []).forEach((task) => {
      if (!(task.hiveIds || []).includes(hiveId)) return;
      task.completedHiveIds = task.completedHiveIds || [];
      task.hiveDoneMeta = task.hiveDoneMeta || {};
      if (!task.completedHiveIds.includes(hiveId)) {
        task.completedHiveIds.push(hiveId);
        this.notifyTaskProgress(task);
      }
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
    if (!task.completedHiveIds.includes(hiveId)) {
      task.completedHiveIds.push(hiveId);
      task.hiveDoneMeta[hiveId] = "manual";
      this.notifyTaskProgress(task);
    } else task.hiveDoneMeta[hiveId] = "manual";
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
    const me = this.state.currentUserId;
    if (typeof Notification !== "undefined" && Notification.permission === "granted" && me && (notice.userIds || []).includes(me)) {
      try {
        new Notification("المربي الذكي", { body: notice.title || "تكليف جديد", tag: notice.taskId || notice.title || "work" });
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

  function smartPing(title, tag) {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    try {
      new Notification("المربي الذكي", { body: title, tag: tag || title });
    } catch (error) {}
  }

  APP.noticeStillOpen = function (notice, userId) {
    if (!notice || !(notice.userIds || []).includes(userId)) return false;
    if (notice.tone === "task" || notice.tone === "late" || notice.go === "task") {
      const task = (this.state.tasks || []).find((item) => item.id === notice.taskId);
      if (!task || task.cancelledAt) return false;
      const total = (task.hiveIds || []).length;
      const done = (task.completedHiveIds || []).length;
      return !(total && done >= total);
    }
    return !(notice.read && notice.read[userId]);
  };

  APP.paintSmartBell = function () {
    const badge = document.getElementById("smartBellCount");
    if (!badge) return;
    const me = this.state && this.state.currentUserId;
    const unread = (this.state.notices || []).filter((notice) => this.noticeStillOpen(notice, me)).length;
    badge.textContent = unread > 9 ? "9+" : String(unread);
    badge.classList.toggle("hidden", !unread);
  };

  APP.refreshSmartNotices = function () {
    const me = this.state && this.state.currentUserId;
    if (!me || !this.state) return;
    const noticeKey = (this.state.tasks || []).reduce((sum, task) => sum + (task.completedHiveIds || []).length, (this.state.tasks || []).length) + ":" + (this.state.messages || []).length + ":" + (this.state.hives || []).length;
    if (noticeKey === this._noticeKey && this._smartSig) {
      this.paintSmartBell();
      return;
    }
    this._noticeKey = noticeKey;
    const todayStr = new Date().toISOString().slice(0, 10);
    const user = typeof this.getCurrentUser === "function" ? this.getCurrentUser() : null;
    const myName = user && user.name ? user.name : "";
    const wanted = [];
    (this.state.tasks || []).forEach((task) => {
      if (!assigneeIds(task).includes(me) || task.cancelledAt) return;
      const total = (task.hiveIds || []).length;
      const done = (task.completedHiveIds || []).length;
      if (total && done >= total) return;
      const overdue = task.dueDate && task.dueDate < todayStr;
      const dueToday = task.dueDate === todayStr;
      wanted.push({
        smartKey: "task:" + task.id,
        title: (overdue ? "مهمة متأخرة: " : dueToday ? "مهمة اليوم: " : "مهمة لم تُنفذ: ") + (task.title || "تكليف"),
        userIds: [me],
        taskId: task.id,
        go: "task",
        tone: overdue ? "late" : "task",
      });
    });
    (this.state.messages || []).slice(0, 20).forEach((message) => {
      const ids = message.toIds || [];
      const to = String(message.to || "");
      const mine = ids.includes(me) || to === "الجميع" || (myName && to.indexOf(myName) >= 0);
      const fromMe = (message.fromId && message.fromId === me) || (myName && message.from === myName);
      const read = (message.readReceipts || []).some((row) => row.userId === me);
      if (!mine || fromMe || read) return;
      wanted.push({
        smartKey: "msg:" + message.id,
        title: "رسالة: " + String(message.text || message.type || "توجيه").slice(0, 70),
        userIds: [me],
        go: "message",
        tone: "message",
      });
    });
    const hives = typeof this.getAccessibleHives === "function" ? this.getAccessibleHives() : [];
    const limit = Date.now() - 14 * 86400000;
    const stale = hives.filter((hive) => {
      if (hive.status !== "active") return false;
      const last = (hive.inspections || [])[0];
      const when = last && last.date ? new Date(last.date).getTime() : 0;
      return !when || when < limit;
    });
    if (stale.length) {
      wanted.push({
        smartKey: "stale:" + todayStr,
        title: stale.length + " خلية بلا فحص منذ 14 يوماً",
        userIds: [me],
        go: "follow",
        tone: "inspect",
      });
    }
    const weak = hives.filter((hive) => this.getTrafficLight && this.getTrafficLight(hive).code === "weak");
    if (weak.length) {
      wanted.push({
        smartKey: "weak:" + todayStr,
        title: weak.length + " خلية ضعيفة تحتاج متابعة",
        userIds: [me],
        go: "weak",
        tone: "weak",
      });
    }
    const dueCare = (this.state.careLogs || []).filter((item) => item.followUp && item.followUp <= todayStr && !item.doneAt);
    if (dueCare.length) {
      wanted.push({
        smartKey: "care:" + todayStr,
        title: "متابعة صحية أو علاجية حان موعدها: " + dueCare.length,
        userIds: [me],
        go: "care",
        tone: "care",
      });
    }
    const capped = wanted.filter((item) => item.tone === "task" || item.tone === "late").slice(0, 6)
      .concat(wanted.filter((item) => item.tone === "message").slice(0, 4))
      .concat(wanted.filter((item) => item.tone !== "task" && item.tone !== "late" && item.tone !== "message"));
    const signature = capped.map((item) => item.smartKey + "|" + item.title).join("~");
    if (signature === this._smartSig) {
      this.paintSmartBell();
      return;
    }
    const previous = new Map((this.state.notices || []).filter((notice) => notice.smartKey).map((notice) => [notice.smartKey, notice]));
    const primed = sessionStorage.getItem("murabbi_smart_primed") === "1";
    const nextSmart = capped.map((item) => {
      const old = previous.get(item.smartKey);
      if (old) {
        old.title = item.title;
        old.go = item.go;
        old.tone = item.tone;
        old.taskId = item.taskId || "";
        old.userIds = item.userIds;
        return old;
      }
      if (primed) smartPing(item.title, item.smartKey);
      return {
        id: "sm_" + item.smartKey.replace(/[^\w:-]/g, ""),
        smartKey: item.smartKey,
        at: new Date().toISOString(),
        read: {},
        delivered: {},
        userIds: item.userIds,
        kind: "smart",
        tone: item.tone,
        title: item.title,
        go: item.go,
        taskId: item.taskId || "",
      };
    });
    const manual = (this.state.notices || []).filter((notice) => !notice.smartKey);
    this.state.notices = nextSmart.concat(manual).slice(0, 80);
    this._smartSig = signature;
    sessionStorage.setItem("murabbi_smart_primed", "1");
    this.saveState();
    this.paintSmartBell();
    const unread = nextSmart.filter((notice) => !(notice.read && notice.read[me])).length;
    if (unread && !sessionStorage.getItem("murabbi_smart_hello")) {
      sessionStorage.setItem("murabbi_smart_hello", "1");
      this.toast("لديك " + unread + " تنبيهاً. اضغط الجرس أعلى الشاشة");
    }
  };

  APP.openSmartNotices = function () {
    this.pushView({ name: "smart_notices" });
  };

  APP.openTaskHivePhoto = function (taskId, hiveId) {
    this.openTaskInspection(taskId, hiveId);
  };

  APP.openTaskInspection = function (taskId, hiveId) {
    const hive = (this.state.hives || []).find((item) => item.id === hiveId);
    if (!hive) return;
    this._taskFocus = { taskId, hiveId };
    try { sessionStorage.removeItem("murabbi_left_inspection"); } catch (error) {}
    this.pushView({ name: "inspection_form", hiveId: hiveId, taskId: taskId });
  };

  APP.renderTasksTab = function () {
    const showCreate = (!this.canSee || this.canSee("view_tasks_create")) && (!this.canAction || this.canAction("task_create"));
    const showList = !this.canSee || this.canSee("view_tasks_list");
    const accessibleIds = new Set(this.getAccessibleHives().map((hive) => hive.id));
    const tasks = (this.state.tasks || []).filter((task) =>
      this.isAdmin() || task.assignedTo === this.state.currentUserId || (task.assignedToIds || []).includes(this.state.currentUserId) || (task.hiveIds || []).some((id) => accessibleIds.has(id)),
    );
    const chips = ((this.state.taskTemplates || []).filter((item) => item.approved))
      .map((item) => '<button type="button" onclick="APP.composeFromTemplate(\'task\',\'' + item.id + '\')" class="px-2.5 py-1.5 rounded-full bg-white border border-amber-200 text-[11px] font-extrabold text-amber-950 shrink-0">' + esc(item.name) + "</button>")
      .join("");
    const cards = tasks.map((task) => {
      const total = (task.hiveIds || []).length;
      const doneCount = (task.completedHiveIds || []).length;
      const pct = total ? Math.round((doneCount / total) * 100) : 0;
      const names = (task.assigneeNames && task.assigneeNames.length
        ? task.assigneeNames
        : (task.assignedToIds || [task.assignedTo]).map((id) => this.state.users.find((user) => user.id === id)?.name || "غير محدد")
      ).join("، ");
      const doneNames = (task.hiveIds || []).filter((id) => (task.completedHiveIds || []).includes(id)).map((id) => ((this.state.hives || []).find((hive) => hive.id === id) || {}).code).filter(Boolean);
      const leftNames = (task.hiveIds || []).filter((id) => !(task.completedHiveIds || []).includes(id)).map((id) => ((this.state.hives || []).find((hive) => hive.id === id) || {}).code).filter(Boolean);
      const wantsPhoto = task.requirePhoto || /تصوير|صورة/.test((task.title || "") + " " + (task.notes || ""));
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
            ? '<div class="text-left shrink-0"><div class="text-[11px] font-extrabold text-emerald-800">نُفذت</div><div class="text-[10px] text-emerald-700">' + whyText + '</div><button type="button" onclick="APP.undoTaskHive(\'' + task.id + "','" + hiveId + '\')" class="text-[10px] font-bold text-slate-500">تراجع</button></div>'
            : proof.blocked
              ? '<div class="text-left shrink-0"><div class="text-[11px] font-extrabold text-slate-700">تعذر</div><div class="text-[10px] text-slate-500">' + esc(proof.blocked) + '</div><button type="button" onclick="APP.clearHiveBlock(\'' + task.id + "','" + hiveId + '\')" class="text-[10px] font-bold text-emerald-800">إعادة فتح</button></div>'
              : '<div class="flex flex-wrap gap-1 shrink-0 justify-end"><button type="button" onclick="APP.openTaskInspection(\'' + task.id + "','" + hiveId + '\')" class="px-2 py-2 rounded-xl bg-emerald-800 text-white text-[11px] font-extrabold">' + (wantsPhoto ? "تصوير وفحص" : "فحص") + '</button><button type="button" onclick="APP.markHiveWorkStarted(\'' + task.id + "','" + hiveId + '\')" class="px-2 py-2 rounded-xl bg-sky-50 text-sky-900 text-[11px] font-extrabold">بدأ</button><button type="button" onclick="APP.markTaskPlace(\'' + task.id + "','" + hiveId + '\')" class="px-2 py-2 rounded-xl bg-white border text-[11px] font-extrabold">موقع</button><button type="button" onclick="APP.blockHiveTask(\'' + task.id + "','" + hiveId + '\')" class="px-2 py-2 rounded-xl bg-slate-100 text-[11px] font-extrabold">تعذر</button><button type="button" onclick="APP.markTaskHiveExecuted(\'' + task.id + "','" + hiveId + '\')" class="px-3 py-2 rounded-xl bg-emerald-700 text-white text-[11px] font-extrabold">نفذت</button></div>') +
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
        '<p class="text-[11px] font-bold text-emerald-800">أُنجز: ' + esc(doneNames.join("، ") || "لا شيء بعد") + "</p>" +
        '<p class="text-[11px] font-bold text-rose-800">المتبقي: ' + esc(leftNames.join("، ") || "لا شيء") + "</p>" +
        '</div><span class="px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 ' + (waiting === "اكتملت" || waiting === "نُفذت" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900") + '">' + waiting + "</span></div>" +
        '<div class="text-[11px] text-slate-600">' + ticks + "</div>" +
        '<div class="flex flex-wrap gap-1.5">' +
        '<button type="button" onclick="APP.markTaskStarted(\'' + task.id + '\')" class="px-2 py-1 rounded-lg bg-sky-50 text-sky-900 text-[10px] font-extrabold">بدأ التنفيذ</button>' +
        '<button type="button" onclick="APP.blockTask(\'' + task.id + '\')" class="px-2 py-1 rounded-lg bg-amber-50 text-amber-950 text-[10px] font-extrabold">تعذر</button>' +
        (this.isAdmin() ? '<button type="button" onclick="APP.cancelTask(\'' + task.id + '\')" class="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-extrabold">إلغاء مع الحفظ</button>' : "") +
        (this.isAdmin() ? '<button type="button" onclick="APP.deleteRecord(\'task\',\'' + task.id + '\',\'\')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold">حذف المهمة</button>' : "") +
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
      '<p class="app-hint text-[11px] text-slate-500">تُنجز كل خلية بالفحص أو التصوير أو الدعم، أو بزر تم التنفيذ.</p></div>' +
      (showCreate ? '<button onclick="APP.openCreateTaskModal()" class="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-extrabold shrink-0">+ مهمة</button>' : '') +
      '</div>' +
      (showCreate ? '<div class="text-[11px] font-bold text-slate-500">مهام جاهزة</div><div class="flex gap-1.5 overflow-x-auto">' + chips + "</div>" : "") +
      '</div>' +
      (showList ? (cards || '<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">لا توجد مهام في نطاقك.</div>') : '') +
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
      '<button type="button" data-hive-kind="modern" onclick="APP.toggleNewHiveKind(\'modern\')" class="py-3 rounded-xl border text-xs font-extrabold bg-emerald-800 text-white border-emerald-800">حديثة — سعة</button>' +
      '<button type="button" data-hive-kind="traditional" onclick="APP.toggleNewHiveKind(\'traditional\')" class="py-3 rounded-xl border text-xs font-extrabold bg-white text-slate-700 border-slate-200">بلدية</button></div>' +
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
      [1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0].map((key) => '<button type="button" onclick="APP.padHiveNum(\'' + key + '\')" class="py-3 rounded-xl bg-slate-100 font-black">' + key + "</button>").join("") +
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
    if (!window.confirm("تأكيد إضافة الخلية " + partner + "-" + num + "؟")) {
      this.toast("أُلغي إضافة الخلية");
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
      queenYear: "",
      queenOrigin: "",
      pedigree: { queenCode: "", strain: "", year: "", motherCode: "", grandmotherCode: "", matingNotes: "" },
      score: null,
      framesBees: null,
      framesBrood: null,
      framesHoney: null,
      framesPollen: null,
      lastVarroaTreatment: "",
      lastVarroaDate: "",
      notes: "",
      photos: [],
      inspections: [],
      transfers: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.state.hives.push(newHive);
    if (!this.saveState()) {
      this.state.hives = this.state.hives.filter((hive) => hive.id !== newHive.id);
      return false;
    }
    this.forceCloseModal();
    this.render();
    this.toast("تمت إضافة الخلية " + newHive.code + " — " + type + " — بلا تقييم حتى أول فحص");
    return true;
  };

  APP.aiKeyPanelHtml = function () {
    const settings = this.state.settings || {};
    const provider = settings.aiProvider || "builtin";
    const show = (name) => provider === name || (provider === "builtin" && name === "xai");
    const box = (id, label, value, placeholder, visible) =>
      '<div id="' + id + '" class="' + (visible ? "" : "hidden ") + '"><label class="font-bold text-slate-600">' + label + '</label><input data-ai-key type="password" value="' + esc(value || "") + '" placeholder="' + placeholder + '" autocomplete="off" class="w-full mt-1 border border-slate-300 rounded-xl p-2.5 text-slate-900 bg-white" dir="ltr" /></div>';
    return (
      '<div class="rounded-2xl border border-purple-200 bg-purple-50 p-3 space-y-2">' +
      '<div class="font-extrabold text-sm text-purple-950">مفتاح التحليل</div>' +
      '<p class="text-[11px] text-purple-900">الصق مفتاح Groq الذي يبدأ بـ gsk_. النموذج openai/gpt-oss-120b. هذا النموذج يقرأ النص والترجمة، ولا يقرأ صور الفحص.</p>' +
      '<label class="font-bold text-slate-600">المصدر</label>' +
      '<select id="aiProviderInput" onchange="APP.onAiProviderChange(this.value)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold bg-white text-slate-900">' +
      '<option value="groq"' + (provider === "groq" ? " selected" : "") + ">Groq بمفتاحي</option>" +
      '<option value="openrouter"' + (provider === "openrouter" ? " selected" : "") + ">OpenRouter بمفتاحي</option>" +
      '<option value="builtin"' + (provider === "builtin" ? " selected" : "") + ">مدمج ثم المفتاح المحفوظ</option>" +
      '<option value="xai"' + (provider === "xai" ? " selected" : "") + ">مفتاح Grok / xAI فقط</option>" +
      '<option value="gemini"' + (provider === "gemini" ? " selected" : "") + ">Google Gemini بمفتاحي</option>" +
      '<option value="openai"' + (provider === "openai" ? " selected" : "") + ">OpenAI بمفتاحي</option></select>" +
      box("aiKeyBox_groq", "مفتاح Groq", settings.groqApiKey, "gsk_...", provider === "groq" || provider === "builtin") +
      box("aiKeyBox_openrouter", "مفتاح OpenRouter", settings.openrouterApiKey, "sk-or-v1-...", provider === "openrouter") +
      box("aiKeyBox_xai", provider === "builtin" ? "مفتاح Grok الاحتياطي" : "مفتاح xAI", settings.xaiApiKey, "xai-...", show("xai")) +
      box("aiKeyBox_gemini", "مفتاح Gemini", settings.geminiApiKey, "AIzaSy...", show("gemini")) +
      box("aiKeyBox_openai", "مفتاح OpenAI", settings.openaiApiKey, "sk-...", show("openai")) +
      '<label class="font-bold text-slate-600">النموذج (اختياري)</label>' +
      '<input id="aiModelInput" value="' + esc(settings.aiModel || "") + '" placeholder="' + (provider === "groq" ? "openai/gpt-oss-120b" : provider === "openrouter" ? "openai/gpt-4o" : "فارغ = النموذج الافتراضي") + '" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs bg-white text-slate-900" dir="ltr" />' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<button type="button" onclick="APP.saveAiKeySettings()" class="py-2.5 rounded-xl bg-purple-800 text-white text-xs font-extrabold">حفظ المفتاح</button>' +
      '<button type="button" onclick="APP.testAiKey()" class="py-2.5 rounded-xl bg-white border border-purple-300 text-purple-950 text-xs font-extrabold">تجربة الاتصال</button></div>' +
      '<div id="aiKeyTestResult" class="text-[11px] font-bold text-purple-900"></div></div>'
    );
  };

  APP.onAiProviderChange = function (value) {
    document.getElementById("aiKeyBox_groq")?.classList.toggle("hidden", value !== "groq" && value !== "builtin");
    document.getElementById("aiKeyBox_openrouter")?.classList.toggle("hidden", value !== "openrouter");
    const showXai = value === "xai" || value === "builtin";
    document.getElementById("aiKeyBox_xai")?.classList.toggle("hidden", !showXai);
    document.getElementById("aiKeyBox_gemini")?.classList.toggle("hidden", value !== "gemini");
    document.getElementById("aiKeyBox_openai")?.classList.toggle("hidden", value !== "openai");
    const label = document.querySelector("#aiKeyBox_xai label");
    if (label) label.textContent = value === "builtin" ? "مفتاح Grok الاحتياطي" : "مفتاح xAI";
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
    settings.openrouterApiKey = read("aiKeyBox_openrouter");
    settings.groqApiKey = read("aiKeyBox_groq");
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
    if (result && result.ok) box.textContent = ((this.state.settings || {}).aiProvider === "groq" ? "تم قبول مفتاح Groq. النص والترجمة يعملان. هذا النموذج لا يقرأ الصور." : "تم قبول المفتاح. الاتصال ناجح عبر " + ((this.state.settings || {}).aiProvider || "builtin") + ". التحليل والصور جاهزان.");
    else if (result && result.error === "no_builtin") box.textContent = "التحليل المدمج غير متاح. اختر Gemini أو Grok والصق المفتاح ثم أعد التجربة.";
    else if (result && result.error === "missing_key") box.textContent = "المفتاح غير محفوظ. الصقه ثم اضغط حفظ المفتاح.";
    else if (result && String(result.error || "").indexOf("provider_402") === 0) box.textContent = "المفتاح صحيح، لكن رصيد OpenRouter لا يكفي لهذا النموذج. اترك النموذج openai/gpt-4o-mini أو اشحن الرصيد.";
    else if (result && String(result.error || "").indexOf("provider_401") === 0) box.textContent = "المفتاح مرفوض. الصق مفتاح OpenRouter كاملاً، وهو يبدأ عادةً بـ sk-or.";
    else if (result && String(result.error || "").indexOf("provider_403") === 0) box.textContent = "المفتاح موجود لكن الحساب لا يسمح بهذا الطلب. راجع صلاحية المفتاح.";
    else box.textContent = "تعذر الاتصال: " + ((result && result.error) || "غير معروف") + ". تأكد أن المفتاح صحيح وأن المصدر المختار يطابقه.";
  };

  const originalGemini = APP.callGeminiWithRetry;
  APP.callGeminiWithRetry = async function (payload, maxRetries) {
    const settings = this.state.settings || {};
    if ((settings.aiProvider || "builtin") === "gemini" && settings.geminiApiKey) return originalGemini.call(this, payload, maxRetries);
    const parts = payload?.contents?.[0]?.parts || [];
    const prompt = parts.map((part) => part.text || "").filter(Boolean).join("\n");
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
    html = html.replace(/<label class="font-bold text-slate-600">Google Gemini API Key:<\/label>[\s\S]*?تم حفظ مفتاح Gemini[\s\S]*?<\/div>/, "");
    return html.replace("<!-- 2. تبديل الحساب النشط للتجربة الميدانية -->", this.aiKeyPanelHtml() + "<!-- 2. تبديل الحساب النشط للتجربة الميدانية -->");
  };

  const originalStudio = APP.renderAiStudioSubTab;
  APP.renderAiStudioSubTab = function () {
    const html = originalStudio.call(this);
    if (!this.isAdmin()) return html;
    const banner =
      '<div class="rounded-2xl border border-purple-200 bg-purple-50 p-3 space-y-2"><div class="font-extrabold text-sm text-purple-950">التحليل المباشر</div><p class="text-[11px] text-purple-900">' +
      esc(this.aiStatusLine()) +
      '</p><button type="button" onclick="APP.switchTab(\'settings\')" class="px-3 py-2 rounded-xl bg-purple-800 text-white text-xs font-extrabold">فتح مفتاح الذكاء الاصطناعي</button></div>';
    return html.replace('<div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">', banner + '<div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">');
  };

  APP.aiStatusLine = function () {
    const settings = this.state.settings || {};
    const provider = settings.aiProvider || "builtin";
    if (provider === "groq") return settings.groqApiKey ? "مفتاح Groq محفوظ. النموذج openai/gpt-oss-120b يقرأ النص ولا يقرأ الصور." : "ألصق مفتاح Groq الذي يبدأ بـ gsk_.";
    if (provider === "openrouter") return settings.openrouterApiKey ? "مفتاح OpenRouter محفوظ، والنموذج openai/gpt-4o ما لم تغيّره." : "ألصق مفتاح OpenRouter الذي يبدأ بـ sk-or.";
    if (provider === "gemini") return settings.geminiApiKey ? "Gemini محفوظ على هذا الجهاز ويُستخدم في التحليل والترجمة." : "اختر Gemini من الإعدادات وألصق المفتاح.";
    if (provider === "xai") return settings.xaiApiKey ? "مفتاح Grok محفوظ على هذا الجهاز." : "ألصق مفتاح xAI في الإعدادات.";
    if (provider === "openai") return settings.openaiApiKey ? "مفتاح OpenAI محفوظ على هذا الجهاز." : "ألصق مفتاح OpenAI في الإعدادات.";
    if (provider === "builtin") return settings.xaiApiKey ? "يُجرَّب المدمج أولاً، ثم مفتاح Grok المحفوظ على هذا الجهاز." : "يُستخدم المفتاح المدمج من الخادم. أضف مفتاح Grok الاحتياطي إذا لم ينجح الاختبار.";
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

  APP.expenseKindCatalog = function () {
    if (!Array.isArray(this.state.expenseKinds) || !this.state.expenseKinds.length) {
      this.state.expenseKinds = [
        { id: "sugar", label: "سكر" },
        { id: "feed", label: "تغذية" },
        { id: "treat", label: "علاج" },
        { id: "medicine", label: "أدوية" },
        { id: "transport", label: "أجرة نقل" },
        { id: "queen", label: "ملكات" },
        { id: "tools", label: "أدوات وعدد" },
        { id: "wax", label: "شمع وأساسات" },
        { id: "general", label: "مصروف عام" },
      ];
    }
    const salaries = (this.state.users || [])
      .filter((user) => user.role !== "admin")
      .map((user) => ({ id: "salary:" + user.id, label: "راتب " + String(user.name || "").split("-")[0].trim(), workerId: user.id }));
    return this.state.expenseKinds.filter((item) => !String(item.id).startsWith("salary:")).concat(salaries);
  };

  APP.expenseMatchesPeriod = function (expense) {
    const period = this.expensePeriod || "all";
    const date = String((expense && expense.date) || "");
    const now = new Date().toISOString().slice(0, 10);
    if (period === "month" && date.slice(0, 7) !== now.slice(0, 7)) return false;
    if (period === "year" && date.slice(0, 4) !== now.slice(0, 4)) return false;
    const filter = this.expenseKindFilter || "all";
    if (filter === "all") return true;
    return expense.kindId === filter || expense.title === filter;
  };

  APP.setExpenseBrowse = function (period, kind) {
    if (period) this.expensePeriod = period;
    if (kind !== undefined) this.expenseKindFilter = kind;
    this.render();
  };

  APP.showExpenseKindField = function (value) {
    const box = document.getElementById("expCustomWrap");
    if (box) box.classList.toggle("hidden", value !== "__new__");
  };

  APP.openAddExpenseModal = function () {
    const options = this.expenseKindCatalog().map((item) => '<option value="' + item.id + '">' + item.label + "</option>").join("");
    const modal = document.getElementById("modalContainer");
    NAV_GUARD.watchForm("إضافة مصروف جديد", () => APP.saveNewExpense());
    NAV_GUARD.pushHistoryState("modal_expense");
    modal.innerHTML =
      '<div data-guard-form="true" class="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3 animate-fade-in">' +
      '<div class="flex items-center justify-between"><h3 class="font-extrabold text-base">إضافة مصروف جديد</h3><button type="button" onclick="APP.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 font-bold">✕</button></div>' +
      '<label class="block text-[11px] font-bold text-slate-600">بيان المصروف</label>' +
      '<select id="expKind" onchange="APP.showExpenseKindField(this.value)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">' +
      options +
      '<option value="__new__">بيان جديد يُحفظ للإحصاء</option></select>' +
      '<div id="expCustomWrap" class="hidden"><input id="expCustom" type="text" placeholder="اسم البيان، مثل علف بروتين" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold" /></div>' +
      '<input id="expAmount" type="number" placeholder="المبلغ (ر.س)" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold" />' +
      '<select id="expRule" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold">' +
      '<option value="active_hives">توزيع على الخلايا العامرة فقط</option>' +
      '<option value="monthly_fixed">مبلغ شهري ثابت (يوزع بالنسب)</option>' +
      '<option value="percent_share">توزيع حسب النسبة الثابتة</option>' +
      '<option value="all_hives">توزيع على كل الخلايا</option></select>' +
      '<input id="expNotes" type="text" placeholder="ملاحظات اختيارية" class="w-full border border-slate-300 rounded-xl p-2.5 text-xs" />' +
      '<button type="button" onclick="APP.saveNewExpense()" class="w-full py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm">حفظ المصروف</button></div>';
    modal.classList.remove("hidden");
  };

  APP.saveNewExpense = function () {
    const picked = (document.getElementById("expKind")?.value || "").trim();
    let kindId = picked;
    let title = "";
    let workerId = "";
    if (picked === "__new__") {
      title = (document.getElementById("expCustom")?.value || "").trim();
      if (!title) {
        this.toast("اكتب اسم البيان الجديد");
        return false;
      }
      kindId = "k_" + Date.now().toString(36);
      this.expenseKindCatalog();
      this.state.expenseKinds.push({ id: kindId, label: title });
    } else {
      const option = this.expenseKindCatalog().find((item) => item.id === picked);
      if (!option) {
        this.toast("اختر بيان المصروف");
        return false;
      }
      title = option.label;
      workerId = option.workerId || "";
    }
    const amount = parseFloat(document.getElementById("expAmount")?.value || "0");
    if (!(amount > 0)) {
      this.toast("أدخل المبلغ بشكل صحيح");
      return false;
    }
    this.state.expenses.unshift({
      id: "e_" + Date.now(),
      title,
      kindId,
      workerId,
      amount,
      rule: document.getElementById("expRule").value,
      date: new Date().toISOString().slice(0, 10),
      notes: (document.getElementById("expNotes")?.value || "").trim(),
    });
    this.saveState();
    this.forceCloseModal();
    this.render();
    this.toast("تم إضافة المصروف ضمن بيان " + title);
    return true;
  };

  const originalExpenseList = APP.renderExpensesListSubTab;
  if (typeof originalExpenseList === "function") {
    APP.renderExpensesListSubTab = function () {
      const html = originalExpenseList.apply(this, arguments);
      const period = this.expensePeriod || "all";
      const selected = this.expenseKindFilter || "all";
      const periodBtn = (id, label) => '<button type="button" onclick="APP.setExpenseBrowse(\'' + id + '\')" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold ' + (period === id ? "bg-slate-900 text-white" : "bg-white border") + '">' + label + "</button>";
      const catalog = new Map();
      this.expenseKindCatalog().forEach((item) => catalog.set(item.id, item.label));
      (this.state.expenses || []).forEach((expense) => {
        const key = expense.kindId || expense.title;
        if (key && !catalog.has(key)) catalog.set(key, expense.title || key);
      });
      const inPeriod = (this.state.expenses || []).filter((expense) => {
        const saved = this.expenseKindFilter;
        this.expenseKindFilter = "all";
        const ok = this.expenseMatchesPeriod(expense);
        this.expenseKindFilter = saved;
        return ok;
      });
      const sums = {};
      inPeriod.forEach((expense) => {
        const key = expense.kindId || expense.title || "أخرى";
        sums[key] = (sums[key] || 0) + Number(expense.amount || 0);
      });
      const chips = ['<button type="button" onclick="APP.setExpenseBrowse(null,\'all\')" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold shrink-0 ' + (selected === "all" ? "bg-emerald-800 text-white" : "bg-white border") + '">كل البيانات</button>']
        .concat([...catalog.entries()].map(([id, label]) => {
          const sum = Math.round((sums[id] || 0) * 100) / 100;
          if (!sum && selected !== id) return "";
          return '<button type="button" onclick="APP.setExpenseBrowse(null,\'' + id + '\')" class="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold shrink-0 ' + (selected === id ? "bg-emerald-800 text-white" : "bg-white border") + '">' + label + " • " + sum + "</button>";
        }))
        .join("");
      const panel = '<div class="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-2"><div class="text-xs font-extrabold text-amber-950">إحصاء البيان</div><p class="text-[11px] text-amber-900">اضغط البيان لمعرفة مجموعه في المدة. راتب كل عامل بند مستقل، والبيان الجديد يُحفظ ويعود في المرة القادمة.</p><div class="flex gap-1.5">' + periodBtn("month", "هذا الشهر") + periodBtn("year", "هذه السنة") + periodBtn("all", "كل المدة") + '</div><div class="flex gap-1.5 overflow-x-auto">' + chips + "</div></div>";
      return panel + html;
    };
  }
})();
