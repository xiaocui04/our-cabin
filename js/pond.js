/* =========================================================
   我们的小屋 · 小池塘
   ---------------------------------------------------------
   从院子右边的小路牌走过去，就是小池塘。
   不同季节有不同的鱼；下雨天鱼更容易上钩。
   静态像素背景按「季节 + 时段 + 天气」预渲染并缓存，
   JS 每帧只负责水波、鱼影、雨雪、鱼线和角色的动态部分。
   ========================================================= */

(function () {
  "use strict";

  const W = 640;
  const H = 360;
  const WEATHER = window.CABIN_WEATHER;

  function hash(n) {
    const x = Math.sin(n * 127.1 + 7.13) * 43758.5453;
    return x - Math.floor(x);
  }

  // ------------------------------ fish ------------------------------
  const RARITY = {
    common: { name: "常见", color: "#6d8a63" },
    uncommon: { name: "少见", color: "#5f86a8" },
    rare: { name: "稀有", color: "#b9852f" }
  };

  // 体型: oval 常见鱼形 / long 细长 / flat 扁平宽体 / big 大鱼
  const FISH = {
    spring: [
      { id: "jiyu", name: "鲫鱼", rarity: "common", size: "10–22cm", body: "#9db6a4", accent: "#dbe7d2", shape: "oval", note: "开春最先开口的鱼，汤最鲜。" },
      { id: "baitiao", name: "白条", rarity: "common", size: "8–16cm", body: "#b9cdd4", accent: "#f2f8f8", shape: "long", note: "爱在水面窜来窜去的小银鱼。" },
      { id: "niqiu", name: "泥鳅", rarity: "uncommon", size: "10–18cm", body: "#8b7550", accent: "#d6bf8b", shape: "long", note: "滑溜溜的，钻在池边的泥里。" },
      { id: "liyu", name: "鲤鱼", rarity: "rare", size: "30–60cm", body: "#d9824e", accent: "#ffd28b", shape: "big", note: "金红色的大家伙，跳起来像要跃龙门。" }
    ],
    summer: [
      { id: "caoyu", name: "草鱼", rarity: "common", size: "40–70cm", body: "#7f9e73", accent: "#cfe0b4", shape: "big", note: "夏天最有劲的鱼，一拉就是半天。" },
      { id: "lianyu", name: "鲢鱼", rarity: "common", size: "30–55cm", body: "#b6c2c4", accent: "#eef4f3", shape: "flat", note: "爱在水面打花，性子急。" },
      { id: "huangsang", name: "黄颡鱼", rarity: "uncommon", size: "12–20cm", body: "#c79a46", accent: "#ffe08a", shape: "oval", note: "嘴边有两撇小胡子，小心它的刺。" },
      { id: "heiyu", name: "黑鱼", rarity: "rare", size: "30–50cm", body: "#4e5a4e", accent: "#a9b89c", shape: "long", note: "池塘里的小霸王，神出鬼没。" }
    ],
    autumn: [
      { id: "pangtou", name: "胖头鱼", rarity: "common", size: "35–60cm", body: "#8fa3a9", accent: "#dbe7e9", shape: "big", note: "头大大的，熬汤最香。" },
      { id: "bianyu", name: "鳊鱼", rarity: "common", size: "25–40cm", body: "#b7c3c8", accent: "#f1f4ef", shape: "flat", note: "扁扁的银白色，像一片叶子。" },
      { id: "luyu", name: "鲈鱼", rarity: "uncommon", size: "20–45cm", body: "#7f9d9a", accent: "#d6e5d2", shape: "oval", note: "秋天的鲈鱼最肥美。" },
      { id: "guiyu", name: "鳜鱼", rarity: "rare", size: "25–45cm", body: "#b78c4f", accent: "#6e5a3e", shape: "oval", note: "“桃花流水鳜鱼肥”，秋天的镇池之宝。" }
    ],
    winter: [
      { id: "liuyu", name: "柳根鱼", rarity: "common", size: "8–16cm", body: "#9caaa0", accent: "#e1e6d8", shape: "long", note: "耐冷的小鱼，冬天还在水里游。" },
      { id: "dongjiyu", name: "冬鲫", rarity: "common", size: "12–25cm", body: "#8f9e97", accent: "#dce8df", shape: "oval", note: "天越冷，鲫鱼越肥。" },
      { id: "hongzun", name: "虹鳟", rarity: "uncommon", size: "25–45cm", body: "#8ba4a8", accent: "#e88f86", shape: "long", note: "侧线上有一道彩虹似的红。" },
      { id: "gouyu", name: "狗鱼", rarity: "rare", size: "40–80cm", body: "#5d7460", accent: "#c8d2a4", shape: "long", note: "冷水里的猎手，牙齿尖尖的。" }
    ]
  };

  function allFish() {
    const list = [];
    Object.keys(FISH).forEach(function (k) {
      FISH[k].forEach(function (f) { list.push(Object.assign({ season: k }, f)); });
    });
    return list;
  }

  function fishById(id) {
    const all = allFish();
    for (let i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  // Pick a fish for this season; rainy weather tilts the odds toward rarer fish.
  function pickFish(seasonKey, weatherKey, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const list = FISH[seasonKey] || FISH.spring;
    const rain = weatherKey === "rain";
    const weights = { common: rain ? 42 : 58, uncommon: rain ? 36 : 29, rare: rain ? 22 : 13 };
    let total = 0;
    list.forEach(function (f) { total += weights[f.rarity]; });
    let roll = rand() * total;
    for (let i = 0; i < list.length; i++) {
      roll -= weights[list[i].rarity];
      if (roll <= 0) return list[i];
    }
    return list[0];
  }

  // Rain makes a bite both quicker and more likely.
  function fishingParams(weatherKey) {
    const rain = weatherKey === "rain";
    return {
      rain: rain,
      waitMin: rain ? 0.7 : 1.5,
      waitMax: rain ? 1.7 : 2.9,
      biteChance: rain ? 0.94 : 0.72,
      window: 1.25
    };
  }

  // ------------------------------ pixel fish ------------------------------
  function drawFish(ctx, fish, cx, cy, scale, dir, alphaValue) {
    // body ratio by shape
    const len = fish.shape === "big" ? 30 : fish.shape === "long" ? 30 : fish.shape === "flat" ? 26 : 24;
    const hgt = fish.shape === "big" ? 16 : fish.shape === "flat" ? 18 : fish.shape === "long" ? 8 : 14;
    const s = scale || 1;
    const d = dir === "left" ? -1 : 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(d * s, s);
    if (alphaValue != null) ctx.globalAlpha = alphaValue;
    ctx.fillStyle = fish.body;
    // body ellipse by rects (pixel look)
    const half = Math.floor(len / 2);
    for (let y = -Math.floor(hgt / 2); y <= Math.floor(hgt / 2); y++) {
      const k = 1 - Math.pow(y / (hgt / 2 + 1), 2);
      const hw = Math.round(half * Math.sqrt(Math.max(0.05, k)));
      ctx.fillRect(-hw, y, hw * 2, 1);
    }
    // tail
    ctx.fillStyle = fish.accent;
    ctx.beginPath();
    ctx.moveTo(-half + 2, 0);
    ctx.lineTo(-half - 6, -Math.round(hgt / 2));
    ctx.lineTo(-half - 6, Math.round(hgt / 2));
    ctx.closePath();
    ctx.fill();
    // fins
    ctx.fillStyle = fish.body;
    ctx.beginPath();
    ctx.moveTo(-2, -Math.floor(hgt / 2));
    ctx.lineTo(4, -Math.floor(hgt / 2) - 4);
    ctx.lineTo(9, -Math.floor(hgt / 2));
    ctx.closePath();
    ctx.fill();
    // belly highlight
    ctx.fillStyle = fish.accent;
    ctx.fillRect(-half + 5, 1, half * 2 - 12, Math.max(1, Math.floor(hgt / 4)));
    // stripe/spots by rarity
    ctx.fillStyle = fish.accent;
    if (fish.rarity === "rare") {
      for (let i = 0; i < 3; i++) ctx.fillRect(-6 + i * 6, -3, 2, 4);
      ctx.fillRect(half - 8, -2, 2, 3);
    } else if (fish.rarity === "uncommon") {
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(-7 + i * 5, i % 2 ? 0 : -4, 2, 2);
      }
    } else {
      ctx.fillRect(-2, -3, 1, 5);
    }
    // whiskers for 鲤鱼 / 黄颡鱼 / 泥鳅
    if (fish.id === "liyu" || fish.id === "huangsang" || fish.id === "niqiu") {
      ctx.fillStyle = fish.accent;
      ctx.fillRect(half - 1, 2, 5, 1);
      ctx.fillRect(half + 2, 3, 1, 2);
    }
    // eye
    ctx.fillStyle = "#26302e";
    ctx.fillRect(half - 6, -3, 2, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(half - 6, -3, 1, 1);
    ctx.restore();
  }

  function paintThumb(canvas, fish) {
    if (!canvas || !fish) return;
    const w = canvas.width, h = canvas.height;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#bfe0e6");
    g.addColorStop(1, "#7fb7c4");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // water glints
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.fillRect(6, 8, 12, 1);
    ctx.fillRect(w - 24, 12, 10, 1);
    ctx.fillRect(18, h - 11, 14, 1);
    ctx.fillStyle = "rgba(20, 50, 60, 0.12)";
    ctx.fillRect(0, h - 6, w, 6);
    const scale = Math.min(1.25, (w - 30) / 40, (h - 12) / 24);
    drawFish(ctx, fish, w / 2 + 2, h / 2, scale, "right", null);
  }

  // ------------------------------ static background caching ------------------------------
  const bgCache = {};
  const bgOrder = [];
  const TMP = document.createElement("canvas");
  TMP.width = W; TMP.height = H;
  const T = TMP.getContext("2d");

  function rc(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function ell(ctx, x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
  function circ(ctx, x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function poly(ctx, pts, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); }

  function drawReed(ctx, x, baseY, height, color, tip) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + 3, baseY - height * 0.6, x + 1, baseY - height);
    ctx.stroke();
    if (tip) {
      ctx.fillStyle = tip;
      ctx.beginPath();
      ctx.ellipse(x + 1, baseY - height + 4, 3, 8, 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWillow(ctx, x, baseY, season, night) {
    const trunk = night ? "#3f3128" : "#5f4a3a";
    ctx.fillStyle = trunk;
    ctx.beginPath();
    ctx.moveTo(x - 9, baseY);
    ctx.quadraticCurveTo(x - 4, baseY - 50, x - 5, baseY - 96);
    ctx.lineTo(x + 5, baseY - 96);
    ctx.quadraticCurveTo(x + 4, baseY - 50, x + 10, baseY);
    ctx.closePath();
    ctx.fill();
    // branches
    ctx.strokeStyle = trunk;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, baseY - 80);
    ctx.lineTo(x - 26, baseY - 118);
    ctx.moveTo(x + 2, baseY - 88);
    ctx.lineTo(x + 30, baseY - 124);
    ctx.stroke();
    const greens = season === "autumn"
      ? ["#c9973f", "#dbb356", "#b77a37"]
      : season === "winter"
        ? ["#6f6a61", "#857e70", "#5e5a53"]
        : season === "spring"
          ? ["#9ac177", "#b3d58a", "#86b063"]
          : ["#5f9350", "#6fa55c", "#518443"];
    for (let b = 0; b < 3; b++) {
      for (let i = 0; i < 7; i++) {
        const bx = x - 44 + b * 10 + i * 11 + (i % 2) * 4;
        const by = baseY - 108 - b * 10 + (i % 3) * 7;
        const len = season === "winter" ? 12 : 26 + (i % 3) * 8;
        ctx.strokeStyle = greens[(i + b) % 3];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx - 3, by + len * 0.5, bx + 1, by + len);
        ctx.stroke();
      }
    }
    circ(ctx, x - 22, baseY - 112, 17, greens[0]);
    circ(ctx, x + 12, baseY - 122, 19, greens[1]);
    circ(ctx, x - 2, baseY - 132, 20, greens[0]);
    circ(ctx, x + 30, baseY - 110, 15, greens[2]);
    circ(ctx, x - 26, baseY - 96, 14, greens[2]);
  }

  function drawPondStatic(ctx, season, phaseKey, weatherKey) {
    const weather = WEATHER ? WEATHER.WEATHERS[weatherKey] || WEATHER.WEATHERS.sunny : { cloud: 0.2, rain: 0, dim: 0 };
    const phase = window.CABIN_DATA.PHASES[phaseKey];
    const sky = WEATHER ? WEATHER.skyFor(phase, weather) : { top: phase.skyTop, bottom: phase.skyBottom, sunVisible: true, stars: phase.stars };
    const night = phaseKey === "evening" || phaseKey === "night";
    const pal = window.CABIN_DATA.SEASONS[season].palette;

    // sky
    const sg = ctx.createLinearGradient(0, 0, 0, 140);
    sg.addColorStop(0, sky.top);
    sg.addColorStop(1, sky.bottom);
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, W, 140);

    // stars / sun / moon hint
    if (sky.stars > 0.2) {
      for (let i = 0; i < 40; i++) {
        const sx = Math.floor(hash(i + 5) * W);
        const sy = Math.floor(hash(i + 19) * 80);
        rc(ctx, sx, sy, i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 2 : 1, "rgba(255,244,205," + (sky.stars * 0.8) + ")");
      }
    }
    if (!night && sky.sunVisible) {
      circ(ctx, 548, 42, 16, phase.sun);
      circ(ctx, 543, 37, 4, "rgba(255,248,214,0.5)");
    } else if (night && sky.stars > 0.4) {
      circ(ctx, 548, 40, 13, "#f3eccf");
      circ(ctx, 554, 36, 12, sky.top);
    }
    // clouds
    const cloudCount = Math.round(2 + (weather.cloud || 0) * 5);
    for (let i = 0; i < cloudCount; i++) {
      const cx = 40 + hash(i + 21) * 560, cy = 18 + (i % 3) * 16;
      const col = weather.cloud > 0.8 ? "rgba(190,198,208,0.75)" : night ? "rgba(205,212,232,0.22)" : "rgba(255,250,238,0.6)";
      rc(ctx, cx, cy + 4, 46, 6, col);
      rc(ctx, cx + 8, cy, 22, 7, col);
      rc(ctx, cx + 24, cy + 2, 16, 5, col);
    }

    // far hills
    ctx.fillStyle = night ? "#44585a" : "#8fbf9a";
    ctx.beginPath();
    ctx.moveTo(0, 118);
    ctx.quadraticCurveTo(120, 88, 250, 108);
    ctx.quadraticCurveTo(380, 84, 520, 104);
    ctx.quadraticCurveTo(590, 94, 640, 106);
    ctx.lineTo(640, 170); ctx.lineTo(0, 170); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = night ? "#3e5b50" : season === "autumn" ? "#9aa25c" : season === "winter" ? "#c7dbe0" : "#79ad7b";
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.quadraticCurveTo(140, 112, 300, 124);
    ctx.quadraticCurveTo(470, 108, 640, 124);
    ctx.lineTo(640, 190); ctx.lineTo(0, 190); ctx.closePath();
    ctx.fill();
    // far tree line
    const farCol = night ? "#33473f" : season === "autumn" ? "#b78443" : season === "winter" ? "#aec5cb" : "#5d8e63";
    for (let i = 0; i < 15; i++) {
      const tx = 12 + i * 44 + (i % 2) * 10;
      circ(ctx, tx, 120 + (i % 3) * 3, 13, farCol);
      rc(ctx, tx - 1, 126, 2, 10, night ? "#2b3a34" : "#6b5a45");
    }

    // grass bank base
    rc(ctx, 0, 138, W, H - 138, night ? "#3f5f4a" : pal.hillNear);
    const grd = ctx.createLinearGradient(0, 138, 0, H);
    grd.addColorStop(0, "rgba(255,246,200,0.10)");
    grd.addColorStop(0.5, "rgba(255,240,190,0)");
    grd.addColorStop(1, "rgba(10,28,18,0.28)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 138, W, H - 138);
    if (season === "winter") {
      rc(ctx, 0, 138, W, 24, "rgba(240,248,251,0.75)");
      ell(ctx, 320, 160, 300, 12, "rgba(246,252,255,0.8)");
    }
    for (let i = 0; i < 46; i++) {
      const gx = hash(i + 3) * W, gy = 150 + hash(i + 17) * 200;
      rc(ctx, gx, gy, 2, 1, night ? "rgba(120,160,120,0.25)" : pal.hillFar);
    }

    // pond water
    const pondCx = 320, pondCy = 246, pondRx = 250, pondRy = 62;
    ell(ctx, pondCx, pondCy + 5, pondRx + 10, pondRy + 7, season === "winter" ? "rgba(230,242,247,0.75)" : "rgba(40,80,60,0.35)");
    const wg = ctx.createLinearGradient(0, pondCy - pondRy, 0, pondCy + pondRy);
    if (night) { wg.addColorStop(0, "#2b4a63"); wg.addColorStop(1, "#1b3348"); }
    else if (season === "winter") { wg.addColorStop(0, "#cfe6f2"); wg.addColorStop(1, "#a5cbd9"); }
    else { wg.addColorStop(0, "#7ec3d5"); wg.addColorStop(1, "#3f87a4"); }
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.ellipse(pondCx, pondCy, pondRx, pondRy, 0, 0, Math.PI * 2);
    ctx.fill();
    // shore rim
    ctx.strokeStyle = night ? "rgba(180,200,210,0.14)" : season === "autumn" ? "rgba(214,180,102,0.65)" : "rgba(232,241,214,0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(pondCx, pondCy, pondRx - 2, pondRy - 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    // sky reflection band
    ell(ctx, pondCx, pondCy - 26, 210, 16, night ? "rgba(70,100,140,0.25)" : "rgba(240,250,255,0.18)");
    // lily pads
    const padCol = season === "winter" ? "#a9c3c4" : night ? "#345f51" : (season === "autumn" ? "#8f9a50" : "#5a9a64");
    const pads = [[150, 262, 16], [196, 280, 12], [230, 246, 13], [462, 268, 15], [506, 252, 11], [548, 274, 13], [128, 240, 10]];
    pads.forEach(function (p, i) {
      ell(ctx, p[0], p[1], p[2], p[2] * 0.5, padCol);
      if (season !== "winter" && i % 3 === 0) {
        const fc = season === "spring" ? "#f7c6d3" : season === "summer" ? "#fff1e0" : "#e7b45c";
        circ(ctx, p[0] + 2, p[1] - 3, 4, fc);
        circ(ctx, p[0] + 2, p[1] - 3, 1.5, "#f2d16a");
      }
      if (season === "winter") ell(ctx, p[0], p[1] - 1, p[2] * 0.7, p[2] * 0.22, "rgba(246,252,255,0.8)");
    });
    // reeds at left / right edges
    for (let i = 0; i < 7; i++) drawReed(ctx, 34 + i * 11, 226 + (i % 3) * 6, 58 + (i % 4) * 12, night ? "#3f5a45" : "#5f8652", season === "autumn" ? "#c79a4d" : "#7a5c3b");
    for (let i = 0; i < 6; i++) drawReed(ctx, 566 + i * 9, 224 + (i % 2) * 8, 52 + (i % 3) * 14, night ? "#3f5a45" : "#5f8652", season === "autumn" ? "#c79a4d" : "#7a5c3b");
    // stones along the bank
    for (let i = 0; i < 10; i++) {
      const sx = 60 + i * 24 + (i % 2) * 8;
      ell(ctx, sx, 298 + (i % 3) * 3, 10 + (i % 2) * 3, 4, night ? "#6c7a7c" : "#a7b0a3");
      ell(ctx, sx - 2, 297 + (i % 3) * 3, 5, 1.5, night ? "#8a9898" : "#c9d0c0");
    }

    // wooden jetty on the right (fish from here)
    rc(ctx, 432, 270, 74, 8, "#6f4e37");
    rc(ctx, 432, 270, 74, 2, "#a17a55");
    for (let i = 0; i < 5; i++) rc(ctx, 446 + i * 14, 262, 8, 36, "#7a563b");
    rc(ctx, 446, 262, 64, 4, "#9b7452");
    rc(ctx, 440, 294, 7, 16, "#4e3526");
    rc(ctx, 486, 290, 7, 18, "#4e3526");
    rc(ctx, 522, 278, 7, 14, "#4e3526");
    // a little bucket & rod stand beside the jetty
    rc(ctx, 503, 266, 14, 15, "#8b6548");
    rc(ctx, 505, 268, 10, 11, "#b38a63");
    rc(ctx, 503, 264, 14, 3, "#5d4230");
    // lily flowers in summer
    if (season === "summer") {
      [[402, 238], [272, 292], [370, 300]].forEach(function (p) {
        ell(ctx, p[0], p[1], 9, 4, "#5a9a64");
        circ(ctx, p[0], p[1] - 4, 4.5, "#f9d7e2");
        circ(ctx, p[0], p[1] - 4, 1.8, "#f0c64f");
      });
    }
    // willow tree left of the pond (back)
    drawWillow(ctx, 72, 250, season, night);
    // signpost at left: back to yard
    rc(ctx, 41, 294, 5, 42, "#7a563b");
    rc(ctx, 29, 292, 32, 16, "#d9c198");
    rc(ctx, 29, 292, 32, 2, "#f2e4c6");
    poly(ctx, [[61, 300], [51, 294], [51, 306]], "#8a6145");
    rc(ctx, 36, 298, 18, 3, "#7a563b");
    // fish guide wooden board near the bank (left-center)
    rc(ctx, 140, 302, 4, 30, "#7a563b");
    rc(ctx, 122, 282, 40, 24, "#6f4e37");
    rc(ctx, 124, 284, 36, 20, "#e3cfa8");
    // little painted fish on the board
    ell(ctx, 136, 294, 8, 4, "#5f8fa8");
    poly(ctx, [[129, 294], [124, 289], [124, 299]], "#5f8fa8");
    circ(ctx, 140, 293, 1.2, "#26302e");
    rc(ctx, 146, 292, 10, 1, "#7a563b");
    rc(ctx, 146, 296, 7, 1, "#7a563b");
  }

  function getBg(season, phaseKey, weatherKey) {
    const key = season + "|" + phaseKey + "|" + weatherKey;
    if (!bgCache[key]) {
      if (bgOrder.length >= 20) {
        const old = bgOrder.shift();
        delete bgCache[old];
      }
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      drawPondStatic(c.getContext("2d"), season, phaseKey, weatherKey);
      bgCache[key] = c;
      bgOrder.push(key);
    }
    return bgCache[key];
  }

  // ------------------------------ dynamic drawing ------------------------------
  function waterLine(ctx, x, y, len, color) {
    rc(ctx, x, y, len, 1, color);
    rc(ctx, x + 3, y + 1, len - 6, 1, color);
  }

  function draw(ctx, st, now, dt) {
    const t = now / 1000;
    const snap = st.snapshot;
    const season = snap.seasonKey;
    const phase = snap.phase;
    const weather = snap.weather || { key: "sunny", rain: 0, dim: 0 };
    const night = phase.key === "evening" || phase.key === "night";
    const bg = getBg(season, phase.key, weather.key);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bg, 0, 0);

    // water shimmer clipped to the pond ellipse
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(320, 246, 248, 60, 0, 0, Math.PI * 2);
    ctx.clip();
    const shine = night ? "rgba(180,210,250,0.10)" : "rgba(255,248,220,0.16)";
    for (let i = 0; i < 9; i++) {
      const lx = 90 + ((hash(i + 1) * 440 + t * (6 + (i % 3) * 4)) % 430);
      const ly = 206 + i * 9 + Math.sin(t * 1.2 + i) * 1.5;
      waterLine(ctx, lx, ly, 14 + (i % 4) * 8, shine);
    }
    // drifting fish shadows
    const list = FISH[season] || FISH.spring;
    for (let i = 0; i < 3; i++) {
      const sp = (8 + i * 3) * (i % 2 ? 1 : -1);
      const fx = 320 + Math.sin(t * 0.13 * (i + 1) + i * 2.1) * 150 + i * 14;
      const fy = 242 + i * 11 + Math.sin(t * 0.5 + i * 1.7) * 5;
      drawFish(ctx, list[(i * 2 + 1) % list.length], fx, fy, 0.7, sp > 0 ? "right" : "left", night ? 0.25 : 0.32);
    }
    ctx.restore();

    // reeds sway over the pool
    const wind = window.CABIN_STORY && snap.windKey ? window.CABIN_STORY.WIND_LEVELS[snap.windKey].sway : 1;
    ctx.save();
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 5; i++) {
      const rx = 44 + i * 12;
      const sway = Math.sin(t * 1.2 + i * 0.8) * 3.5 * wind;
      ctx.strokeStyle = night ? "#3f5a45" : "#5f8652";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx, 240);
      ctx.quadraticCurveTo(rx + sway * 0.5, 210, rx + sway, 184 - (i % 3) * 6);
      ctx.stroke();
    }
    ctx.restore();

    // weather
    if (weather.rain) {
      if (window.CABIN_WEATHER) {
        window.CABIN_WEATHER.rain(ctx, 0, 0, W, H, t, 64, 0.42);
        window.CABIN_WEATHER.splashes(ctx, 110, 210, 420, 90, t, 22, "rgba(220,238,250,0.5)");
      }
    } else if (season === "winter") {
      for (let i = 0; i < 36; i++) {
        const fx = (hash(i + 3) * W + Math.sin(t * 0.6 + i) * 14) % W;
        const fy = (hash(i + 17) * H + t * (10 + i % 4 * 3)) % H;
        rc(ctx, fx, fy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1, "rgba(250,253,255,0.8)");
      }
    }
    if (season === "summer" && night && weather.key === "sunny") {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const fx = 40 + hash(i + 4) * 560 + Math.sin(t * 0.4 + i) * 16;
        const fy = 180 + hash(i + 22) * 130 + Math.cos(t * 0.55 + i * 1.3) * 8;
        const a = 0.3 + 0.5 * Math.abs(Math.sin(t * 1.7 + i * 2.1));
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 8);
        g.addColorStop(0, "rgba(232,255,150," + (0.5 * a) + ")");
        g.addColorStop(1, "rgba(232,255,150,0)");
        ctx.fillStyle = g;
        ctx.fillRect(fx - 8, fy - 8, 16, 16);
        rc(ctx, fx, fy, 2, 2, "rgba(248,255,196," + a + ")");
      }
      ctx.restore();
    }
    if (night && weather.key === "sunny") {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(150,180,240,0.10)";
      ctx.fillRect(0, 120, W, H - 120);
      ctx.restore();
    }
    // overcast / rainy days: cool dim layer over the whole scene
    if (weather && weather.dim > 0.02) {
      ctx.save();
      ctx.fillStyle = weather.rain ? "rgba(70,92,116," + (weather.dim * 0.30) + ")" : "rgba(120,134,150," + (weather.dim * 0.24) + ")";
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // ---- characters ----
    const chars = [];
    Object.keys(st.characters || {}).forEach(function (k) { if (st.characters[k]) chars.push(st.characters[k]); });
    chars.sort(function (a, b) { return a.y - b.y; });
    const pal = window.CABIN_DATA.SEASONS[season].palette;
    chars.forEach(function (ch) { window.CABIN_SCENE.drawCharacter(ctx, ch, pal, t, false, null); });

    // ---- fishing rig ----
    const f = st.fishing;
    if (f && f.phase && f.phase !== "idle") {
      const who = st.controlled === "him" ? st.characters.him : st.characters.her;
      if (who) {
        const rodX = who.x + 8, rodY = who.y - 20;
        const targetX = 428, targetY = 246;
        ctx.strokeStyle = "#6d4a33";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(rodX, rodY);
        ctx.quadraticCurveTo(rodX + 16, rodY - 34, targetX, rodY - 6);
        ctx.stroke();
        // line from rod tip to bobber
        ctx.strokeStyle = "rgba(240,245,240,0.75)";
        ctx.lineWidth = 1;
        const bite = f.phase === "bite";
        const bx = targetX + Math.sin(t * 2.2) * 2.5;
        const by = targetY + (bite ? 3 + Math.sin(t * 22) * 1.6 : Math.sin(t * 1.5) * 1.2);
        ctx.beginPath();
        ctx.moveTo(targetX, rodY - 6);
        ctx.quadraticCurveTo((targetX + bx) / 2, by - 20, bx, by);
        ctx.stroke();
        // bobber
        circ(ctx, bx, by, 4, "#e9e4d6");
        circ(ctx, bx, by - 2, 2.4, "#d2574e");
        rc(ctx, bx - 1, by - 7, 1, 3, "#d2574e");
        // ripples
        for (let i = 0; i < 2; i++) {
          const rr = 7 + ((t * 14 + i * 9) % 18);
          ctx.strokeStyle = "rgba(255,255,255," + (0.35 * (1 - (rr - 7) / 18)) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(bx, by + 2, rr, rr * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (bite) {
          ctx.fillStyle = "#ffd65a";
          ctx.font = "bold 18px monospace";
          ctx.textAlign = "center";
          ctx.fillText("!", bx, by - 12 + Math.round(Math.sin(t * 24) * 2));
        }
      }
    }

    if (window.CABIN_SCENE) {
      if (!st.noParticles) window.CABIN_SCENE.drawParticles(ctx);
      window.CABIN_SCENE.drawHoverAndMarker(ctx, st, t);
    }
    // gentle fixed vignette
    const v = ctx.createRadialGradient(W / 2, H / 2, 150, W / 2, H / 2, 430);
    v.addColorStop(0, "rgba(12,18,20,0)");
    v.addColorStop(1, "rgba(12,18,20,0.28)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  // ------------------------------ layout & exports ------------------------------
  const BOUNDS = { left: 24, right: 616, top: 302, bottom: 346 };

  const LAYOUT = {
    fish: {
      interact: { x: 450, y: 312 },
      hover: { x: 458, y: 278 },
      hit: { x: 70, y: 186, w: 500, h: 112 }
    },
    guide: {
      interact: { x: 140, y: 310 },
      hover: { x: 142, y: 284 },
      hit: { x: 118, y: 276, w: 48, h: 40 }
    },
    back: {
      interact: { x: 52, y: 316 },
      hover: { x: 44, y: 300 },
      hit: { x: 24, y: 288, w: 42, h: 48 }
    }
  };

  window.CABIN_POND = {
    W: W,
    H: H,
    FISH: FISH,
    RARITY: RARITY,
    allFish: allFish,
    fishById: fishById,
    pickFish: pickFish,
    fishingParams: fishingParams,
    paintThumb: paintThumb,
    draw: draw,
    drawFish: drawFish,
    BOUNDS: BOUNDS,
    SOLIDS: [],
    LAYOUT: LAYOUT,
    cacheSize: function () { return bgOrder.length; }
  };
})();
