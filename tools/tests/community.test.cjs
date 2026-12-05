// 社区精选视频数据：模块 id 存在、链接合法、同一模块内不重复
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
global.window = {};
["5g", "lte", "ims"].forEach((t) => {
  require(path.join(ROOT, `data/pathways/${t}.js`));
  require(path.join(ROOT, `data/resources/${t}-community.js`));
});

for (const t of ["5g", "lte", "ims"]) {
  test(`${t} 社区视频：模块存在、字段齐全、链接合法且不重复`, () => {
    const ids = new Set(window.PATHWAYS[t].stages.flatMap((s) => s.modules.map((m) => m.id)));
    const res = window.RESOURCES_COMMUNITY[t];
    for (const [mid, list] of Object.entries(res)) {
      assert.ok(ids.has(mid), `${t}/${mid} 模块不存在`);
      assert.ok(list.length >= 1 && list.length <= 5, `${t}/${mid} 数量 ${list.length}`);
      const urls = list.map((r) => r.url);
      assert.strictEqual(new Set(urls).size, urls.length, `${t}/${mid} 链接重复`);
      list.forEach((r) => {
        assert.ok(r.type === "video" && r.title && r.meta && r.note, `${t}/${mid} 字段不全`);
        assert.match(r.url, /^https:\/\/www\.bilibili\.com\/video\/BV[0-9A-Za-z]{10}(\?p=\d+)?$/, r.url);
      });
    }
  });
}
