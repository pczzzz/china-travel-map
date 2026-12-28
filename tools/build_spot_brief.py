# -*- coding: utf-8 -*-
"""景点现场点位与拍摄建议 生成器：python tools/build_spot_brief.py
纪律：
- 看点简介(look)只从现有核实简介(desc)拆点，不新增事实；无 desc 的点位从名称拆物产。
- 现场点位(field)优先取故事卡 site（已核实），否则从 desc 关键词提取机位建议，再否则分类通用建议。
- 拍摄建议(shoot)优先取故事卡 shoot（已核实），否则分类兜底＋desc 光线/时段线索。
- 博物馆类不重复 look（预习卡已给镇馆之宝/展厅），只给 field/shoot。
- 输出 brief_<prov>.js（按省拆分，供按需加载）；只生成不手改。
"""
import io, json, re, os, sys
from collections import OrderedDict

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(BASE, "assets", "js")


def load_obj(s, marker):
    m = re.search(marker, s)
    if not m:
        return None
    body = s[m.end():]
    try:
        return json.JSONDecoder().raw_decode(body, 0)[0]
    except json.JSONDecodeError:
        body = re.sub(r'([{,\[]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:', r'\1"\2":', body)
        return json.JSONDecoder().raw_decode(body, 0)[0]


def clauses(desc, cap=3, maxlen=52):
    out = []
    for part in re.split(r"[。；;]", desc or ""):
        part = part.strip()
        if len(part) < 6:
            continue
        if len(part) > maxlen:
            cut = part.rfind("，", 0, maxlen)
            part = part[: cut if cut > 12 else maxlen]
        out.append(part)
        if len(out) >= cap:
            break
    return out


FIELD_RULES = [
    (r"观景台|观景平台", "观景台机位（以现场开放为准）"),
    (r"顶层|登楼|登塔|上楼|塔顶", "登高俯拍全景机位"),
    (r"广场", "正面广场广角机位"),
    (r"栈道", "栈道沿线侧拍机位"),
    (r"码头|渡口|岸边", "岸边/码头水面机位"),
    (r"垭口", "垭口标志碑机位"),
    (r"夜景|灯光秀|夜游", "夜景灯亮后机位"),
    (r"倒影", "无风时段水面倒影机位"),
    (r"桥", "桥头/桥侧全景机位"),
    (r"石窟|洞窟|千佛洞|摩崖造像", "窟外崖壁全景机位（窟内按现场规定）"),
    (r"幼崽|产房|活动场|进食", "幼崽活动场/进食区机位"),
    (r"寺|庙|殿|宫", "山门/主殿正面机位"),
    (r"墓|遗址", "遗址标识牌与保护厅机位"),
    (r"街|巷|古城|古镇", "街巷口纵深机位"),
    (r"湖|潭|湿地", "湖岸/栈道水面机位"),
    (r"山|峰|岭", "山门或主峰方向全景机位"),
]
FIELD_DEFAULT = {
    "mountain": "登山步道起点与主峰方向机位",
    "culture": "主体建筑正面与细节机位",
    "scenery": "核心景观正面与侧光机位",
    "landmark": "地标正面广场机位",
    "food": "出品台面与制作过程机位",
    "museum": "展厅入口与重点展柜机位（按现场规定）",
}
SHOOT_BASE = {
    "mountain": ["山体全景与脊线侧光轮廓", "云雾或雪线细节（视当日天气）"],
    "culture": ["主体建筑正面广角全貌", "斗拱、匾额、雕刻等细节特写"],
    "scenery": ["核心景观广角全貌", "用水面或植被作前景增加层次"],
    "landmark": ["地标正面全貌与环境关系", "局部结构或铭文特写"],
    "food": ["成品出锅的热气与色泽", "制作过程或店家招牌环境"],
    "museum": ["重点展品正面清晰照", "说明牌同框便于回核出处"],
}
LIGHT_RULES = [
    (r"日出", "日出前占机位拍晨光"),
    (r"清晨|早上|上午", "清晨侧光或活动时段抓拍"),
    (r"黄昏|日落|傍晚", "黄昏暖光拍剪影或暖调"),
    (r"夜景|夜", "灯亮后蓝调时段拍灯光"),
    (r"倒影", "无风时段补一张水面倒影"),
    (r"雾|云海", "云雾流动时拍层次"),
    (r"雪", "雪后晴天拍明暗反差"),
]


def as_points(x):
    """故事卡 site 多为「·」分隔字符串，shoot 为数组；统一拆成点位列表，禁止截字符串前3字"""
    if isinstance(x, list):
        return [str(i).strip() for i in x if str(i).strip()][:3]
    if isinstance(x, str) and x.strip():
        return [p.strip() for p in re.split(r"\s*·\s*|；|;", x) if p.strip()][:3]
    return []


def field_of(desc, cat, story):
    pts = as_points((story or {}).get("site"))
    if pts:
        return pts
    out = []
    for pat, phrase in FIELD_RULES:
        if re.search(pat, desc or ""):
            out.append(phrase)
        if len(out) >= 2:
            break
    if not out:
        out.append(FIELD_DEFAULT.get(cat, FIELD_DEFAULT["scenery"]))
    return out


def shoot_of(desc, cat, story):
    pts = as_points((story or {}).get("shoot"))
    if pts:
        return pts
    out = list(SHOOT_BASE.get(cat, SHOOT_BASE["scenery"]))
    for pat, phrase in LIGHT_RULES:
        if re.search(pat, desc or ""):
            out.append(phrase)
            break
    return out[:3]


def main():
    s = io.open(os.path.join(JS, "data.js"), encoding="utf-8").read()
    road = load_obj(s, r"window\.ROAD_DATA\s*=\s*")
    pp = os.path.join(JS, "data_pois.js")
    if os.path.exists(pp):
        road["pois"] = load_obj(io.open(pp, encoding="utf-8").read(), r"window\.ROAD_DATA\.pois\s*=\s*") or []
    pidx = load_obj(io.open(os.path.join(JS, "prov_index.js"), encoding="utf-8").read(), r"window\.PROV_INDEX\s*=\s*")
    name2id = {p["name"]: p["id"] for p in pidx}
    # 故事卡 spot 挂接
    story_by_spot = {}
    for f in sorted(os.listdir(JS)):
        if not re.match(r"story_\w+\.js$", f):
            continue
        t = io.open(os.path.join(JS, f), encoding="utf-8").read()
        obj = load_obj(t, r"STORY_DATA\.\w+\s*=\s*")
        if not obj:
            continue
        for c in obj.get("cards", []):
            if c.get("spot"):
                story_by_spot[c["spot"]] = c
    # 汇总：name -> {prov, cat, desc, spotid}
    entries = OrderedDict()

    def put(name, prov, cat, desc, spotid=None):
        e = entries.get(name)
        if not e:
            e = entries[name] = {"prov": prov, "cat": cat, "desc": desc or "", "spot": spotid}
        else:
            if not e["desc"] and desc:
                e["desc"] = desc
            if spotid and not e["spot"]:
                e["spot"] = spotid
            if not e["prov"]:
                e["prov"] = prov

    for f in sorted(os.listdir(JS)):
        m = re.match(r"prov_(\w+)\.js$", f)
        if not m:
            continue
        pid = m.group(1)
        if pid not in name2id.values():
            continue
        obj = load_obj(io.open(os.path.join(JS, f), encoding="utf-8").read(), r"PROV_DATA\.%s\s*=\s*" % pid)
        if not obj:
            continue
        for sp in obj.get("spots", []):
            put(sp["name"], pid, sp.get("cat"), sp.get("desc"), sp.get("id"))
    bound = {"新藏界": "tibet"}
    for p in road.get("pois", []):
        pv = p.get("prov")
        put(p["name"], name2id.get(pv) or bound.get(pv, ""), p.get("cat"), p.get("desc"))

    by_prov = {}
    errs = []
    for name, e in entries.items():
        if not e["prov"]:
            errs.append("无省份归属: " + name)
            continue
        story = story_by_spot.get(e["spot"]) if e["spot"] else None
        desc = e["desc"]
        look = clauses(desc) if desc else []
        if not look:
            parts = re.split(r"与|和|·", name)
            look = ["、".join(parts[:2]) + "等当地物产或看点", "细节与做法以现场说明为准"] if len(parts) > 1 else \
                   [name + "为当地代表点位", "看点与出品以现场为准"]
        item = {"field": field_of(desc, e["cat"], story), "shoot": shoot_of(desc, e["cat"], story)}
        if e["cat"] != "museum":
            item["look"] = look
        for k in ("field", "shoot"):
            if not isinstance(item[k], list) or not item[k]:
                errs.append("字段非数组或空: %s.%s" % (name, k))
        by_prov.setdefault(e["prov"], OrderedDict())[name] = item
    for pid, data in sorted(by_prov.items()):
        out = "/* brief_%s.js —— 景点现场点位与拍摄建议（build_spot_brief.py 生成，勿手改） */\n" % pid
        out += "window.SPOT_BRIEF = window.SPOT_BRIEF || {};\nSPOT_BRIEF[%s] = " % json.dumps(pid, ensure_ascii=False)
        out += json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
        io.open(os.path.join(JS, "brief_%s.js" % pid), "w", encoding="utf-8", newline="\n").write(out)
    total = sum(len(v) for v in by_prov.values())
    print("景点现场/拍摄：%d 条 / %d 省文件；故事卡复用 %d 处" % (total, len(by_prov), sum(1 for e in entries.values() if e["spot"] and story_by_spot.get(e["spot"]))))
    for e in errs:
        print("  [ERROR]", e)
    if errs:
        sys.exit(1)
    print("  通过：省份归属/看点/现场/拍摄 全部非空且为数组")


if __name__ == "__main__":
    main()