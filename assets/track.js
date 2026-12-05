// 访问统计的自定义事件（自建 Umami，stats.promptso.top）
// - Track(名称, 数据)：统计脚本是 defer 加载的，没就绪时先排队，就绪后补发；被拦截或本地预览时静默忽略
// - 大部分事件在这里用事件委托统一采集，页面脚本不用改；需要页面内部数据的（交卷成绩等）由页面直接调用 window.Track
// - 只记录学习行为（主题、模块、课程、题量、得分、工具名），不记录笔记内容等个人信息
(function () {
  const queue = [];
  const MAX_QUEUE = 30;
  let tries = 0;

  const topic = () => new URLSearchParams(location.search).get("t") || "5g";
  const page = () => (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";

  function send(name, data) {
    try {
      window.umami.track(name, data);
    } catch (e) {
      /* 统计失败不影响学习功能 */
    }
  }

  function flush() {
    if (window.umami && typeof window.umami.track === "function") {
      queue.splice(0).forEach(([n, d]) => send(n, d));
      return;
    }
    if (queue.length && ++tries < 20) setTimeout(flush, 500);
  }

  function Track(name, data) {
    const payload = { page: page(), ...(data || {}) };
    if (window.umami && typeof window.umami.track === "function") { send(name, payload); return; }
    if (queue.length < MAX_QUEUE) queue.push([name, payload]);
    if (queue.length === 1) { tries = 0; setTimeout(flush, 500); }
  }
  window.Track = Track;

  const once = new Set();
  const trackOnce = (key, name, data) => { if (!once.has(key)) { once.add(key); Track(name, data); } };

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t || !t.closest) return;

    // 外部链接：B 站视频单独计数，其余按域名
    const a = t.closest("a[href^='http']");
    if (a && a.host !== location.host) {
      const mod = a.closest("[id]");
      const host = a.host.replace(/^www\./, "");
      if (/bilibili\.com|b23\.tv/.test(host)) Track("看视频", { topic: topic(), module: mod ? mod.id : "" });
      else Track("打开外链", { host });
      return;
    }
    // 快速入门：完成本课
    const fin = t.closest("[data-finish]");
    if (fin) { Track("快速入门-完成本课", { topic: topic(), lesson: fin.dataset.finish }); return; }
    // 模拟考试：开始
    if (t.closest("#ex-start")) { Track("开始考试", { topic: topic() }); return; }
    // 案例：作答
    const opt = t.closest(".case-opt");
    if (opt && !opt.disabled) {
      const c = opt.closest("[data-case]");
      Track("案例作答", { topic: topic(), case: c ? c.dataset.case : "" });
      return;
    }
    if (t.closest(".theme-toggle")) { Track("切换深浅色"); return; }
    if (t.closest("#nb-export")) { Track("导出备份"); return; }
  }, true);

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (!t || !t.matches) return;
    // 学习路径：勾选模块完成（只记勾上）
    if (t.matches("input[data-mid]") && t.checked) Track("模块完成", { topic: topic(), module: t.dataset.mid });
    // 快速入门：勾选课程完成
    else if (t.matches("input[data-lid]") && t.checked) Track("快速入门-完成本课", { topic: topic(), lesson: t.dataset.lid });
    else if (t.matches("#nb-import")) Track("导入备份");
  }, true);

  // 计算工具：每个工具每次打开页面只记第一次使用
  document.addEventListener("input", (e) => {
    const card = e.target && e.target.closest && e.target.closest(".calc-card");
    if (!card) return;
    const h = card.querySelector("h2");
    trackOnce(`calc:${card.id || (h && h.textContent)}`, "使用计算工具", { tool: h ? h.textContent.trim().slice(0, 40) : card.id });
  }, true);
})();
