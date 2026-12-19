#!/usr/bin/env node
// 预渲染静态页：站内正文都由浏览器端 JS 渲染，百度等不执行 JS 的爬虫、AI 搜索看到的是空页面。
// 本脚本把学习内容直接写成 HTML，供搜索引擎和 AI 收录、引用；读者打开后也能直接阅读，并可跳到交互版。
//   {主题}/{模块id}.html   每个模块一页：知识讲解、规范出处、自测题、实操任务（AI 引用时能落到具体一页）
//   guide-{主题}.html      学习路线目录：按阶段列出全部模块和学习目标，链接到各模块页
//   glossary.html          术语表静态正文
//   interview*.html       面试题专区（生成代码在 tools/prerender-interview.cjs）
//   llms.txt               给 AI 读的网站导读（主题、模块和链接）
//   sitemap.xml            含全部模块页
// 各页 head 里带 JSON-LD 结构化数据（学习资源、面包屑、问答、术语集）。
// 用法：node tools/prerender.cjs           生成 / 更新上面这些文件
//       node tools/prerender.cjs --check   只检查是否过期（不写文件），过期时退出码为 1
// guide 和 glossary 只改 <!-- prerender:start/end --> 与 <!-- jsonld:start/end --> 之间的内容；模块页和 llms.txt 整页生成。
// 模块页引用的 CSS / JS 版本号由本脚本按文件内容计算，改了 assets/ 后也要重新运行。
// 改了 data/pathways、data/lessons、data/interview、data/figures、data/glossary.js 或 assets/ 之后运行，再运行 python3 tools/bump_version.py
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const IV = require("./prerender-interview.cjs");

const ROOT = path.join(__dirname, "..");
const SITE = "https://learn.promptso.top";
const BRAND = "通途";
const TOPICS = ["5g", "lte", "ims"];
const START = "<!-- prerender:start -->";
const END = "<!-- prerender:end -->";
const LD_START = "<!-- jsonld:start -->";
const LD_END = "<!-- jsonld:end -->";
const STATS = `<script defer src="https://stats.promptso.top/tt.js" data-website-id="890e2f78-ac60-41a0-9685-b81ce6e13f74" data-domains="learn.promptso.top"></script>`;
const ICP = `<span class="icp"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">豫ICP备2026013506号-1</a></span>`;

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
  for (const s of IV.SETS) req(`data/interview/${s}.js`);
  req("data/glossary.js");
  req("assets/lesson.js");
  const w = global.window;
  global.window = prev;
  return w;
}

// ---------- 小工具 ----------

const plain = (s) => String(s == null ? "" : s).replace(/\*\*(.+?)\*\*/g, "$1").replace(/\s+/g, " ").trim();
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const moduleFile = (t, id) => `${t}/${id}.html`;
const moduleUrl = (t, id) => `${SITE}/${moduleFile(t, id)}`;
const assetVer = (rel) => crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, rel))).digest("hex").slice(0, 8);

// 与 assets/app.js 的 specUrl 保持一致
function specUrl(id) {
  const m = /^T[SR]\s+(\d{2})\.(\d{3}(?:-\d+)?)$/.exec(String(id).trim());
  return m ? `https://www.3gpp.org/ftp/Specs/archive/${m[1]}_series/${m[1]}.${m[2]}/` : null;
}

// JSON-LD：放进 <script> 里，"<" 转义防止提前闭合标签
function jsonLd(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
}

const PUBLISHER = { "@type": "Organization", name: BRAND, url: `${SITE}/` };

// 按顺序列出某主题的全部模块：[{ stage, si, m, mi, no }]
function modulesOf(p) {
  const out = [];
  p.stages.forEach((stage, si) => stage.modules.forEach((m, mi) => out.push({ stage, si, m, mi, no: `${si}.${mi + 1}` })));
  return out;
}

// 页头导航；prefix 是到网站根目录的相对路径（模块页在子目录，是 "../"）
function header(prefix) {
  return `<header class="site-header">
    <div class="wrap">
      <a class="brand" href="${prefix}index.html"><img class="brand-logo" src="${prefix}favicon.svg" alt="" width="24" height="24">通途</a>
      <span class="tagline">通信人的系统学习路线</span>
      <nav class="site-nav"><a href="${prefix}quickstart.html?t=5g">快速入门</a><a href="${prefix}glossary.html">术语表</a><a href="${prefix}tools.html">工具箱</a><a href="${prefix}cases.html">案例库</a><a href="${prefix}interview.html">面试题</a><a href="${prefix}exam.html">模拟考试</a><a href="${prefix}notes.html">我的笔记</a></nav>
      <form class="site-search" role="search" action="${prefix}search.html"><input type="search" name="q" placeholder="搜索（按 / 键）" aria-label="站内搜索"></form>
    </div>
  </header>`;
}

// 根目录页面的版本号默认由 bump_version.py 加；整页生成的根目录页面传 versioned，直接带上同样算法的版本号
function headTags(prefix, { title, desc, canonical, versioned = Boolean(prefix) }) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const v = (rel) => `${prefix}${rel}${versioned ? `?v=${assetVer(rel)}` : ""}`;
  return `  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="${prefix}favicon.svg" type="image/svg+xml">
  <link rel="alternate icon" href="${prefix}favicon.ico">
  <link rel="apple-touch-icon" href="${prefix}apple-touch-icon.png">
  <script src="${v("assets/theme.js")}"></script>
  <link rel="stylesheet" href="${v("assets/style.css")}">
  ${STATS}`;
}

// ---------- 模块页 ----------

function moduleBody(w, t, item, prevItem, nextItem) {
  const L = w.Lesson;
  const esc = L.esc;
  const p = w.PATHWAYS[t];
  const { stage, si, m, no } = item;
  const lesson = ((w.LESSONS || {})[t] || {})[m.id];
  const figures = ((w.FIGURES || {})[t] || {})[m.id];
  // 静态页不加载 Mermaid，时序图在交互版里看；矢量图（svg）可以直接显示
  const svgOnly = (figs) => (figs || []).filter((f) => f.svg);
  const sections = lesson ? lesson.sections.map(({ flow, figures: f, ...rest }) => ({ ...rest, figures: svgOnly(f) })) : [];
  const explain = sections.length ? L.renderExplain(m.id, sections, { prefix: no, figures: svgOnly(figures) }) : "";
  const specs = (m.specs || []).map((x) => {
    const u = specUrl(x.id);
    return `<li>${u ? `<a href="${u}" target="_blank" rel="noopener"><code>${esc(x.id)}</code></a>` : `<code>${esc(x.id)}</code>`} ${esc(x.note)}</li>`;
  }).join("");
  const quiz = (m.quiz || []).map((q) => `<details class="quiz"><summary>${L.rich(q.q)}</summary><p>${L.rich(q.a)}</p></details>`).join("");
  const interview = IV.questionsForModule(w, t, m.id).map(({ file, q }) => `<li><a href="../${file}#${esc(q.id)}">${esc(q.q)}</a></li>`).join("");
  const live = `../pathway.html?t=${t}#${esc(m.id)}`;
  const link = (it, dir) => (it ? `<a class="guide-${dir}" href="${esc(it.m.id)}.html">${dir === "prev" ? "← 上一模块" : "下一模块 →"}<br><span>${esc(it.no)} ${esc(it.m.title)}</span></a>` : "<span></span>");
  return `<nav class="crumbs" aria-label="位置"><a href="../index.html">首页</a> › <a href="../guide-${t}.html">${esc(p.title)} 学习路线</a> › <a href="../guide-${t}.html#${esc(stage.id)}">阶段 ${si}　${esc(stage.title)}</a></nav>
    <article class="guide-module guide-page" id="${esc(m.id)}">
      <h1><span class="sec-no">${no}</span> ${esc(m.title)}</h1>
      <p class="meta">${esc(p.title)} · 阶段 ${si}「${esc(stage.title)}」 · 建议学习 ${esc(m.hours)} 小时 · <a href="${live}">在交互版中学习（进度记录、时序图、视频）→</a></p>
      <h2>学习目标</h2><ul>${m.goals.map((g) => `<li>${L.rich(g)}</li>`).join("")}</ul>
      <h2>关键概念</h2><p>${m.concepts.map((c) => `<span class="chip">${esc(c)}</span>`).join(" ")}</p>
      ${explain ? `<h2>知识讲解</h2>${explain}` : ""}
      ${specs ? `<h2>规范出处</h2><ul>${specs}</ul>` : ""}
      ${quiz ? `<h2>自测题</h2>${quiz}` : ""}
      ${interview ? `<h2>相关面试题</h2><ul>${interview}</ul>` : ""}
      ${m.practice ? `<h2>实操任务</h2><p>${L.rich(m.practice)}</p>` : ""}
    </article>
    <nav class="guide-pager" aria-label="上一个、下一个模块">${link(prevItem, "prev")}${link(nextItem, "next")}</nav>`;
}

function moduleLd(w, t, item) {
  const p = w.PATHWAYS[t];
  const { stage, si, m } = item;
  const url = moduleUrl(t, m.id);
  const resource = {
    "@type": "LearningResource",
    "@id": `${url}#resource`,
    name: m.title,
    description: moduleDesc(p, item),
    url,
    inLanguage: "zh-CN",
    learningResourceType: "教程",
    educationalLevel: `阶段 ${si}：${stage.title}`,
    timeRequired: `PT${Number(m.hours) || 1}H`,
    teaches: m.goals.map(plain),
    keywords: m.concepts.join(", "),
    isPartOf: { "@type": "Course", name: `${p.title} 学习路线`, url: `${SITE}/guide-${t}.html`, provider: PUBLISHER },
    publisher: PUBLISHER,
    isAccessibleForFree: true
  };
  const cites = (m.specs || []).map((x) => ({ "@type": "CreativeWork", name: `3GPP ${x.id}`, description: plain(x.note), ...(specUrl(x.id) ? { url: specUrl(x.id) } : {}) }));
  if (cites.length) resource.citation = cites;
  const graph = [resource, {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "首页", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: `${p.title} 学习路线`, item: `${SITE}/guide-${t}.html` },
      { "@type": "ListItem", position: 3, name: m.title, item: url }
    ]
  }];
  if ((m.quiz || []).length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#quiz`,
      mainEntity: m.quiz.map((q) => ({ "@type": "Question", name: plain(q.q), acceptedAnswer: { "@type": "Answer", text: plain(q.a) } }))
    });
  }
  return jsonLd({ "@context": "https://schema.org", "@graph": graph });
}

function moduleDesc(p, { stage, m }) {
  return clip(`${p.title}「${m.title}」：${m.goals.map(plain).join("；")}`, 150);
}

function modulePage(w, t, item, prevItem, nextItem) {
  const p = w.PATHWAYS[t];
  const title = `${item.m.title} · ${p.title} · ${BRAND}`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
${headTags("../", { title, desc: moduleDesc(p, item), canonical: moduleUrl(t, item.m.id) })}
  ${moduleLd(w, t, item)}
</head>
<body>
  ${header("../")}

  <main class="wrap guide">
    ${moduleBody(w, t, item, prevItem, nextItem)}
  </main>

  <footer class="site-footer wrap"><span>规范内容以 3GPP 官方文本为准</span>${ICP}</footer>

  <script src="../assets/mirror-notice.js?v=${assetVer("assets/mirror-notice.js")}"></script>
</body>
</html>
`;
}

// ---------- 学习路线目录 ----------

function guideBody(w, t) {
  const L = w.Lesson;
  const esc = L.esc;
  const p = w.PATHWAYS[t];
  const live = `pathway.html?t=${t}`;
  const stages = p.stages.map((s, i) => {
    const mods = s.modules.map((m, j) => `<li class="guide-item" id="${esc(m.id)}">
          <h3><a href="${moduleFile(t, esc(m.id))}"><span class="sec-no">${i}.${j + 1}</span> ${esc(m.title)}</a></h3>
          <p class="meta">建议学习 ${esc(m.hours)} 小时 · ${m.concepts.slice(0, 6).map((c) => `<span class="chip">${esc(c)}</span>`).join(" ")}</p>
          <ul>${m.goals.map((g) => `<li>${L.rich(g)}</li>`).join("")}</ul>
        </li>`).join("");
    return `<section class="stage" id="${esc(s.id)}">
      <h2>阶段 ${i}　${esc(s.title)}</h2>
      ${s.summary ? `<p>${L.rich(s.summary)}</p>` : ""}
      <ol class="guide-list">${mods}</ol>
    </section>`;
  }).join("");
  const nMods = p.stages.reduce((a, s) => a + s.modules.length, 0);
  const toc = p.stages.map((s, i) => `<li><a href="#${esc(s.id)}">阶段 ${i}　${esc(s.title)}</a>（${s.modules.length} 个模块）</li>`).join("");
  return `<section class="hero">
      <h1>${esc(p.title)} · 学习路线</h1>
      <p>${esc(p.subtitle)}。共 ${p.stages.length} 个阶段、${nMods} 个模块，每个模块单独一页，含知识讲解、3GPP 规范出处、自测题和实操任务。记录学习进度、看信令时序图和讲解视频，请打开<a href="${live}">交互版学习路线</a>。</p>
    </section>
    <nav class="guide-toc"><h2>阶段</h2><ol>${toc}</ol></nav>
    ${stages}`;
}

function guideLd(w, t) {
  const p = w.PATHWAYS[t];
  const items = modulesOf(p);
  return jsonLd({
    "@context": "https://schema.org",
    "@graph": [{
      "@type": "Course",
      "@id": `${SITE}/guide-${t}.html#course`,
      name: `${p.title} 学习路线`,
      description: `${p.subtitle}。共 ${p.stages.length} 个阶段、${items.length} 个模块。`,
      url: `${SITE}/guide-${t}.html`,
      inLanguage: "zh-CN",
      provider: PUBLISHER,
      isAccessibleForFree: true,
      hasPart: items.map(({ m }) => ({ "@type": "LearningResource", name: m.title, url: moduleUrl(t, m.id) }))
    }, {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "首页", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: `${p.title} 学习路线`, item: `${SITE}/guide-${t}.html` }
      ]
    }]
  });
}

function guidePage(w, t) {
  const p = w.PATHWAYS[t];
  const desc = `${p.title}学习路线：${p.subtitle}，按阶段列出全部模块，每个模块含知识讲解、3GPP 规范出处、自测题和实操任务。`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
${headTags("", { title: `${p.title} 学习路线 · ${BRAND}`, desc, canonical: `${SITE}/guide-${t}.html` })}
  ${LD_START}${LD_END}
</head>
<body>
  ${header("")}

  <main class="wrap guide">${START}${END}</main>

  <footer class="site-footer wrap"><span>规范内容以 3GPP 官方文本为准</span>${ICP}</footer>

  <script src="assets/mirror-notice.js"></script>
</body>
</html>
`;
}

// ---------- 术语表 ----------

const glossarySlug = (s) => "g-" + Array.from(s).map((c) => (/[A-Za-z0-9]/.test(c) ? c : `_${c.codePointAt(0).toString(16)}`)).join("");
const glossaryList = (w) => [...w.GLOSSARY].sort((a, b) => a.t.localeCompare(b.t, "en", { sensitivity: "base" }));

function glossaryBody(w) {
  const esc = w.Lesson.esc;
  const list = glossaryList(w);
  return `<section class="hero"><h1>术语表</h1><p>收录 ${list.length} 个 5G、4G、IMS 常用术语和缩写。</p></section>
      <dl class="gl-list">${list.map((e) => `<div class="gl-item" id="${glossarySlug(e.t)}"><dt><strong>${esc(e.t)}</strong>${e.en ? ` <span class="gl-en">${esc(e.en)}</span>` : ""} <span class="gl-zh">${esc(e.zh || "")}</span> <span class="badge">${esc(e.c)}</span></dt><dd>${esc(e.d)}</dd></div>`).join("")}</dl>`;
}

function glossaryLd(w) {
  const url = `${SITE}/glossary.html`;
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": `${url}#terms`,
    name: "5G、4G、IMS 通信术语表",
    url,
    inLanguage: "zh-CN",
    publisher: PUBLISHER,
    hasDefinedTerm: glossaryList(w).map((e) => ({
      "@type": "DefinedTerm",
      name: e.t,
      ...(e.en || e.zh ? { alternateName: [e.en, e.zh].filter(Boolean) } : {}),
      description: plain(e.d),
      url: `${url}#${glossarySlug(e.t)}`,
      inDefinedTermSet: `${url}#terms`
    }))
  });
}

// ---------- llms.txt ----------

function llmsTxt(w) {
  const lines = [
    `# ${BRAND}（learn.promptso.top）`,
    "",
    "> 面向通信工程师的中文系统学习网站：5G NR、4G LTE、IMS / VoLTE 三条学习路线，每个模块含知识讲解、3GPP 规范出处、自测题和实操任务；另有术语表、计算工具、案例库和模拟考试。内容为原创讲解，规范细节以 3GPP 官方文本为准。",
    "",
    "引用时请优先链接到具体模块页（下列网址），模块页是不需要执行 JavaScript 的静态 HTML。",
    ""
  ];
  for (const t of TOPICS) {
    const p = w.PATHWAYS[t];
    lines.push(`## ${p.title} 学习路线`, "", `- [${p.title} 学习路线目录](${SITE}/guide-${t}.html): ${plain(p.subtitle)}`);
    for (const { m, no } of modulesOf(p)) lines.push(`- [${no} ${m.title}](${moduleUrl(t, m.id)}): ${clip(m.goals.map(plain).join("；"), 120)}`);
    lines.push("");
  }
  lines.push("## 面试题", "", `- [通信工程师面试题](${SITE}/interview.html): 共 ${IV.total(w)} 道，附答案`);
  for (const id of IV.SETS) lines.push(`- [${w.INTERVIEW[id].title}](${SITE}/${IV.interviewFile(id)}): ${w.INTERVIEW[id].desc}，共 ${IV.itemsOf(w.INTERVIEW[id]).length} 道`);
  lines.push("");
  lines.push("## 其他", "",
    `- [术语表](${SITE}/glossary.html): ${w.GLOSSARY.length} 个 5G、4G、IMS 常用术语和缩写的中英文名称与释义`,
    `- [工具箱](${SITE}/tools.html): 链路预算、PCI 规划等网络规划优化计算工具（交互页面）`,
    `- [案例库](${SITE}/cases.html?t=5g): 网络优化问题分析案例（交互页面）`,
    "");
  return lines.join("\n");
}

// ---------- 写入 ----------

function fillBetween(html, a0, b0, body, sep = "\n") {
  const a = html.indexOf(a0);
  const b = html.indexOf(b0);
  if (a < 0 || b < a) throw new Error(`页面里缺少 ${a0} 标记`);
  return html.slice(0, a + a0.length) + sep + body + sep + html.slice(b);
}

// 旧页面 head 里还没有 JSON-LD 标记时，加在 </head> 前
function ensureLdMarkers(html) {
  return html.includes(LD_START) ? html : html.replace("</head>", `  ${LD_START}${LD_END}\n</head>`);
}

function fill(html, body, ld) {
  return fillBetween(ensureLdMarkers(fillBetween(html, START, END, body)), LD_START, LD_END, ld, "");
}

function sitemap(today, w = loadData()) {
  const u = (loc, freq, pri) => `  <url><loc>${SITE}/${loc}</loc><lastmod>${today}</lastmod><changefreq>${freq}</changefreq><priority>${pri}</priority></url>`;
  const rows = [
    u("", "weekly", "1.0"),
    ...TOPICS.map((t) => u(`guide-${t}.html`, "weekly", "0.9")),
    u("interview.html", "weekly", "0.9"),
    ...IV.SETS.map((s) => u(IV.interviewFile(s), "weekly", "0.9")),
    ...TOPICS.flatMap((t) => modulesOf(w.PATHWAYS[t]).map(({ m }) => u(moduleFile(t, m.id), "monthly", "0.8"))),
    ...TOPICS.map((t) => u(`pathway.html?t=${t}`, "weekly", "0.7")),
    ...TOPICS.map((t) => u(`quickstart.html?t=${t}`, "monthly", "0.7")),
    u("glossary.html", "monthly", "0.8"),
    u("tools.html", "monthly", "0.6"),
    ...TOPICS.map((t) => u(`exam.html?t=${t}`, "monthly", "0.5")),
    ...TOPICS.map((t) => u(`cases.html?t=${t}`, "monthly", "0.5"))
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

// 返回 [{ file, content }]：每个生成文件的最新内容（guide / glossary 不存在时用模板新建）
function build(w = loadData()) {
  const read = (f) => (fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), "utf8") : null);
  const out = [];
  for (const t of TOPICS) {
    const file = `guide-${t}.html`;
    out.push({ file, content: fill(read(file) || guidePage(w, t), guideBody(w, t), guideLd(w, t)) });
    const items = modulesOf(w.PATHWAYS[t]);
    items.forEach((it, k) => out.push({ file: moduleFile(t, it.m.id), content: modulePage(w, t, it, items[k - 1], items[k + 1]) }));
  }
  out.push(...IV.buildInterview(w, { SITE, BRAND, PUBLISHER, ICP, plain, clip, assetVer, jsonLd, header, headTags }));
  out.push({ file: "glossary.html", content: fill(read("glossary.html"), glossaryBody(w), glossaryLd(w)) });
  out.push({ file: "llms.txt", content: llmsTxt(w) });
  return out;
}

// 各主题目录里已经不对应任何模块的旧页面（模块被删除或改名后留下的）
function orphans(pages) {
  const keep = new Set(pages.map((p) => p.file));
  return TOPICS.flatMap((t) => {
    const dir = path.join(ROOT, t);
    return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".html")).map((f) => `${t}/${f}`).filter((f) => !keep.has(f)) : [];
  });
}

function main(argv) {
  const w = loadData();
  const pages = build(w);
  const read = (f) => (fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), "utf8") : null);
  const stale = pages.filter((p) => read(p.file) !== p.content);
  const old = orphans(pages);
  if (argv.includes("--check")) {
    if (stale.length || old.length) {
      console.error(`静态页已过期：${[...stale.map((p) => p.file), ...old].slice(0, 10).join("、")}${stale.length + old.length > 10 ? " 等" : ""}。请运行 node tools/prerender.cjs`);
      process.exit(1);
    }
    console.log("静态页是最新的");
    return;
  }
  for (const p of stale) {
    fs.mkdirSync(path.dirname(path.join(ROOT, p.file)), { recursive: true });
    fs.writeFileSync(path.join(ROOT, p.file), p.content);
  }
  for (const f of old) fs.unlinkSync(path.join(ROOT, f));
  // sitemap 只在静态页有变化时更新日期
  if (stale.length || old.length) fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap(new Date().toISOString().slice(0, 10), w));
  console.log(stale.length || old.length
    ? `已更新 ${stale.length} 个文件${old.length ? `、删除 ${old.length} 个旧模块页` : ""}，并更新 sitemap.xml`
    : "静态页是最新的，无需更新");
}

module.exports = { build, loadData, sitemap, orphans, moduleFile, START, END, LD_START, LD_END };
if (require.main === module) main(process.argv.slice(2));
