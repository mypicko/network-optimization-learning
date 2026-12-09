#!/usr/bin/env node
// 预渲染静态页：站内正文都由浏览器端 JS 渲染，百度等不执行 JS 的爬虫看到的是空页面。
// 本脚本把学习路线全文、术语表直接写成 HTML，供搜索引擎收录；读者打开后也能直接阅读，并可跳到交互版。
// 用法：node tools/prerender.cjs           生成 / 更新静态内容和 sitemap.xml
//       node tools/prerender.cjs --check   只检查是否过期（不写文件），过期时退出码为 1
// 生成内容放在 <!-- prerender:start --> 与 <!-- prerender:end --> 之间，页面其余部分（含版本号）不动。
// 改了 data/pathways、data/lessons、data/figures、data/glossary.js 之后运行，再运行 python3 tools/bump_version.py
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SITE = "https://learn.promptso.top";
const TOPICS = ["5g", "lte", "ims"];
const START = "<!-- prerender:start -->";
const END = "<!-- prerender:end -->";

function loadData() {
  const prev = global.window;
  global.window = {};
  const req = (rel) => {
    const p = path.join(ROOT, rel);
    delete require.cache[require.resolve(p)];
    require(p);
  };
  for (const t of TOPICS) {
    req(`data/pathways/${t}.js`);
    for (const f of fs.readdirSync(path.join(ROOT, "data/lessons", t)).filter((x) => x.endsWith(".js")).sort()) req(`data/lessons/${t}/${f}`);
    if (fs.existsSync(path.join(ROOT, `data/figures/${t}.js`))) req(`data/figures/${t}.js`);
  }
  req("data/glossary.js");
  req("assets/lesson.js");
  const w = global.window;
  global.window = prev;
  return w;
}

// ---------- 学习路线全文 ----------

function guideBody(w, t) {
  const L = w.Lesson;
  const esc = L.esc;
  const p = w.PATHWAYS[t];
  const lessons = (w.LESSONS || {})[t] || {};
  const figures = (w.FIGURES || {})[t] || {};
  const live = (hash) => `pathway.html?t=${t}${hash ? `#${hash}` : ""}`;
  const toc = p.stages.map((s, i) => `<li><a href="#${esc(s.id)}">阶段 ${i}　${esc(s.title)}</a>
      <ol>${s.modules.map((m, j) => `<li><a href="#${esc(m.id)}">${i}.${j + 1} ${esc(m.title)}</a></li>`).join("")}</ol></li>`).join("");

  const stages = p.stages.map((s, i) => {
    const mods = s.modules.map((m, j) => {
      const no = `${i}.${j + 1}`;
      const lesson = lessons[m.id];
      // 静态页不加载 Mermaid，时序图在交互版里看；矢量图（svg）可以直接显示
      const svgOnly = (figs) => (figs || []).filter((f) => f.svg);
      const sections = lesson ? lesson.sections.map(({ flow, figures: f, ...rest }) => ({ ...rest, figures: svgOnly(f) })) : [];
      const explain = sections.length ? L.renderExplain(m.id, sections, { prefix: no, figures: svgOnly(figures[m.id]) }) : "";
      const specs = (m.specs || []).map((x) => `<li><code>${esc(x.id)}</code> ${esc(x.note)}</li>`).join("");
      const quiz = (m.quiz || []).map((q) => `<details class="quiz"><summary>${L.rich(q.q)}</summary><p>${L.rich(q.a)}</p></details>`).join("");
      return `<article class="guide-module" id="${esc(m.id)}">
        <h3><span class="sec-no">${no}</span> ${esc(m.title)}</h3>
        <p class="meta">建议学习 ${esc(m.hours)} 小时 · <a href="${live(m.id)}">在交互版中学习（进度记录、时序图、视频）→</a></p>
        <h4>学习目标</h4><ul>${m.goals.map((g) => `<li>${L.rich(g)}</li>`).join("")}</ul>
        <h4>关键概念</h4><p>${m.concepts.map((c) => `<span class="chip">${esc(c)}</span>`).join(" ")}</p>
        ${explain ? `<h4>知识讲解</h4>${explain}` : ""}
        ${specs ? `<h4>规范出处</h4><ul>${specs}</ul>` : ""}
        ${quiz ? `<h4>自测题</h4>${quiz}` : ""}
        ${m.practice ? `<h4>实操任务</h4><p>${L.rich(m.practice)}</p>` : ""}
      </article>`;
    }).join("");
    return `<section class="stage" id="${esc(s.id)}">
      <h2>阶段 ${i}　${esc(s.title)}</h2>
      ${s.summary ? `<p>${L.rich(s.summary)}</p>` : ""}
      ${mods}
    </section>`;
  }).join("");

  const nMods = p.stages.reduce((a, s) => a + s.modules.length, 0);
  return `<section class="hero">
      <h1>${esc(p.title)} · 学习路线全文</h1>
      <p>${esc(p.subtitle)}。共 ${p.stages.length} 个阶段、${nMods} 个模块。本页是便于阅读和检索的全文版；记录学习进度、看信令时序图和讲解视频，请打开<a href="${live("")}">交互版学习路线</a>。</p>
    </section>
    <nav class="guide-toc"><h2>目录</h2><ol>${toc}</ol></nav>
    ${stages}`;
}

function guidePage(w, t) {
  const p = w.PATHWAYS[t];
  const desc = `${p.title}学习路线全文：${p.subtitle}，含知识讲解、3GPP 规范出处、自测题和实操任务。`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${w.Lesson.esc(p.title)} 学习路线全文 · 通途</title>
  <meta name="description" content="${w.Lesson.esc(desc)}">
  <link rel="canonical" href="${SITE}/guide-${t}.html">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="alternate icon" href="favicon.ico">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <script src="assets/theme.js"></script>
  <link rel="stylesheet" href="assets/style.css">
  <script defer src="https://stats.promptso.top/tt.js" data-website-id="890e2f78-ac60-41a0-9685-b81ce6e13f74" data-domains="learn.promptso.top"></script>
</head>
<body>
  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="index.html"><img class="brand-logo" src="favicon.svg" alt="" width="24" height="24">通途</a>
      <span class="tagline">通信人的系统学习路线</span>
      <nav class="site-nav"><a href="quickstart.html?t=5g">快速入门</a><a href="glossary.html">术语表</a><a href="tools.html">工具箱</a><a href="cases.html">案例库</a><a href="exam.html">模拟考试</a><a href="notes.html">我的笔记</a></nav>
      <form class="site-search" role="search" action="search.html"><input type="search" name="q" placeholder="搜索（按 / 键）" aria-label="站内搜索"></form>
    </div>
  </header>

  <main class="wrap guide">${START}${END}</main>

  <footer class="site-footer wrap"><span>规范内容以 3GPP 官方文本为准</span><span class="icp"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">豫ICP备2026013506号-1</a></span></footer>

  <script src="assets/mirror-notice.js"></script>
</body>
</html>
`;
}

// ---------- 术语表 ----------

function glossaryBody(w) {
  const esc = w.Lesson.esc;
  const slug = (s) => "g-" + Array.from(s).map((c) => (/[A-Za-z0-9]/.test(c) ? c : `_${c.codePointAt(0).toString(16)}`)).join("");
  const list = [...w.GLOSSARY].sort((a, b) => a.t.localeCompare(b.t, "en", { sensitivity: "base" }));
  return `<section class="hero"><h1>术语表</h1><p>收录 ${list.length} 个 5G、4G、IMS 常用术语和缩写。</p></section>
      <dl class="gl-list">${list.map((e) => `<div class="gl-item" id="${slug(e.t)}"><dt><strong>${esc(e.t)}</strong>${e.en ? ` <span class="gl-en">${esc(e.en)}</span>` : ""} <span class="gl-zh">${esc(e.zh || "")}</span> <span class="badge">${esc(e.c)}</span></dt><dd>${esc(e.d)}</dd></div>`).join("")}</dl>`;
}

// ---------- 写入 ----------

function fill(html, body) {
  const a = html.indexOf(START);
  const b = html.indexOf(END);
  if (a < 0 || b < a) throw new Error("页面里缺少 prerender 标记");
  return html.slice(0, a + START.length) + "\n" + body + "\n" + html.slice(b);
}

function sitemap(today) {
  const u = (loc, freq, pri) => `  <url><loc>${SITE}/${loc}</loc><lastmod>${today}</lastmod><changefreq>${freq}</changefreq><priority>${pri}</priority></url>`;
  const rows = [
    u("", "weekly", "1.0"),
    ...TOPICS.map((t) => u(`guide-${t}.html`, "weekly", "0.9")),
    ...TOPICS.map((t) => u(`pathway.html?t=${t}`, "weekly", "0.8")),
    ...TOPICS.map((t) => u(`quickstart.html?t=${t}`, "monthly", "0.8")),
    u("glossary.html", "monthly", "0.8"),
    u("tools.html", "monthly", "0.6"),
    ...TOPICS.map((t) => u(`exam.html?t=${t}`, "monthly", "0.6")),
    ...TOPICS.map((t) => u(`cases.html?t=${t}`, "monthly", "0.6"))
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

// 返回 [{ file, content }]：每个静态页的最新内容（文件不存在时用模板新建）
function build(w = loadData()) {
  const read = (f) => (fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), "utf8") : null);
  const out = TOPICS.map((t) => {
    const file = `guide-${t}.html`;
    return { file, content: fill(read(file) || guidePage(w, t), guideBody(w, t)) };
  });
  out.push({ file: "glossary.html", content: fill(read("glossary.html"), glossaryBody(w)) });
  return out;
}

function main(argv) {
  const pages = build();
  const stale = pages.filter((p) => fs.readFileSync(path.join(ROOT, p.file), { encoding: "utf8", flag: "a+" }) !== p.content);
  if (argv.includes("--check")) {
    if (stale.length) {
      console.error(`静态页已过期：${stale.map((p) => p.file).join("、")}。请运行 node tools/prerender.cjs`);
      process.exit(1);
    }
    console.log("静态页是最新的");
    return;
  }
  for (const p of stale) fs.writeFileSync(path.join(ROOT, p.file), p.content);
  // sitemap 只在静态页有变化时更新日期
  if (stale.length) fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap(new Date().toISOString().slice(0, 10)));
  console.log(stale.length ? `已更新：${stale.map((p) => p.file).join("、")}、sitemap.xml` : "静态页是最新的，无需更新");
}

module.exports = { build, loadData, sitemap, START, END };
if (require.main === module) main(process.argv.slice(2));
