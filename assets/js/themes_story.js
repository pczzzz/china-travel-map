/* ============================================================
   人物主题线路 · 由 tools/build_story_themes.py 从故事卡派生（勿手改）
   重跑：python tools/build_story_themes.py；策展列表在该脚本 THEMES 中
   加载顺序：theme_data.js 之后，theme.js / themes.js 之前
   ============================================================ */
window.THEME_DATA = window.THEME_DATA || {};
window.THEME_DATA.tangshi = {
 "id": "tangshi",
 "name": "唐诗之路",
 "sub": "十站 · 把课本里的诗人走成一条线",
 "ic": "诗",
 "c": "#B25B3A",
 "intro": "从碑林的颜真卿到辋川的王维，从绵阳的李白到成都的杜甫与薛涛，再顺江东下：黄鹤楼、岳阳楼、滕王阁、采石矶，直到西湖白堤。这条线不按行政区划，按诗人的足迹与诗句的地标串站——每一站都先读故事卡，再到现场对诗。",
 "meta": {
  "cnt": "10 站",
  "days": "分段走 · 全程 18–28 天",
  "best": "4–6 月 / 9–11 月",
  "provs": "陕川鄂湘赣皖浙 7 省"
 },
 "stops": [
  {
   "n": "碑林 · 颜真卿",
   "prov": "陕西 · 西安",
   "lat": 34.24544,
   "lng": 108.9607,
   "tag": "唐 · 字如其人",
   "d": "碑林里最硬的字，是一个七十岁老人去劝降叛军前写的",
   "img": "assets/images/sx_beilin.jpg",
   "link": "province.html?id=shaanxi&city=xian&stories=open",
   "card": "SN-XA-RW-02"
  },
  {
   "n": "辋川 · 王维",
   "prov": "陕西 · 西安",
   "lat": 34.33944,
   "lng": 108.94466,
   "tag": "诗中有画",
   "d": "「诗中有画」的人，把晚年过成了辋川的二十首绝句",
   "img": "",
   "link": "province.html?id=shaanxi&city=xian&stories=open",
   "card": "SN-XA-RW-06"
  },
  {
   "n": "李白故里 · 绵阳",
   "prov": "四川 · 绵阳",
   "lat": 31.7728,
   "lng": 104.7508,
   "tag": "诗仙",
   "d": "写「床前明月光」的少年，仗剑出蜀后再没回来",
   "img": "assets/images/sc_libai.jpg",
   "link": "province.html?id=sichuan&city=mianyang&stories=open",
   "card": "SC-MY-RW-01"
  },
  {
   "n": "杜甫草堂",
   "prov": "四川 · 成都",
   "lat": 30.6565,
   "lng": 104.03141,
   "tag": "诗圣",
   "d": "茅屋被秋风吹破的那晚，他想的是天下寒士",
   "img": "assets/images/sc_caotang.jpg",
   "link": "province.html?id=sichuan&city=chengdu&stories=open",
   "card": "SC-CD-RW-02"
  },
  {
   "n": "望江楼 · 薛涛",
   "prov": "四川 · 成都",
   "lat": 30.56954,
   "lng": 104.0685,
   "tag": "女诗人",
   "d": "发明信笺的女诗人，住在这口井边",
   "img": "",
   "link": "province.html?id=sichuan&city=chengdu&stories=open",
   "card": "SC-CD-RW-04"
  },
  {
   "n": "黄鹤楼",
   "prov": "湖北 · 武汉",
   "lat": 30.54157,
   "lng": 114.31044,
   "tag": "崔颢 · 李白",
   "d": "崔颢题诗的黄鹤楼早已不在——今天这座是1985年重建，还搬了家。",
   "img": "assets/images/hb_huanghelou.jpg",
   "link": "province.html?id=hubei&city=wuhan&stories=open",
   "card": "HB2-WH-YZ-01"
  },
  {
   "n": "岳阳楼",
   "prov": "湖南 · 岳阳",
   "lat": 29.37047,
   "lng": 113.09798,
   "tag": "李白 · 杜甫 · 范仲淹",
   "d": "范仲淹写「先天下之忧而忧」时人在邓州——他靠一幅画「云登楼」。",
   "img": "assets/images/hn_yyl.jpg",
   "link": "province.html?id=hunan&city=yueyang&stories=open",
   "card": "HN2-YY-YZ-03"
  },
  {
   "n": "滕王阁",
   "prov": "江西 · 南昌",
   "lat": 28.67964,
   "lng": 115.88486,
   "tag": "王勃",
   "d": "王勃写序时二十六岁，写完次年溺死；楼因一篇序重建了二十九次。",
   "img": "assets/images/jx_tengwang.jpg",
   "link": "province.html?id=jiangxi&city=nanchang&stories=open",
   "card": "JX-NC-YZ-01"
  },
  {
   "n": "采石矶",
   "prov": "安徽 · 马鞍山",
   "lat": 31.58511,
   "lng": 118.4773,
   "tag": "李白捉月传说",
   "d": "李白在采石矶跳江捉月而死？传说很美，但正史说他病死当涂。",
   "img": "assets/images/ah_caishiji.jpg",
   "link": "province.html?id=anhui&city=maanshan&stories=open",
   "card": "AH-MAS-YZ-06"
  },
  {
   "n": "西湖 · 白堤",
   "prov": "浙江 · 杭州",
   "lat": 30.24168,
   "lng": 120.15371,
   "tag": "白居易 · 苏轼",
   "d": "西湖不是天然美女，是白居易和苏东坡两任「市长」疏浚出来的水库。",
   "img": "assets/images/zj_xihu.jpg",
   "link": "province.html?id=zhejiang&city=hangzhou&stories=open",
   "card": "ZJ-HZ-YZ-01"
  }
 ],
 "tips": [
  "顺序建议：西安（碑林/辋川）→ 绵阳 → 成都，再顺长江东下武汉 → 岳阳 → 南昌 → 马鞍山 → 杭州。",
  "采石矶「跳江捉月」是传说卡（legend），现场讲传说与正史两层，别当史实讲。",
  "岳阳楼记作者范仲淹可能没登过楼——到楼前先读故事卡，现场拍「楼与记」的反差。"
 ],
 "src": "站点依据站内故事卡（story_<prov>.js）策展；各站出处见故事卡页脚。"
};
window.THEME_DATA.silu = {
 "id": "silu",
 "name": "丝路人物",
 "sub": "十二站 · 凿空、求法与守边的人",
 "ic": "丝",
 "c": "#1F6FB2",
 "intro": "丝路不只是商道，是一串人的名字：咸阳茂陵的霍去病、汉长安的张骞、大雁塔的玄奘，河西的雷台与酒泉，敦煌藏经洞的王道士与常书鸿，出玉门关进西域：交河、楼兰美女、克孜尔、石头城，直到和田玉巴扎。按人物串站，从关中一路走到帕米尔脚下。",
 "meta": {
  "cnt": "12 站",
  "days": "分段走 · 全程 20–30 天",
  "best": "5–10 月（南疆段避开沙尘季）",
  "provs": "陕甘新 3 省区"
 },
 "stops": [
  {
   "n": "茂陵 · 霍去病",
   "prov": "陕西 · 咸阳",
   "lat": 34.37844,
   "lng": 108.57446,
   "tag": "西汉 · 匈奴未灭何以家为",
   "d": "「匈奴未灭，何以家为」——说这话的人二十四岁就死了",
   "img": "assets/images/sx_maoling.jpg",
   "link": "province.html?id=shaanxi&city=xianyang&stories=open",
   "card": "SN-XY-RW-03"
  },
  {
   "n": "张骞 · 汉长安",
   "prov": "陕西 · 西安",
   "lat": 34.33944,
   "lng": 108.94466,
   "tag": "持节十三年",
   "d": "一个使者持节十三年，走出的路后来叫丝绸之路",
   "img": "",
   "link": "province.html?id=shaanxi&city=xian&stories=open",
   "card": "SN-XA-RW-05"
  },
  {
   "n": "大雁塔 · 玄奘",
   "prov": "陕西 · 西安",
   "lat": 34.21705,
   "lng": 108.96912,
   "tag": "唐 · 求法",
   "d": "大雁塔不是景点，是一个人的行李箱",
   "img": "assets/images/sx_dayanta.jpg",
   "link": "province.html?id=shaanxi&city=xian&stories=open",
   "card": "SN-XA-RW-01"
  },
  {
   "n": "雷台汉墓",
   "prov": "甘肃 · 武威",
   "lat": 37.93829,
   "lng": 102.64172,
   "tag": "铜奔马出土地",
   "d": "雷台汉墓出了铜奔马——但墓主是谁？「张君」铭文只给了姓，没给名。",
   "img": "assets/images/gs_leitai.jpg",
   "link": "province.html?id=gansu&city=wuwei&stories=open",
   "card": "GS-WW-YZ-07"
  },
  {
   "n": "酒泉胜迹",
   "prov": "甘肃 · 酒泉",
   "lat": 39.73579,
   "lng": 98.5056,
   "tag": "霍去病倾酒传说",
   "d": "霍去病把御酒倒进泉里与将士共饮？传说很美；但「酒泉」地名出自「城下有泉，其水若酒」的地理记载。",
   "img": "assets/images/gs_jiuquan.jpg",
   "link": "province.html?id=gansu&city=jiuquan&stories=open",
   "card": "GS-JQ-YZ-15"
  },
  {
   "n": "莫高窟 · 藏经洞",
   "prov": "甘肃 · 敦煌",
   "lat": 40.03668,
   "lng": 94.81112,
   "tag": "王道士 · 常书鸿",
   "d": "1900年王道士打开藏经洞——五万件写本重见天日，随后大半去了伦敦巴黎圣彼得堡。",
   "img": "assets/images/gs_mogaoku.jpg",
   "link": "province.html?id=gansu&city=dunhuang&stories=open",
   "card": "GS-DH-WW-01"
  },
  {
   "n": "玉门关 · 阳关",
   "prov": "甘肃 · 敦煌",
   "lat": 40.35059,
   "lng": 93.87127,
   "tag": "两首诗撑起的关",
   "d": "「春风不度玉门关」「西出阳关无故人」——到现场会发现：关城只剩一个土台子。",
   "img": "assets/images/gs_yumen.jpg",
   "link": "province.html?id=gansu&city=dunhuang&stories=open",
   "card": "GS-DH-YZ-02"
  },
  {
   "n": "交河故城",
   "prov": "新疆 · 吐鲁番",
   "lat": 42.95364,
   "lng": 89.06296,
   "tag": "车师 · 玄奘去程",
   "d": "交河故城不是「建」的，是「挖」的——整座城从三十米高的生土台地里减出来。",
   "img": "assets/images/xj_jiaohe.jpg",
   "link": "province.html?id=xinjiang&city=turpan&stories=open",
   "card": "XJ-TLF-YZ-01"
  },
  {
   "n": "新疆博物馆 · 楼兰美女",
   "prov": "新疆 · 乌鲁木齐",
   "lat": 43.82321,
   "lng": 87.58385,
   "tag": "3800 年干尸",
   "d": "「楼兰美女」是欧洲人后裔？2021年《自然》论文说：塔里木干尸是本地古老人群，不是移民。",
   "img": "assets/images/xj_mus.jpg",
   "link": "province.html?id=xinjiang&city=urumqi&stories=open",
   "card": "XJ-WLMQ-WW-06"
  },
  {
   "n": "克孜尔千佛洞",
   "prov": "新疆 · 阿克苏",
   "lat": 41.78426,
   "lng": 82.50783,
   "tag": "鸠摩罗什故乡",
   "d": "克孜尔石窟开于公元3世纪——中国最早的大型石窟群；菱格本生画是龟兹独创，壁画曾被整块割走。",
   "img": "assets/images/xj_kizil.jpg",
   "link": "province.html?id=xinjiang&city=aksu&stories=open",
   "card": "XJ-AKS-WW-05"
  },
  {
   "n": "塔什库尔干石头城",
   "prov": "新疆 · 喀什",
   "lat": 37.77592,
   "lng": 75.23104,
   "tag": "玄奘回程 · 朅盘陀",
   "d": "石头城是朅盘陀国都城——玄奘《大唐西域记》记过它；往下走就是红其拉甫国门。",
   "img": "assets/images/xj_tashkst.jpg",
   "link": "province.html?id=xinjiang&city=kashgar&stories=open",
   "card": "XJ-KS-YZ-04"
  },
  {
   "n": "和田玉巴扎",
   "prov": "新疆 · 和田",
   "lat": 37.11769,
   "lng": 79.94194,
   "tag": "玉石之路比丝路老",
   "d": "丝绸之路之前先有「玉石之路」——昆仑山玉经和田东运；玉龙喀什河滩上，今天还有人弯腰捞籽玉。",
   "img": "assets/images/xj_yubar.jpg",
   "link": "province.html?id=xinjiang&city=hotan&stories=open",
   "card": "XJ-HT-YZ-07"
  }
 ],
 "tips": [
  "顺序建议：咸阳 → 西安 → 武威 → 酒泉 → 敦煌，再进疆：吐鲁番 → 乌鲁木齐 → 库车 → 喀什 → 和田。",
  "莫高窟洞窟内严禁拍照，预习卡已写明；先看数字展示中心再进窟。",
  "酒泉「倾酒入泉」、骊靬「罗马军团」都是传说层卡，现场按「传说/史实」两层讲。",
  "塔什库尔干海拔约 3100–4000 m，需边防证（提前在户籍地或喀什办理），注意高反。"
 ],
 "src": "站点依据站内故事卡（story_<prov>.js）策展；各站出处见故事卡页脚。"
};
window.THEME_DATA.mingmo = {
 "id": "mingmo",
 "name": "明末小人物",
 "sub": "八站 · 军户、移民与 1644 的门口",
 "ic": "民",
 "c": "#6B4E9E",
 "intro": "大历史落到小人物身上：爨底下是明代军屯的灶户，山海关是 1644 年开门那一刻的兵与民，皇城相府的城墙是明末防乱修的，武冈是岷王封地里的城，唐崖是土司治下的山人，海龙屯是 1600 年平播战役里的播州人，天龙屯堡是 1381 年江淮军户的后裔，重庆湖广会馆是明末清初移民的接待站。部分站点上溯明初军户源头，一路讲到明末与今天。",
 "meta": {
  "cnt": "8 站",
  "days": "分段走 · 全程 15–22 天",
  "best": "4–6 月 / 9–11 月",
  "provs": "京津冀晋湘鄂黔渝 7 省市"
 },
 "stops": [
  {
   "n": "爨底下",
   "prov": "北京 · 门头沟 · 京西古道",
   "lat": 39.98435,
   "lng": 115.8729,
   "tag": "明 · 军屯灶户",
   "d": "「爨」字三十画：烧火做饭的意思——村名来自军屯灶户，不是故弄玄虚。",
   "img": "assets/images/bj_cuandixia.jpg",
   "link": "province.html?id=beijing&city=mentougou&stories=open",
   "card": "BJ-MTG-YZ-10"
  },
  {
   "n": "山海关",
   "prov": "河北 · 秦皇岛",
   "lat": 40.0113,
   "lng": 119.75591,
   "tag": "1644 · 开门那一刻",
   "d": "山海关最重的不是城楼，是1644年吴三桂开关的那一下。",
   "img": "assets/images/heb_shanhaiguan.jpg",
   "link": "province.html?id=hebei&city=qinhuangdao&stories=open",
   "card": "HB-QHD-YZ-05"
  },
  {
   "n": "皇城相府",
   "prov": "山西 · 晋城",
   "lat": 35.50955,
   "lng": 112.58599,
   "tag": "明末防乱修城墙",
   "d": "《康熙字典》总裁官陈廷敬的家在晋城——相府城墙先为防明末流寇，后成官宅门面。",
   "img": "assets/images/sxi_huangcheng.jpg",
   "link": "province.html?id=shanxi&city=jincheng&stories=open",
   "card": "SX-JC-YZ-11"
  },
  {
   "n": "武冈古城",
   "prov": "湖南 · 邵阳",
   "lat": 26.72238,
   "lng": 110.63661,
   "tag": "明岷王封地",
   "d": "武冈是明岷王封地——王府早没了，明代城墙还在资水边站着。",
   "img": "assets/images/hn_wugang.jpg",
   "link": "province.html?id=hunan&city=shaoyang&stories=open",
   "card": "HN2-SY-YZ-09"
  },
  {
   "n": "唐崖土司城",
   "prov": "湖北 · 恩施",
   "lat": 29.66153,
   "lng": 109.1238,
   "tag": "土司治下的山人",
   "d": "「唐崖土司城」申遗不是湖北一家——湖南老司城、贵州海龙屯一起打包，叫「中国土司遗址」。",
   "img": "assets/images/hb_tangya.jpg",
   "link": "province.html?id=hubei&city=enshi&stories=open",
   "card": "HB2-ES-YZ-11"
  },
  {
   "n": "海龙屯",
   "prov": "贵州 · 遵义",
   "lat": 27.80352,
   "lng": 106.83683,
   "tag": "1600 · 平播战役",
   "d": "杨氏土司统治播州725年——1600年明军八路进剿，海龙屯三十六步天梯没挡住，申遗时它叫「中国土司遗址」。",
   "img": "assets/images/gz_hailongtun.jpg",
   "link": "province.html?id=guizhou&city=zunyi&stories=open",
   "card": "GZ-ZY-YZ-02"
  },
  {
   "n": "天龙屯堡",
   "prov": "贵州 · 安顺",
   "lat": 26.23651,
   "lng": 105.83638,
   "tag": "1381 军户 · 凤阳汉装",
   "d": "天龙屯堡女人穿「凤阳汉装」、说话带江淮腔——1381年「调北征南」三十万大军留下的语言岛。",
   "img": "assets/images/gz_tianlong.jpg",
   "link": "province.html?id=guizhou&city=anshun&stories=open",
   "card": "GZ-AS-YZ-09"
  },
  {
   "n": "湖广会馆 · 移民",
   "prov": "重庆 · 渝中",
   "lat": 29.56012,
   "lng": 106.57269,
   "tag": "明末清初 · 湖广填四川",
   "d": "半数重庆人的祖先来自湖广——会馆是移民的接待站",
   "img": "",
   "link": "province.html?id=chongqing&city=yuzhong&stories=open",
   "card": "CQ-YZ-RW-01"
  }
 ],
 "tips": [
  "顺序建议：北京爨底下 → 山海关 → 晋城皇城相府 → 邵阳武冈 → 恩施唐崖 → 遵义海龙屯 → 安顺天龙屯堡 → 重庆湖广会馆。",
  "天龙屯堡的凤阳汉装与地戏是活态军户后裔文化，拍人先征得同意。",
  "海龙屯与唐崖土司城都是世界遗产「土司遗址」组成部分，申遗是三省拼的项目——故事卡里有讲。"
 ],
 "src": "站点依据站内故事卡（story_<prov>.js）策展；各站出处见故事卡页脚。"
};
