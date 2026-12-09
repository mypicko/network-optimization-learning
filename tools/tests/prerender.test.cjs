// 预渲染静态页：学习路线全文和术语表要和数据保持同步，爬虫不执行 JS 也能看到正文
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const P = require(path.join(__dirname, "..", "prerender.cjs"));

test("静态页和数据同步（改了讲解或术语后需运行 node tools/prerender.cjs）", () => {
  for (const page of P.build()) {
    const disk = fs.readFileSync(path.join(ROOT, page.file), "utf8");
    assert.ok(disk === page.content, `${page.file} 已过期，请运行 node tools/prerender.cjs`);
  }
});

test("全文页：每个模块都有标题和交互版链接，不含 Mermaid 源码和脚本注入", () => {
  const w = P.loadData();
  for (const t of ["5g", "lte", "ims"]) {
    const html = fs.readFileSync(path.join(ROOT, `guide-${t}.html`), "utf8");
    assert.match(html, new RegExp(`<link rel="canonical" href="https://learn.promptso.top/guide-${t}.html">`));
    for (const s of w.PATHWAYS[t].stages) {
      for (const m of s.modules) {
        assert.ok(html.includes(`id="${m.id}"`), `${t}/${m.id} 缺少模块`);
        assert.ok(html.includes(`href="pathway.html?t=${t}#${m.id}"`), `${t}/${m.id} 缺少交互版链接`);
      }
    }
    assert.doesNotMatch(html, /sequenceDiagram|class="mermaid"/);
    const body = html.slice(html.indexOf(P.START), html.indexOf(P.END));
    assert.doesNotMatch(body, /<script/i);
  }
});

test("术语表静态内容覆盖全部术语；sitemap 列出全文页", () => {
  const w = P.loadData();
  const html = fs.readFileSync(path.join(ROOT, "glossary.html"), "utf8");
  assert.equal((html.match(/class="gl-item"/g) || []).length, w.GLOSSARY.length);
  const sm = P.sitemap("2026-12-09");
  for (const t of ["5g", "lte", "ims"]) assert.ok(sm.includes(`https://learn.promptso.top/guide-${t}.html`));
  assert.ok(!sm.includes("search.html") && !sm.includes("notes.html"), "robots 禁止的页面不进 sitemap");
});

test("带主题参数的页面不再写死规范链接", () => {
  for (const f of ["pathway.html", "quickstart.html", "exam.html", "cases.html"]) {
    assert.doesNotMatch(fs.readFileSync(path.join(ROOT, f), "utf8"), /rel="canonical"/, f);
  }
});
