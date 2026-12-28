# -*- coding: utf-8 -*-
"""博物馆预习卡校验：python tools/build_museum.py
规则（P1-5 / P1-6 核实纪律）：
- 键必须命中现有博物馆类 POI（data.js 环线挂载点或 prov_*.js 分省景点）
- treasure / halls 必填且非空；warn 若填写必须非空（仅硬性约束馆保留一句特别提示）；来源行已按用户要求删除
- 只校验不生成：预习卡为核实内容层，禁止脚本覆盖。
"""
import io, json, re, os, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(BASE, "assets", "js")


def museum_names():
    names = set()
    s = io.open(os.path.join(JS, "data.js"), encoding="utf-8").read()
    m = re.search(r"window\.ROAD_DATA\s*=\s*", s)
    road, _ = json.JSONDecoder().raw_decode(s, m.end())
    pp = os.path.join(JS, "data_pois.js")
    if os.path.exists(pp):
        sp = io.open(pp, encoding="utf-8").read()
        mp = re.search(r"window\.ROAD_DATA\.pois\s*=\s*", sp)
        if mp:
            road["pois"] = json.JSONDecoder().raw_decode(sp, mp.end())[0]
    for p in road.get("pois", []):
        if p.get("cat") == "museum":
            names.add(p["name"])
    for f in sorted(os.listdir(JS)):
        m2 = re.match(r"prov_(\w+)\.js$", f)
        if not m2:
            continue
        pid = m2.group(1)
        p = os.path.join(JS, f)
        s = io.open(p, encoding="utf-8").read()
        m3 = re.search(r"PROV_DATA\.%s\s*=\s*" % pid, s)
        if not m3:
            continue
        obj, _ = json.JSONDecoder().raw_decode(s, m3.end())
        for sp in obj.get("spots", []):
            if sp.get("cat") == "museum":
                names.add(sp["name"])
    return names


def main():
    s = io.open(os.path.join(JS, "museum_prep.js"), encoding="utf-8").read()
    m = re.search(r"window\.MUSEUM_PREP\s*=\s*", s)
    if not m:
        print("[ERROR] museum_prep.js 未找到 MUSEUM_PREP 赋值")
        sys.exit(1)
    body = s[m.end():]
    # 无引号键补引号（与 build_story.py 同一数据约定）
    body = re.sub(r'([{,\[]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:', r'\1"\2":', body)
    data, _ = json.JSONDecoder().raw_decode(body, 0)
    names = museum_names()
    errs, warns = [], []
    for k, e in data.items():
        if k not in names:
            errs.append("键未命中任何博物馆 POI: %s" % k)
        for fld in ("treasure", "halls"):
            v = e.get(fld)
            if not isinstance(v, list) or not v or any(not str(x).strip() for x in v):
                errs.append("%s 缺 %s 或含空项" % (k, fld))
        for fld in ("warn",):
            if fld in e and not str(e[fld]).strip():
                errs.append("%s %s 为空" % (k, fld))
    covered = names & set(data.keys())
    print("博物馆预习卡：%d 条 / 全站博物馆类 POI %d 个（同名共用），覆盖 %d 个" %
          (len(data), len(names), len(covered)))
    for w in warns:
        print("  [warn]", w)
    for e in errs:
        print("  [ERROR]", e)
    if errs:
        sys.exit(1)
    print("  通过：键命中/镇馆之宝/必看展厅/特别提示 全部合格")
    print("  未覆盖 %d 个：页面渲染「预习卡待补」" % (len(names) - len(covered)))


if __name__ == "__main__":
    main()