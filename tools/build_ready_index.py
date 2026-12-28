# -*- coding: utf-8 -*-
"""准备度索引生成：python tools/build_ready_index.py
从故事卡派生「已备料城市」轻量索引 assets/js/ready_index.js（勿手改），
供 plan.js / recommend.js 使用：备料城市优先推荐、盲盒「只开已备料的城」。
- 直辖市/港澳：cityName 为城区名，match 追加省名别名（重庆/北京/上海/天津/香港/澳门）
- sites 汇总各卡现场点位名，供景点级命中（如「都江堰」）
"""
import io, json, re, os, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(BASE, "assets", "js")
ALIAS = {"beijing": "北京", "shanghai": "上海", "tianjin": "天津", "chongqing": "重庆",
         "hongkong": "香港", "macau": "澳门"}


def load_story_all():
    out = []
    for f in sorted(os.listdir(JS)):
        if not re.match(r"story_\w+\.js$", f):
            continue
        s = io.open(os.path.join(JS, f), encoding="utf-8").read()
        m = re.search(r"STORY_DATA\.(\w+)\s*=\s*", s)
        if not m:
            continue
        body = s[m.end():].rstrip()
        if body.endswith(";"):
            body = body[:-1]
        body = re.sub(r'([{,\[]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:', r'\1"\2":', body)
        pid, data = m.group(1), json.loads(body)
        for c in data.get("cards", []):
            c["_pid"] = pid
            out.append(c)
    return out


def prov_names():
    s = io.open(os.path.join(JS, "prov_index.js"), encoding="utf-8").read()
    m = re.search(r"PROV_INDEX\s*=\s*", s)
    arr, _ = json.JSONDecoder().raw_decode(s, m.end())
    return {p["id"]: p["name"] for p in arr}


def main():
    cards = load_story_all()
    pnames = prov_names()
    groups = {}
    for c in cards:
        key = (c["_pid"], c.get("city", ""))
        g = groups.setdefault(key, {"pid": c["_pid"], "prov": pnames.get(c["_pid"], c["_pid"]),
                                    "city": c.get("city", ""), "cityName": c.get("cityName", ""),
                                    "n": 0, "sites": []})
        g["n"] += 1
        site = c.get("site", "")
        parts = site if isinstance(site, list) else str(site).split("·")
        for p in parts:
            p = p.strip()
            if p and p not in g["sites"]:
                g["sites"].append(p)
    cities = []
    for g in groups.values():
        match = [g["cityName"]]
        if g["pid"] in ALIAS and ALIAS[g["pid"]] not in match:
            match.append(ALIAS[g["pid"]])
        g["match"] = match
        cities.append(g)
    cities.sort(key=lambda g: (-g["n"], g["prov"], g["cityName"]))
    data = {"total": len(cards), "cities": cities}
    lines = [
        "/* ============================================================",
        "   准备度索引 · 由 tools/build_ready_index.py 从故事卡派生（勿手改）",
        "   重跑：python tools/build_ready_index.py（故事卡变动后必须重跑）",
        "   ============================================================ */",
        "window.READY_INDEX = " + json.dumps(data, ensure_ascii=False) + ";",
        """window.HZREADY = (function () {
  "use strict";
  var R = window.READY_INDEX || { cities: [], total: 0 };
  var byName = {}, sites = {};
  R.cities.forEach(function (c) {
    (c.match || [c.cityName]).forEach(function (m) { if (m) byName[m] = c; });
    (c.sites || []).forEach(function (s) { if (s) sites[s] = c; });
  });
  function entryFor(name, prov) {
    name = String(name || "").trim(); if (!name) return null;
    var e = byName[name];
    if (e && (!prov || e.prov === prov)) return e;
    var s = sites[name];
    if (s && (!prov || s.prov === prov)) return s;
    var keys = Object.keys(byName);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.length >= 2 && name.indexOf(k) >= 0) {
        var c = byName[k];
        if (!prov || c.prov === prov) return c;
      }
    }
    return null;
  }
  function isPrepared(name, prov) { return !!entryFor(name, prov); }
  function cardsFor(name, prov) { var e = entryFor(name, prov); return e ? e.n : 0; }
  function top(n) { return R.cities.slice(0, n || 10); }
  return { cities: R.cities, total: R.total, isPrepared: isPrepared, cardsFor: cardsFor, entryFor: entryFor, top: top };
})();""",
    ]
    dst = os.path.join(JS, "ready_index.js")
    io.open(dst, "w", encoding="utf-8", newline="\n").write("\n".join(lines) + "\n")
    print("准备度索引：%d 卡 / %d 城 → assets/js/ready_index.js" % (len(cards), len(cities)))
    print("  备料最多：" + "、".join("%s%d卡" % (c["cityName"], c["n"]) for c in cities[:8]))


if __name__ == "__main__":
    main()