# -*- coding: utf-8 -*-
"""故事卡内容层校验：python tools/build_story.py
规则：
- 必填字段：id/type/name/hook/story/source/site/city/cityName
- id 全站唯一；type 限 人物/遗址/文物/美食/其他
- source 非空（核实纪律）；story 不少于 100 字
- city 必须存在于对应分省路书 cities；spot 若填写必须存在于 spots
- legend:true 的卡 hook 或 story 须含「传说」字样
- ai 字段若填写须为 true/false；缺省按批次草稿特征（story 含「这张卡讲」）
  识别 AI 辅助卡，页面标「AI辅助，已人工核实」（P1-6 核实纪律）
只校验不生成：故事卡为手写内容层，禁止脚本覆盖。
"""
import io, json, re, sys, os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TYPES = {"人物", "遗址", "文物", "美食", "其他"}
REQ = ["id", "type", "name", "hook", "story", "source", "site", "city", "cityName"]


def load_story(path):
    s = io.open(path, encoding="utf-8").read()
    m = re.search(r"STORY_DATA\.(\w+)\s*=\s*", s)
    if not m:
        return None, None  # 非故事卡数据文件（如 themes_story.js）跳过
    body = s[m.end():].rstrip()
    if body.endswith(";"):
        body = body[:-1]
    # 无引号键补引号（数据约定：字符串内不含 ASCII 冒号键形）
    body = re.sub(r'([{,\[]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:', r'\1"\2":', body)
    return m.group(1), json.loads(body)


def load_prov(pid):
    p = os.path.join(BASE, "assets", "js", "prov_%s.js" % pid)
    if not os.path.exists(p):
        return None
    s = io.open(p, encoding="utf-8").read()
    m = re.search(r"PROV_DATA\.%s\s*=\s*" % pid, s)
    dec = json.JSONDecoder()
    obj, _ = dec.raw_decode(s, m.end())
    return obj


def main():
    errs, warns, seen = [], [], {}
    ai_n = 0
    nfiles = 0
    files = sorted(f for f in os.listdir(os.path.join(BASE, "assets", "js"))
                   if re.match(r"story_\w+\.js$", f))
    total = 0
    for f in files:
        pid, data = load_story(os.path.join(BASE, "assets", "js", f))
        if pid is None:
            continue
        nfiles += 1
        prov = load_prov(pid)
        cities = {c["id"]: c["name"] for c in (prov or {}).get("cities", [])}
        spots = {s["id"] for s in (prov or {}).get("spots", [])}
        for c in data.get("cards", []):
            total += 1
            cid = c.get("id", "?")
            for k in REQ:
                if not c.get(k):
                    errs.append("%s 缺必填字段 %s" % (cid, k))
            if cid in seen:
                errs.append("%s id 重复（%s 与 %s）" % (cid, seen[cid], f))
            seen[cid] = f
            if c.get("type") not in TYPES:
                errs.append("%s type 非法: %s" % (cid, c.get("type")))
            if len(c.get("story", "")) < 100:
                errs.append("%s story 少于100字" % cid)
            def nlist(v, sep):
                if isinstance(v, list):
                    return len(v)
                return len([x for x in str(v or "").split(sep) if x.strip()])
            if nlist(c.get("source"), "；") < 2:
                errs.append("%s 出处少于2条" % cid)
            if nlist(c.get("site"), "·") < 3:
                errs.append("%s 现场点位少于3个" % cid)
            if nlist(c.get("shoot"), "·") < 4:
                errs.append("%s 拍摄建议少于4条" % cid)
            if prov is None:
                warns.append("%s 对应分省路书 prov_%s.js 不存在" % (cid, pid))
            else:
                if c.get("city") not in cities:
                    errs.append("%s city 不存在于分省路书: %s" % (cid, c.get("city")))
                elif cities[c["city"]] != c.get("cityName"):
                    warns.append("%s cityName 与路书不一致: %s vs %s" % (cid, c.get("cityName"), cities[c["city"]]))
                if c.get("spot") and c["spot"] not in spots:
                    errs.append("%s spot 不存在于分省路书: %s" % (cid, c.get("spot")))
            if c.get("legend") and "传说" not in (c.get("hook", "") + c.get("story", "")):
                errs.append("%s legend:true 但未标明传说" % cid)
            if "ai" in c and not isinstance(c["ai"], bool):
                errs.append("%s ai 字段须为 true/false" % cid)
            if c.get("ai") is True or (c.get("ai") is not False and "这张卡讲" in c.get("story", "")):
                ai_n += 1
    print("故事卡校验：%d 文件 / %d 卡（AI辅助标识 %d 卡）" % (nfiles, total, ai_n))
    for w in warns:
        print("  [warn]", w)
    for e in errs:
        print("  [ERROR]", e)
    if errs:
        sys.exit(1)
    print("  通过：必填/唯一性/出处/挂接 全部合格")


if __name__ == "__main__":
    main()