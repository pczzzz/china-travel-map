/* ============================================================
   story.js — 故事卡 / 拍摄清单 / 准备与足迹（P0 内容层）
   设计原则：
   - 内容与执行解耦：故事卡是内容资产；衍生（文章/音频/视频/图文/相册/其他）
     全部可选、可零件；不绑定任何平台，url 可为任意链接或留空只记标题
   - 个人进度（勾选/衍生/素材编号/到访日期）只存 localStorage，不进公开数据文件
   - 拍摄清单为建议任务，全部可勾选可不勾选，不构成发布义务
   依赖：core.js(HZ) + story_<prov>.js(STORY_DATA)；页面：city / province / prep
   ============================================================ */
(function () {
  "use strict";
  var esc = HZ.esc, on = HZ.on, el = HZ.el;
  var SD = window.STORY_DATA || {};
  var PKEY = "huanzhongguo.v2.prod";
  var st; try { st = JSON.parse(localStorage.getItem(PKEY) || "{}"); } catch (e) { st = {}; }
  st.cards = st.cards || {}; st.nodes = st.nodes || {};
  function save() { try { localStorage.setItem(PKEY, JSON.stringify(st)); } catch (e) { } }
  function nodeSt(key, create) {
    if (!st.nodes[key] && create) st.nodes[key] = { check: {}, works: [], media: [], visit: "" };
    return st.nodes[key] || { check: {}, works: [], media: [], visit: "" };
  }
  function cardSt(id, create) {
    if (!st.cards[id] && create) st.cards[id] = { works: [], media: [] };
    return st.cards[id] || { works: [], media: [] };
  }
  var KINDS = ["文章", "音频", "视频", "图文", "相册", "其他"];
  var CATLABEL = {
    scenery: "地标与风景：日景＋夜景＋细节特写",
    mountain: "山岳：路线与强度记录（可选）",
    culture: "人文：古迹／民俗／非遗",
    food: "美食：制作过程＋成品＋店主访谈（先征得同意）",
    landmark: "地标：多角度＋周边街巷",
    museum: "博物馆：镇馆之宝＋说明牌（先问拍摄规定）"
  };
  function checklistItems(cats) {
    var items = [];
    ["landmark", "scenery", "museum", "culture", "food", "mountain"].forEach(function (c) {
      if (cats.indexOf(c) >= 0) items.push({ k: "cat-" + c, t: CATLABEL[c] });
    });
    items.push({ k: "street", t: "街巷与人：早市／夜市／老手艺（先征得同意）" });
    items.push({ k: "oral", t: "现场讲述 2 段（可选：对镜头或录音）" });
    items.push({ k: "empty", t: "通用空镜 10 条（天空／河流／城墙／路牌）" });
    return items;
  }
  function uniq(a) { var o = {}; a.forEach(function (x) { o[x] = 1; }); return Object.keys(o); }
  function arr(v, sep) { return Array.isArray(v) ? v : String(v || "").split(sep || "；").filter(function (x) { return x.trim(); }); }
  function safeUrl(u) { u = String(u || "").trim(); return /^https?:\/\//i.test(u) ? u : ""; } /* 仅 http/https，防 javascript: 伪协议 */
  var storyOpen = HZ.param("stories") === "open";
  function provIdByName(name) {
    var p = (window.PROV_INDEX || []).filter(function (x) { return x.name === name; })[0];
    return p ? p.id : null;
  }
  function provName(pid) {
    var p = (window.PROV_INDEX || []).filter(function (x) { return x.id === pid; })[0];
    return p ? p.name : pid;
  }
  function allCards() {
    var out = []; Object.keys(SD).forEach(function (p) { (SD[p].cards || []).forEach(function (c) { out.push(c); }); });
    return out;
  }
  function cardsForCity(pid, cityIdOrName) {
    return ((SD[pid] || {}).cards || []).filter(function (c) {
      return c.city === cityIdOrName || c.cityName === cityIdOrName;
    });
  }
  function cityCats(pid, cityId) {
    var P = window.PROV_DATA && window.PROV_DATA[pid];
    if (!P) return [];
    return uniq((P.spots || []).filter(function (s) { return s.city === cityId; }).map(function (s) { return s.cat; }));
  }
  function ringNodeFor(pid, cityName) {
    return HZ.D.nodes.filter(function (n) { return n.prov === provName(pid) && n.name === cityName; })[0] || null;
  }
  function fmtDate(t) { return t ? new Date(t).toLocaleDateString("zh-CN") : ""; }

  /* ---------- 片段渲染 ---------- */
  function worksBlock(key, title) {
    var s = key.indexOf("c:") === 0 ? cardSt(key.slice(2)) : nodeSt(key);
    var list = (s.works || []).map(function (w, i) {
      return '<div class="hzs-wrow"><span class="badge">' + esc(w.kind) + "</span><b>" + esc(w.title) + "</b>" +
        (safeUrl(w.url) ? '<a href="' + esc(safeUrl(w.url)) + '" target="_blank" rel="noopener">链接</a>' : (w.url ? '<span class="d">' + esc(w.url) + "</span>" : "")) +
        (w.date ? '<span class="d">' + esc(w.date) + "</span>" : "") +
        (w.note ? '<span class="d">' + esc(w.note) + "</span>" : "") +
        '<button class="hzs-x" data-act="work-del" data-key="' + esc(key) + '" data-i="' + i + '" title="删除">×</button></div>';
    }).join("");
    return '<div class="hzs-works"><div class="hzs-sub">' + esc(title || "衍生记录（可选，零件也成立）") + "</div>" + list +
      '<details class="hzs-form"><summary>＋ 记一件（文章／音频／视频／图文／相册／其他，均可不发布）</summary>' +
      '<div class="wform" data-key="' + esc(key) + '">' +
      '<select data-f="kind">' + KINDS.map(function (k) { return "<option>" + k + "</option>"; }).join("") + "</select>" +
      '<input data-f="title" placeholder="标题或一句话说明（必填）" />' +
      '<input data-f="url" placeholder="链接（可选，任意平台或留空）" />' +
      '<input data-f="note" placeholder="备注（可选）" />' +
      '<button class="btn btn-sm btn-line" data-act="work-add">添加</button>' +
      "</div></details></div>";
  }
  function mediaBlock(key) {
    var s = key.indexOf("c:") === 0 ? cardSt(key.slice(2)) : nodeSt(key);
    var chips = (s.media || []).map(function (m, i) {
      return '<span class="hzs-chip">' + esc(m) + '<button class="hzs-x" data-act="media-del" data-key="' + esc(key) + '" data-i="' + i + '">×</button></span>';
    }).join("");
    return '<div class="hzs-media"><div class="hzs-sub">素材编号（本地索引，仅存本机）</div><div class="hzs-chips">' + chips + "</div>" +
      '<div class="wform"><input data-f="media" placeholder="如 SC-CD-20261001-都江堰-01" />' +
      '<button class="btn btn-sm btn-line" data-act="media-add" data-key="' + esc(key) + '">挂钩</button></div></div>';
  }
  function cardBlock(c, withCity) {
    var key = "c:" + c.id;
    return '<div class="scard">' +
      '<div class="sc-h"><span class="badge k">' + esc(c.type) + "</span><b>" + esc(c.name) + "</b>" +
      '<span class="d">' + esc(c.era || "") + "</span>" + (withCity ? '<span class="d">' + esc(c.cityName) + "</span>" : "") +
      (c.legend ? '<span class="badge bd2">传说</span>' : "") + "</div>" +
      '<div class="sc-hook">' + esc(c.hook) + "</div>" +
      "<details" + (storyOpen ? " open" : "") + "><summary>故事 · 出处 · 现场 · 拍摄建议</summary>" +
      '<p class="sc-story">' + esc(c.story) + "</p>" +
      '<div class="sc-meta">' +
      '<div><div class="sc-mt">出处（可查证）</div><ol>' + arr(c.source).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></div>" +
      '<div><div class="sc-mt">现场点位</div><ul>' + arr(c.site, "·").map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></div>" +
      '<div><div class="sc-mt">拍摄建议（可选执行）</div><ul>' + arr(c.shoot, "·").map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></div>" +
      "</div></details>" + worksBlock(key) + mediaBlock(key) + "</div>";
  }
  function timelineChips(key, cards, node) {
    var s = nodeSt(key);
    var w = (s.works || []).length + cards.reduce(function (a, c) { return a + ((cardSt(c.id).works || []).length); }, 0);
    var m = (s.media || []).length + cards.reduce(function (a, c) { return a + ((cardSt(c.id).media || []).length); }, 0);
    var vd = s.visit || (node && HZ.isVisited(node.id) ? fmtDate(HZ.visitedIds()[node.id]) : "");
    return '<div class="hzs-tl">' +
      '<span class="hzs-tlc">备料 <b>' + cards.length + "</b> 卡</span>" +
      '<span class="hzs-tlc">衍生 <b>' + w + "</b> 件（可选）</span>" +
      '<span class="hzs-tlc">足迹 <b>' + (vd ? esc(vd) : "未去") + "</b></span>" +
      '<span class="hzs-tlc">素材 <b>' + m + "</b> 条</span></div>";
  }
  function checkBlock(key, items) {
    var s = nodeSt(key);
    var done = items.filter(function (it) { return s.check[it.k]; }).length;
    return '<div class="hzs-check"><div class="hzs-sub">拍摄清单（建议任务，可全不勾） <b>' + done + "/" + items.length + "</b></div>" +
      items.map(function (it) {
        return '<label class="hzs-ck"><input type="checkbox" data-act="check" data-key="' + esc(key) + '" data-k="' + esc(it.k) + '"' +
          (s.check[it.k] ? " checked" : "") + " /><span>" + esc(it.t) + "</span></label>";
      }).join("") + "</div>";
  }

  /* ---------- 城市页 ---------- */
  var curMount = null;
  function mountCity() {
    var n = HZ.nodesById[HZ.param("id")]; if (!n) return;
    var pid = provIdByName(n.prov);
    var cards = pid ? cardsForCity(pid, n.name) : [];
    var key = "n:" + n.id;
    var cats = uniq((HZ.poisByNode[n.id] || []).map(function (p) { return p.cat; }));
    var items = checklistItems(cats);
    var s = nodeSt(key);
    var html = '<section class="panel" style="margin-bottom:16px"><div class="panel-h"><h3>故事与准备</h3>' +
      '<span class="n">内容层 · 不绑定发布形式</span>' +
      '<button class="btn btn-sm btn-line" style="margin-left:auto" data-act="togglestories" type="button">' +
      (storyOpen ? "收起故事卡 ▴" : "展开 " + cards.length + " 张故事卡 ▾") + "</button></div><div class=\"panel-b\">" +
      timelineChips(key, cards, n) +
      (cards.length ? (storyOpen ? cards.map(function (c) { return cardBlock(c, false); }).join("") :
        '<div class="hzs-note">故事卡默认收起；点右上「展开」查看 ' + cards.length + ' 张卡的故事、出处、现场与拍摄建议。</div>') :
        '<div class="tipbox">该城故事卡待建：可在 story_' + (pid || "prov") + '.js 补充（内容可以先存在，不做任何衍生）。</div>') +
      checkBlock(key, items) +
      '<div class="hzs-visit"><span>到访日期（可选）</span><input type="date" data-act="visit" data-key="' + esc(key) + '" value="' + esc(s.visit || "") + '" /></div>' +
      worksBlock(key, "这座城的衍生记录（可选）") + mediaBlock(key) +
      '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn btn-sm btn-line" data-act="sheet" data-key="' + esc(key) + '">导出拍摄任务单（Markdown）</button>' +
      (pid && cards.length ? '<a class="btn btn-sm btn-line" href="province.html?id=' + pid + '&city=' + cards[0].city + '">在省路书看该城故事</a>' : "") +
      '<a class="btn btn-sm btn-line" href="prep.html">准备度总览</a></div>' +
      "</div></section>";
    var host = document.getElementById("hzsCity");
    if (!host) {
      host = el('<div id="hzsCity"></div>');
      var cm = document.getElementById("cmain");
      cm.insertBefore(host, cm.firstChild);
    }
    host.innerHTML = html;
    curMount = mountCity;
  }

  /* ---------- 省份页：故事内嵌在「省 → 市」选择之下 ----------
     大地点下找小地点：城市条选中某市时，故事面板跟随显示该市卡片；
     「全部」时显示有卡城市的索引 chips，点 chip 即选中该城。
     通过 MutationObserver 监听 cityIntro 重渲染（province.js 每次筛选都会重写它）。 */
  function mountProvince() {
    var pid = HZ.param("id"); var P = window.PROV_DATA && window.PROV_DATA[pid];
    if (!P) { curMount = null; return; }
    var host = document.getElementById("hzsCityStory");
    if (!host) {
      host = el('<div id="hzsCityStory"></div>');
      var sg = document.getElementById("spotGrid");
      sg.parentNode.insertBefore(host, sg);
    }
    function selCity() {
      var s = window.__pv && window.__pv.state ? window.__pv.state() : null;
      return s ? s.city : "";
    }
    function render() {
      var cid = selCity();
      var cards = ((SD[pid] || {}).cards || []);
      var html;
      if (!cid) {
        var by = {};
        cards.forEach(function (c) { (by[c.city] = by[c.city] || []).push(c); });
        var chips = (P.cities || []).filter(function (ct) { return by[ct.id]; }).map(function (ct) {
          return '<button class="hzs-citychip" data-act="pickcity" data-c="' + esc(ct.id) + '" type="button">' +
            esc(ct.name) + "<b>" + by[ct.id].length + "</b></button>";
        }).join("");
        html = '<div class="hzs-panel"><div class="hzs-sub">故事与看点 · 先选城再看卡（' + cards.length + " 卡 / " +
          Object.keys(by).length + ' 城）</div><div class="hzs-chips">' + chips + "</div>" +
          '<div class="hzs-note">点城市名进入该城故事，与上方城市条联动；只列有看点的城，无卡城市暂不列。另见 <a href="theme.html?id=mingren">寻名人踪迹</a> · <a href="prep.html">准备度总览</a></div></div>';
      } else {
        var cc = cards.filter(function (c) { return c.city === cid; });
        var cname = ((P.cities || []).filter(function (c) { return c.id === cid; })[0] || {}).name || cid;
        html = '<div class="hzs-panel"><div class="hzs-head"><div class="hzs-sub">' + esc(cname) + " · 故事与看点 <b>" + cc.length +
          '</b> 卡<span class="hzs-note">内容层：可只做内容，不做任何衍生</span></div>' +
          '<button class="btn btn-sm btn-line" data-act="togglestories" type="button">' +
          (storyOpen ? "收起故事卡 ▴" : "展开 " + cc.length + " 张故事卡 ▾") + "</button></div>" +
          (cc.length ? (storyOpen ? cc.map(function (c) { return cardBlock(c, false); }).join("") :
            '<div class="hzs-note">故事卡默认收起；点右上「展开」查看故事、出处、现场与拍摄建议。</div>') :
            '<div class="tipbox">该城故事卡待建（分批补充中）；先看上方景点与下方美食。</div>') + "</div>";
      }
      host.innerHTML = html;
    }
    render();
    var ci = document.getElementById("cityIntro");
    if (ci && !ci.__hzsObs) {
      ci.__hzsObs = new MutationObserver(function () { setTimeout(render, 0); });
      ci.__hzsObs.observe(ci, { childList: true, subtree: true, characterData: true });
    }
    var c0 = HZ.param("city");
    if (c0 && !/^[a-zA-Z0-9_-]+$/.test(c0)) c0 = ""; /* 防 selector 注入 */
    if (c0) {
      var pill = document.querySelector('#cityBar .citypill[data-c="' + c0 + '"]');
      if (pill) pill.click();
    }
    curMount = render;
  }

  /* ---------- 准备度总览 ---------- */
  function mountPrep() {
    var cards = allCards();
    var works = 0, media = 0, ckDone = 0, ckAll = 0;
    Object.keys(st.cards).forEach(function (k) { works += (st.cards[k].works || []).length; media += (st.cards[k].media || []).length; });
    Object.keys(st.nodes).forEach(function (k) {
      var s = st.nodes[k]; works += (s.works || []).length; media += (s.media || []).length;
      ckDone += Object.keys(s.check || {}).filter(function (x) { return s.check[x]; }).length;
    });
    var ringIds = HZ.D.nodes.filter(function (n) { return HZ.D.meta.ringIds.indexOf(n.route) >= 0; }).map(function (n) { return n.id; });
    var rows = [];
    Object.keys(SD).forEach(function (pid) {
      var P = window.PROV_DATA && window.PROV_DATA[pid];
      var cs = (SD[pid].cards || []);
      var cities = uniq(cs.map(function (c) { return c.city; }));
      cities.forEach(function (cid) {
        var cc = cs.filter(function (c) { return c.city === cid; });
        var cname = (cc[0] || {}).cityName || cid;
        var node = ringNodeFor(pid, cname);
        var key = node ? "n:" + node.id : pid + ":" + cid;
        var s = nodeSt(key);
        var cats = node ? uniq((HZ.poisByNode[node.id] || []).map(function (p) { return p.cat; })) : cityCats(pid, cid);
        var items = checklistItems(cats);
        var done = items.filter(function (it) { return s.check[it.k]; }).length;
        ckAll += items.length;
        var w = (s.works || []).length + cc.reduce(function (a, c) { return a + (cardSt(c.id).works || []).length; }, 0);
        var m = (s.media || []).length + cc.reduce(function (a, c) { return a + (cardSt(c.id).media || []).length; }, 0);
        var vd = s.visit || (node && HZ.isVisited(node.id) ? fmtDate(HZ.visitedIds()[node.id]) : "");
        rows.push("<tr><td>" + esc(provName(pid)) + "</td><td>" + esc(cname) + "</td><td>" + cc.length + "</td><td>" + done + "/" + items.length +
          "</td><td>" + w + "</td><td>" + m + "</td><td>" + (vd ? esc(vd) : "—") + "</td><td>" +
          '<a href="province.html?id=' + pid + '&city=' + cid + '">省路书·该城</a>' +
          (node ? ' · <a href="city.html?id=' + node.id + '">节点页</a>' : "") + "</td></tr>");
      });
    });
    var html = '<section class="page-head"><div class="wrap"><div class="eyebrow">PREP · 准备度总览</div>' +
      "<h1>库的厚度，<span style=\"color:var(--cta)\">不是发布义务</span></h1>" +
      '<p class="lead">故事卡是内容资产；衍生与发布全部可选。个人进度仅存本机浏览器，导出 JSON 自行备份，公开仓库不含个人数据。</p></div></section>' +
      '<section class="sec sec-tight"><div class="wrap">' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:18px">' +
      [["故事卡", cards.length + " 张"], ["覆盖城市", uniq(cards.map(function (c) { return c.prov + c.city; })).length + " 座"],
       ["衍生（可选）", works + " 件"], ["素材挂钩", media + " 条"], ["清单勾选", ckDone + "/" + ckAll],
       ["环线已去", HZ.visitedCount(ringIds) + "/" + ringIds.length]].map(function (x) {
        return '<div style="background:#fffdf8;border:1px solid #e3ddd0;border-radius:12px;padding:12px 16px;min-width:150px;flex:1"><div style="font-size:12px;color:#8a94a0;margin-bottom:6px">' + x[0] + '</div><div style="font-size:26px;font-weight:800;color:#14212b">' + x[1] + "</div></div>";
      }).join("") + "</div>" +
      '<div class="panel"><div class="panel-h"><h3>分省分城进度</h3><span class="n">仅列已建故事卡的省份</span></div><div class="panel-b tight">' +
      '<table class="hzs-table"><thead><tr><th>省</th><th>城市</th><th>卡</th><th>清单</th><th>衍生</th><th>素材</th><th>足迹</th><th>入口</th></tr></thead><tbody>' +
      rows.join("") + "</tbody></table></div></div>" +
      '<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn btn-sm btn-line" data-act="prod-export">导出个人进度 JSON</button>' +
      '<button class="btn btn-sm btn-line" data-act="prod-import">导入个人进度 JSON</button>' +
      '<input type="file" id="hzsImp" accept=".json" style="display:none" /></div>' +
      '<div class="tipbox" style="margin-top:14px">其余省份故事卡待建：复制 story_sichuan.js 结构新建 story_&lt;省&gt;.js 并在页面引入即可；校验跑 tools/build_story.py。</div>' +
      "</div></section>";
    var host = document.getElementById("hzsPrep");
    if (!host) { host = el('<div id="hzsPrep"></div>'); document.querySelector("main") ? document.querySelector("main").appendChild(host) : document.body.appendChild(host); }
    host.innerHTML = html;
    curMount = mountPrep;
  }

  /* ---------- 任务单导出 ---------- */
  function sheet(key) {
    var isNode = key.indexOf("n:") === 0;
    var n = isNode ? HZ.nodesById[key.slice(2)] : null;
    var pid, cname, cards, items;
    if (n) { pid = provIdByName(n.prov); cname = n.name; cards = cardsForCity(pid, cname); items = checklistItems(uniq((HZ.poisByNode[n.id] || []).map(function (p) { return p.cat; }))); }
    else { pid = key.split(":")[0]; var cid = key.split(":")[1]; cards = cardsForCity(pid, cid); cname = (cards[0] || {}).cityName || cid; items = checklistItems(cityCats(pid, cid)); }
    var s = nodeSt(key);
    var md = ["# " + cname + " · 拍摄任务单（建议，可全不执行）", "", "生成：" + new Date().toLocaleString("zh-CN"), "", "## 清单"];
    items.forEach(function (it) { md.push("- [" + (s.check[it.k] ? "x" : " ") + "] " + it.t); });
    md.push("", "## 故事卡");
    cards.forEach(function (c) {
      md.push("### " + c.name + "（" + c.type + "·" + (c.era || "") + "）", "- 钩子：" + c.hook, "- 现场：" + c.site, "- 出处：" + c.source);
      (c.shoot || []).forEach(function (x) { md.push("- 拍：" + x); });
      md.push("");
    });
    md.push("## 衍生记录"); (s.works || []).forEach(function (w) { md.push("- " + w.kind + "｜" + w.title + (w.url ? "｜" + w.url : "")); });
    md.push("", "## 素材编号"); (s.media || []).forEach(function (m) { md.push("- " + m); });
    var blob = new Blob([md.join("\n")], { type: "text/markdown" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = cname + "-拍摄任务单.md"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
  }

  /* ---------- 事件 ---------- */
  function refresh() { if (curMount) curMount(); }
  on(document, "[data-act]", "click", function (e, t) {
    var act = t.getAttribute("data-act"), key = t.getAttribute("data-key");
    if (act === "work-add") {
      var f = t.closest(".wform");
      var title = f.querySelector('[data-f="title"]').value.trim();
      if (!title) { HZ.toast("标题或一句话说明必填"); return; }
      var s = key.indexOf("c:") === 0 ? cardSt(key.slice(2), true) : nodeSt(key, true);
      s.works = s.works || [];
      s.works.push({
        kind: f.querySelector('[data-f="kind"]').value, title: title,
        url: safeUrl(f.querySelector('[data-f="url"]').value), note: f.querySelector('[data-f="note"]').value.trim(),
        date: new Date().toISOString().slice(0, 10)
      });
      save(); refresh(); HZ.toast("已记录（可不发布）");
    } else if (act === "work-del") {
      var s2 = key.indexOf("c:") === 0 ? cardSt(key.slice(2), true) : nodeSt(key, true);
      s2.works.splice(+t.getAttribute("data-i"), 1); save(); refresh();
    } else if (act === "media-add") {
      var inp = t.closest(".wform").querySelector('[data-f="media"]');
      var v = inp.value.trim(); if (!v) return;
      var s3 = key.indexOf("c:") === 0 ? cardSt(key.slice(2), true) : nodeSt(key, true);
      s3.media = s3.media || []; s3.media.push(v); save(); refresh();
    } else if (act === "media-del") {
      var s4 = key.indexOf("c:") === 0 ? cardSt(key.slice(2), true) : nodeSt(key, true);
      s4.media.splice(+t.getAttribute("data-i"), 1); save(); refresh();
    } else if (act === "togglestories") { storyOpen = !storyOpen; refresh(); }
    else if (act === "pickcity") {
      var pill = document.querySelector('#cityBar .citypill[data-c="' + t.getAttribute("data-c") + '"]');
      if (pill) pill.click();
    } else if (act === "sheet") { sheet(key); }
    else if (act === "prod-export") {
      var blob = new Blob([JSON.stringify(st, null, 2)], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "环中国-个人进度.json"; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    } else if (act === "prod-import") { document.getElementById("hzsImp").click(); }
  });
  on(document, "[data-act]", "change", function (e, t) {
    var act = t.getAttribute("data-act"), key = t.getAttribute("data-key");
    if (act === "check") { var s = nodeSt(key, true); s.check[t.getAttribute("data-k")] = t.checked; save(); refresh(); }
    else if (act === "visit") { var s2 = nodeSt(key, true); s2.visit = t.value; save(); refresh(); }
  });
  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "hzsImp") {
      var f = e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var o = JSON.parse(rd.result);
          Object.keys(o.cards || {}).forEach(function (k) { st.cards[k] = o.cards[k]; });
          Object.keys(o.nodes || {}).forEach(function (k) { st.nodes[k] = o.nodes[k]; });
          save(); refresh(); HZ.toast("个人进度已导入");
        } catch (err) { HZ.toast("导入失败：JSON 格式不对"); }
      };
      rd.readAsText(f);
    }
  });
  HZ.onVisited(function () { refresh(); });

  /* ---------- 样式 ---------- */
  var css = "" +
    ".hzs-tl{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}" +
    ".hzs-tlc{background:var(--bg2,#f4f1ea);border:1px solid #e3ddd0;border-radius:999px;padding:4px 12px;font-size:12.5px;color:var(--ink2,#4a5560)}" +
    ".hzs-tlc b{color:var(--cta,#d9772b)}" +
    ".scard{border:1px solid #e3ddd0;border-radius:12px;padding:12px 14px;margin-bottom:12px;background:#fffdf8}" +
    ".sc-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}" +
    ".sc-h .d{font-size:12px;color:var(--muted,#8a94a0)}" +
    ".sc-hook{font-size:15px;font-weight:700;margin:6px 0;color:var(--ink,#14212b)}" +
    ".scard details{margin-top:6px}" +
    ".scard summary{cursor:pointer;font-size:12.5px;color:var(--cta,#d9772b)}" +
    ".sc-story{font-size:13.5px;line-height:1.9;color:var(--ink2,#4a5560);margin:8px 0}" +
    ".sc-src{font-size:12px;color:var(--muted,#8a94a0);margin:2px 0}" +
    ".sc-shoot{font-size:12.5px;color:var(--ink2,#4a5560);margin:6px 0 0 18px}" +
    ".sc-meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:10px}" +
    ".sc-meta ol,.sc-meta ul{margin:4px 0 0 18px;font-size:12.5px;line-height:1.85;color:var(--ink2,#4a5560)}" +
    ".sc-mt{font-size:12px;font-weight:800;color:var(--cta,#d9772b);letter-spacing:.04em}" +
    ".hzs-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}" +
    "@media(max-width:900px){.sc-meta{grid-template-columns:1fr}}" +
    ".hzs-sub{font-size:12.5px;font-weight:700;color:var(--ink2,#4a5560);margin:10px 0 6px}" +
    ".hzs-wrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12.5px;margin:4px 0}" +
    ".hzs-wrow .d{color:var(--muted,#8a94a0)}" +
    ".hzs-x{border:none;background:none;color:#b3402f;cursor:pointer;font-size:14px;line-height:1}" +
    ".hzs-form summary{cursor:pointer;font-size:12.5px;color:var(--cta,#d9772b);margin:6px 0}" +
    ".wform{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}" +
    ".wform input,.wform select{border:1px solid #ddd6c8;border-radius:8px;padding:5px 8px;font-size:12.5px;background:#fff}" +
    ".wform input[data-f=title]{min-width:200px;flex:1}" +
    ".wform input[data-f=media]{min-width:240px;flex:1}" +
    ".hzs-chips{display:flex;gap:6px;flex-wrap:wrap}" +
    ".hzs-chip{background:var(--bg2,#f4f1ea);border-radius:999px;padding:3px 10px;font-size:12px}" +
    ".hzs-ck{display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:5px 0;color:var(--ink2,#4a5560)}" +
    ".hzs-ck input{margin-top:3px}" +
    ".hzs-visit{display:flex;gap:8px;align-items:center;font-size:12.5px;margin:10px 0;color:var(--ink2,#4a5560)}" +
    ".hzs-visit input{border:1px solid #ddd6c8;border-radius:8px;padding:4px 8px;font-size:12.5px}" +
    ".hzs-panel{border:1px solid #e3ddd0;border-radius:12px;background:#fffdf8;padding:12px 14px;margin:14px 0}" +
    ".hzs-citychip{border:1px solid #ddd6c8;background:#fff;border-radius:999px;padding:5px 12px;font-size:13px;cursor:pointer;margin:0 6px 6px 0}" +
    ".hzs-citychip b{color:var(--cta,#d9772b);margin-left:6px}" +
    ".hzs-note{font-size:12px;color:var(--muted,#8a94a0);margin-left:10px;font-weight:400}" +
    ".hzs-citygrp{margin-bottom:18px}" +
    ".hzs-citygrp h3{font-size:16px;margin:0 0 10px}" +
    ".hzs-citygrp h3 .n{font-size:12px;color:var(--muted,#8a94a0);margin-left:8px;font-weight:400}" +
    ".hzs-table{width:100%;border-collapse:collapse;font-size:13px}" +
    ".hzs-table th,.hzs-table td{border-bottom:1px solid #e8e2d5;padding:7px 8px;text-align:left}" +
    ".hzs-table th{color:var(--muted,#8a94a0);font-weight:600;font-size:12px}";
  var sc = document.createElement("style"); sc.textContent = css; document.head.appendChild(sc);

  /* ---------- 启动 ---------- */
  function waitProv(pid, fn, tries) {
    if (window.PROV_DATA && window.PROV_DATA[pid]) { fn(); return; }
    if (tries <= 0) return;
    setTimeout(function () { waitProv(pid, fn, tries - 1); }, 150);
  }
  function ensureProvs(pids, fn) {
    var left = pids.filter(function (p) { return !(window.PROV_DATA && window.PROV_DATA[p]); });
    if (!left.length) { fn(); return; }
    var done = 0;
    left.forEach(function (p) {
      var s = document.createElement("script");
      s.src = "assets/js/prov_" + p + ".js";
      s.onload = s.onerror = function () { if (++done === left.length) fn(); };
      document.head.appendChild(s);
    });
  }
  var page = (location.pathname.split("/").pop() || "index.html").split("?")[0];
  if (page === "city.html") mountCity();
  else if (page === "province.html") waitProv(HZ.param("id"), mountProvince, 40);
  else if (page === "prep.html") ensureProvs(Object.keys(SD), mountPrep);
  window.HZS = { state: st, save: save, allCards: allCards, refresh: refresh };
})();