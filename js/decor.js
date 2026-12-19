/* =========================================================
   我们的小屋 · 装修配色
   ---------------------------------------------------------
   season = 跟随当前季节的原色；其余配色可以随时换。
   只覆盖屋内的地毯与墙纸，不会影响四季、节日和屋外院子。
   ========================================================= */

(function () {
  "use strict";

  const RUGS = [
    {
      id: "season",
      name: "季节原色",
      desc: "跟着四季换颜色",
      swatch: ["#e7b3b2", "#f8ddcd", "#c77e80"],
      colors: null
    },
    {
      id: "cream",
      name: "奶油燕麦",
      desc: "像晒过太阳的米色",
      swatch: ["#ead8bc", "#f8ecd7", "#c4a583"],
      colors: { rug: "#ead8bc", rugAlt: "#f8ecd7", rugBorder: "#c4a583", rugDetail: "#d6bd99" }
    },
    {
      id: "forest",
      name: "森林苔绿",
      desc: "安静的苔藓和松针",
      swatch: ["#557c6a", "#dbe7d6", "#36584d"],
      colors: { rug: "#557c6a", rugAlt: "#dbe7d6", rugBorder: "#36584d", rugDetail: "#9ebda7" }
    },
    {
      id: "berry",
      name: "莓果可可",
      desc: "一点莓果红和可可色",
      swatch: ["#a75c70", "#f4d9d6", "#7c3f50"],
      colors: { rug: "#a75c70", rugAlt: "#f4d9d6", rugBorder: "#7c3f50", rugDetail: "#d69ca5" }
    },
    {
      id: "night",
      name: "夜航蓝",
      desc: "像窗外刚亮起的夜空",
      swatch: ["#45618c", "#d8e1eb", "#2f466a"],
      colors: { rug: "#45618c", rugAlt: "#d8e1eb", rugBorder: "#2f466a", rugDetail: "#8ca5c3" }
    }
  ];

  const WALLS = [
    {
      id: "season",
      name: "季节原色",
      desc: "跟着四季换颜色",
      swatch: ["#f8ead7", "#f2ddc5", "#e6cbb1"],
      colors: null
    },
    {
      id: "cream",
      name: "奶油白",
      desc: "干净松软的奶油色",
      swatch: ["#fbf3e2", "#f2e6ce", "#e4d1b3"],
      colors: { wall: "#fbf3e2", wallStripe: "#f3e7cf", wallDots: "#e5d1b3", wallShade: "#d7bf9f" }
    },
    {
      id: "mint",
      name: "薄荷绿",
      desc: "像刚冒出来的春芽",
      swatch: ["#e4f2e6", "#d2e8da", "#b8d7c5"],
      colors: { wall: "#e4f2e6", wallStripe: "#d2e8da", wallDots: "#b8d7c5", wallShade: "#a0c5b2" }
    },
    {
      id: "mist",
      name: "雾霾蓝",
      desc: "安静的灰蓝色空气",
      swatch: ["#e4eff5", "#d3e3ed", "#bdcedc"],
      colors: { wall: "#e4eff5", wallStripe: "#d3e3ed", wallDots: "#bdcedc", wallShade: "#a6bdcc" }
    },
    {
      id: "pink",
      name: "樱花粉",
      desc: "把春天留在卧室里",
      swatch: ["#fae7ea", "#f3d3da", "#e6bfca"],
      colors: { wall: "#fae7ea", wallStripe: "#f3d3da", wallDots: "#e6bfca", wallShade: "#d2a5b3" }
    }
  ];

  function find(list, id) {
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  function normalize(decor) {
    const d = decor && typeof decor === "object" ? decor : {};
    return {
      rug: find(RUGS, d.rug).id,
      wallpaper: find(WALLS, d.wallpaper).id
    };
  }

  function apply(base, decor) {
    const selected = normalize(decor);
    const out = Object.assign({}, base);
    const rug = find(RUGS, selected.rug);
    const wall = find(WALLS, selected.wallpaper);
    if (rug.colors) Object.assign(out, rug.colors);
    if (wall.colors) Object.assign(out, wall.colors);
    return out;
  }

  window.CABIN_DECOR = {
    RUGS: RUGS,
    WALLS: WALLS,
    normalize: normalize,
    apply: apply
  };
})();
