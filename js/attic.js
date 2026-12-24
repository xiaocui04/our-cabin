/* =========================================================
   我们的小屋 · 阁楼储物间 / 地窖
   ---------------------------------------------------------
   天花板活板门上去是阁楼，地板盖板下去是地窖。
   两个小房间共用一套画法，只是色调和摆设不同。
   阁楼里放标本柜、旧箱子、旧相册和窗；地窖里放腌菜坛、
   木桶、煤油灯和一小堆土豆。都能走回去。
   ========================================================= */

(function () {
  "use strict";

  const W = 640;
  const H = 360;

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

  function glow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(0.45, color);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // ---- layouts (interaction points + collision) ----
  const ATTIC_LAYOUT = {
    cabinet: {
      interact: { x: 180, y: 258 },
      hover: { x: 180, y: 168 },
      hit: { x: 110, y: 120, w: 140, h: 150 }
    },
    box: {
      interact: { x: 420, y: 262 },
      hover: { x: 420, y: 200 },
      hit: { x: 360, y: 190, w: 120, h: 84 }
    },
    display: {
      interact: { x: 300, y: 250 },
      hover: { x: 398, y: 206 },
      hit: { x: 268, y: 150, w: 260, h: 38 }
    },
    album: {
      interact: { x: 520, y: 250 },
      hover: { x: 520, y: 214 },
      hit: { x: 486, y: 196, w: 72, h: 58 }
    },
    hatch: {
      interact: { x: 320, y: 300 },
      hover: { x: 320, y: 286 },
      hit: { x: 276, y: 276, w: 88, h: 44 }
    }
  };
  const ATTIC_SOLIDS = [
    { x: 110, y: 120, w: 140, h: 150 },
    { x: 360, y: 190, w: 120, h: 84 },
    { x: 486, y: 196, w: 72, h: 58 }
  ];
  const ATTIC_BOUNDS = { left: 46, right: 596, top: 232, bottom: 336 };

  const CELLAR_LAYOUT = {
    jars: {
      interact: { x: 170, y: 258 },
      hover: { x: 170, y: 186 },
      hit: { x: 100, y: 150, w: 144, h: 116 }
    },
    barrels: {
      interact: { x: 420, y: 262 },
      hover: { x: 420, y: 210 },
      hit: { x: 360, y: 190, w: 120, h: 86 }
    },
    potatoes: {
      interact: { x: 520, y: 268 },
      hover: { x: 520, y: 228 },
      hit: { x: 482, y: 208, w: 78, h: 66 }
    },
    hatch: {
      interact: { x: 320, y: 300 },
      hover: { x: 320, y: 286 },
      hit: { x: 276, y: 276, w: 88, h: 44 }
    }
  };
  const CELLAR_SOLIDS = [
    { x: 100, y: 150, w: 144, h: 116 },
    { x: 360, y: 190, w: 120, h: 86 },
    { x: 482, y: 208, w: 78, h: 66 }
  ];
  const CELLAR_BOUNDS = { left: 46, right: 596, top: 232, bottom: 336 };

  function drawAttic(ctx, st, now, dt) {
    const t = now / 1000;
    const season = st.snapshot.seasonKey;
    const night = st.snapshot.phase.key === "evening" || st.snapshot.phase.key === "night";
    const lamp = night ? 1 : 0.35;

    // sloped roof background
    C.rect(ctx, 0, 0, W, H, "#4a3a2c");
    C.poly(ctx, [[0, 0], [W, 0], [W, 150], [0, 150]], "#3e3127");
    // roof beams
    for (let i = 0; i < 6; i++) {
      const bx = 20 + i * 110;
      C.poly(ctx, [[bx, 0], [bx + 26, 0], [bx + 120, 150], [bx + 94, 150]], "#5a4634");
      C.line(ctx, bx + 26, 0, bx + 120, 150, "#6d5742", 2);
    }
    C.rect(ctx, 0, 146, W, 10, "#3a2d23");
    C.rect(ctx, 0, 146, W, 2, "#6b5540");
    // wall
    C.rect(ctx, 0, 156, W, 150, "#5b4735");
    for (let y = 164; y < 300; y += 16) C.rect(ctx, 0, y, W, 1, "rgba(30, 20, 14, 0.35)");
    for (let x = 0; x < W; x += 70) C.rect(ctx, x, 156, 1, 146, "rgba(30, 20, 14, 0.25)");
    // floor
    C.rect(ctx, 0, 304, W, H - 304, "#6d4c37");
    for (let x = 0; x < W; x += 42) C.rect(ctx, x, 304, 1, H - 304, "rgba(40, 26, 18, 0.3)");
    C.rect(ctx, 0, 304, W, 3, "rgba(255, 226, 180, 0.14)");

    // round window with sky
    const wx = 486, wy = 58, wr = 40;
    C.circle(ctx, wx, wy, wr + 6, "#6b5540");
    C.circle(ctx, wx, wy, wr, night ? "#22304f" : (st.snapshot.weather && st.snapshot.weather.key === "rain" ? "#7b8794" : "#a9d4e2"));
    if (night) {
      for (let i = 0; i < 8; i++) C.rect(ctx, wx - 26 + hash(i + 3) * 52, wy - 26 + hash(i + 9) * 40, 1, 1, "rgba(255, 240, 200, 0.85)");
      C.circle(ctx, wx + 12, wy - 8, 11, "#f3eccf");
      C.circle(ctx, wx + 16, wy - 11, 9, "#22304f");
    } else {
      C.circle(ctx, wx - 10, wy - 10, 9, "#fff1b0");
      C.ellipse(ctx, wx + 8, wy - 14, 14, 5, "rgba(255, 255, 255, 0.7)");
      C.ellipse(ctx, wx - 14, wy + 8, 11, 4, "rgba(255, 255, 255, 0.55)");
    }
    C.rect(ctx, wx - 2, wy - wr, 4, wr * 2, "#6b5540");
    C.rect(ctx, wx - wr, wy - 2, wr * 2, 4, "#6b5540");
    // dust motes in the window light
    if (!night) {
      for (let i = 0; i < 10; i++) {
        const dx = wx - 30 + (hash(i + 2) * 60 + t * 3) % 60;
        const dy = wy + 10 + ((hash(i + 7) * 60 + t * 2) % 60);
        C.rect(ctx, dx, dy, 1, 1, "rgba(255, 244, 214, 0.35)");
      }
    }

    // specimen cabinet (left) — shows collection progress
    const collected = (st.data && st.data.specimens && st.data.specimens.length) || 0;
    const total = 6;
    C.rect(ctx, 108, 118, 146, 154, "#4b3324");
    C.rect(ctx, 112, 122, 138, 146, "#6a4a33");
    C.rect(ctx, 112, 122, 138, 4, "rgba(255, 226, 180, 0.2)");
    for (let row = 0; row < 2; row++) {
      const sy = 128 + row * 70;
      C.rect(ctx, 118, sy, 126, 62, "#3a2a20");
      C.rect(ctx, 118, sy, 126, 2, "#8a6647");
      for (let col = 0; col < 3; col++) {
        const sx = 128 + col * 40;
        const index = row * 3 + col;
        // glass frame
        C.rect(ctx, sx, sy + 8, 32, 42, "#2a2019");
        C.rect(ctx, sx + 2, sy + 10, 28, 38, collected > index ? "#f3e7cd" : "#3f342c");
        if (collected > index) {
          const icons = ["🦋", "🌼", "🍂", "🌈", "✨", "❄"];
          ctx.font = "20px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#4a3224";
          ctx.fillText(icons[index], sx + 16, sy + 30);
        } else {
          C.rect(ctx, sx + 10, sy + 26, 12, 2, "rgba(255, 240, 210, 0.22)");
          C.rect(ctx, sx + 15, sy + 21, 2, 12, "rgba(255, 240, 210, 0.22)");
        }
      }
      C.rect(ctx, 118, sy + 64, 126, 2, "#8a6647");
    }
    C.rect(ctx, 108, 268, 146, 6, "#3a2a20");
    C.rect(ctx, 118, 274, 10, 8, "#4b3324");
    C.rect(ctx, 236, 274, 10, 8, "#4b3324");
    // label
    C.rect(ctx, 144, 280, 72, 14, "#e9d6b1");
    C.rect(ctx, 150, 285, 60, 1, "rgba(90, 60, 40, 0.5)");
    C.rect(ctx, 156, 288, 48, 1, "rgba(90, 60, 40, 0.4)");
    // little count lights
    for (let i = 0; i < total; i++) C.rect(ctx, 148 + i * 10, 300, 6, 4, i < collected ? "#f2c55f" : "#5a4634");

    // old boxes (center-right)
    C.rect(ctx, 362, 214, 78, 58, "#8a6446");
    C.rect(ctx, 366, 218, 70, 50, "#a77a54");
    C.rect(ctx, 362, 214, 78, 8, "#6f4d34");
    C.rect(ctx, 398, 214, 6, 58, "#d9bf8e");
    C.rect(ctx, 440, 234, 56, 40, "#7d5a40");
    C.rect(ctx, 444, 238, 48, 32, "#98704e");
    C.rect(ctx, 440, 234, 56, 6, "#63452f");
    C.rect(ctx, 464, 234, 6, 40, "#d9bf8e");
    // a stack of books on the box
    C.rect(ctx, 376, 204, 40, 5, "#c77e80");
    C.rect(ctx, 380, 199, 34, 5, "#7cb968");
    C.rect(ctx, 384, 195, 28, 4, "#f2c55f");

    // old album (far right)
    C.rect(ctx, 488, 228, 66, 34, "#5c3f2d");
    C.rect(ctx, 492, 232, 58, 26, "#e7d2ad");
    C.rect(ctx, 496, 236, 22, 18, "#b7c7cf");
    C.circle(ctx, 507, 245, 6, "#8f6b50");
    C.rect(ctx, 524, 240, 22, 2, "rgba(90, 60, 40, 0.5)");
    C.rect(ctx, 524, 246, 16, 2, "rgba(90, 60, 40, 0.4)");
    C.rect(ctx, 488, 228, 66, 3, "#7d5a40");

    // ---- v2.1 collection shelf: gifts + old photos along the back wall ----
    drawCollectionShelf(ctx, st, t);

    // hatch in the floor (back to the cabin)
    C.rect(ctx, 278, 278, 84, 42, "#3f2d21");
    C.rect(ctx, 282, 282, 76, 34, "#7a563b");
    for (let x = 292; x < 356; x += 16) C.rect(ctx, x, 283, 1, 32, "rgba(40, 26, 18, 0.4)");
    C.rect(ctx, 282, 282, 76, 2, "#a67c54");
    C.circle(ctx, 342, 300, 4, "#d8b477");
    C.circle(ctx, 342, 300, 2, "#3f2d21");
    // ladder hint
    C.rect(ctx, 272, 278, 4, 46, "#6f4d34");
    C.rect(ctx, 364, 278, 4, 46, "#6f4d34");

    // hanging bulb / lantern
    const sway = Math.sin(t * 0.9) * 1.6;
    C.rect(ctx, 318, 0, 2, 64, "#2f251d");
    C.line(ctx, 319, 64, 319 + sway, 80, "#2f251d", 2);
    C.poly(ctx, [[319 + sway - 10, 80], [319 + sway + 10, 80], [319 + sway + 7, 96], [319 + sway - 7, 96]], night ? "#ffe3a0" : "#d8bd8f");
    C.circle(ctx, 319 + sway, 96, 4, night ? "#fff3c4" : "#e7d2a8");

    // dust and cobweb in the corner
    C.line(ctx, 0, 0, 48, 40, "rgba(230, 220, 200, 0.16)", 1);
    C.line(ctx, 48, 0, 0, 40, "rgba(230, 220, 200, 0.12)", 1);
    C.ellipse(ctx, 24, 20, 14, 14, "rgba(230, 220, 200, 0.06)");

    drawCharacters(ctx, st, t);
    drawAtmosphere(ctx, st, t, lamp, night, 318, 88);
  }

  function drawCellar(ctx, st, now, dt) {
    const t = now / 1000;
    const night = st.snapshot.phase.key === "evening" || st.snapshot.phase.key === "night";
    const lamp = 0.9;

    // stone walls
    C.rect(ctx, 0, 0, W, H, "#3d3a3a");
    C.rect(ctx, 0, 0, W, 132, "#353233");
    for (let row = 0; row < 7; row++) {
      const y = 10 + row * 20;
      for (let col = 0; col < 12; col++) {
        const x = 14 + col * 54 + (row % 2) * 27;
        const shade = hash(row * 13 + col * 7);
        C.rect(ctx, x, y, 48, 16, shade > 0.6 ? "#4a4645" : shade > 0.3 ? "#434040" : "#3f3c3c");
        C.rect(ctx, x, y, 48, 1, "rgba(255, 240, 220, 0.07)");
      }
    }
    C.rect(ctx, 0, 132, W, 14, "#2c2828");
    C.rect(ctx, 0, 132, W, 2, "rgba(255, 230, 200, 0.1)");
    // floor (dirt and flagstones)
    C.rect(ctx, 0, 146, W, H - 146, "#3a3029");
    for (let i = 0; i < 20; i++) {
      C.ellipse(ctx, hash(i + 3) * W, 170 + hash(i + 17) * 170, 26, 7, i % 2 ? "#443a31" : "#3d332c");
    }
    C.rect(ctx, 0, 304, W, H - 304, "#332a24");

    // shelves with pickle jars (left)
    C.rect(ctx, 102, 148, 140, 4, "#5c4636");
    C.rect(ctx, 102, 204, 140, 4, "#5c4636");
    C.rect(ctx, 102, 258, 140, 5, "#5c4636");
    C.rect(ctx, 104, 148, 4, 118, "#4f3b2c");
    C.rect(ctx, 236, 148, 4, 118, "#4f3b2c");
    const jarColors = ["#c9a24d", "#d87e5c", "#8ba85f", "#b56f8f", "#d9b463"];
    for (let row = 0; row < 2; row++) {
      const sy = row === 0 ? 202 : 256;
      for (let col = 0; col < 5; col++) {
        const jx = 116 + col * 25;
        C.rect(ctx, jx, sy - 26, 18, 26, "rgba(200, 225, 230, 0.35)");
        C.rect(ctx, jx + 2, sy - 14, 14, 13, jarColors[(row * 3 + col) % jarColors.length]);
        C.rect(ctx, jx - 1, sy - 31, 20, 6, "#8f7b62");
        C.rect(ctx, jx + 2, sy - 28, 14, 2, "rgba(255, 240, 210, 0.35)");
        C.rect(ctx, jx + 1, sy - 26, 2, 24, "rgba(255, 255, 255, 0.25)");
      }
    }
    // a sack of potatoes under the shelves
    C.ellipse(ctx, 176, 296, 30, 20, "#9c8563");
    C.ellipse(ctx, 176, 292, 24, 14, "#b39a72");
    C.rect(ctx, 160, 278, 32, 8, "#c2a983");
    for (let i = 0; i < 4; i++) C.ellipse(ctx, 162 + i * 9, 282 + (i % 2) * 4, 5, 3.5, "#d9b477");

    // wooden barrels (center-right)
    [378, 426].forEach(function (bx, i) {
      C.rect(ctx, bx, 216, 42, 56, "#7a563b");
      C.rect(ctx, bx + 3, 219, 36, 50, "#8f6847");
      for (let k = 0; k < 4; k++) C.rect(ctx, bx + 6 + k * 9, 220, 1, 48, "rgba(45, 30, 20, 0.35)");
      C.rect(ctx, bx - 2, 226, 46, 5, "#5b5148");
      C.rect(ctx, bx - 2, 256, 46, 5, "#5b5148");
      C.ellipse(ctx, bx + 21, 216, 21, 6, "#6a4a33");
      C.ellipse(ctx, bx + 21, 216, 17, 4, "#5a3d2a");
      C.rect(ctx, bx - 2, 226, 46, 1, "rgba(255, 230, 200, 0.16)");
    });

    // basket of sweet potatoes / corn (far right)
    C.ellipse(ctx, 520, 264, 36, 12, "#6f5238");
    C.rect(ctx, 488, 232, 64, 32, "#a07a4e");
    for (let k = 0; k < 5; k++) C.rect(ctx, 490 + k * 13, 234, 1, 28, "rgba(60, 40, 22, 0.35)");
    for (let k = 0; k < 3; k++) C.rect(ctx, 490, 238 + k * 9, 60, 1, "rgba(60, 40, 22, 0.3)");
    C.ellipse(ctx, 506, 232, 10, 6, "#d99a52");
    C.ellipse(ctx, 526, 230, 11, 6, "#e6b05f");
    C.ellipse(ctx, 518, 228, 9, 5, "#c9853e");
    C.ellipse(ctx, 536, 234, 8, 5, "#e0a350");
    C.rect(ctx, 488, 232, 64, 3, "#b89061");

    // floor hatch (up to the cabin)
    C.rect(ctx, 278, 278, 84, 42, "#2a211b");
    C.rect(ctx, 282, 282, 76, 34, "#6a4a33");
    for (let x = 292; x < 356; x += 16) C.rect(ctx, x, 283, 1, 32, "rgba(30, 20, 14, 0.4)");
    C.rect(ctx, 282, 282, 76, 2, "#96704e");
    C.circle(ctx, 342, 300, 4, "#d8b477");
    C.circle(ctx, 342, 300, 2, "#2a211b");
    // ladder
    C.rect(ctx, 272, 250, 4, 74, "#7a563b");
    C.rect(ctx, 364, 250, 4, 74, "#7a563b");
    for (let k = 0; k < 4; k++) C.rect(ctx, 272, 262 + k * 16, 96, 3, "#6a4a33");

    // hanging oil lamp
    const sway = Math.sin(t * 0.7) * 1.2;
    C.rect(ctx, 320, 0, 2, 58, "#241c17");
    C.line(ctx, 321, 58, 321 + sway, 76, "#241c17", 2);
    C.panel(ctx, 312 + sway, 76, 18, 22, "#b58a52", 4);
    C.rect(ctx, 316 + sway, 82, 10, 10, "rgba(255, 236, 170, 0.95)");
    C.circle(ctx, 321 + sway, 87, 3, "#fff7d6");

    // small glowing mushrooms on a beam
    for (let i = 0; i < 3; i++) {
      C.rect(ctx, 462 + i * 9, 190, 1, 6, "#cfc7b0");
      C.ellipse(ctx, 462 + i * 9, 189, 4, 2, "#bfe6c4");
    }

    drawCharacters(ctx, st, t);
    drawAtmosphere(ctx, st, t, lamp, night, 320, 86);
  }

  // shelf along the attic back wall (above the boxes) holding received gifts and old photos
  function drawCollectionShelf(ctx, st, t) {
    const gifts = (st.data && st.data.gifts) || [];
    const shelfY = 186;
    const sx = 270;
    const sw = 256;
    // wooden plank on small brackets
    C.rect(ctx, sx, shelfY, sw, 6, "#3f2c20");
    C.rect(ctx, sx, shelfY, sw, 2, "#8a6647");
    C.rect(ctx, sx, shelfY + 6, sw, 2, "rgba(20, 12, 8, 0.4)");
    for (let i = 0; i < 4; i++) C.rect(ctx, sx + 12 + i * 76, shelfY + 8, 4, 7, "#5a3d2b");
    // a row of gift boxes (one per received gift, at least one placeholder)
    const count = Math.min(4, Math.max(1, gifts.length));
    for (let i = 0; i < count; i++) {
      const gx = sx + 10 + i * 36;
      const col = ["#c95a5a", "#e2b04a", "#6ea0a8", "#b07bc4"][i % 4];
      C.rect(ctx, gx, shelfY - 18, 24, 18, "#8a6146");
      C.rect(ctx, gx + 1, shelfY - 17, 22, 16, col);
      C.rect(ctx, gx + 10, shelfY - 18, 4, 18, "#f4dfb0");
      C.rect(ctx, gx + 1, shelfY - 10, 22, 3, "#f4dfb0");
      // bow
      C.rect(ctx, gx + 7, shelfY - 22, 5, 4, "#f4dfb0");
      C.rect(ctx, gx + 12, shelfY - 22, 5, 4, "#f4dfb0");
      C.rect(ctx, gx + 10, shelfY - 21, 4, 3, "#f0c46a");
    }
    // old photos: tiny framed pictures leaning against the wall
    for (let i = 0; i < 4; i++) {
      const px = sx + 164 + i * 22;
      const py = shelfY - 22;
      C.rect(ctx, px, py, 18, 22, "#5c3f2d");
      C.rect(ctx, px + 1, py + 1, 16, 20, "#f0e2c6");
      const tones = ["#f3c5cd", "#b9dde6", "#f1d18b", "#d5e2ef"];
      C.rect(ctx, px + 3, py + 3, 12, 10, tones[i]);
      C.circle(ctx, px + 9, py + 8, 3, "#8f6b50");
      C.rect(ctx, px + 4, py + 15, 10, 1, "rgba(90, 60, 40, 0.45)");
      C.rect(ctx, px + 4, py + 17, 7, 1, "rgba(90, 60, 40, 0.35)");
    }
    // tiny label plaque on the shelf front
    C.rect(ctx, sx + 72, shelfY + 8, 50, 9, "#d9c39b");
    C.rect(ctx, sx + 78, shelfY + 11, 38, 1, "rgba(90, 60, 40, 0.5)");
    C.rect(ctx, sx + 84, shelfY + 14, 24, 1, "rgba(90, 60, 40, 0.4)");
  }

  function drawCharacters(ctx, st, t) {
    const S = window.CABIN_SCENE;
    if (!S || !S.drawCharacter) return;
    const p = window.CABIN_DATA.SEASONS[st.snapshot.seasonKey].palette;
    const keys = Object.keys(st.characters || {});
    const list = [];
    keys.forEach(function (k) {
      const ch = st.characters[k];
      if (ch) list.push(ch);
    });
    list.sort(function (a, b) { return a.y - b.y; });
    list.forEach(function (ch) {
      S.drawCharacter(ctx, ch, p, t, false, null);
    });
  }

  function drawAtmosphere(ctx, st, t, lamp, night, lx, ly) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    if (lamp > 0.2) glow(ctx, lx, ly, 150, "rgba(255, 205, 130, " + (0.22 * lamp) + ")");
    ctx.restore();
    // vignette
    const v = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 420);
    v.addColorStop(0, "rgba(10, 8, 6, 0)");
    v.addColorStop(1, "rgba(10, 8, 6, 0.45)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    // dust motes
    for (let i = 0; i < 12; i++) {
      const dx = (hash(i + 5) * W + t * (3 + i % 3)) % W;
      const dy = (hash(i + 23) * H + t * (1 + i % 2)) % H;
      C.rect(ctx, dx, dy, 1, 1, "rgba(255, 240, 210, " + (night ? 0.16 : 0.26) + ")");
    }
  }

  function draw(ctx, st, now, dt) {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    if (st.place === "cellar") drawCellar(ctx, st, now, dt);
    else drawAttic(ctx, st, now, dt);
    const S = window.CABIN_SCENE;
    if (S) {
      if (!st.noParticles) S.drawParticles(ctx);
      S.drawHoverAndMarker(ctx, st, now / 1000);
    }
  }

  window.CABIN_ATTIC = {
    W: W,
    H: H,
    draw: draw,
    ATTIC_LAYOUT: ATTIC_LAYOUT,
    ATTIC_SOLIDS: ATTIC_SOLIDS,
    ATTIC_BOUNDS: ATTIC_BOUNDS,
    CELLAR_LAYOUT: CELLAR_LAYOUT,
    CELLAR_SOLIDS: CELLAR_SOLIDS,
    CELLAR_BOUNDS: CELLAR_BOUNDS
  };
})();
