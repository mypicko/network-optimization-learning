// 面试题专区：数据完整、链接有效、答案写进静态 HTML、搜索和 sitemap 能找到
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const SITE = "https://learn.promptso.top";
const P = require(path.join(ROOT, "tools/prerender.cjs"));
const IV = require(path.join(ROOT, "tools/prerender-interview.cjs"));
const S = require(path.join(ROOT, "assets/search-index.js"));
const { pickForDay, ordered } = require(path.join(ROOT, "tools/baidu-push.cjs"));
const w = P.loadData();
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const all = IV.SETS.flatMap((id) => IV.itemsOf(w.INTERVIEW[id]).map((q) => ({ set: id, ...q })));

test("题目字段完整，题号在分类内唯一，题干不重复，引用的模块都存在", () => {
  const mods = new Set(Object.entries(w.PATHWAYS).flatMap(([t, p]) => p.stages.flatMap((s) => s.modules.map((m) => `${t}/${m.id}`))));
  for (const id of IV.SETS) {
    const items = IV.itemsOf(w.INTERVIEW[id]);
    assert.equal(w.INTERVIEW[id].id, id);
    assert.ok(items.length >= 30, `${id} 只有 ${items.length} 道`);
    assert.equal(new Set(items.map((q) => q.id)).size, items.length, `${id} 题号重复`);
  }
  for (const q of all) {
    assert.match(q.id, /^[a-z0-9-]+$/);
    assert.ok([1, 2, 3].includes(q.l) && q.q && q.a.length && q.a.every((x) => x.trim()), `${q.set}/${q.id} 字段不完整`);
    if (q.f) assert.ok(q.f.length === 2 && q.f.every(Boolean), `${q.set}/${q.id} 追问不完整`);
    assert.ok(mods.has(q.m), `${q.set}/${q.id} 引用的模块不存在：${q.m}`);
    assert.equal((q.a.join("").match(/\*\*/g) || []).length % 2, 0, `${q.set}/${q.id} 加粗标记不成对`);
  }
  assert.equal(new Set(all.map((q) => q.q)).size, all.length, "题干重复");
});

test("分类页：每题的答案都在 HTML 里，问答结构化数据和题目数一致", () => {
  for (const id of IV.SETS) {
    const html = read(IV.interviewFile(id));
    const items = IV.itemsOf(w.INTERVIEW[id]);
    const ld = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1])["@graph"];
    const faq = ld.find((x) => x["@type"] === "FAQPage");
    assert.equal(faq.mainEntity.length, items.length);
    assert.doesNotMatch(JSON.stringify(faq), /\*\*/);
    for (const q of items) {
      assert.ok(html.includes(`id="${q.id}"`));
      for (const a of q.a) assert.ok(html.includes(w.Lesson.rich(a)), `${id}/${q.id} 的答案没有写进页面`);
      assert.ok(fs.existsSync(path.join(ROOT, `${q.m}.html`)));
    }
    assert.ok(html.includes(`<link rel="canonical" href="${SITE}/interview-${id}.html">`));
  }
});

test("总页列出全部题目；模块页反向链接到相关面试题", () => {
  const hub = read("interview.html");
  for (const q of all) {
    const href = `interview-${q.set}.html#${q.id}`;
    assert.ok(hub.includes(`href="${href}"`), `总页缺少 ${href}`);
    assert.ok(read(`${q.m}.html`).includes(`href="../${href}"`), `${q.m} 缺少 ${href}`);
  }
});

test("各页导航、sitemap、llms.txt 都有面试题入口，百度推送排在模块页前面", () => {
  for (const f of fs.readdirSync(ROOT).filter((x) => x.endsWith(".html") && read(x).includes('class="site-nav"'))) {
    assert.ok(read(f).includes('<a href="interview.html">面试题</a>'), `${f} 导航缺少面试题`);
  }
  const sm = P.sitemap("2026-12-19", w);
  const urls = ["interview.html", ...IV.SETS.map(IV.interviewFile)].map((f) => `${SITE}/${f}`);
  for (const u of urls) assert.ok(sm.includes(`<loc>${u}</loc>`) && read("llms.txt").includes(u), u);
  const order = ordered([`${SITE}/5g/s2-ssb.html`, ...urls]);
  assert.equal(order[order.length - 1], `${SITE}/5g/s2-ssb.html`);
  assert.equal(pickForDay(order, 0, 5).length, 5);
});

test("站内搜索能搜到面试题，包括追问里的内容", () => {
  const docs = S.buildIndex({ interview: w.INTERVIEW });
  const hit = (q) => S.search(docs, q).find((g) => g.type === "interview");
  assert.ok(hit("VoNR").items.some((d) => d.href === "interview-5g.html#vonr-epsfb"));
  assert.ok(hit("来水不足").items.some((d) => d.href === "interview-opt.html#low-rate"));
});
