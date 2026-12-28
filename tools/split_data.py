# -*- coding: utf-8 -*-
"""data.js 拆分：python tools/split_data.py
- data.js 保留 meta/routes/nodes（全页必需）
- data_pois.js 承载 pois（仅需要挂载点的页面加载：index/route/city/provinces/province/favorites/plan/guide/prep）
- 注意：重跑 build_data.py 后需再跑本脚本恢复拆分。
"""
import io, json, re, os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(BASE, "assets", "js")
p = os.path.join(JS, "data.js")
s = io.open(p, encoding="utf-8").read()
m = re.search(r"window\.ROAD_DATA\s*=\s*", s)
obj, end = json.JSONDecoder().raw_decode(s, m.end())
pois = obj.pop("pois", [])
head = s[:m.start()]
if "split_data.py" not in head:
    head = "/* data.js —— 环线基底（meta/routes/nodes）；pois 见 data_pois.js（split_data.py 拆分）\n   重跑 build_data.py 后需再跑 python tools/split_data.py */\n"
out = head + "window.ROAD_DATA = " + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + ";\n"
io.open(p, "w", encoding="utf-8", newline="\n").write(out)
po = "/* data_pois.js —— 挂载点层（split_data.py 自 data.js 拆出，勿手改） */\nwindow.ROAD_DATA = window.ROAD_DATA || {};\nwindow.ROAD_DATA.pois = " + json.dumps(pois, ensure_ascii=False, separators=(",", ":")) + ";\n"
io.open(os.path.join(JS, "data_pois.js"), "w", encoding="utf-8", newline="\n").write(po)
print("split ok: nodes", len(obj.get("nodes", [])), "pois", len(pois))
print("data.js KB", os.path.getsize(p) // 1024, "data_pois.js KB", os.path.getsize(os.path.join(JS, "data_pois.js")) // 1024)