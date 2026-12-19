#!/usr/bin/env node
// 百度普通收录 · API 推送：每天把一批网址主动推给百度，缩短百度发现新页面的时间（不保证收录）
// 用法：BAIDU_PUSH_TOKEN=... node tools/baidu-push.cjs      推送今天这一批（由 .github/workflows/baidu-push.yml 每天调用）
//       node tools/baidu-push.cjs --dry-run                  只列出今天会推哪些网址，不联网、不需要令牌
// 环境变量：BAIDU_PUSH_TOKEN  推送令牌（百度后台「普通收录 → API提交」示例里 token= 后面那串），是密钥，只放 GitHub Secrets
//           BAIDU_PUSH_LIMIT  每天推几条，默认 10（新站的常见额度；API 提交和手动提交共用额度）
// 选网址：从 sitemap.xml 读出全部网址，按「首页 → 学习路线目录、面试题 → 术语表 → 各模块页 → 其他」排序，
//         每天从上次的位置往后取一批，推完一轮再从头开始；位置按日期算，不需要记录推送进度。重复推送不影响收录。
// 安全：令牌只拼进请求地址，不打印；请求失败时也不输出含令牌的地址。
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SITE = "https://learn.promptso.top";
// 与百度后台「API提交」给的调用地址一致：site 带协议、不做 URL 编码
const ENDPOINT = "http://data.zz.baidu.com/urls";
const TIMEOUT_MS = 20000;

// ---------- 选网址（纯逻辑） ----------

function sitemapUrls(xml) {
  return [...String(xml).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

// 推送顺序：价值高、最需要被发现的页面在前
function rank(url) {
  const p = url.slice(SITE.length);
  if (p === "/" || p === "") return 0;
  if (/^\/(guide|interview)(-[a-z0-9]+)?\.html$/.test(p)) return 1;
  if (p === "/glossary.html") return 2;
  if (/^\/(5g|lte|ims)\/[^/]+\.html$/.test(p)) return 3;
  return 4;
}

function ordered(urls) {
  return urls
    .filter((u) => u.startsWith(SITE))
    .map((u, i) => ({ u, i, r: rank(u) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.u);
}

// 第 day 天（从开始推送那天算起，北京时间）该推的一批，到末尾就绕回开头
function pickForDay(urls, day, limit) {
  if (!urls.length || limit <= 0) return [];
  const n = Math.min(limit, urls.length);
  const start = (day * n) % urls.length;
  return Array.from({ length: n }, (_, k) => urls[(start + k) % urls.length]);
}

const beijingDay = (now = Date.now()) => Math.floor((now + 8 * 3600000) / 86400000);
// 轮换从开始推送的那天算起，第一天先推首页和学习路线目录
const START_DAY = beijingDay(Date.UTC(2026, 11, 11, 0, 0));
const cycleDay = (now = Date.now()) => Math.max(0, beijingDay(now) - START_DAY);

// 解读百度接口的返回：{ success, remain } 正常；over quota 表示今天额度已用完，不算失败
function judge(body) {
  if (body && body.message === "over quota") return { ok: true, success: 0, remain: 0, note: "今天的额度已经用完" };
  if (body && typeof body.success === "number") {
    const bad = [...(body.not_same_site || []), ...(body.not_valid || [])];
    return { ok: true, success: body.success, remain: body.remain ?? 0, note: bad.length ? `有 ${bad.length} 条被百度判为不属于本站或无效` : "" };
  }
  return { ok: false, error: `接口返回错误 ${(body && body.error) || "?"}：${(body && body.message) || "无说明"}` };
}

// ---------- 联网推送 ----------

async function push(token, urls) {
  if (!/^[A-Za-z0-9]{1,64}$/.test(token)) throw new Error("BAIDU_PUSH_TOKEN 格式不对（应只含字母和数字）");
  let body;
  try {
    const r = await fetch(`${ENDPOINT}?site=${SITE}&token=${token}`, {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: urls.join("\n"),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    body = await r.json();
  } catch (e) {
    // 不带出原始错误：里面可能有含令牌的请求地址
    throw new Error(`请求失败（${(e && e.name) || "未知错误"}）`);
  }
  return judge(body);
}

async function main(argv, env = process.env) {
  const limit = Number(env.BAIDU_PUSH_LIMIT) || 10;
  const all = ordered(sitemapUrls(fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8")));
  const day = cycleDay();
  const batch = pickForDay(all, day, limit);
  console.log(`sitemap 共 ${all.length} 个网址，今天推第 ${(day * batch.length) % all.length + 1} 条起的 ${batch.length} 条：`);
  batch.forEach((u) => console.log(`  ${u}`));
  if (argv.includes("--dry-run")) return;
  const token = (env.BAIDU_PUSH_TOKEN || "").trim();
  if (!token) {
    console.log("没有设置 BAIDU_PUSH_TOKEN，跳过推送");
    return;
  }
  const v = await push(token, batch);
  if (!v.ok) throw new Error(v.error);
  console.log(`百度推送：提交 ${batch.length} 条，成功 ${v.success} 条，今日剩余额度 ${v.remain}${v.note ? `（${v.note}）` : ""}`);
}

module.exports = { sitemapUrls, ordered, pickForDay, beijingDay, cycleDay, judge, SITE };
if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error(`百度推送失败：${e.message}`); process.exit(1); });
