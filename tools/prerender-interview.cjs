// 面试题专区的静态页，由 tools/prerender.cjs 调用（不单独运行）
//   interview.html         总页：四个分类和全部题目列表
//   interview-{分类}.html  分类页：每题一个折叠块，答案直接写在 HTML 里，搜索引擎和 AI 都能读到
// 数据在 data/interview/*.js；h 是 prerender.cjs 传进来的公共函数（页头、head 标签、JSON-LD 等）
const SETS = ["5g", "lte", "ims", "opt"];
const LEVELS = { 1: "基础", 2: "进阶", 3: "深入" };

const interviewFile = (id) => `interview-${id}.html`;
const itemsOf = (set) => set.groups.flatMap((g) => g.items);
const total = (w) => SETS.reduce((n, id) => n + itemsOf(w.INTERVIEW[id]).length, 0);

// 题目引用的「主题/模块 id」→ 模块信息
function moduleOf(w, ref) {
  const [t, id] = ref.split("/");
  const m = w.PATHWAYS[t].stages.flatMap((s) => s.modules).find((x) => x.id === id);
  if (!m) throw new Error(`面试题引用了不存在的模块：${ref}`);
  return { t, m };
}

// 某个模块对应的面试题，供模块页底部反向链接
function questionsForModule(w, t, id) {
  return SETS.flatMap((sid) => itemsOf(w.INTERVIEW[sid]).filter((q) => q.m === `${t}/${id}`).map((q) => ({ file: interviewFile(sid), q })));
}

function tabs(w, current, esc) {
  return `<nav class="chips iv-tabs" aria-label="面试题分类">${SETS.map((id) =>
    `<a class="chip${id === current ? " on" : ""}" href="${interviewFile(id)}"${id === current ? ' aria-current="page"' : ""}>${esc(w.INTERVIEW[id].name)}</a>`).join("")}</nav>`;
}

function setBody(w, id) {
  const { esc, rich } = w.Lesson;
  const set = w.INTERVIEW[id];
  let n = 0;
  const groups = set.groups.map((g) => {
    const items = g.items.map((q) => {
      const { t, m } = moduleOf(w, q.m);
      const follow = q.f ? `<div class="iv-follow"><p><strong>追问：${rich(q.f[0])}</strong></p><p>${rich(q.f[1])}</p></div>` : "";
      return `<details class="quiz iv-item" id="${esc(q.id)}">
          <summary><span class="sec-no">${++n}.</span> ${esc(q.q)} <span class="badge">${LEVELS[q.l]}</span></summary>
          ${q.a.map((p) => `<p>${rich(p)}</p>`).join("")}${follow}
          <p class="meta">详细讲解：<a href="${t}/${esc(m.id)}.html">${esc(m.title)}</a></p>
        </details>`;
    }).join("\n        ");
    return `<section>
      <h2>${esc(g.h)}</h2>
        ${items}
    </section>`;
  }).join("\n    ");
  return `<nav class="crumbs" aria-label="位置"><a href="index.html">首页</a> › <a href="interview.html">面试题</a> › ${esc(set.name)}</nav>
    <section class="hero">
      <h1>${esc(set.title)}（${n} 道，附答案）</h1>
      <p>${esc(set.desc)}。先自己说一遍，再点开题目对答案；答案按面试时能直接说出口的方式写，想深入了解就打开对应的讲解。</p>
      <p class="meta">题目为本站原创整理，不是任何企业的真题。规范细节以 3GPP 官方文本为准。</p>
    </section>
    ${tabs(w, id, esc)}
    <p class="iv-tools"><button type="button" class="btn btn-ghost" id="iv-toggle" hidden>展开全部答案</button></p>
    ${groups}
    <p>想检验一下掌握程度？去做<a href="exam.html">模拟考试</a>，或者看<a href="cases.html">网优案例库</a>。</p>`;
}

function hubBody(w) {
  const { esc } = w.Lesson;
  const cards = SETS.map((id) => {
    const set = w.INTERVIEW[id];
    return `<section>
      <h2><a href="${interviewFile(id)}">${esc(set.title)}</a> <span class="badge">${itemsOf(set).length} 道</span></h2>
      <p>${esc(set.desc)}。</p>
      <ul class="iv-list">${itemsOf(set).map((q) => `<li><a href="${interviewFile(id)}#${esc(q.id)}">${esc(q.q)}</a></li>`).join("")}</ul>
    </section>`;
  }).join("\n    ");
  return `<nav class="crumbs" aria-label="位置"><a href="index.html">首页</a> › 面试题</nav>
    <section class="hero">
      <h1>通信工程师面试题</h1>
      <p>共 ${total(w)} 道，分 5G、4G LTE、VoLTE / IMS、网优四类。每题都有简明答案，重点题附追问，并链接到详细讲解。</p>
      <p class="meta">题目为本站原创整理，不是任何企业的真题。</p>
    </section>
    ${tabs(w, "", esc)}
    ${cards}`;
}

function breadcrumb(h, name, url) {
  const list = [["首页", `${h.SITE}/`], ["面试题", `${h.SITE}/interview.html`], ...(name ? [[name, url]] : [])];
  return { "@type": "BreadcrumbList", itemListElement: list.map(([n, item], i) => ({ "@type": "ListItem", position: i + 1, name: n, item })) };
}

function page(h, { file, title, desc, body, graph }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
${h.headTags("", { title, desc, canonical: `${h.SITE}/${file}`, versioned: true })}
  ${h.jsonLd({ "@context": "https://schema.org", "@graph": graph })}
</head>
<body>
  ${h.header("")}

  <main class="wrap guide">
    ${body}
  </main>

  <footer class="site-footer wrap"><span>规范内容以 3GPP 官方文本为准</span>${h.ICP}</footer>

  ${["track", "interview", "site-search", "mirror-notice"].map((s) => `<script src="assets/${s}.js?v=${h.assetVer(`assets/${s}.js`)}"></script>`).join("\n  ")}
</body>
</html>
`;
}

function buildInterview(w, h) {
  const hub = page(h, {
    file: "interview.html",
    title: `通信工程师面试题 ${total(w)} 道（附答案）：5G、LTE、VoLTE、网优 · ${h.BRAND}`,
    desc: `通信工程师面试题 ${total(w)} 道，分 5G、4G LTE、VoLTE / IMS、网优四类，每题附简明答案和详细讲解链接，重点题附追问。`,
    body: hubBody(w),
    graph: [{
      "@type": "CollectionPage", name: "通信工程师面试题", url: `${h.SITE}/interview.html`, inLanguage: "zh-CN", publisher: h.PUBLISHER,
      hasPart: SETS.map((id) => ({ "@type": "WebPage", name: w.INTERVIEW[id].title, url: `${h.SITE}/${interviewFile(id)}` }))
    }, breadcrumb(h)]
  });
  return [{ file: "interview.html", content: hub }, ...SETS.map((id) => {
    const set = w.INTERVIEW[id];
    const items = itemsOf(set);
    const file = interviewFile(id);
    const url = `${h.SITE}/${file}`;
    return { file, content: page(h, {
      file,
      title: `${set.title} ${items.length} 道（附答案和追问） · ${h.BRAND}`,
      desc: h.clip(`${set.title} ${items.length} 道，${set.desc}，附答案。例如：${items.slice(0, 3).map((q) => q.q).join("")}`, 150),
      body: setBody(w, id),
      graph: [{
        "@type": "FAQPage", "@id": `${url}#faq`, name: set.title, url, inLanguage: "zh-CN", publisher: h.PUBLISHER,
        mainEntity: items.map((q) => ({ "@type": "Question", name: h.plain(q.q), url: `${url}#${q.id}`, acceptedAnswer: { "@type": "Answer", text: q.a.map(h.plain).join("\n") } }))
      }, breadcrumb(h, set.title, url)]
    }) };
  })];
}

module.exports = { SETS, interviewFile, itemsOf, total, questionsForModule, buildInterview };
