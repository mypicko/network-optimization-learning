#!/usr/bin/env node
// 链接巡检：检查站内所有外部链接是否还能打开，B 站视频用公开接口确认稿件还在、分集号没越界
// 用法：node tools/check-links.cjs                 全部检查，结果写到 tools/out/links-latest.json
//       node tools/check-links.cjs --skip-bili     跳过 B 站视频（只查其他网站，约 1 分钟）
//       node tools/check-links.cjs --limit 20      每类只查前 20 条（调试用）
// 说明：B 站请求间隔 1.5–3 秒，全部查完约 10–15 分钟；只读公开接口，不用登录 Cookie
//       被限流或网络超时的链接记为"未能确认"，不算失效，下次再查
// 链接来源：学习路线里的规范编号（3GPP 归档目录）、模块自带资源、data/resources/*.js、各页面和 assets/*.js 里写死的网址
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(__dirname, "out", "links-latest.json");
const TOPICS = ["5g", "lte", "ims"];
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const TIMEOUT_MS = 15000;
const BILI_DELAY = [1500, 3000];
const CONCURRENCY = 4;
// 不检查的网址：命名空间（XML 的 w3.org、结构化数据的 schema.org）、本站自身、统计脚本、ICP 备案查询（固定网址，且会拦截脚本访问）、代码里的网址模板
const SKIP = [/^https?:\/\/www\.w3\.org\//, /^https?:\/\/schema\.org(\/|$)/, /^https:\/\/learn\.promptso\.top/, /^https:\/\/stats\.promptso\.top/, /^https:\/\/beian\.miit\.gov\.cn/, /\$\{/];

// ---------- 收集链接（纯逻辑） ----------

// 与 assets/app.js 的 specUrl 保持一致
function specUrl(id) {
  const m = /^T[SR]\s+(\d{2})\.(\d{3}(?:-\d+)?)$/.exec(String(id).trim());
  return m ? `https://www.3gpp.org/ftp/Specs/archive/${m[1]}_series/${m[1]}.${m[2]}/` : null;
}

function loadData() {
  const prev = global.window;
  global.window = {};
  for (const t of TOPICS) {
    for (const f of [`data/pathways/${t}.js`, `data/resources/${t}.js`, `data/resources/${t}-community.js`]) {
      const p = path.join(ROOT, f);
      if (fs.existsSync(p)) { delete require.cache[require.resolve(p)]; require(p); }
    }
  }
  const w = global.window;
  global.window = prev;
  return w;
}

// 返回 [{ url, where: [位置说明…] }]，同一网址只出现一次
function collectLinks(w, extraFiles = []) {
  const map = new Map();
  const add = (url, where) => {
    if (!/^https?:\/\//.test(url || "") || SKIP.some((re) => re.test(url))) return;
    const e = map.get(url) || { url, where: [] };
    if (e.where.length < 3 && !e.where.includes(where)) e.where.push(where);
    map.set(url, e);
  };
  for (const t of TOPICS) {
    const p = (w.PATHWAYS || {})[t];
    const names = {};
    for (const s of (p && p.stages) || []) {
      for (const m of s.modules) {
        names[m.id] = m.title;
        for (const sp of m.specs || []) add(specUrl(sp.id), `${t} · ${m.title} · 规范 ${sp.id}`);
        for (const r of m.resources || []) add(r.url, `${t} · ${m.title} · ${r.title}`);
      }
    }
    for (const src of [w.RESOURCES, w.RESOURCES_COMMUNITY]) {
      for (const [mid, list] of Object.entries((src || {})[t] || {})) {
        for (const r of list || []) add(r.url, `${t} · ${names[mid] || mid} · ${r.title}`);
      }
    }
  }
  for (const f of extraFiles) {
    const text = fs.readFileSync(path.join(ROOT, f), "utf8");
    for (const u of text.match(/https?:\/\/[^\s"'`<>()\\]+/g) || []) add(u.replace(/[.,;]+$/, ""), f);
  }
  return [...map.values()];
}

function siteFiles() {
  const html = fs.readdirSync(ROOT).filter((f) => f.endsWith(".html"));
  const js = fs.readdirSync(path.join(ROOT, "assets")).filter((f) => f.endsWith(".js")).map((f) => `assets/${f}`);
  return [...html, ...js];
}

// B 站视频链接 → { bvid, p }；不是视频链接返回 null
function biliOf(url) {
  const m = /^https?:\/\/(?:www\.|m\.)?bilibili\.com\/video\/(BV[0-9A-Za-z]{10})/.exec(url);
  if (!m) return null;
  const p = Number(new URL(url).searchParams.get("p")) || 1;
  return { bvid: m[1], p };
}

// 判断 B 站详情接口的返回：ok 正常 / broken 失效 / unknown 未能确认
const BILI_GONE = { "-404": "稿件不存在或已删除", 62002: "稿件不可见", 62004: "稿件审核中", 62012: "仅 UP 主自己可见" };
function judgeBili(json, p = 1) {
  if (!json || typeof json.code !== "number") return { status: "unknown", reason: "接口返回无法解析（可能被限流）" };
  if (json.code === 0) {
    const pages = ((json.data || {}).pages || []).length || 1;
    return p > pages ? { status: "broken", reason: `分集号 p=${p} 超出范围（共 ${pages} 集）` } : { status: "ok" };
  }
  if (BILI_GONE[json.code]) return { status: "broken", reason: BILI_GONE[json.code] };
  return { status: "unknown", reason: `接口返回 code=${json.code}（${json.message || "未知"}）` };
}

// 判断普通网页的 HTTP 状态
function judgeHttp(code) {
  if (code >= 200 && code < 400) return { status: "ok" };
  if ([401, 403, 429].includes(code)) return { status: "unknown", reason: `HTTP ${code}（网站可能拒绝脚本访问，请用浏览器确认）` };
  return { status: "broken", reason: `HTTP ${code}` };
}

// ---------- 联网检查 ----------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errText = (e) => (e && e.name === "TimeoutError" ? "超时" : (e && e.cause && e.cause.code) || (e && e.message) || String(e));

async function checkHttp(url) {
  const req = (method) => fetch(url, { method, redirect: "follow", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let r = await req("HEAD");
      // 有些网站不支持 HEAD，再用 GET 试一次
      if (r.status === 405 || r.status === 403 || r.status === 404 || r.status >= 500) r = await req("GET");
      return judgeHttp(r.status);
    } catch (e) {
      lastErr = e;
      await sleep(2000);
    }
  }
  const t = errText(lastErr);
  return ["ENOTFOUND", "ECONNREFUSED"].includes(t) ? { status: "broken", reason: `无法访问（${t}）` } : { status: "unknown", reason: `网络错误（${t}）` };
}

async function biliCookie() {
  const r = await fetch("https://www.bilibili.com/", { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  return r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
}

async function checkBili({ bvid, p }, cookie) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(`https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`, {
        headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/", Cookie: cookie }, signal: AbortSignal.timeout(TIMEOUT_MS)
      });
      let json = null;
      try { json = JSON.parse(await r.text()); } catch (_) { /* 被限流时返回 HTML */ }
      const v = judgeBili(json, p);
      if (v.status !== "unknown" || attempt === 1) return v;
    } catch (e) {
      if (attempt === 1) return { status: "unknown", reason: `网络错误（${errText(e)}）` };
    }
    await sleep(60000);   // 疑似限流：等一分钟再试一次
  }
  return { status: "unknown", reason: "未能确认" };
}

async function runPool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; await fn(items[k], k); }
  }));
}

async function main(argv) {
  const skipBili = argv.includes("--skip-bili");
  const li = argv.indexOf("--limit");
  const limit = li >= 0 ? Number(argv[li + 1]) || Infinity : Infinity;
  const links = collectLinks(loadData(), siteFiles());
  const bili = links.filter((l) => biliOf(l.url)).slice(0, limit);
  const other = links.filter((l) => !biliOf(l.url)).slice(0, limit);
  const results = [];
  const started = Date.now();

  const biliTotal = links.filter((l) => biliOf(l.url)).length;
  console.log(`共 ${links.length} 个外部链接：B 站视频 ${biliTotal} 个，其他网站 ${links.length - biliTotal} 个`);
  await runPool(other, CONCURRENCY, async (l) => results.push({ ...l, kind: "web", ...(await checkHttp(l.url)) }));
  console.log(`其他网站已查完（${other.length} 个）`);

  if (!skipBili && bili.length) {
    let cookie = "";
    try { cookie = await biliCookie(); } catch (e) { console.error(`获取 B 站匿名 Cookie 失败：${errText(e)}，继续尝试`); }
    for (let k = 0; k < bili.length; k++) {
      results.push({ ...bili[k], kind: "bili", ...(await checkBili(biliOf(bili[k].url), cookie)) });
      if ((k + 1) % 50 === 0) console.log(`B 站视频已查 ${k + 1}/${bili.length}`);
      await sleep(BILI_DELAY[0] + Math.random() * (BILI_DELAY[1] - BILI_DELAY[0]));
    }
  }

  const pick = (s) => results.filter((r) => r.status === s).map(({ url, where, kind, reason }) => ({ url, where, kind, reason }));
  const report = {
    checked_at: new Date().toISOString(),
    minutes: Math.round((Date.now() - started) / 6000) / 10,
    skipped_bili: skipBili,
    total: results.length,
    ok: results.filter((r) => r.status === "ok").length,
    broken: pick("broken"),
    unknown: pick("unknown")
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(`检查完成：${report.total} 个，正常 ${report.ok}，失效 ${report.broken.length}，未能确认 ${report.unknown.length}（用时 ${report.minutes} 分钟）`);
  for (const b of report.broken) console.log(`  失效：${b.url}  ${b.reason}  ← ${b.where.join("；")}`);
  for (const u of report.unknown) console.log(`  未能确认：${u.url}  ${u.reason}`);
  console.log(`结果已写入：${OUT}`);
}

module.exports = { specUrl, collectLinks, loadData, biliOf, judgeBili, judgeHttp };
if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error(`巡检出错：${e.message}`); process.exit(1); });
