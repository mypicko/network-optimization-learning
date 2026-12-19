// 面试题页：展开 / 收起全部答案；从搜索结果或总页带着 #题号 进来时自动展开那一题
// 没有 JS 时页面照常可用（题目是原生 <details>）
(function () {
  const items = [...document.querySelectorAll("details.iv-item")];
  if (!items.length) return;

  function openFromHash() {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    const el = id && document.getElementById(id);
    if (!el || !el.matches("details.iv-item")) return;
    el.open = true;
    el.scrollIntoView({ block: "start", behavior: "instant" });
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  const btn = document.getElementById("iv-toggle");
  const allOpen = () => items.every((d) => d.open);
  const label = () => { btn.textContent = allOpen() ? "收起全部答案" : "展开全部答案"; };
  btn.hidden = false;
  btn.addEventListener("click", () => {
    const open = !allOpen();
    items.forEach((d) => { d.open = open; });
    if (open && window.Track) window.Track("面试题-展开全部");
  });
  items.forEach((d) => d.addEventListener("toggle", label));
  label();
})();
