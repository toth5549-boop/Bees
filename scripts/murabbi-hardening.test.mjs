import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const engine = readFileSync(new URL("../public/murabbi/engine.js", import.meta.url), "utf8");

function loadEsc() {
  const start = engine.indexOf("function mEsc(");
  const end = engine.indexOf("if (typeof window", start);
  assert.ok(start >= 0 && end > start, "mEsc must be defined at top of engine.js");
  const ctx = {};
  vm.runInNewContext(engine.slice(start, end) + "\nthis.mEsc = mEsc;", ctx);
  return ctx.mEsc;
}

test("mEsc neutralises markup and quotes", () => {
  const esc = loadEsc();
  assert.equal(esc('<img src=x onerror=alert(1)>'), "&lt;img src=x onerror=alert(1)&gt;");
  assert.equal(esc(`a"b'c&d`), "a&quot;b&#39;c&amp;d");
  assert.equal(esc(null), "");
  assert.equal(esc(undefined), "");
  assert.equal(esc(12), "12");
});

test("engine.js has no unescaped user-field interpolations left", () => {
  const fields = "(notes?|text|title|name|desc|description|body|comment|location|site|label|reason|memo|supplier|partner|address|loginName|code|detail|summary|message|subject|owner|worker|userName|assigneeName)";
  const pat = new RegExp("\\$\\{\\s*([A-Za-z_][\\w.\\[\\]'\"]*\\." + fields + ")\\s*\\}", "g");
  const allowed = new Set(["band.text", "st.desc", "st.title"]); // ثوابت داخلية لا مدخلات مستخدم
  const bad = [];
  engine.split("\n").forEach((line, i) => {
    for (const m of line.matchAll(pat)) if (!allowed.has(m[1])) bad.push(`${i + 1}: ${m[1]}`);
  });
  assert.deepEqual(bad, []);
});

test("server functions require the guard", () => {
  for (const file of ["murabbi-cloud.ts", "murabbi-ai.ts"]) {
    const src = readFileSync(new URL("../src/lib/" + file, import.meta.url), "utf8");
    assert.match(src, /checkToken\(/, file + " must call checkToken");
  }
});
