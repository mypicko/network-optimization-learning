// 百度 API 推送：选网址的顺序和每天轮换、接口返回的解读（不联网）
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const B = require(path.join(__dirname, "..", "baidu-push.cjs"));
const S = B.SITE;

test("按首页、目录、术语表、模块页、其他排序，只保留本站网址", () => {
  const xml = ["/exam.html?t=5g", "/lte/lte-mimo.html", "/glossary.html", "/", "/guide-5g.html", "/5g/s0-ofdm.html"]
    .map((p) => `<url><loc>${S}${p}</loc></url>`).join("") + "<url><loc>https://other.example/x.html</loc></url>";
  assert.deepEqual(B.ordered(B.sitemapUrls(xml)).map((u) => u.slice(S.length)),
    ["/", "/guide-5g.html", "/glossary.html", "/lte/lte-mimo.html", "/5g/s0-ofdm.html", "/exam.html?t=5g"]);
});

test("每天取一批，按天往后轮换，到末尾绕回开头", () => {
  const urls = Array.from({ length: 25 }, (_, i) => `u${i}`);
  assert.deepEqual(B.pickForDay(urls, 0, 10), urls.slice(0, 10));
  assert.deepEqual(B.pickForDay(urls, 1, 10), urls.slice(10, 20));
  assert.deepEqual(B.pickForDay(urls, 2, 10), [...urls.slice(20), ...urls.slice(0, 5)]);
  assert.equal(B.pickForDay(urls, 7, 100).length, 25, "额度比网址多时每个只推一次");
  assert.deepEqual(B.pickForDay([], 3, 10), []);
  assert.equal(B.beijingDay(Date.UTC(2026, 11, 10, 16, 30)), B.beijingDay(Date.UTC(2026, 11, 11, 15, 0)), "按北京时间划分日期");
});

test("解读接口返回：正常、额度用完、出错", () => {
  assert.deepEqual(B.judge({ success: 10, remain: 0 }), { ok: true, success: 10, remain: 0, note: "" });
  assert.equal(B.judge({ message: "over quota", error: 400 }).ok, true);
  assert.match(B.judge({ success: 8, remain: 2, not_same_site: ["a", "b"] }).note, /2 条/);
  assert.deepEqual(B.judge({ error: 401, message: "token is not valid" }), { ok: false, error: "接口返回错误 401：token is not valid" });
});

test("真实 sitemap：模块页都在推送清单里，首批先推首页和学习路线目录", () => {
  const all = B.ordered(B.sitemapUrls(fs.readFileSync(path.join(__dirname, "..", "..", "sitemap.xml"), "utf8")));
  assert.ok(all.filter((u) => /\/(5g|lte|ims)\/[^/]+\.html$/.test(u)).length >= 100);
  assert.deepEqual(all.slice(0, 4), [`${S}/`, `${S}/guide-5g.html`, `${S}/guide-lte.html`, `${S}/guide-ims.html`]);
});

test("轮换从开始推送那天算起：第一天是第 0 批，之前的日期也按第 0 批", () => {
  assert.equal(B.cycleDay(Date.UTC(2026, 11, 11, 3)), 0);
  assert.equal(B.cycleDay(Date.UTC(2026, 11, 12, 3)), 1);
  assert.equal(B.cycleDay(Date.UTC(2026, 0, 1)), 0);
});
