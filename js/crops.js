/* =========================================================
   我们的小屋 · 菜地可换的作物
   ---------------------------------------------------------
   每个季节列出北方露地常见的几种作物。
   id 同时用作 outdoor.js 里绘制函数的键。
   ========================================================= */

(function () {
  "use strict";

  const BY_SEASON = {
    spring: [
      { id: "bocai", name: "菠菜", icon: "🥬", tip: "叶子肥厚，春天长得快" },
      { id: "baicai", name: "小白菜", icon: "🥬", tip: "嫩绿的小棵，煮汤正好" },
      { id: "xiaocong", name: "小葱", icon: "🌱", tip: "细细的葱叶，掐一把下面条" },
      { id: "jiucai", name: "韭菜", icon: "🌿", tip: "割了一茬还会再长" },
      { id: "wandou", name: "豌豆", icon: "🫛", tip: "开淡紫色的小花，结胖豆荚" },
      { id: "chunluobo", name: "春萝卜", icon: "🥕", tip: "水灵灵的小水萝卜" },
      { id: "shengcai", name: "生菜", icon: "🥬", tip: "脆生生，卷烤肉或拌着吃" }
    ],
    summer: [
      { id: "yumi", name: "玉米", icon: "🌽", tip: "高高的秆，藏着金黄玉米棒" },
      { id: "xihongshi", name: "西红柿", icon: "🍅", tip: "红彤彤的，沙瓤的最甜" },
      { id: "huanggua", name: "黄瓜", icon: "🥒", tip: "搭着架子爬藤，带着小刺" },
      { id: "doujiao", name: "豆角", icon: "🫛", tip: "长长的豆荚挂在藤上" },
      { id: "qiezi", name: "茄子", icon: "🍆", tip: "紫得发亮，烧着吃最香" },
      { id: "lajiao", name: "辣椒", icon: "🌶️", tip: "绿的青椒，红的辣椒" },
      { id: "nangua", name: "南瓜", icon: "🎃", tip: "匍匐的藤，结大南瓜" }
    ],
    autumn: [
      { id: "yumi", name: "玉米", icon: "🌽", tip: "秋收的玉米，金黄饱满" },
      { id: "dabaicai", name: "大白菜", icon: "🥬", tip: "北方冬储菜的主角" },
      { id: "luobo", name: "白萝卜", icon: "🥕", tip: "脆甜多汁，炖汤很暖" },
      { id: "huluobo", name: "胡萝卜", icon: "🥕", tip: "埋在土里的橙色甜" },
      { id: "nangua", name: "南瓜", icon: "🎃", tip: "老南瓜，蒸着吃最面" }
    ],
    winter: [
      { id: "dongxiaomai", name: "冬小麦", icon: "🌾", tip: "雪被子下的绿苗，等春天返青" },
      { id: "dasuan", name: "越冬大蒜", icon: "🧄", tip: "埋进土里过冬，来年抽蒜薹" }
    ]
  };

  function list(season) {
    return BY_SEASON[season] || BY_SEASON.spring;
  }

  function find(season, id) {
    if (!id || id === "auto") return null;
    const items = list(season);
    for (let i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  window.CABIN_CROPS = {
    BY_SEASON: BY_SEASON,
    list: list,
    find: find
  };
})();
