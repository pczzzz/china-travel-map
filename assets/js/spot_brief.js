/* ============================================================
   HZSB · 景点现场点位/拍摄建议 渲染助手
   数据层 brief_<prov>.js 由 tools/build_spot_brief.py 生成（勿手改）：
   - field 现场点位：优先故事卡 site，否则简介关键词机位，再否则分类建议
   - shoot 拍摄建议：优先故事卡 shoot，否则分类建议＋光线线索
   页面：city / province 卡片内嵌；任务单导出共用 lines()
   ============================================================ */
window.HZSB = (function () {
  "use strict";
  var esc = (window.HZ && HZ.esc) || function (s) { return String(s == null ? "" : s); };
  var cache = {}, ver = -1;
  function registry() { return window.SPOT_BRIEF || {}; }
  function index() {
    var R = registry(), n = 0, k;
    for (k in R) n += Object.keys(R[k]).length;
    if (n !== ver) {
      ver = n; cache = {};
      for (k in R) {
        var P = R[k];
        for (var nm in P) cache[nm] = P[nm];
      }
    }
    return cache;
  }
  function get(name) { return index()[name] || null; }
  function norm(a) { return Array.isArray(a) ? a : (a ? String(a).split(/\s*·\s*|；|;/) : []); }
  function list(arr) {
    arr = norm(arr);
    return arr.filter(function (x) { return x; }).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
  }
  /* 卡片内嵌块：只给现场点位/拍摄建议；看点简介由卡片上方简介承担，不重复 */
  function block(name, cat) {
    var e = get(name);
    if (!e) return "";
    var h = '<div class="sbbox"><div class="sb-t">现场点位 · 拍摄建议</div>';
    h += '<div class="sb-g">' +
      '<div><div class="sb-k">现场点位</div><ul>' + list(e.field) + "</ul></div>" +
      '<div><div class="sb-k">拍摄建议</div><ul>' + list(e.shoot) + "</ul></div>" +
      "</div></div>";
    return h;
  }
  /* 任务单导出 Markdown 行 */
  function lines(name, cat) {
    var e = get(name), out = [];
    if (!e) return out;
    out.push("- 现场点位：" + norm(e.field).join("；"));
    out.push("- 拍摄建议：" + norm(e.shoot).join("；"));
    return out;
  }
  var css = "" +
    ".sbbox{margin-top:8px;border:1px dashed #cfd8cd;border-radius:10px;background:#f6f8f4;padding:9px 12px}" +
    ".sb-t{font-size:12.5px;font-weight:800;color:#3f6b4f;letter-spacing:.03em}" +
    ".sb-k{font-size:11.5px;font-weight:800;color:#d9772b;margin:6px 0 2px}" +
    ".sbbox ul{margin:2px 0 0 16px;font-size:12.5px;line-height:1.75;color:#4a5560}" +
    ".sb-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    "@media(max-width:700px){.sb-g{grid-template-columns:1fr}}";
  var sc = document.createElement("style"); sc.textContent = css; document.head.appendChild(sc);
  return { get: get, block: block, lines: lines };
})();