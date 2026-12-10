// 预渲染静态页：模块页、学习路线目录、术语表、llms.txt 要和数据保持同步，爬虫和 AI 不执行 JS 也能看到正文
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const SITE = "https://learn.promptso.top";
const P = require(path.join(__dirname, "..", "prerender.cjs"));
const TOPICS = ["5g", "lte", "ims"];
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const ldBlocks = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test("静态页和数据同步（改了讲解、术语或 assets 后需运行 node tools/prerender.cjs）", () => {
  const pages = P.build();
  for (const page of pages) {
    assert.ok(fs.existsSync(path.join(ROOT, page.file)) && read(page.file) === page.content, `${page.file} 已过期，请运行 node tools/prerender.cjs`);
  }
  assert.deepEqual(P.orphans(pages), [], "主题目录里有不对应任何模块的旧页面");
});

test("模块页：每个模块一页，含规范链接、交互版链接、上下页导航，不含 Mermaid 和正文脚本", () => {
  const w = P.loadData();
  for (const t of TOPICS) {
    const mods = w.PATHWAYS[t].stages.flatMap((s) => s.modules);
    mods.forEach((m, k) => {
      const html = read(P.moduleFile(t, m.id));
      assert.match(html, new RegExp(`<link rel="canonical" href="${SITE}/${t}/${m.id}\\.html">`));
      assert.ok(html.includes(`<h1><span class="sec-no">`) && html.includes(m.title.replace(/&/g, "&amp;").replace(/</g, "&lt;")), `${t}/${m.id} 缺少标题`);
      assert.ok(html.includes(`href="../pathway.html?t=${t}#${m.id}"`), `${t}/${m.id} 缺少交互版链接`);
      assert.ok(html.includes(`href="../assets/style.css?v=`), `${t}/${m.id} 样式路径或版本号不对`);
      if (k > 0) assert.ok(html.includes(`href="${mods[k - 1].id}.html"`), `${t}/${m.id} 缺少上一模块链接`);
      if (k < mods.length - 1) assert.ok(html.includes(`href="${mods[k + 1].id}.html"`), `${t}/${m.id} 缺少下一模块链接`);
      assert.doesNotMatch(html, /sequenceDiagram|class="mermaid"/);
      const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
      assert.doesNotMatch(main, /<script/i);
    });
  }
});

test("结构化数据：模块页有学习资源、面包屑和自测题问答，目录页有课程，术语表有术语集", () => {
  const w = P.loadData();
  const m = w.PATHWAYS.lte.stages[1].modules[0];
  const graph = ldBlocks(read(P.moduleFile("lte", m.id)))[0]["@graph"];
  const res = graph.find((x) => x["@type"] === "LearningResource");
  assert.equal(res.name, m.title);
  assert.equal(res.url, `${SITE}/lte/${m.id}.html`);
  assert.equal(res.inLanguage, "zh-CN");
  assert.ok(res.citation.some((c) => /^3GPP T[SR] /.test(c.name)), "规范出处写进 citation");
  assert.ok(graph.some((x) => x["@type"] === "BreadcrumbList"));
  const faq = graph.find((x) => x["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, m.quiz.length);
  assert.doesNotMatch(JSON.stringify(faq), /\*\*/, "问答里去掉了加粗标记");

  for (const t of TOPICS) {
    const course = ldBlocks(read(`guide-${t}.html`))[0]["@graph"].find((x) => x["@type"] === "Course");
    assert.equal(course.hasPart.length, w.PATHWAYS[t].stages.reduce((a, s) => a + s.modules.length, 0));
  }
  const terms = ldBlocks(read("glossary.html"))[0];
  assert.equal(terms["@type"], "DefinedTermSet");
  assert.equal(terms.hasDefinedTerm.length, w.GLOSSARY.length);
});

test("目录页列出全部模块并链接到模块页；术语表静态内容覆盖全部术语", () => {
  const w = P.loadData();
  for (const t of TOPICS) {
    const html = read(`guide-${t}.html`);
    assert.match(html, new RegExp(`<link rel="canonical" href="${SITE}/guide-${t}.html">`));
    for (const s of w.PATHWAYS[t].stages) for (const m of s.modules) assert.ok(html.includes(`href="${t}/${m.id}.html"`), `${t}/${m.id} 缺少模块页链接`);
    const body = html.slice(html.indexOf(P.START), html.indexOf(P.END));
    assert.doesNotMatch(body, /<script/i);
  }
  assert.equal((read("glossary.html").match(/class="gl-item"/g) || []).length, w.GLOSSARY.length);
});

test("llms.txt 和 sitemap 列出全部模块页，robots 禁止的页面不进 sitemap", () => {
  const w = P.loadData();
  const llms = read("llms.txt");
  const sm = P.sitemap("2026-12-10", w);
  assert.match(llms, /^# 通途/);
  for (const t of TOPICS) {
    assert.ok(sm.includes(`${SITE}/guide-${t}.html`));
    for (const s of w.PATHWAYS[t].stages) for (const m of s.modules) {
      const u = `${SITE}/${t}/${m.id}.html`;
      assert.ok(llms.includes(`](${u})`), `llms.txt 缺少 ${u}`);
      assert.ok(sm.includes(`<loc>${u}</loc>`), `sitemap 缺少 ${u}`);
    }
  }
  assert.ok(!sm.includes(`${SITE}/search.html`) && !sm.includes(`${SITE}/notes.html`));
});

test("带主题参数的页面不再写死规范链接", () => {
  for (const f of ["pathway.html", "quickstart.html", "exam.html", "cases.html"]) {
    assert.doesNotMatch(read(f), /rel="canonical"/, f);
  }
});
