/* =========================================================
   我们的小屋 · 屋外院子
   ---------------------------------------------------------
   同一个 640×360 画布里，推门之后就是院子：
   小屋立面、石板路、花圃、菜地、长椅、树和篱笆。
   全部由 Canvas 手绘，跟着四季与昼夜变换颜色。
   ========================================================= */

(function () {
  "use strict";

  const W = 640;
  const H = 360;
  const S = window.CABIN_SCENE;

  const bounds = { left: 24, right: 616, top: 122, bottom: 346 };

  const SOLIDS = [
    { x: 36, y: 0, w: 252, h: 186 },       // house facade
    { x: 38, y: 254, w: 150, h: 82 },      // flower bed
    { x: 340, y: 200, w: 260, h: 126 },    // vegetable field
    { x: 218, y: 282, w: 68, h: 24 },      // garden bench
    { x: 574, y: 136, w: 20, h: 54 }       // tree trunk
  ];

  const LAYOUT = {
    door: {
      interact: { x: 158, y: 196 },
      hover: { x: 158, y: 176 },
      hit: { x: 122, y: 104, w: 72, h: 84 }
    },
    field: {
      interact: { x: 332, y: 248 },
      hover: { x: 470, y: 236 },
      hit: { x: 340, y: 200, w: 260, h: 126 }
    },
    garden: {
      interact: { x: 112, y: 246 },
      hover: { x: 112, y: 262 },
      hit: { x: 38, y: 254, w: 150, h: 82 }
    },
    bench: {
      interact: { x: 250, y: 276 },
      hover: { x: 250, y: 284 },
      hit: { x: 218, y: 270, w: 68, h: 38 }
    }
  };

  const C = {
    rect: function (ctx, x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
    },
    circle: function (ctx, x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    },
    ellipse: function (ctx, x, y, rx, ry, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    },
    poly: function (ctx, pts, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fill();
    },
    line: function (ctx, x1, y1, x2, y2, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width || 1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    },
    panel: function (ctx, x, y, w, h, color, r) {
      const radius = Math.min(r || 3, w / 2, h / 2);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
      ctx.fill();
    }
  };

  function hash(n) {
    const x = Math.sin(n * 127.1 + 7.13) * 43758.5453;
    return x - Math.floor(x);
  }

  function alpha(hex, a) {
    if (!hex || hex.charAt(0) !== "#") return hex;
    let h = hex.slice(1);
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    if (h.length !== 6) return hex;
    const n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + ", " + ((n >> 8) & 255) + ", " + (n & 255) + ", " + a + ")";
  }

  function glow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(0.45, color);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function drawCloud(ctx, x, y, scale, color) {
    C.panel(ctx, x - 20 * scale, y - 5 * scale, 44 * scale, 10 * scale, color, 5 * scale);
    C.panel(ctx, x - 8 * scale, y - 12 * scale, 23 * scale, 12 * scale, color, 6 * scale);
    C.panel(ctx, x + 8 * scale, y - 8 * scale, 18 * scale, 9 * scale, color, 4 * scale);
  }

  function drawSky(ctx, p, phase, t) {
    const g = ctx.createLinearGradient(0, 0, 0, 116);
    g.addColorStop(0, phase.skyTop);
    g.addColorStop(1, phase.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 116);

    // stars
    if (phase.stars > 0.02) {
      for (let i = 0; i < 44; i++) {
        const sx = Math.floor(hash(i + 1) * W);
        const sy = Math.floor(hash(i + 41) * 76);
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (1.1 + hash(i + 9)) + i));
        C.rect(ctx, sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1, "rgba(255, 244, 205, " + (phase.stars * tw * 0.85) + ")");
      }
    }

    // sun or crescent moon
    const night = phase.key === "evening" || phase.key === "night";
    const sx = 536;
    const sy = phase.key === "dusk" ? 62 : phase.key === "dawn" ? 58 : 42;
    if (!night) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      glow(ctx, sx, sy, 56, "rgba(255, 232, 167, 0.32)");
      ctx.restore();
      C.circle(ctx, sx, sy, 15, phase.sun);
      C.circle(ctx, sx - 5, sy - 5, 4, "rgba(255, 248, 214, 0.5)");
      C.circle(ctx, sx + 5, sy + 4, 2, "rgba(255, 255, 255, 0.3)");
    } else {
      C.circle(ctx, sx, sy, 15, phase.sun);
      C.circle(ctx, sx + 7, sy - 4, 13, phase.skyTop);
      C.circle(ctx, sx - 6, sy - 5, 2, "rgba(255, 248, 214, 0.45)");
    }

    // slow clouds
    const cloudColor = night ? "rgba(201, 210, 233, 0.22)" : "rgba(255, 251, 238, 0.58)";
    for (let i = 0; i < 4; i++) {
      const cx = ((hash(i + 23) * (W + 160) + t * (1.6 + i * 0.35)) % (W + 160)) - 80;
      const cy = 24 + i * 13 + hash(i + 4) * 12;
      drawCloud(ctx, cx, cy, 0.8 + hash(i + 17) * 0.7, cloudColor);
    }
  }

  function drawHills(ctx, p) {
    C.ellipse(ctx, 104, 127, 240, 46, alpha(p.hillFar, 0.92));
    C.ellipse(ctx, 502, 128, 270, 42, alpha(p.hillFar, 0.82));
    C.ellipse(ctx, 302, 132, 190, 34, alpha(p.hillNear, 0.65));
    C.rect(ctx, 0, 104, W, 15, p.hillNear);
    // distant tiny tree clusters on the horizon
    const farTree = alpha(p.treeLeaf2, 0.6);
    for (let i = 0; i < 8; i++) {
      const x = 302 + i * 44;
      C.circle(ctx, x, 102 + (i % 2) * 2, 7, farTree);
      C.rect(ctx, x - 1, 106, 2, 6, alpha(p.treeTrunk, 0.55));
    }
  }

  function drawGround(ctx, p) {
    C.rect(ctx, 0, 104, W, H - 104, p.hillNear);
    const g = ctx.createLinearGradient(0, 104, 0, H);
    g.addColorStop(0, alpha("#fff3c8", 0.10));
    g.addColorStop(0.4, "rgba(255, 240, 190, 0)");
    g.addColorStop(1, alpha("#1a2a18", 0.22));
    ctx.fillStyle = g;
    ctx.fillRect(0, 104, W, H - 104);

    // lawn patches and tiny grass shoots
    for (let i = 0; i < 70; i++) {
      const x = Math.floor(hash(i + 3) * W);
      const y = 114 + Math.floor(hash(i + 33) * (H - 114));
      C.rect(ctx, x, y, 2, 1, alpha(p.hillFar, 0.38));
      if (i % 5 === 0) {
        C.rect(ctx, x, y - 3, 1, 3, alpha(p.hillFar, 0.6));
        C.rect(ctx, x - 2, y - 2, 1, 2, alpha(p.hillFar, 0.6));
        C.rect(ctx, x + 2, y - 2, 1, 2, alpha(p.hillFar, 0.6));
      }
    }
    // soft sun patches
    C.ellipse(ctx, 238, 226, 74, 22, "rgba(255, 243, 185, 0.08)");
    C.ellipse(ctx, 456, 342, 110, 18, "rgba(255, 243, 185, 0.06)");
  }

  function drawHouse(ctx, p, phase, t) {
    C.ellipse(ctx, 168, 188, 138, 12, "rgba(35, 24, 18, 0.22)");
    const wall = p.wall;
    const trim = p.trimDark;

    // chimney
    C.rect(ctx, 222, 24, 22, 46, "#8d6253");
    C.rect(ctx, 220, 21, 26, 5, trim);
    C.rect(ctx, 224, 28, 18, 2, "rgba(255, 235, 205, 0.18)");
    for (let i = 0; i < 3; i++) {
      const sy = 20 - ((t * 7 + i * 8) % 23);
      ctx.fillStyle = "rgba(244, 235, 221, " + (0.15 - i * 0.035) + ")";
      ctx.beginPath();
      ctx.arc(234 + (i % 2) * 3, sy, 4 + i, 0, Math.PI * 2);
      ctx.fill();
    }

    // wall
    C.rect(ctx, 50, 66, 222, 118, wall);
    for (let y = 76; y < 182; y += 9) {
      C.rect(ctx, 50, y, 222, 1, alpha(p.wallShade, 0.42));
    }
    C.rect(ctx, 50, 66, 222, 4, alpha("#ffe8c9", 0.28));
    C.rect(ctx, 50, 174, 222, 10, "#9b8873");
    C.rect(ctx, 50, 174, 222, 2, "rgba(255, 238, 210, 0.2)");
    C.rect(ctx, 50, 66, 5, 118, trim);
    C.rect(ctx, 267, 66, 5, 118, trim);

    // roof (clipped triangle with tile lines)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(24, 68);
    ctx.lineTo(160, 18);
    ctx.lineTo(298, 68);
    ctx.closePath();
    ctx.clip();
    C.rect(ctx, 20, 16, 282, 54, "#9f5a49");
    for (let y = 27; y < 70; y += 6) C.rect(ctx, 20, y, 282, 1, "rgba(67, 36, 30, 0.25)");
    for (let x = 30; x < 300; x += 14) C.rect(ctx, x, 18, 1, 52, "rgba(67, 36, 30, 0.17)");
    ctx.restore();
    C.line(ctx, 24, 68, 160, 18, "#c98467", 2);
    C.line(ctx, 160, 18, 298, 68, "#7a453a", 2);
    C.rect(ctx, 20, 64, 284, 6, "#713f35");
    C.rect(ctx, 24, 64, 276, 1, "rgba(255, 220, 180, 0.25)");

    // windows
    const lit = phase.lamp > 0.25;
    const glass = lit ? "#f4d38b" : "#b8dde4";
    const glass2 = lit ? "#ffe8ae" : "#dff2f2";
    [72, 206].forEach(function (wx, index) {
      C.rect(ctx, wx - 4, 84, 48, 49, trim);
      C.rect(ctx, wx, 88, 40, 41, glass);
      C.rect(ctx, wx + 2, 90, 17, 18, glass2);
      C.rect(ctx, wx + 21, 90, 17, 18, glass);
      C.rect(ctx, wx + 2, 109, 17, 17, glass);
      C.rect(ctx, wx + 21, 109, 17, 17, glass2);
      C.rect(ctx, wx + 19, 88, 2, 41, trim);
      C.rect(ctx, wx, 107, 40, 2, trim);
      // curtains
      C.rect(ctx, wx, 88, 5, 40, p.curtain);
      C.rect(ctx, wx + 35, 88, 5, 40, p.curtain);
      C.rect(ctx, wx + 1, 88, 2, 14, alpha(p.curtainDark, 0.7));
      C.rect(ctx, wx + 37, 88, 2, 14, alpha(p.curtainDark, 0.7));
      // flower box
      C.rect(ctx, wx - 5, 132, 50, 5, trim);
      C.rect(ctx, wx - 3, 134, 46, 4, "#7f5b46");
      for (let i = 0; i < 5; i++) {
        const fx = wx + 2 + i * 9;
        C.rect(ctx, fx, 132, 1, 4, "#5f7f52");
        C.rect(ctx, fx - 1, 130, 3, 3, i % 2 ? p.accent : p.accentSoft);
      }
      if (index === 0 && lit) C.rect(ctx, wx + 5, 98, 2, 2, "rgba(255, 252, 230, 0.6)");
    });

    // door
    C.rect(ctx, 130, 106, 62, 79, trim);
    C.rect(ctx, 134, 111, 54, 72, "#a86d4c");
    for (let x = 140; x < 186; x += 10) C.rect(ctx, x, 113, 1, 68, "rgba(70, 41, 28, 0.28)");
    C.rect(ctx, 134, 111, 54, 3, "rgba(255, 222, 177, 0.22)");
    C.rect(ctx, 141, 119, 40, 21, trim);
    C.rect(ctx, 143, 121, 36, 17, glass2);
    C.rect(ctx, 159, 121, 2, 17, trim);
    C.circle(ctx, 176, 158, 2.2, "#ffe3a0");
    // tiny wreath on the door
    C.circle(ctx, 161, 153, 8, "#5d7b51");
    C.circle(ctx, 161, 153, 4.5, "#9a6b50");
    C.rect(ctx, 158, 148, 2, 2, p.accent);
    C.rect(ctx, 164, 155, 2, 2, p.accentSoft);

    // porch light + step
    C.rect(ctx, 194, 111, 5, 7, trim);
    C.rect(ctx, 195, 113, 3, 4, lit ? "#ffe4a0" : "#d7c39e");
    C.rect(ctx, 130, 184, 62, 4, "#9e8d79");
    C.rect(ctx, 137, 188, 48, 3, "#b7a58c");
  }

  function drawTree(ctx, p, phase, t) {
    const tx = 584;
    const base = 190;
    C.ellipse(ctx, tx, base + 2, 24, 6, "rgba(35, 24, 18, 0.2)");
    C.poly(ctx, [[tx - 8, base], [tx - 4, 136], [tx + 4, 136], [tx + 9, base]], p.treeTrunk);
    C.rect(ctx, tx - 2, 142, 3, 46, alpha("#ffe5c2", 0.15));
    C.line(ctx, tx, 146, tx - 17, 128, p.treeTrunk, 3);
    C.line(ctx, tx, 151, tx + 17, 127, p.treeTrunk, 3);
    const sway = Math.sin(t * 0.8) * 1.2;
    const leaves = [
      [tx - 23, 119, 19, p.treeLeaf2],
      [tx + 22, 118, 20, p.treeLeaf],
      [tx, 102, 28, p.treeLeaf],
      [tx - 12, 91, 17, p.treeLeaf2],
      [tx + 13, 92, 16, p.treeLeaf],
      [tx, 121, 22, p.treeLeaf2]
    ];
    for (let i = 0; i < leaves.length; i++) {
      C.circle(ctx, leaves[i][0] + sway, leaves[i][1], leaves[i][2], leaves[i][3]);
    }
    C.circle(ctx, tx - 9 + sway, 92, 9, alpha("#ffebd3", 0.23));
    C.circle(ctx, tx + 12 + sway, 108, 8, alpha(p.treeLeaf, 0.7));
    if (phase.lamp > 0.2) {
      for (let i = 0; i < 5; i++) C.rect(ctx, tx - 20 + i * 10 + sway, 110 + (i % 3) * 9, 3, 3, p.accentSoft);
    }
  }

  function drawFence(ctx, p) {
    const picket = "#d8c39f";
    const picketDark = "#b59b78";
    // back fence
    for (let x = 300; x < 640; x += 22) {
      C.rect(ctx, x, 114, 10, 22, picket);
      C.poly(ctx, [[x, 114], [x + 5, 109], [x + 10, 114]], picket);
      C.rect(ctx, x, 114, 10, 2, "#f0dfc0");
      C.rect(ctx, x + 8, 118, 2, 15, alpha(picketDark, 0.6));
    }
    C.rect(ctx, 292, 119, 348, 3, picketDark);
    C.rect(ctx, 292, 130, 348, 3, picketDark);
    C.rect(ctx, 292, 119, 348, 1, alpha("#fff0d0", 0.35));
  }

  function drawBottomFence(ctx, p) {
    const picket = "#cdb894";
    const picketDark = "#ad9673";
    for (let x = 14; x < W; x += 24) {
      C.rect(ctx, x, 350, 11, 13, picket);
      C.poly(ctx, [[x, 350], [x + 5, 345], [x + 11, 350]], picket);
      C.rect(ctx, x, 350, 11, 2, "#ead8b5");
    }
    C.rect(ctx, 0, 352, W, 3, picketDark);
    C.rect(ctx, 0, 357, W, 2, alpha("#5b3d2d", 0.35));
  }

  function drawPath(ctx, p) {
    const stones = [[158, 193], [156, 214], [161, 234], [154, 254], [162, 274], [155, 294], [161, 314], [156, 334]];
    for (let i = 0; i < stones.length; i++) {
      const x = stones[i][0];
      const y = stones[i][1];
      C.ellipse(ctx, x + 1, y + 2, 13, 5, "rgba(38, 30, 20, 0.16)");
      C.panel(ctx, x - 12, y - 3, 24, 7, i % 2 ? "#c8b69c" : "#d6c5a9", 3);
      C.rect(ctx, x - 8, y - 3, 10, 1, "rgba(255, 246, 222, 0.35)");
    }
    // branch path toward the field gate
    const branch = [[181, 249], [203, 247], [226, 250], [249, 248], [272, 251], [295, 248], [318, 250], [336, 248]];
    for (let i = 0; i < branch.length; i++) {
      const x = branch[i][0];
      const y = branch[i][1];
      C.ellipse(ctx, x + 1, y + 2, 11, 4, "rgba(38, 30, 20, 0.13)");
      C.panel(ctx, x - 10, y - 2, 20, 6, "#c9b99f", 3);
      C.rect(ctx, x - 7, y - 2, 8, 1, "rgba(255, 246, 222, 0.3)");
    }
  }

  function drawFlowerBed(ctx, p, st, t) {
    const season = st.snapshot.seasonKey;
    C.ellipse(ctx, 113, 338, 79, 7, "rgba(38, 28, 19, 0.18)");
    C.rect(ctx, 38, 254, 150, 82, "#6d4c39");
    C.panel(ctx, 42, 258, 142, 74, "#76513d", 4);
    C.rect(ctx, 42, 258, 142, 3, "rgba(255, 228, 188, 0.14)");
    for (let y = 272; y < 328; y += 18) C.rect(ctx, 48, y, 132, 2, "rgba(46, 29, 20, 0.23)");

    let colors;
    if (season === "winter") colors = ["#dceaf0", "#f6fcff", "#bfd7dc", "#c8dfe6"];
    else if (season === "summer") colors = [p.accent, "#fff0c7", "#e88f70", p.accentSoft];
    else if (season === "autumn") colors = ["#e9b553", "#d58a4a", "#f3d780", "#b86645"];
    else colors = [p.accent, "#fff0f5", "#ffe58a", p.accentSoft];

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        const fx = 56 + col * 21 + (row % 2) * 6;
        const fy = 271 + row * 19;
        const sway = Math.sin(t * 1.3 + row + col * 0.7) * 1;
        if (season === "winter") {
          C.ellipse(ctx, fx, fy + 3, 8, 3, "#eef7fa");
          C.rect(ctx, fx - 3 + sway, fy - 3, 2, 6, "#53724e");
          C.rect(ctx, fx + 2 + sway, fy - 2, 2, 5, "#53724e");
          C.rect(ctx, fx - 1 + sway, fy - 7, 3, 3, colors[(row + col) % colors.length]);
        } else if (season === "autumn") {
          C.rect(ctx, fx + sway, fy - 5, 1, 6, "#6a8a55");
          C.circle(ctx, fx + sway, fy - 7, 4, colors[(row + col) % colors.length]);
          C.circle(ctx, fx + sway, fy - 7, 1.5, "#8f5b3c");
          C.rect(ctx, fx + 3, fy - 1, 4, 2, "#6a8a55");
        } else {
          C.rect(ctx, fx + sway, fy - 5, 1, 6, "#5f8354");
          C.rect(ctx, fx + (col % 2 ? 2 : -3), fy - 2, 3, 2, "#6e935d");
          const petal = colors[(row + col) % colors.length];
          C.circle(ctx, fx - 2 + sway, fy - 7, 2.3, petal);
          C.circle(ctx, fx + 2 + sway, fy - 7, 2.3, petal);
          C.circle(ctx, fx + sway, fy - 10, 2.3, petal);
          C.circle(ctx, fx + sway, fy - 7, 1.3, "#ffe6a0");
        }
      }
    }
    // little heart plant marker
    C.rect(ctx, 182, 322, 3, 15, "#79563f");
    C.rect(ctx, 176, 315, 15, 10, "#dfc79f");
    C.rect(ctx, 181, 318, 2, 2, p.accent);
    C.rect(ctx, 184, 318, 2, 2, p.accent);
    C.rect(ctx, 182, 320, 3, 2, p.accent);
    C.rect(ctx, 183, 322, 1, 1, p.accent);
  }

  function drawField(ctx, p, st, t) {
    const season = st.snapshot.seasonKey;
    C.ellipse(ctx, 470, 329, 132, 8, "rgba(38, 28, 19, 0.18)");
    C.rect(ctx, 340, 200, 260, 126, "#6f4d36");
    C.panel(ctx, 344, 204, 252, 118, "#81573c", 4);
    C.rect(ctx, 344, 204, 252, 3, "rgba(255, 226, 180, 0.13)");
    for (let y = 218; y < 320; y += 20) {
      C.rect(ctx, 350, y, 240, 3, "rgba(45, 28, 19, 0.25)");
      C.rect(ctx, 350, y + 3, 240, 1, "rgba(255, 225, 180, 0.08)");
    }

    const rows = [232, 252, 272, 292, 312];
    for (let r = 0; r < rows.length; r++) {
      const y = rows[r];
      for (let c = 0; c < 13; c++) {
        const x = 360 + c * 19 + (r % 2) * 2;
        const sway = Math.sin(t * 1.1 + c * 0.6 + r) * 0.8;
        if (season === "winter") {
          C.ellipse(ctx, x, y, 8, 3, "#e5f0f4");
          C.circle(ctx, x - 2 + sway, y - 3, 4, "#6b8a6a");
          C.circle(ctx, x + 3 + sway, y - 2, 3.4, "#7e9e7c");
          C.ellipse(ctx, x + sway, y - 6, 4, 2, "#f6fcff");
        } else if (season === "autumn") {
          C.rect(ctx, x + sway, y - 14, 2, 16, "#c69b4c");
          C.circle(ctx, x + sway, y - 16, 3.4, "#edc35b");
          C.rect(ctx, x + 3 + sway, y - 10, 3, 1, "#d5ae5b");
          if (r === 4 && c % 3 === 0) {
            C.ellipse(ctx, x + 1, y + 4, 7, 5, "#d88a3c");
            C.rect(ctx, x, y, 2, 4, "#6f8f54");
          }
        } else if (season === "summer") {
          C.rect(ctx, x + sway, y - 10, 2, 11, "#4d7e48");
          C.circle(ctx, x - 4 + sway, y - 9, 5.5, "#5c9555");
          C.circle(ctx, x + 4 + sway, y - 8, 5.5, "#4f864a");
          C.circle(ctx, x + sway, y - 14, 5.2, "#6aa55e");
          C.circle(ctx, x - 3 + sway, y - 9, 1.7, c % 2 ? "#e6634e" : "#f0bb4e");
          C.circle(ctx, x + 4 + sway, y - 8, 1.7, c % 3 ? "#e6634e" : "#f0bb4e");
        } else {
          C.rect(ctx, x + sway, y - 7, 1, 8, "#4f7e49");
          C.rect(ctx, x - 3 + sway, y - 8, 3, 2, "#5d9155");
          C.rect(ctx, x + 1 + sway, y - 9, 3, 2, "#5d9155");
          C.rect(ctx, x - 1 + sway, y - 11, 2, 2, r % 2 ? "#f6e7a0" : "#f2b8c5");
          C.rect(ctx, x + 1 + sway, y - 5, 2, 1, "#6b9a61");
        }
      }
    }

    // wooden field border
    C.rect(ctx, 340, 200, 260, 5, "#5a3d2c");
    C.rect(ctx, 340, 322, 260, 5, "#5a3d2c");
    C.rect(ctx, 340, 200, 5, 126, "#5a3d2c");
    C.rect(ctx, 595, 200, 5, 126, "#5a3d2c");

    // scarecrow
    C.rect(ctx, 574, 221, 3, 38, "#8f6a4e");
    C.rect(ctx, 563, 235, 25, 4, "#a47c5b");
    C.rect(ctx, 573, 230, 5, 6, "#f3dfbd");
    C.rect(ctx, 571, 239, 10, 10, "#b36f5e");
    C.poly(ctx, [[567, 227], [581, 227], [579, 221], [570, 221]], "#d8ad64");
    C.rect(ctx, 567, 227, 15, 2, "#b88b4d");
    C.rect(ctx, 571, 231, 2, 2, "#4e382d");
    C.rect(ctx, 578, 231, 2, 2, "#4e382d");
    C.rect(ctx, 575, 235, 2, 1, "#8c5a49");

    // little leaf sign
    C.rect(ctx, 349, 191, 3, 17, "#7a5941");
    C.rect(ctx, 354, 188, 50, 17, "#e4cba1");
    C.rect(ctx, 356, 190, 46, 2, "rgba(255, 248, 220, 0.45)");
    C.rect(ctx, 361, 196, 2, 5, "#6b965c");
    C.rect(ctx, 359, 198, 6, 2, "#6b965c");
    C.rect(ctx, 367, 193, 3, 3, "#e9b64f");
    C.rect(ctx, 374, 195, 3, 2, "#c97b5a");
    C.rect(ctx, 381, 193, 3, 3, "#7c9d62");
    C.rect(ctx, 388, 195, 3, 2, "#e0bd6a");
  }

  function drawBench(ctx, p, st, t) {
    C.ellipse(ctx, 252, 306, 39, 5, "rgba(38, 28, 19, 0.18)");
    // legs
    C.rect(ctx, 226, 289, 4, 18, "#674638");
    C.rect(ctx, 274, 289, 4, 18, "#674638");
    // back rest
    C.rect(ctx, 223, 278, 58, 4, "#8e6145");
    C.rect(ctx, 223, 285, 58, 4, "#8e6145");
    C.rect(ctx, 223, 278, 3, 26, "#6c4b38");
    C.rect(ctx, 278, 278, 3, 26, "#6c4b38");
    // seat
    C.rect(ctx, 221, 292, 62, 5, "#b7835a");
    C.rect(ctx, 222, 292, 60, 1, "rgba(255, 234, 200, 0.28)");
    C.rect(ctx, 221, 297, 62, 3, "#805a42");
    // soft cushion
    C.panel(ctx, 239, 283, 24, 10, p.accentSoft, 3);
    C.rect(ctx, 245, 286, 2, 2, p.accent);
    C.rect(ctx, 248, 286, 2, 2, p.accent);
    C.rect(ctx, 246, 288, 3, 2, p.accent);
  }

  function drawMailbox(ctx, p, st, t) {
    C.rect(ctx, 200, 218, 3, 24, "#76523c");
    C.panel(ctx, 188, 207, 26, 13, "#a77859", 4);
    C.rect(ctx, 188, 214, 26, 6, "#865b42");
    C.rect(ctx, 212, 206, 2, 15, "#c34e46");
    C.rect(ctx, 212, 206, 9, 5, "#d9655b");
    C.rect(ctx, 197, 211, 3, 2, p.accentSoft);
  }

  function drawForeground(ctx, p, st, t) {
    drawBottomFence(ctx, p);
    // taller grass tufts along the lower corners
    for (let i = 0; i < 22; i++) {
      const x = i < 11 ? 12 + i * 12 : 500 + (i - 11) * 11;
      C.rect(ctx, x, 340 - (i % 3) * 2, 1, 5, alpha(p.hillFar, 0.65));
      C.rect(ctx, x + 2, 338 - (i % 2) * 3, 1, 5, alpha(p.hillNear, 0.85));
    }
  }

  function drawSeasonBits(ctx, p, st, t) {
    const season = st.snapshot.seasonKey;
    const phase = st.snapshot.phase;
    if (season === "winter") {
      for (let i = 0; i < 30; i++) {
        const x = (hash(i + 5) * W + t * (6 + (i % 4) * 2)) % W;
        const y = (hash(i + 31) * H + t * (12 + (i % 3) * 4)) % H;
        C.rect(ctx, x, y, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1, "rgba(247, 252, 255, 0.75)");
      }
    } else if (season === "spring") {
      for (let i = 0; i < 12; i++) {
        const x = (hash(i + 8) * W + Math.sin(t * 0.7 + i) * 30) % W;
        const y = (hash(i + 29) * 250 + t * (5 + (i % 3) * 2)) % 250 + 32;
        C.rect(ctx, x, y, 2, 1, i % 2 ? alpha(p.accent, 0.65) : "rgba(255, 235, 240, 0.65)");
      }
    } else if (season === "autumn") {
      for (let i = 0; i < 10; i++) {
        const x = (hash(i + 2) * W + Math.sin(t * 0.8 + i) * 24) % W;
        const y = (hash(i + 19) * 240 + t * (7 + (i % 3) * 2)) % 240 + 42;
        C.rect(ctx, x, y, 3, 2, i % 2 ? "#d99a52" : "#bc6f45");
      }
    } else if (phase.lamp > 0.45) {
      for (let i = 0; i < 10; i++) {
        const x = 30 + hash(i + 11) * 580 + Math.sin(t * 0.6 + i) * 12;
        const y = 130 + hash(i + 23) * 190 + Math.cos(t * 0.8 + i) * 8;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        glow(ctx, x, y, 5, "rgba(255, 235, 140, 0.55)");
        ctx.restore();
      }
    }
  }

  function drawAtmosphere(ctx, p, st, t) {
    const phase = st.snapshot.phase;
    const lamp = phase.lamp || 0;

    // window and porch light pools when it gets dark
    if (lamp > 0.06) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      glow(ctx, 92, 109, 64, "rgba(255, 207, 128, " + (0.28 * lamp) + ")");
      glow(ctx, 227, 109, 64, "rgba(255, 207, 128, " + (0.25 * lamp) + ")");
      glow(ctx, 158, 156, 54, "rgba(255, 196, 121, " + (0.22 * lamp) + ")");
      glow(ctx, 196, 114, 27, "rgba(255, 212, 134, " + (0.3 * lamp) + ")");
      ctx.restore();
    }

    drawSeasonBits(ctx, p, st, t);

    if (phase.ambient && phase.ambient !== "rgba(255, 255, 255, 0)") {
      ctx.save();
      ctx.globalCompositeOperation = phase.ambientMode || "multiply";
      ctx.fillStyle = phase.ambient;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // soft vignette
    const v = ctx.createRadialGradient(W / 2, H * 0.5, 130, W / 2, H * 0.5, 430);
    v.addColorStop(0, "rgba(24, 18, 10, 0)");
    v.addColorStop(0.8, "rgba(24, 18, 10, 0.015)");
    v.addColorStop(1, "rgba(24, 18, 10, 0.22)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  function draw(ctx, st, now, dt) {
    const p = S.palette(st);
    const t = now / 1000;
    const phase = st.snapshot.phase;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);

    drawSky(ctx, p, phase, t);
    drawHills(ctx, p);
    drawGround(ctx, p);
    drawHouse(ctx, p, phase, t);
    drawFence(ctx, p);
    drawPath(ctx, p);
    drawFlowerBed(ctx, p, st, t);
    drawField(ctx, p, st, t);
    drawBench(ctx, p, st, t);
    drawMailbox(ctx, p, st, t);

    // The tree is sorted together with the characters by its base line.
    // That keeps the fence behind its trunk and lets a character behind the
    // tree be covered by the canopy, while someone in front stays visible.
    const renderables = [];
    Object.keys(st.characters).forEach(function (key) {
      const ch = st.characters[key];
      if (ch) {
        renderables.push({
          y: ch.y,
          fn: function () { S.drawCharacter(ctx, ch, p, t, false, null); }
        });
      }
    });
    renderables.push({
      y: 190,
      fn: function () { drawTree(ctx, p, phase, t); }
    });
    renderables.sort(function (a, b) { return a.y - b.y; });
    for (let i = 0; i < renderables.length; i++) renderables[i].fn();

    drawForeground(ctx, p, st, t);
    drawAtmosphere(ctx, p, st, t);
    S.drawParticles(ctx);
    S.drawHoverAndMarker(ctx, st, t);
  }

  window.CABIN_OUTDOOR = {
    W: W,
    H: H,
    bounds: bounds,
    SOLIDS: SOLIDS,
    LAYOUT: LAYOUT,
    draw: draw
  };
})();
