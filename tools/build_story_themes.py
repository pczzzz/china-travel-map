# -*- coding: utf-8 -*-
"""人物主题线路生成：python tools/build_story_themes.py
从故事卡（story_<prov>.js）派生三条人物主题线，复用 theme.html 通用主题页：
  tangshi 唐诗之路 / silu 丝路人物 / mingmo 明末小人物
- 站点 = 策展卡列表；坐标/配图取卡挂接的分省景点（spot），无 spot 回退城市坐标
- 每站附「读故事卡」链接（province.html?id=&city=&stories=open）
- 生成 assets/js/themes_story.js（合并进 THEME_DATA，勿手改）；只改策展列表即可重跑
"""
import io, json, re, os, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(BASE, "assets", "js")

# 策展：主题元信息 + 站点（卡 id, 短名, 标签）
THEMES = [
    {
        "id": "tangshi", "name": "唐诗之路", "sub": "十站 · 把课本里的诗人走成一条线",
        "ic": "诗", "c": "#B25B3A",
        "intro": "从碑林的颜真卿到辋川的王维，从绵阳的李白到成都的杜甫与薛涛，再顺江东下：黄鹤楼、岳阳楼、滕王阁、采石矶，直到西湖白堤。这条线不按行政区划，按诗人的足迹与诗句的地标串站——每一站都先读故事卡，再到现场对诗。",
        "meta": {"cnt": "10 站", "days": "分段走 · 全程 18–28 天", "best": "4–6 月 / 9–11 月", "provs": "陕川鄂湘赣皖浙 7 省"},
        "stops": [
            ("SN-XA-RW-02", "碑林 · 颜真卿", "唐 · 字如其人"),
            ("SN-XA-RW-06", "辋川 · 王维", "诗中有画"),
            ("SC-MY-RW-01", "李白故里 · 绵阳", "诗仙"),
            ("SC-CD-RW-02", "杜甫草堂", "诗圣"),
            ("SC-CD-RW-04", "望江楼 · 薛涛", "女诗人"),
            ("HB2-WH-YZ-01", "黄鹤楼", "崔颢 · 李白"),
            ("HN2-YY-YZ-03", "岳阳楼", "李白 · 杜甫 · 范仲淹"),
            ("JX-NC-YZ-01", "滕王阁", "王勃"),
            ("AH-MAS-YZ-06", "采石矶", "李白捉月传说"),
            ("ZJ-HZ-YZ-01", "西湖 · 白堤", "白居易 · 苏轼"),
        ],
        "tips": [
            "顺序建议：西安（碑林/辋川）→ 绵阳 → 成都，再顺长江东下武汉 → 岳阳 → 南昌 → 马鞍山 → 杭州。",
            "采石矶「跳江捉月」是传说卡（legend），现场讲传说与正史两层，别当史实讲。",
            "岳阳楼记作者范仲淹可能没登过楼——到楼前先读故事卡，现场拍「楼与记」的反差。",
        ],
        "src": "站点依据站内故事卡（story_<prov>.js）策展；各站出处见故事卡页脚。",
    },
    {
        "id": "silu", "name": "丝路人物", "sub": "十二站 · 凿空、求法与守边的人",
        "ic": "丝", "c": "#1F6FB2",
        "intro": "丝路不只是商道，是一串人的名字：咸阳茂陵的霍去病、汉长安的张骞、大雁塔的玄奘，河西的雷台与酒泉，敦煌藏经洞的王道士与常书鸿，出玉门关进西域：交河、楼兰美女、克孜尔、石头城，直到和田玉巴扎。按人物串站，从关中一路走到帕米尔脚下。",
        "meta": {"cnt": "12 站", "days": "分段走 · 全程 20–30 天", "best": "5–10 月（南疆段避开沙尘季）", "provs": "陕甘新 3 省区"},
        "stops": [
            ("SN-XY-RW-03", "茂陵 · 霍去病", "西汉 · 匈奴未灭何以家为"),
            ("SN-XA-RW-05", "张骞 · 汉长安", "持节十三年"),
            ("SN-XA-RW-01", "大雁塔 · 玄奘", "唐 · 求法"),
            ("GS-WW-YZ-07", "雷台汉墓", "铜奔马出土地"),
            ("GS-JQ-YZ-15", "酒泉胜迹", "霍去病倾酒传说"),
            ("GS-DH-WW-01", "莫高窟 · 藏经洞", "王道士 · 常书鸿"),
            ("GS-DH-YZ-02", "玉门关 · 阳关", "两首诗撑起的关"),
            ("XJ-TLF-YZ-01", "交河故城", "车师 · 玄奘去程"),
            ("XJ-WLMQ-WW-06", "新疆博物馆 · 楼兰美女", "3800 年干尸"),
            ("XJ-AKS-WW-05", "克孜尔千佛洞", "鸠摩罗什故乡"),
            ("XJ-KS-YZ-04", "塔什库尔干石头城", "玄奘回程 · 朅盘陀"),
            ("XJ-HT-YZ-07", "和田玉巴扎", "玉石之路比丝路老"),
        ],
        "tips": [
            "顺序建议：咸阳 → 西安 → 武威 → 酒泉 → 敦煌，再进疆：吐鲁番 → 乌鲁木齐 → 库车 → 喀什 → 和田。",
            "莫高窟洞窟内严禁拍照，预习卡已写明；先看数字展示中心再进窟。",
            "酒泉「倾酒入泉」、骊靬「罗马军团」都是传说层卡，现场按「传说/史实」两层讲。",
            "塔什库尔干海拔约 3100–4000 m，需边防证（提前在户籍地或喀什办理），注意高反。",
        ],
        "src": "站点依据站内故事卡（story_<prov>.js）策展；各站出处见故事卡页脚。",
    },
    {
        "id": "mingmo", "name": "明末小人物", "sub": "八站 · 军户、移民与 1644 的门口",
        "ic": "民", "c": "#6B4E9E",
        "intro": "大历史落到小人物身上：爨底下是明代军屯的灶户，山海关是 1644 年开门那一刻的兵与民，皇城相府的城墙是明末防乱修的，武冈是岷王封地里的城，唐崖是土司治下的山人，海龙屯是 1600 年平播战役里的播州人，天龙屯堡是 1381 年江淮军户的后裔，重庆湖广会馆是明末清初移民的接待站。部分站点上溯明初军户源头，一路讲到明末与今天。",
        "meta": {"cnt": "8 站", "days": "分段走 · 全程 15–22 天", "best": "4–6 月 / 9–11 月", "provs": "京津冀晋湘鄂黔渝 7 省市"},
        "stops": [
            ("BJ-MTG-YZ-10", "爨底下", "明 · 军屯灶户"),
            ("HB-QHD-YZ-05", "山海关", "1644 · 开门那一刻"),
            ("SX-JC-YZ-11", "皇城相府", "明末防乱修城墙"),
            ("HN2-SY-YZ-09", "武冈古城", "明岷王封地"),
            ("HB2-ES-YZ-11", "唐崖土司城", "土司治下的山人"),
            ("GZ-ZY-YZ-02", "海龙屯", "1600 · 平播战役"),
            ("GZ-AS-YZ-09", "天龙屯堡", "1381 军户 · 凤阳汉装"),
            ("CQ-YZ-RW-01", "湖广会馆 · 移民", "明末清初 · 湖广填四川"),
        ],
        "tips": [
            "顺序建议：北京爨底下 → 山海关 → 晋城皇城相府 → 邵阳武冈 → 恩施唐崖 → 遵义海龙屯 → 安顺天龙屯堡 → 重庆湖广会馆。",
            "天龙屯堡的凤阳汉装与地戏是活态军户后裔文化，拍人先征得同意。",
            "海龙屯与唐崖土司城都是世界遗产「土司遗址」组成部分，申遗是三省拼的项目——故事卡里有讲。",
        ],
        "src": "站点依据站内故事卡（story_<prov>.js）策展；各站出处见故事卡页脚。",
    },
]


def load_story_all():
    cards = {}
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
            cards[c["id"]] = c
    return cards


def load_prov(pid):
    p = os.path.join(JS, "prov_%s.js" % pid)
    if not os.path.exists(p):
        return None
    s = io.open(p, encoding="utf-8").read()
    m = re.search(r"PROV_DATA\.%s\s*=\s*" % pid, s)
    obj, _ = json.JSONDecoder().raw_decode(s, m.end())
    return obj


def prov_names():
    s = io.open(os.path.join(JS, "prov_index.js"), encoding="utf-8").read()
    m = re.search(r"PROV_INDEX\s*=\s*", s)
    arr, _ = json.JSONDecoder().raw_decode(s, m.end())
    return {p["id"]: p["name"] for p in arr}


def main():
    cards = load_story_all()
    pnames = prov_names()
    provs = {}
    errs = []
    out = {}
    for t in THEMES:
        stops = []
        for cid, short, tag in t["stops"]:
            c = cards.get(cid)
            if not c:
                errs.append("%s 站点卡不存在: %s" % (t["id"], cid))
                continue
            pid = c["_pid"]
            if pid not in provs:
                provs[pid] = load_prov(pid)
            P = provs[pid] or {}
            spots = {sp["id"]: sp for sp in P.get("spots", [])}
            cities = {ct["id"]: ct for ct in P.get("cities", [])}
            sp = spots.get(c.get("spot")) if c.get("spot") else None
            ct = cities.get(c.get("city"))
            base = sp or ct
            if not base or base.get("lat") is None:
                errs.append("%s 站点无坐标: %s" % (t["id"], cid))
                continue
            stops.append({
                "n": short, "prov": pnames.get(pid, pid) + " · " + c.get("cityName", ""),
                "lat": base["lat"], "lng": base["lng"], "tag": tag,
                "d": c.get("hook", ""), "img": (sp or {}).get("img", ""),
                "link": "province.html?id=%s&city=%s&stories=open" % (pid, c.get("city", "")),
                "card": cid,
            })
        if len(stops) < 5:
            errs.append("%s 有效站点不足 5" % t["id"])
        out[t["id"]] = {
            "id": t["id"], "name": t["name"], "sub": t["sub"], "ic": t["ic"], "c": t["c"],
            "intro": t["intro"], "meta": t["meta"], "stops": stops, "tips": t["tips"], "src": t["src"],
        }
    if errs:
        for e in errs:
            print("  [ERROR]", e)
        sys.exit(1)
    lines = [
        "/* ============================================================",
        "   人物主题线路 · 由 tools/build_story_themes.py 从故事卡派生（勿手改）",
        "   重跑：python tools/build_story_themes.py；策展列表在该脚本 THEMES 中",
        "   加载顺序：theme_data.js 之后，theme.js / themes.js 之前",
        "   ============================================================ */",
        "window.THEME_DATA = window.THEME_DATA || {};",
    ]
    for tid, t in out.items():
        lines.append("window.THEME_DATA.%s = %s;" % (tid, json.dumps(t, ensure_ascii=False, indent=1)))
    dst = os.path.join(JS, "themes_story.js")
    io.open(dst, "w", encoding="utf-8", newline="\n").write("\n".join(lines) + "\n")
    print("人物主题线路：%d 条 / %d 站" % (len(out), sum(len(t["stops"]) for t in out.values())))
    for tid, t in out.items():
        print("  %s %s · %d 站" % (tid, t["name"], len(t["stops"])))
    print("  已生成 assets/js/themes_story.js")


if __name__ == "__main__":
    main()