// 链接巡检：收集站内外链、识别 B 站分集、判断接口和 HTTP 结果（不联网）
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");

const C = require(path.join(__dirname, "..", "check-links.cjs"));

test("链接巡检：规范编号换算成 3GPP 归档目录，与 app.js 一致", () => {
  assert.equal(C.specUrl("TS 38.211"), "https://www.3gpp.org/ftp/Specs/archive/38_series/38.211/");
  assert.equal(C.specUrl("TR 36.300-1"), "https://www.3gpp.org/ftp/Specs/archive/36_series/36.300-1/");
  assert.equal(C.specUrl("GSMA IR.92"), null);
});

test("链接巡检：收集真实数据里的链接，去重并带上位置，跳过本站和命名空间", () => {
  const links = C.collectLinks(C.loadData(), ["index.html", "assets/app.js"]);
  const urls = links.map((l) => l.url);
  assert.equal(new Set(urls).size, urls.length, "网址不重复");
  assert.ok(links.filter((l) => C.biliOf(l.url)).length > 200, "B 站视频应有 200 个以上");
  assert.ok(urls.some((u) => u.startsWith("https://www.3gpp.org/ftp/Specs/archive/")), "包含规范链接");
  assert.ok(!urls.some((u) => /learn\.promptso\.top|stats\.promptso\.top|w3\.org|schema\.org|beian\.miit|\$\{/.test(u)), "跳过本站、命名空间、备案和代码模板");
  const ims = links.find((l) => l.url.includes("BV16i5j6XEoG"));
  assert.match(ims.where[0], /^ims · .*漫游/);
});

test("链接巡检：识别 B 站视频和分集号", () => {
  assert.deepEqual(C.biliOf("https://www.bilibili.com/video/BV1AC4y1D71a?p=159"), { bvid: "BV1AC4y1D71a", p: 159 });
  assert.deepEqual(C.biliOf("https://www.bilibili.com/video/BV16i5j6XEoG/"), { bvid: "BV16i5j6XEoG", p: 1 });
  assert.equal(C.biliOf("https://space.bilibili.com/123"), null);
});

test("链接巡检：B 站接口结果分为正常、失效、未能确认", () => {
  assert.deepEqual(C.judgeBili({ code: 0, data: { pages: [{}, {}] } }, 2), { status: "ok" });
  assert.equal(C.judgeBili({ code: 0, data: { pages: [{}, {}] } }, 3).status, "broken");
  assert.equal(C.judgeBili({ code: -404, message: "啥都木有" }).status, "broken");
  assert.equal(C.judgeBili({ code: 62002 }).reason, "稿件不可见");
  assert.equal(C.judgeBili({ code: -352, message: "风控校验失败" }).status, "unknown");
  assert.equal(C.judgeBili(null).status, "unknown");
});

test("链接巡检：HTTP 状态 403/429 不直接判失效", () => {
  assert.equal(C.judgeHttp(200).status, "ok");
  assert.equal(C.judgeHttp(301).status, "ok");
  assert.equal(C.judgeHttp(404).status, "broken");
  assert.equal(C.judgeHttp(500).status, "broken");
  assert.equal(C.judgeHttp(403).status, "unknown");
});
