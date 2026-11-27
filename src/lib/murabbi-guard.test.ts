import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkToken } from "./murabbi-guard.ts";

describe("checkToken", () => {
  it("يرفض الطلب إذا لم يُضبط رمز الخادم", () => {
    assert.equal(checkToken("abc", "", undefined), "server_not_configured");
    assert.equal(checkToken("abc", undefined, "0"), "server_not_configured");
  });
  it("يسمح بالفتح فقط عند MURABBI_ALLOW_OPEN=1 صراحةً", () => {
    assert.equal(checkToken("", "", "1"), "ok");
  });
  it("يرفض الرمز الخاطئ أو الفارغ أو المختلف الطول", () => {
    assert.equal(checkToken("wrong-token", "right-token", undefined), "unauthorized");
    assert.equal(checkToken("", "right-token", undefined), "unauthorized");
    assert.equal(checkToken("right", "right-token", undefined), "unauthorized");
    assert.equal(checkToken(undefined, "right-token", undefined), "unauthorized");
  });
  it("يقبل الرمز الصحيح (مع تجاهل المسافات الجانبية)", () => {
    assert.equal(checkToken("right-token", "right-token", undefined), "ok");
    assert.equal(checkToken("  right-token  ", "right-token", undefined), "ok");
  });
});
