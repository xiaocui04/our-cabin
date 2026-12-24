/* =========================================================
   我们的小屋 · 像素场景
   ---------------------------------------------------------
   全部画面由 Canvas 手绘，没有外部图片。
   房间、窗外、火光、角色、光影、粒子都在这里。
   ========================================================= */

(function () {
  "use strict";

  const W = 640;
  const H = 360;
  const D = window.CABIN_DATA;

  const ROOM = {
    left: 26,
    right: W - 26,
    back: 112,
    front: H - 18,
    floor: 110
  };

  const CHAIRS = {
    left: {
      x: 223,
      y: 218,
      baseY: 208,
      seatX: 223,
      seatY: 219,
      facing: "right"
    },
    right: {
      x: 341,
      y: 222,
      baseY: 210,
      seatX: 341,
      seatY: 223,
      facing: "left"
    }
  };

  const LAYOUT = {
    bed: {
      interact: { x: 136, y: 176 },
      hover: { x: 82, y: 112 },
      hit: { x: 30, y: 96, w: 104, h: 108 }
    },
    chairLeft: {
      interact: { x: 223, y: 240 },
      hover: { x: 221, y: 198 },
      hit: { x: 204, y: 190, w: 38, h: 48 }
    },
    chairRight: {
      interact: { x: 341, y: 244 },
      hover: { x: 343, y: 200 },
      hit: { x: 322, y: 192, w: 38, h: 50 }
    },
    envelope: {
      interact: { x: 259, y: 230 },
      hover: { x: 263, y: 176 },
      hit: { x: 246, y: 168, w: 36, h: 28 }
    },
    gift: {
      interact: { x: 307, y: 232 },
      hover: { x: 305, y: 172 },
      hit: { x: 286, y: 163, w: 40, h: 34 }
    },
    door: {
      interact: { x: 442, y: 318 },
      hover: { x: 442, y: 300 },
      hit: { x: 416, y: 292, w: 52, h: 68 }
    },
    window: {
      interact: { x: 240, y: 132 },
      hover: { x: 240, y: 74 },
      hit: { x: 160, y: 22, w: 160, h: 98 }
    },
    bookshelf: {
      interact: { x: 556, y: 126 },
      hover: { x: 556, y: 90 },
      hit: { x: 514, y: 36, w: 96, h: 78 }
    },
    sofa: {
      interact: { x: 552, y: 258 },
      hover: { x: 552, y: 212 },
      hit: { x: 496, y: 186, w: 104, h: 70 }
    },
    tea: {
      interact: { x: 116, y: 296 },
      hover: { x: 116, y: 296 },
      hit: { x: 84, y: 284, w: 64, h: 54 }
    },
    lamp: {
      interact: { x: 600, y: 258 },
      hover: { x: 620, y: 176 },
      hit: { x: 604, y: 156, w: 30, h: 92 }
    },
    flowers: {
      interact: { x: 292, y: 140 },
      hover: { x: 292, y: 72 },
      hit: { x: 278, y: 68, w: 34, h: 36 }
    },
    fireplace: {
      interact: { x: 420, y: 208 },
      hover: { x: 420, y: 120 },
      hit: { x: 385, y: 76, w: 69, h: 116 }
    },
    diary: {
      interact: { x: 448, y: 268 },
      hover: { x: 446, y: 238 },
      hit: { x: 426, y: 236, w: 48, h: 30 }
    },
    radio: {
      interact: { x: 232, y: 142 },
      hover: { x: 230, y: 86 },
      hit: { x: 210, y: 70, w: 38, h: 34 }
    },
    postcard: {
      interact: { x: 150, y: 230 },
      hover: { x: 150, y: 220 },
      hit: { x: 134, y: 212, w: 34, h: 26 }
    },
    windchime: {
      interact: { x: 304, y: 140 },
      hover: { x: 304, y: 52 },
      hit: { x: 292, y: 22, w: 26, h: 58 }
    },
    versionplaque: {
      interact: { x: 140, y: 132 },
      hover: { x: 132, y: 56 },
      hit: { x: 112, y: 48, w: 40, h: 28 }
    },
    attic: {
      interact: { x: 138, y: 130 },
      hover: { x: 72, y: 62 },
      hit: { x: 50, y: 56, w: 44, h: 32 }
    },
    birdfeeder: {
      interact: { x: 252, y: 140 },
      hover: { x: 252, y: 118 },
      hit: { x: 238, y: 116, w: 28, h: 26 }
    },
    cellar: {
      interact: { x: 452, y: 310 },
      hover: { x: 452, y: 326 },
      hit: { x: 428, y: 316, w: 48, h: 28 }
    }
  };

  const WIN = {
    x: 164,
    y: 22,
    w: 152,
    h: 84,
    innerX: 174,
    innerY: 29,
    innerW: 132,
    innerH: 65
  };

  const STRING_BULBS = [];

  const C = {
    rect(ctx, x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    },
    ellipse(ctx, cx, cy, rx, ry, color) {
      ctx.fillStyle = color;
      for (let dy = -ry; dy <= ry; dy++) {
        const dx = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
        ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), Math.max(1, dx * 2), 1);
      }
    },
    circle(ctx, cx, cy, r, color) {
      ctx.fillStyle = color;
      for (let dy = -r; dy <= r; dy++) {
        const dx = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
        ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), Math.max(1, dx * 2 + 1), 1);
      }
    },
    line(ctx, x0, y0, x1, y1, color) {
      let a = Math.round(x0);
      let b = Math.round(y0);
      const c = Math.round(x1);
      const d = Math.round(y1);
      const dx = Math.abs(c - a);
      const sx = a < c ? 1 : -1;
      const dy = -Math.abs(d - b);
      const sy = b < d ? 1 : -1;
      let err = dx + dy;
      ctx.fillStyle = color;
      for (let guard = 0; guard < 600; guard++) {
        ctx.fillRect(a, b, 1, 1);
        if (a === c && b === d) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; a += sx; }
        if (e2 <= dx) { err += dx; b += sy; }
      }
    },
    panel(ctx, x, y, w, h, color, cut) {
      const k = cut || 4;
      ctx.fillStyle = color;
      ctx.fillRect(x + k, y, w - k * 2, h);
      ctx.fillRect(x, y + k, w, h - k * 2);
      ctx.fillRect(x + Math.floor(k / 2), y + Math.floor(k / 2), w - k, h - k);
    },
    poly(ctx, points, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
      ctx.closePath();
      ctx.fill();
    }
  };

  let particles = [];

  function alpha(hex, a) {
    if (!hex || hex[0] !== "#") return hex;
    let h = hex.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }

  function rand(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function palette(st) {
    const base = D.SEASONS[st.snapshot.seasonKey].palette;
    return window.CABIN_DECOR ? window.CABIN_DECOR.apply(base, st.data && st.data.decor) : base;
  }

  function draw(ctx, st, now, dt) {
    const p = palette(st);
    const t = now / 1000;
    updateParticles(dt || 0);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);

    if (st.place === "outdoor" && window.CABIN_OUTDOOR) {
      window.CABIN_OUTDOOR.draw(ctx, st, now, dt);
      return;
    }
    if (st.place === "pond" && window.CABIN_POND) {
      window.CABIN_POND.draw(ctx, st, now, dt);
      return;
    }
    if (st.place === "forest" && window.CABIN_FOREST) {
      window.CABIN_FOREST.draw(ctx, st, now, dt);
      return;
    }
    if ((st.place === "attic" || st.place === "cellar") && window.CABIN_ATTIC) {
      window.CABIN_ATTIC.draw(ctx, st, now, dt);
      return;
    }

    drawBase(ctx, p, st, t);
    drawRug(ctx, p, st, t);
    drawExtensionRugs(ctx, p, st, t);
    drawWindowLight(ctx, p, st, t);
    drawWindow(ctx, p, st, t);
    drawStringLights(ctx, p, st, t);
    drawWallDecor(ctx, p, st, t);
    drawExtensionWallDecor(ctx, p, st, t);
    drawFestivalDecor(ctx, p, st, t);
    drawAtticHatch(ctx, p, st, t);
    drawVersionPlaque(ctx, p, st, t, 132, 62);
    drawWindChime(ctx, p, st, t, 304, 24);
    drawRadio(ctx, p, st, t, 210, 70);

    const items = [];
    items.push({ y: 190, fn: () => drawFireplace(ctx, p, st, t) });
    items.push({ y: 199, fn: () => drawBed(ctx, p, st, t) });
    items.push({ y: 206, fn: () => drawChair(ctx, p, "left", st, t) });
    items.push({ y: 208, fn: () => drawChair(ctx, p, "right", st, t) });
    items.push({ y: 114, fn: () => drawBookshelf(ctx, p, st, t) });

    if (st.sit) {
      const who = st.sit.who;
      const ch = st.characters[who];
      if (ch) {
        items.push({
          y: 214,
          fn: () => drawCharacter(ctx, ch, p, t, true, st.sit.chair)
        });
      }
    }

    items.push({ y: 218, fn: () => drawTable(ctx, p, st, t) });
    items.push({ y: 251, fn: () => drawPlant(ctx, p, st, t) });
    items.push({ y: 238, fn: () => drawFloorLamp(ctx, p, st, t) });
    items.push({ y: 250, fn: () => drawSofa(ctx, p, st, t) });
    items.push({ y: 339, fn: () => drawTeaNook(ctx, p, st, t) });
    items.push({ y: 346, fn: () => drawIndoorDoor(ctx, p, st, t) });
    items.push({ y: 339, fn: () => drawFloorTrapdoor(ctx, p, st, t) });
    items.push({ y: 252, fn: () => drawDiary(ctx, p, st, t, 430, 236) });
    items.push({ y: 244, fn: () => drawPostcard(ctx, p, st, t, 134, 214) });

    Object.keys(st.characters).forEach((key) => {
      const ch = st.characters[key];
      if (!ch) return;
      if (st.sit && st.sit.who === key) return;
      if (st.sleeping && st.sleeping.who === key) return;
      items.push({
        y: ch.y,
        fn: () => drawCharacter(ctx, ch, p, t, false, null)
      });
    });

    items.sort((a, b) => a.y - b.y);
    for (let i = 0; i < items.length; i++) items[i].fn();

    drawForegroundAmbience(ctx, p, st, t);
    drawLighting(ctx, p, st, t);
    drawParticles(ctx);
    drawHoverAndMarker(ctx, st, t);

    // A tiny inner frame shadow keeps the illustration feeling like a diorama.
    const vg = ctx.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 420);
    vg.addColorStop(0, "rgba(18, 10, 8, 0)");
    vg.addColorStop(1, "rgba(18, 10, 8, 0.18)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  /* ------------------------------------------------------------------ *
   * room
   * ------------------------------------------------------------------ */

  function drawBase(ctx, p, st, t) {
    C.rect(ctx, 0, 0, W, H, p.wall);

    // wallpaper stripes
    for (let x = 0; x < W; x += 26) {
      C.rect(ctx, x, 0, 10, 108, p.wallStripe);
    }

    // tiny sprig pattern
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 14; col++) {
        const x = 12 + col * 36 + (row % 2) * 18;
        const y = 15 + row * 22;
        const a = row % 2 ? 0.16 : 0.1;
        C.rect(ctx, x, y, 1, 4, alpha(p.wallDots, a));
        C.rect(ctx, x - 2, y + 1, 2, 1, alpha(p.wallDots, a));
        C.rect(ctx, x + 1, y + 2, 2, 1, alpha(p.wallDots, a));
        C.rect(ctx, x, y - 1, 1, 1, alpha(p.wallDots, a + 0.05));
      }
    }

    // warm wash from the ceiling
    const glow = ctx.createLinearGradient(0, 0, 0, 112);
    glow.addColorStop(0, "rgba(255, 235, 198, 0.1)");
    glow.addColorStop(0.55, "rgba(255, 240, 210, 0.02)");
    glow.addColorStop(1, "rgba(64, 37, 26, 0.14)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, 112);

    // wainscot
    C.rect(ctx, 0, 84, W, 26, p.wallStripe);
    C.rect(ctx, 0, 84, W, 2, p.trim);
    C.rect(ctx, 0, 86, W, 1, alpha("#fff4dd", 0.26));
    C.rect(ctx, 0, 106, W, 5, p.baseboard);
    C.rect(ctx, 0, 106, W, 1, alpha("#fff4dd", 0.18));
    C.rect(ctx, 0, 109, W, 2, alpha("#3d251c", 0.2));

    for (let x = 0; x < W; x += 34) {
      C.rect(ctx, x, 89, 1, 17, alpha(p.trimDark, 0.18));
      C.rect(ctx, x + 1, 89, 1, 16, alpha("#fff4dd", 0.08));
    }

    // floor boards
    C.rect(ctx, 0, 110, W, H - 110, p.floor);
    const floorRows = Math.ceil((H - 110) / 14);
    for (let i = 0; i < floorRows; i++) {
      const y = 110 + i * 14;
      C.rect(ctx, 0, y, W, 13, i % 2 ? p.floorAlt : p.floor);
      C.rect(ctx, 0, y, W, 1, alpha(p.floorLine, 0.36));
      C.rect(ctx, 0, y + 1, W, 1, alpha("#fff2d8", 0.05));
      const offset = (i % 2) * 47;
      for (let x = offset; x < W; x += 94) {
        C.rect(ctx, x, y + 1, 1, 12, alpha(p.floorLine, 0.22));
      }
      for (let k = 0; k < 6; k++) {
        const gx = 16 + Math.floor(rand(i * 17 + k * 5.7) * (W - 32));
        const gw = 2 + Math.floor(rand(i * 3 + k) * 5);
        C.rect(ctx, gx, y + 4 + (k % 3) * 3, gw, 1, alpha(p.floorLine, 0.12));
      }
    }

    // floor edge shading
    const leftShade = ctx.createLinearGradient(0, 0, 28, 0);
    leftShade.addColorStop(0, "rgba(53, 31, 22, 0.34)");
    leftShade.addColorStop(1, "rgba(53, 31, 22, 0)");
    ctx.fillStyle = leftShade;
    ctx.fillRect(0, 110, 28, H - 110);

    const rightShade = ctx.createLinearGradient(W, 0, W - 28, 0);
    rightShade.addColorStop(0, "rgba(53, 31, 22, 0.32)");
    rightShade.addColorStop(1, "rgba(53, 31, 22, 0)");
    ctx.fillStyle = rightShade;
    ctx.fillRect(W - 28, 110, 28, H - 110);

    // back wall shadow
    C.rect(ctx, 0, 108, W, 3, "rgba(55, 31, 21, 0.18)");
    C.rect(ctx, 0, 111, W, 2, "rgba(55, 31, 21, 0.1)");

    // room side wall hints
    C.rect(ctx, 0, 0, 5, H, "rgba(38, 22, 17, 0.28)");
    C.rect(ctx, W - 5, 0, 5, H, "rgba(38, 22, 17, 0.24)");
  }

  function drawRug(ctx, p, st, t) {
    const x = 163;
    const y = 134;
    const w = 204;
    const h = 118;

    C.ellipse(ctx, x + w / 2 + 3, y + h - 5, w / 2 - 5, 13, "rgba(48, 28, 20, 0.18)");

    // fringe
    for (let i = 0; i < 22; i++) {
      const fx = x + 14 + i * 8;
      C.rect(ctx, fx, y - 3, 2, 5, alpha(p.rugBorder, 0.6));
      C.rect(ctx, fx + 1, y + h - 1, 2, 5, alpha(p.rugBorder, 0.5));
    }

    C.panel(ctx, x + 4, y + 1, w - 8, h - 2, p.rugBorder, 10);
    C.panel(ctx, x + 10, y + 7, w - 20, h - 14, p.rugAlt, 8);
    C.panel(ctx, x + 18, y + 15, w - 36, h - 30, p.rug, 7);

    // woven border
    C.rect(ctx, x + 25, y + 22, w - 50, 2, alpha(p.rugDetail, 0.8));
    C.rect(ctx, x + 25, y + h - 26, w - 50, 2, alpha(p.rugDetail, 0.8));
    C.rect(ctx, x + 25, y + 24, 2, h - 48, alpha(p.rugDetail, 0.55));
    C.rect(ctx, x + w - 27, y + 24, 2, h - 48, alpha(p.rugDetail, 0.55));

    // little woven diamonds
    for (let i = 0; i < 6; i++) {
      const dx = x + 44 + i * 25;
      const dy = y + 39;
      C.rect(ctx, dx - 2, dy, 4, 1, alpha(p.rugDetail, 0.55));
      C.rect(ctx, dx - 1, dy - 1, 2, 3, alpha(p.rugDetail, 0.55));
    }
    for (let i = 0; i < 6; i++) {
      const dx = x + 44 + i * 25;
      const dy = y + h - 42;
      C.rect(ctx, dx - 2, dy, 4, 1, alpha(p.rugDetail, 0.5));
      C.rect(ctx, dx - 1, dy - 1, 2, 3, alpha(p.rugDetail, 0.5));
    }

    // center heart, mostly hidden by the table, but visible from the sides
    drawHeart(ctx, x + w / 2 - 7, y + 63, alpha(p.rugDetail, 0.5), 2);
  }

  function drawWindowLight(ctx, p, st, t) {
    const phase = st.snapshot.phase;
    let color = "rgba(255, 232, 169, 0.12)";
    if (phase.key === "dawn") color = "rgba(255, 189, 145, 0.12)";
    if (phase.key === "dusk") color = "rgba(255, 164, 102, 0.15)";
    if (phase.key === "evening") color = "rgba(255, 196, 119, 0.06)";
    if (phase.key === "night") color = "rgba(145, 177, 235, 0.055)";
    if (st.snapshot.weather && st.snapshot.weather.dim > 0.15) color = "rgba(178, 194, 214, 0.055)";

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 110, W, H - 110);
    ctx.clip();
    const g = ctx.createLinearGradient(180, 110, 320, 270);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255, 232, 169, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(176, 110);
    ctx.lineTo(302, 110);
    ctx.lineTo(390, 268);
    ctx.lineTo(120, 268);
    ctx.closePath();
    ctx.fill();

    // faint window shape on the floor
    ctx.fillStyle = "rgba(255, 240, 195, 0.035)";
    ctx.fillRect(204, 130, 18, 110);
    ctx.fillRect(264, 130, 18, 110);
    ctx.restore();
  }

  /* ------------------------------------------------------------------ *
   * window
   * ------------------------------------------------------------------ */

  function drawWindow(ctx, p, st, t) {
    const phase = st.snapshot.phase;

    // shadow and frame
    C.rect(ctx, WIN.x - 5, WIN.y - 5, WIN.w + 10, WIN.h + 12, "rgba(43, 25, 18, 0.26)");
    C.rect(ctx, WIN.x, WIN.y, WIN.w, WIN.h, p.trimDark);
    C.rect(ctx, WIN.x + 2, WIN.y + 2, WIN.w - 4, WIN.h - 4, p.trim);
    C.rect(ctx, WIN.x + 4, WIN.y + 4, WIN.w - 8, WIN.h - 8, "#5c4436");
    C.rect(ctx, WIN.x + 6, WIN.y + 5, WIN.w - 12, 2, alpha("#fff2d8", 0.22));

    ctx.save();
    ctx.beginPath();
    ctx.rect(WIN.innerX, WIN.innerY, WIN.innerW, WIN.innerH);
    ctx.clip();

    const skyInfo = windowSky(st);
    const sky = ctx.createLinearGradient(0, WIN.innerY, 0, WIN.innerY + WIN.innerH);
    sky.addColorStop(0, skyInfo.top);
    sky.addColorStop(0.68, skyInfo.bottom);
    sky.addColorStop(1, p.outsideSkyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(WIN.innerX, WIN.innerY, WIN.innerW, WIN.innerH);

    drawStars(ctx, p, st, t);
    drawCelestial(ctx, p, st, t);
    drawWindowClouds(ctx, p, st, t);
    drawWindowHills(ctx, p, st, t);
    drawWindowTree(ctx, p, st, t);
    drawWindowWeather(ctx, p, st, t);
    drawWindowRain(ctx, st, t);
    drawFestivalWindowSky(ctx, p, st, t);

    // glass reflection
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(WIN.innerX + 18, WIN.innerY);
    ctx.lineTo(WIN.innerX + 44, WIN.innerY);
    ctx.lineTo(WIN.innerX + 9, WIN.innerY + WIN.innerH);
    ctx.lineTo(WIN.innerX, WIN.innerY + WIN.innerH);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();

    // muntins
    C.rect(ctx, WIN.innerX + Math.floor(WIN.innerW / 2) - 2, WIN.innerY, 4, WIN.innerH, p.trimDark);
    C.rect(ctx, WIN.innerX + Math.floor(WIN.innerW / 2) - 1, WIN.innerY, 1, WIN.innerH, alpha("#f3d5a7", 0.4));
    C.rect(ctx, WIN.innerX, WIN.innerY + 31, WIN.innerW, 3, p.trimDark);
    C.rect(ctx, WIN.innerX, WIN.innerY + 31, WIN.innerW, 1, alpha("#f3d5a7", 0.32));

    // sill
    C.rect(ctx, WIN.x - 10, WIN.y + WIN.h - 1, WIN.w + 20, 7, p.trimDark);
    C.rect(ctx, WIN.x - 8, WIN.y + WIN.h, WIN.w + 16, 4, p.trim);
    C.rect(ctx, WIN.x - 8, WIN.y + WIN.h, WIN.w + 16, 1, alpha("#ffeac5", 0.35));
    C.rect(ctx, WIN.x - 4, WIN.y + WIN.h + 4, WIN.w + 8, 3, "rgba(57, 33, 22, 0.28)");

    // winter: a tiny bird feeder on the right side of the sill; feeding brings birds
    if (st.snapshot.seasonKey === "winter") drawWindowBirdFeeder(ctx, p, st, t);

    // vase and candle on the sill
    drawSillProps(ctx, p, st, t);
    drawCurtains(ctx, p, st, t);
  }

  function drawWindowBirdFeeder(ctx, p, st, t) {
    const fx = 246, fy = 120;
    // little wooden tray hooked to the sill
    C.rect(ctx, fx - 8, fy + 4, 22, 2, "#8c6a50");
    C.rect(ctx, fx - 6, fy + 6, 18, 5, "#a67c54");
    C.rect(ctx, fx - 5, fy + 2, 14, 4, "#d9b477");
    C.rect(ctx, fx - 4, fy + 1, 12, 2, "#e8c888");
    for (let i = 0; i < 5; i++) C.rect(ctx, fx - 3 + i * 2, fy + 2 + (i % 2), 1, 1, "#7a5a3c");
    C.rect(ctx, fx + 14, fy - 2, 1, 10, "#6b4a33");
    if (st.data && st.data.birdsFed) {
      for (let i = 0; i < 4; i++) {
        const bx = fx - 16 + i * 12 + Math.sin(t * 1.4 + i * 1.7) * 3;
        const by = fy - 4 - (i % 2) * 4 + Math.abs(Math.sin(t * 5 + i)) * 1.5;
        C.ellipse(ctx, bx, by, 4, 3, i % 2 ? "#8a6a55" : "#6f5340");
        C.circle(ctx, bx + 3, by - 2, 2.4, i % 2 ? "#a8886e" : "#8a6a55");
        C.rect(ctx, bx + 5, by - 2, 2, 1, "#e8b45a");
        C.rect(ctx, bx + 4, by - 3, 1, 1, "#2a2118");
        C.rect(ctx, bx - 2, by + 2, 1, 2, "#5a4634");
        C.rect(ctx, bx + 2, by + 2, 1, 2, "#5a4634");
      }
    }
  }

  function windowSky(st) {
    const phase = st.snapshot.phase;
    if (window.CABIN_WEATHER) return window.CABIN_WEATHER.skyFor(phase, st.snapshot.weather);
    return { top: phase.skyTop, bottom: phase.skyBottom, sunVisible: true, stars: phase.stars };
  }

  function drawWindowRain(ctx, st, t) {
    const weather = st.snapshot.weather;
    if (!weather || !weather.rain) return;
    if (window.CABIN_WEATHER) {
      window.CABIN_WEATHER.rain(ctx, WIN.innerX, WIN.innerY, WIN.innerW, WIN.innerH, t, 16, 0.56);
    }
  }

  function windStrength(st) {
    if (window.CABIN_STORY && window.CABIN_STORY.WIND_LEVELS && st.snapshot.windKey) {
      return window.CABIN_STORY.WIND_LEVELS[st.snapshot.windKey].sway;
    }
    return 1;
  }

  function drawStars(ctx, p, st, t) {
    const stars = windowSky(st).stars;
    if (!stars) return;
    const count = stars > 0.8 ? 18 : 10;
    for (let i = 0; i < count; i++) {
      const x = WIN.innerX + 5 + Math.floor(rand(i * 7 + 3) * (WIN.innerW - 10));
      const y = WIN.innerY + 4 + Math.floor(rand(i * 11 + 9) * 38);
      const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.9 + i * 1.7));
      C.rect(ctx, x, y, 1, 1, `rgba(255, 244, 208, ${twinkle * stars})`);
      if (i % 5 === 0) {
        C.rect(ctx, x - 1, y, 1, 1, `rgba(255, 244, 208, ${twinkle * 0.4})`);
      }
    }
    // occasional shooting star on clear nights
    if (stars > 0.5) {
      const period = 14;
      const cyc = t % period;
      if (cyc < 1.2) {
        const u = cyc / 1.2;
        const sx = WIN.innerX + 96 - u * 44;
        const sy = WIN.innerY + 8 + u * 18;
        ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9;
        C.rect(ctx, sx, sy, 3, 1, "#fff8dc");
        C.rect(ctx, sx + 3, sy - 1, 3, 1, "rgba(255, 244, 208, 0.6)");
        C.rect(ctx, sx + 6, sy - 2, 4, 1, "rgba(255, 244, 208, 0.3)");
        ctx.globalAlpha = 1;
      }
    }
  }

  function drawCelestial(ctx, p, st, t) {
    const phase = st.snapshot.phase;
    const snap = st.snapshot;
    const innerX = WIN.innerX;
    const innerY = WIN.innerY;
    const innerW = WIN.innerW;
    const innerH = WIN.innerH;
    const rise = snap.sunrise;
    const set = snap.sunset;
    const m = snap.minutes;

    const isSun = phase.key === "dawn" || phase.key === "day" || (phase.key === "dusk" && m < set + 8);

    let progress;
    if (isSun) {
      progress = Math.max(0, Math.min(1, (m - rise) / Math.max(1, set - rise)));
    } else {
      let elapsed = m >= set ? m - set : m + 1440 - set;
      const nightLength = (1440 - set) + rise;
      progress = Math.max(0, Math.min(1, elapsed / Math.max(1, nightLength)));
    }

    const skyInfo = windowSky(st);
    const x = innerX + 15 + progress * (innerW - 30);
    const y = innerY + innerH - 18 - Math.sin(progress * Math.PI) * (innerH - 28);

    if (isSun) {
      if (!skyInfo.sunVisible) return;
      ctx.save();
      ctx.globalAlpha = 0.22;
      C.circle(ctx, x, y, 13, phase.sun);
      ctx.globalAlpha = 0.35;
      C.circle(ctx, x, y, 9, phase.sun);
      ctx.globalAlpha = 1;
      C.circle(ctx, x, y, 6, phase.sun);
      C.rect(ctx, x - 4, y - 3, 3, 2, "rgba(255, 255, 235, 0.42)");
      ctx.restore();
    } else {
      if (skyInfo.stars <= 0.05) return;
      ctx.save();
      ctx.globalAlpha = 0.18;
      C.circle(ctx, x, y, 12, "#dbe8ff");
      ctx.globalAlpha = 1;
      // the moon's phase changes with the date
      drawMoonPhase(ctx, x, y, skyInfo.top, st);
      ctx.restore();
    }
  }

  function drawMoonPhase(ctx, x, y, skyColor, st) {
    // 0 new moon .. 0.5 full .. back to new; computed from the day number.
    const date = st.snapshot.date || new Date();
    const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
    const phase = ((dayNumber % 295) / 295 + 0.5) % 1; // 0..1 synodic
    const illumination = (1 - Math.cos(phase * Math.PI * 2)) / 2; // 0 new, 1 full
    C.circle(ctx, x, y, 7, "#f1ebd1");
    if (illumination < 0.08) {
      C.circle(ctx, x, y, 7, skyColor);
      C.rect(ctx, x - 2, y - 1, 1, 1, "rgba(255, 244, 208, 0.5)");
      return;
    }
    if (illumination > 0.92) {
      C.circle(ctx, x - 2, y - 2, 2, "rgba(210, 205, 185, 0.7)");
      C.circle(ctx, x + 3, y + 2, 1.4, "rgba(210, 205, 185, 0.6)");
      return;
    }
    // crescent / quarter / gibbous: carve the shadowed part with sky colour
    const waxing = phase < 0.5;
    const k = Math.min(7, Math.abs(illumination - 0.5) * 14);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = skyColor;
    if (illumination < 0.5) {
      // crescent: darken all but a crescent on the lit side
      ctx.fillRect(x - 8, y - 8, 16, 16);
      ctx.fillStyle = "#f1ebd1";
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skyColor;
      ctx.beginPath();
      ctx.arc(x + (waxing ? -k : k), y, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // gibbous: shadow a small lens on the dark side
      ctx.beginPath();
      ctx.arc(x + (waxing ? k : -k), y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    C.circle(ctx, x - 2, y - 2, 1.4, "rgba(210, 205, 185, 0.55)");
  }

  function drawWindowClouds(ctx, p, st, t) {
    const phase = st.snapshot.phase;
    const weather = st.snapshot.weather || { cloud: 0.16 };
    const night = phase.key === "evening" || phase.key === "night";
    const tint = night ? "rgba(190, 200, 222, 0.22)" : "rgba(255, 250, 235, 0.5)";
    const count = Math.round(2 + weather.cloud * 5);
    const offset = (t * 0.8) % 160;
    for (let i = 0; i < count; i++) {
      const layer = i % 3;
      const cx = WIN.innerX + ((i * 61 + offset * (0.45 + layer * 0.35)) % (WIN.innerW + 70)) - 38;
      const cy = WIN.innerY + 8 + (i % 4) * 11;
      const dark = weather.cloud > 0.8;
      ctx.globalAlpha = dark ? 0.8 : (layer === 0 ? 0.95 : 0.65);
      const color = dark ? (night ? "rgba(120, 132, 158, 0.6)" : "rgba(188, 195, 205, 0.72)") : tint;
      C.rect(ctx, cx, cy + 3, 24 + layer * 5, 3, color);
      C.rect(ctx, cx + 5, cy, 9, 4, color);
      C.rect(ctx, cx + 14, cy + 1, 8, 3, color);
      ctx.globalAlpha = 1;
    }
  }

  function drawWindowHills(ctx, p, st, t) {
    const y = WIN.innerY + WIN.innerH;

    // far hill
    ctx.fillStyle = p.hillFar;
    ctx.beginPath();
    ctx.moveTo(WIN.innerX, y - 14);
    ctx.quadraticCurveTo(WIN.innerX + 40, y - 29, WIN.innerX + 84, y - 19);
    ctx.quadraticCurveTo(WIN.innerX + 116, y - 12, WIN.innerX + WIN.innerW, y - 23);
    ctx.lineTo(WIN.innerX + WIN.innerW, y);
    ctx.lineTo(WIN.innerX, y);
    ctx.closePath();
    ctx.fill();

    // near hill
    ctx.fillStyle = p.hillNear;
    ctx.beginPath();
    ctx.moveTo(WIN.innerX, y - 4);
    ctx.quadraticCurveTo(WIN.innerX + 34, y - 18, WIN.innerX + 77, y - 10);
    ctx.quadraticCurveTo(WIN.innerX + 112, y - 4, WIN.innerX + WIN.innerW, y - 12);
    ctx.lineTo(WIN.innerX + WIN.innerW, y);
    ctx.lineTo(WIN.innerX, y);
    ctx.closePath();
    ctx.fill();

    if (st.snapshot.seasonKey === "winter") {
      ctx.fillStyle = "rgba(244, 252, 255, 0.7)";
      ctx.beginPath();
      ctx.moveTo(WIN.innerX + 22, y - 16);
      ctx.quadraticCurveTo(WIN.innerX + 44, y - 25, WIN.innerX + 66, y - 18);
      ctx.lineTo(WIN.innerX + 60, y - 14);
      ctx.quadraticCurveTo(WIN.innerX + 42, y - 19, WIN.innerX + 27, y - 12);
      ctx.closePath();
      ctx.fill();
    }

    // tiny distant fence in spring/summer
    if (st.snapshot.seasonKey !== "winter") {
      ctx.globalAlpha = 0.3;
      for (let i = 0; i < 6; i++) {
        C.rect(ctx, WIN.innerX + 92 + i * 5, y - 11, 1, 7, p.trimDark);
      }
      C.rect(ctx, WIN.innerX + 92, y - 8, 26, 1, p.trimDark);
      C.rect(ctx, WIN.innerX + 92, y - 5, 26, 1, p.trimDark);
      ctx.globalAlpha = 1;
    }
  }

  function drawWindowTree(ctx, p, st, t) {
    const season = st.snapshot.seasonKey;
    const baseX = WIN.innerX + 34;
    const baseY = WIN.innerY + WIN.innerH - 11;

    C.rect(ctx, baseX - 2, baseY - 24, 5, 24, p.treeTrunk);
    C.rect(ctx, baseX + 1, baseY - 23, 1, 22, alpha("#3d271c", 0.32));
    C.line(ctx, baseX, baseY - 16, baseX - 12, baseY - 27, p.treeTrunk);
    C.line(ctx, baseX + 2, baseY - 17, baseX + 13, baseY - 29, p.treeTrunk);

    if (season === "winter") {
      C.line(ctx, baseX, baseY - 19, baseX - 9, baseY - 28, p.treeTrunk);
      C.line(ctx, baseX, baseY - 18, baseX + 9, baseY - 27, p.treeTrunk);
      C.line(ctx, baseX, baseY - 13, baseX - 7, baseY - 19, p.treeTrunk);
      C.line(ctx, baseX, baseY - 12, baseX + 7, baseY - 17, p.treeTrunk);
      C.rect(ctx, baseX - 10, baseY - 29, 8, 2, "rgba(240, 249, 252, 0.78)");
      C.rect(ctx, baseX + 7, baseY - 28, 8, 2, "rgba(240, 249, 252, 0.72)");
      C.rect(ctx, baseX - 7, baseY - 19, 6, 1, "rgba(240, 249, 252, 0.62)");
    } else {
      const sway = Math.sin(t * 0.9) * 0.8;
      // shadow canopy first, then sunlit clumps
      C.circle(ctx, baseX - 10 + sway, baseY - 28, 9, alpha(p.treeLeaf2, 0.95));
      C.circle(ctx, baseX + 10 + sway, baseY - 27, 9, alpha(p.treeLeaf2, 0.95));
      C.circle(ctx, baseX + 1 + sway, baseY - 38, 9, alpha(p.treeLeaf2, 0.72));
      C.circle(ctx, baseX - 3 + sway, baseY - 25, 9, p.treeLeaf);
      C.circle(ctx, baseX + 7 + sway, baseY - 35, 8, p.treeLeaf);
      C.circle(ctx, baseX - 10 + sway, baseY - 34, 6, p.treeLeaf);
      C.circle(ctx, baseX + 1 + sway, baseY - 44, 5, p.treeLeaf);
      C.circle(ctx, baseX + 1 + sway, baseY - 39, 3, alpha("#fff1dc", 0.2));
      C.rect(ctx, baseX - 6, baseY - 38, 3, 2, alpha("#fff1dc", 0.32));
      C.rect(ctx, baseX + 7, baseY - 31, 2, 2, alpha("#fff1dc", 0.24));
      C.rect(ctx, baseX + 1, baseY - 25, 4, 2, alpha("#3f2a20", 0.18));

      if (season === "spring") {
        for (let i = 0; i < 9; i++) {
          const px = baseX - 13 + (i * 29 % 25);
          const py = baseY - 39 + (i * 17 % 22);
          C.rect(ctx, px, py, 2, 2, i % 2 ? p.accentSoft : p.accent);
        }
      }
      if (season === "autumn") {
        C.rect(ctx, baseX - 18, baseY - 17, 2, 1, p.treeLeaf2);
        C.rect(ctx, baseX + 17, baseY - 13, 2, 1, p.treeLeaf);
        C.rect(ctx, baseX - 12, baseY - 6, 2, 1, alpha(p.treeLeaf, 0.8));
      }
    }

    // snowy ground line
    if (season === "winter") {
      C.rect(ctx, WIN.innerX, WIN.innerY + WIN.innerH - 9, WIN.innerW, 9, "rgba(240, 249, 252, 0.82)");
      C.rect(ctx, WIN.innerX, WIN.innerY + WIN.innerH - 9, WIN.innerW, 1, "rgba(255, 255, 255, 0.88)");
    }
  }

  function drawWindowWeather(ctx, p, st, t) {
    const season = st.snapshot.seasonKey;
    const phase = st.snapshot.phase;
    const innerX = WIN.innerX;
    const innerY = WIN.innerY;
    const innerW = WIN.innerW;
    const innerH = WIN.innerH;

    if (season === "winter") {
      for (let i = 0; i < 16; i++) {
        const speed = 5 + rand(i + 2) * 8;
        const x = innerX + ((rand(i * 3 + 5) * innerW + t * (2 + rand(i) * 3)) % innerW);
        const y = innerY + ((rand(i * 7 + 1) * innerH + t * speed) % innerH);
        C.rect(ctx, x, y, rand(i) > 0.72 ? 2 : 1, 1, "rgba(250, 255, 255, 0.78)");
      }
      return;
    }

    if (season === "spring") {
      for (let i = 0; i < 9; i++) {
        const x = innerX + ((rand(i * 5 + 2) * innerW + t * (3 + i * 0.2)) % innerW);
        const y = innerY + ((rand(i * 9 + 1) * innerH + t * (2.5 + i * 0.23)) % innerH);
        C.rect(ctx, x, y, 2, 1, "rgba(255, 202, 216, 0.83)");
        C.rect(ctx, x + 1, y + 1, 1, 1, "rgba(255, 230, 235, 0.65)");
      }
      return;
    }

    if (season === "autumn") {
      for (let i = 0; i < 8; i++) {
        const x = innerX + ((rand(i * 6 + 3) * innerW + t * (4 + i * 0.3)) % innerW);
        const y = innerY + ((rand(i * 4 + 9) * innerH + t * (3.2 + i * 0.2)) % innerH);
        C.rect(ctx, x, y, 2, 1, i % 2 ? "rgba(214, 121, 62, 0.86)" : "rgba(239, 175, 83, 0.84)");
      }
      return;
    }

    // summer: birds by day, fireflies by night
    if (phase.stars > 0.4) {
      for (let i = 0; i < 6; i++) {
        const x = innerX + 12 + (rand(i * 5 + 2) * (innerW - 24)) + Math.sin(t * 0.6 + i) * 9;
        const y = innerY + 32 + rand(i * 8 + 1) * 26 + Math.cos(t * 0.5 + i) * 5;
        C.rect(ctx, x, y, 1, 1, `rgba(248, 233, 130, ${0.45 + 0.45 * Math.abs(Math.sin(t + i))})`);
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const x = innerX + 16 + ((t * (2 + i * 0.5) + i * 41) % (innerW - 30));
        const y = innerY + 16 + i * 7;
        C.rect(ctx, x, y, 3, 1, "rgba(63, 82, 77, 0.55)");
        C.rect(ctx, x + 1, y - 1, 1, 1, "rgba(63, 82, 77, 0.55)");
      }
    }
  }

  function drawSillProps(ctx, p, st, t) {
    // little vase with a tiny bouquet — can be watered
    const watered = Boolean(st.data && st.data.flowersWatered);
    const waterAnim = st.waterAnim || 0;
    const bloom = watered ? 1.15 + Math.sin(t * 1.4) * 0.04 : 1;
    C.rect(ctx, 287, 84, 12, 9, "#b97052");
    C.rect(ctx, 289, 82, 8, 3, "#d08e69");
    C.rect(ctx, 288, 86, 10, 2, "rgba(255, 231, 199, 0.22)");
    // water droplets on the pot rim when watered
    if (watered) {
      C.rect(ctx, 289, 92, 1, 1, "rgba(160, 212, 235, 0.8)");
      C.rect(ctx, 295, 91, 1, 1, "rgba(160, 212, 235, 0.7)");
    }
    C.line(ctx, 292, 82, 288, 75, "#6d8b5d");
    C.line(ctx, 293, 82, 298, 74, "#6d8b5d");
    // blossoms get a touch larger and brighter once watered
    const petalA = watered ? "#f08aa6" : p.accent;
    const petalB = watered ? "#ffd6df" : p.accentSoft;
    C.circle(ctx, 288, 74, 3 * bloom, petalA);
    C.circle(ctx, 299, 73, 2 * bloom, petalB);
    C.circle(ctx, 293, 69, 2.6 * bloom, watered ? "#ffc7d4" : p.accentSoft);
    C.circle(ctx, 293, 74, 2, "#f1d26b");
    if (watered) {
      C.rect(ctx, 286, 77, 2, 2, "#9fce6a");
      C.rect(ctx, 300, 77, 2, 2, "#8ec15e");
      C.rect(ctx, 293, 70, 2, 2, "#f9e08d");
    }
    // falling water drops during the watering animation
    if (waterAnim > 0) {
      for (let i = 0; i < 6; i++) {
        const drop = (1 - waterAnim) * 1.2 + i * 0.11;
        const dx = 284 + i * 3.2;
        const dy = 60 + drop * 24;
        if (drop < 1) {
          C.rect(ctx, dx, dy, 1, 3, "rgba(151, 207, 235, 0.85)");
          C.rect(ctx, dx, dy + 3, 1, 1, "rgba(223, 243, 252, 0.9)");
        }
      }
    }

    // candle
    C.rect(ctx, 189, 87, 6, 8, "#f1dfbf");
    C.rect(ctx, 190, 85, 4, 2, "#fff2d4");
    C.rect(ctx, 191, 83, 1, 2, "#7b4b37");
    const flick = Math.sin(t * 7.2) * 0.5 + 0.5;
    C.rect(ctx, 191, 81 - Math.round(flick), 1, 2 + Math.round(flick), "rgba(255, 200, 95, 0.9)");

    // tiny book
    C.rect(ctx, 303, 90, 11, 3, p.trimDark);
    C.rect(ctx, 304, 89, 9, 1, p.accent);
  }

  function drawCurtains(ctx, p, st, t) {
    // rod
    C.rect(ctx, 146, 17, 188, 4, p.trimDark);
    C.rect(ctx, 146, 17, 188, 1, alpha("#ffe9bf", 0.3));
    C.circle(ctx, 146, 19, 3, p.trim);
    C.circle(ctx, 334, 19, 3, p.trim);

    const sway = Math.sin(t * 0.5) * 1;

    // left curtain
    const lx = 149;
    C.rect(ctx, lx, 20, 31, 83, p.curtainDark);
    C.rect(ctx, lx + 2, 20, 26, 81, p.curtain);
    for (let i = 0; i < 4; i++) {
      C.rect(ctx, lx + 5 + i * 6, 21, 2, 78, alpha(p.curtainDark, 0.38));
      C.rect(ctx, lx + 6 + i * 6, 21, 1, 76, alpha("#fff5e2", 0.2));
    }
    // wavy inner hem
    for (let y = 21; y < 101; y += 8) {
      const w = 4 + Math.round(Math.sin(y * 0.5 + t * 0.4) * 1.5);
      C.rect(ctx, lx + 26, y, w + sway, 7, p.curtain);
    }
    C.rect(ctx, lx, 99, 31, 4, p.curtainDark);
    C.rect(ctx, lx + 22, 63, 10, 5, p.accent);
    C.rect(ctx, lx + 24, 62, 6, 2, p.accentSoft);
    C.rect(ctx, lx + 25, 68, 3, 4, p.accent);

    // right curtain
    const rx = 300;
    C.rect(ctx, rx, 20, 31, 83, p.curtainDark);
    C.rect(ctx, rx + 3, 20, 26, 81, p.curtain);
    for (let i = 0; i < 4; i++) {
      C.rect(ctx, rx + 5 + i * 6, 21, 2, 78, alpha(p.curtainDark, 0.38));
      C.rect(ctx, rx + 6 + i * 6, 21, 1, 76, alpha("#fff5e2", 0.2));
    }
    for (let y = 21; y < 101; y += 8) {
      const w = 4 + Math.round(Math.cos(y * 0.5 + t * 0.4) * 1.5);
      C.rect(ctx, rx - w - sway, y, w + 3, 7, p.curtain);
    }
    C.rect(ctx, rx, 99, 31, 4, p.curtainDark);
    C.rect(ctx, rx, 63, 10, 5, p.accent);
    C.rect(ctx, rx + 2, 62, 6, 2, p.accentSoft);
    C.rect(ctx, rx + 3, 68, 3, 4, p.accent);
  }

  /* ------------------------------------------------------------------ *
   * wall details
   * ------------------------------------------------------------------ */

  function drawStringLights(ctx, p, st, t) {
    STRING_BULBS.length = 0;
    const segments = [
      { x0: 22, x1: 152, seed: 1 },
      { x0: 328, x1: 458, seed: 2 },
      { x0: 468, x1: 632, seed: 3 }
    ];
    for (let s = 0; s < segments.length; s++) {
      const seg = segments[s];
      const pts = [];
      for (let i = 0; i <= 6; i++) {
        const x = seg.x0 + ((seg.x1 - seg.x0) * i) / 6;
        const sag = Math.sin((i / 6) * Math.PI) * 7;
        const y = 17 + sag;
        pts.push([x, y]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        C.line(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "rgba(66, 45, 34, 0.72)");
      }
      for (let i = 1; i < 6; i++) {
        const bx = pts[i][0];
        const by = pts[i][1] + 3;
        const color = p.stringColors[i % p.stringColors.length];
        C.rect(ctx, bx - 1, by, 3, 3, color);
        C.rect(ctx, bx, by + 3, 1, 1, alpha("#6e4b37", 0.5));
        STRING_BULBS.push({ x: bx, y: by + 1, color, phase: i + s * 5 });
      }
    }
  }

  function drawWallDecor(ctx, p, st, t) {
    // shelf over the bed
    C.rect(ctx, 33, 54, 74, 5, p.trimDark);
    C.rect(ctx, 33, 54, 74, 1, alpha("#ffeac8", 0.3));
    C.rect(ctx, 39, 59, 3, 7, p.trim);
    C.rect(ctx, 98, 59, 3, 7, p.trim);

    // books
    const bookColors = [p.accent, p.accentSoft, p.hillNear, p.trim];
    let bx = 38;
    for (let i = 0; i < 7; i++) {
      const bw = 4 + (i % 2);
      const bh = 12 + (i % 3) * 3;
      C.rect(ctx, bx, 54 - bh, bw, bh, bookColors[i % bookColors.length]);
      C.rect(ctx, bx, 54 - bh, bw, 1, alpha("#fff1d5", 0.25));
      bx += bw + 1;
    }

    // tiny potted plant on shelf
    C.rect(ctx, 87, 44, 7, 8, "#b96e51");
    C.rect(ctx, 88, 42, 5, 2, "#d28a64");
    C.circle(ctx, 88, 39, 4, p.hillNear);
    C.circle(ctx, 93, 37, 3, p.hillFar);
    C.circle(ctx, 91, 34, 2, p.hillNear);

    // clock
    const cx = 346;
    const cy = 51;
    C.circle(ctx, cx, cy + 1, 14, "rgba(45, 26, 19, 0.25)");
    C.circle(ctx, cx, cy, 14, p.trimDark);
    C.circle(ctx, cx, cy, 12, p.trim);
    C.circle(ctx, cx, cy, 10, "#f8edd5");
    C.circle(ctx, cx, cy, 9, "#fff8e8");
    C.rect(ctx, cx - 1, cy - 9, 2, 2, p.trimDark);
    C.rect(ctx, cx - 1, cy + 7, 2, 2, p.trimDark);
    C.rect(ctx, cx - 9, cy - 1, 2, 2, p.trimDark);
    C.rect(ctx, cx + 7, cy - 1, 2, 2, p.trimDark);
    const mins = st.snapshot.minutes;
    const minuteAngle = ((mins % 60) / 60) * Math.PI * 2 - Math.PI / 2;
    const hourAngle = ((mins % 720) / 720) * Math.PI * 2 - Math.PI / 2;
    C.line(ctx, cx, cy, cx + Math.cos(hourAngle) * 5, cy + Math.sin(hourAngle) * 5, "#594237");
    C.line(ctx, cx, cy, cx + Math.cos(minuteAngle) * 7.5, cy + Math.sin(minuteAngle) * 7.5, "#705040");
    C.rect(ctx, cx, cy, 1, 1, "#a36142");
    C.rect(ctx, cx - 1, cy + 15, 2, 3, p.trimDark);

    // heart frame above the fireplace
    const fx = 393;
    const fy = 28;
    C.rect(ctx, fx, fy, 54, 43, "rgba(45, 26, 19, 0.22)");
    C.rect(ctx, fx, fy, 53, 42, p.trimDark);
    C.rect(ctx, fx + 3, fy + 3, 47, 36, p.trim);
    C.rect(ctx, fx + 5, fy + 5, 43, 32, "#f4e5c9");
    C.rect(ctx, fx + 7, fy + 7, 39, 28, alpha(p.accentSoft, 0.6));
    C.rect(ctx, fx + 7, fy + 28, 39, 7, alpha(p.hillNear, 0.48));
    // two tiny silhouettes
    C.circle(ctx, fx + 20, fy + 19, 4, "#7f5643");
    C.rect(ctx, fx + 16, fy + 23, 8, 9, "#7f5643");
    C.circle(ctx, fx + 32, fy + 20, 3, "#9b6d52");
    C.rect(ctx, fx + 29, fy + 23, 7, 8, "#9b6d52");
    drawHeart(ctx, fx + 27, fy + 13, p.accent, 2);
    C.rect(ctx, fx + 25, fy - 4, 1, 5, "rgba(77, 51, 36, 0.55)");

    // hanging lamp
    C.rect(ctx, 128, 0, 1, 17, "#5d4435");
    C.rect(ctx, 125, 16, 8, 2, p.trimDark);
    C.poly(ctx, [[119, 20], [137, 20], [133, 31], [123, 31]], p.trimDark);
    C.rect(ctx, 123, 20, 13, 2, p.trim);
    C.rect(ctx, 127, 31, 4, 3, "#d8b36b");
    C.circle(ctx, 129, 34, 2, p.lamp);
  }

  /* ------------------------------------------------------------------ *
   * traditional festival decorations
   * ------------------------------------------------------------------ */

  function festivalOn(st, key) {
    const keys = st.snapshot.todayFestivalKeys || [];
    return keys.indexOf(key) !== -1;
  }

  function anyFestivalOn(st, keys) {
    for (let i = 0; i < keys.length; i++) {
      if (festivalOn(st, keys[i])) return true;
    }
    return false;
  }

  function drawFestivalWindowSky(ctx, p, st, t) {
    if (anyFestivalOn(st, ["chuxi", "yuandan", "kuanian"])) drawFestivalFireworks(ctx, t);
    if (festivalOn(st, "qixi")) drawQixiStarBridge(ctx, t);
  }

  function drawFestivalFireworks(ctx, t) {
    const bursts = [
      { x: WIN.innerX + 95, y: WIN.innerY + 16, color: "#ffd78f", phase: 0 },
      { x: WIN.innerX + 50, y: WIN.innerY + 13, color: "#f2a8b5", phase: 1.7 },
      { x: WIN.innerX + 111, y: WIN.innerY + 35, color: "#b9e4d8", phase: 3.1 }
    ];
    for (let b = 0; b < bursts.length; b++) {
      const burst = bursts[b];
      const pulse = 0.62 + 0.38 * Math.abs(Math.sin(t * 1.3 + burst.phase));
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const radius = (7.5 + (i % 3) * 1.8) * pulse;
        const x = burst.x + Math.cos(angle) * radius;
        const y = burst.y + Math.sin(angle) * radius * 0.8;
        C.rect(ctx, x, y, 1, 1, burst.color);
        if (i % 3 === 0) {
          C.rect(ctx, x + Math.cos(angle) * 2, y + Math.sin(angle) * 1.6, 1, 1, alpha(burst.color, 0.55));
        }
      }
      C.rect(ctx, burst.x, burst.y, 1, 1, "#fff1c6");
    }
  }

  function drawQixiStarBridge(ctx, t) {
    const x0 = WIN.innerX + 20;
    const x1 = WIN.innerX + WIN.innerW - 20;
    const baseY = WIN.innerY + 31;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const x = x0 + (x1 - x0) * u;
      const y = baseY - Math.sin(Math.PI * u) * 10;
      const pulse = 0.55 + 0.45 * Math.abs(Math.sin(t * 1.4 + i * 1.3));
      C.rect(ctx, x, y, i === 0 || i === 10 ? 2 : 1, i === 0 || i === 10 ? 2 : 1, `rgba(255, 232, 177, ${pulse})`);
      if (i > 0 && i < 10) {
        C.rect(ctx, x - 2, y + 1, 3, 1, "rgba(255, 214, 185, 0.28)");
      }
    }
    // two brighter stars at the ends of the bridge
    drawHeart(ctx, x0 - 2, baseY - 4, "rgba(255, 227, 171, 0.9)", 2);
    drawHeart(ctx, x1 - 4, baseY - 4, "rgba(255, 184, 194, 0.9)", 2);
  }

  function drawPaperFlower(ctx, cx, cy, r, color) {
    C.circle(ctx, cx, cy, r, color);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      C.circle(ctx, cx + Math.cos(angle) * r * 0.78, cy + Math.sin(angle) * r * 0.78, Math.max(2, Math.round(r * 0.46)), color);
    }
    C.circle(ctx, cx, cy, Math.max(1, Math.round(r * 0.32)), "#f8e6c4");
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      C.rect(ctx, cx + Math.cos(angle) * r * 0.48, cy + Math.sin(angle) * r * 0.48, 1, 1, "#f8e6c4");
    }
  }

  function drawPaperSnowflake(ctx, cx, cy, r) {
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const ex = cx + Math.cos(angle) * r;
      const ey = cy + Math.sin(angle) * r;
      C.line(ctx, cx, cy, ex, ey, "#e7f5fb");
      const bx = cx + Math.cos(angle) * r * 0.58;
      const by = cy + Math.sin(angle) * r * 0.58;
      for (let side = -1; side <= 1; side += 2) {
        const a2 = angle + side * 0.7;
        C.line(ctx, bx, by, bx + Math.cos(a2) * r * 0.42, by + Math.sin(a2) * r * 0.42, "#e7f5fb");
      }
    }
    C.circle(ctx, cx, cy, 1, "#ffffff");
  }

  function drawFestivalLantern(ctx, x, bodyY, t, color) {
    const sway = Math.sin(t * 0.8 + x * 0.08) * 1;
    const bx = Math.round(x + sway);
    C.rect(ctx, x, 0, 1, Math.max(4, bodyY - 9), "rgba(70, 45, 32, 0.68)");
    C.rect(ctx, bx - 4, bodyY - 9, 9, 2, "#d8a84f");
    C.rect(ctx, bx - 5, bodyY - 8, 11, 1, "#f0ce7f");
    C.ellipse(ctx, bx, bodyY, 8, 9, color || "#b94336");
    C.rect(ctx, bx - 4, bodyY - 7, 2, 13, "rgba(255, 210, 157, 0.25)");
    C.rect(ctx, bx + 4, bodyY - 6, 1, 11, "rgba(90, 34, 29, 0.24)");
    C.rect(ctx, bx - 4, bodyY + 8, 9, 2, "#d8a84f");
    C.rect(ctx, bx, bodyY + 10, 1, 4, "#e5bb66");
    C.rect(ctx, bx - 1, bodyY + 14, 3, 2, "#d2a34f");
    for (let i = -1; i <= 1; i++) {
      C.rect(ctx, bx + i * 2, bodyY + 16, 1, 5, "#ca4a3c");
    }
  }

  function drawWillowBranch(ctx, x, baseY, t) {
    C.rect(ctx, x - 4, baseY - 5, 9, 9, "#c4b08f");
    C.rect(ctx, x - 5, baseY - 6, 11, 2, "#e5d3b0");
    C.rect(ctx, x - 3, baseY, 7, 4, "#a99476");
    const stems = [[x - 1, baseY - 6, x - 12, baseY - 31], [x + 2, baseY - 6, x + 9, baseY - 27], [x, baseY - 6, x - 1, baseY - 35]];
    for (let s = 0; s < stems.length; s++) {
      const stm = stems[s];
      C.line(ctx, stm[0], stm[1], stm[2], stm[3], "#638157");
      for (let i = 1; i <= 4; i++) {
        const u = i / 5;
        const lx = stm[0] + (stm[2] - stm[0]) * u;
        const ly = stm[1] + (stm[3] - stm[1]) * u;
        const side = i % 2 ? 1 : -1;
        C.ellipse(ctx, lx + side * 4, ly - 1, 3, 1, i % 2 ? "#87a96c" : "#a5c17d");
      }
    }
  }

  function drawMugwort(ctx, x, topY, t) {
    const sway = Math.sin(t * 0.7) * 1;
    C.rect(ctx, x, topY, 1, 5, "#c44336");
    for (let i = -2; i <= 2; i++) {
      const sx = x + i * 3;
      const sway2 = sway + i;
      C.line(ctx, x, topY + 2, sx + sway2, topY + 30 - Math.abs(i) * 3, "#55774e");
      for (let k = 0; k < 5; k++) {
        const ly = topY + 7 + k * 5;
        C.rect(ctx, sx + sway2 - 2, ly, 4, 2, k % 2 ? "#759760" : "#5f8254");
        C.rect(ctx, sx + sway2 + (k % 2 ? 2 : -3), ly + 2, 2, 1, "#8bab70");
      }
    }
    C.rect(ctx, x - 4, topY + 2, 9, 2, "#c44336");
  }

  function drawOsmanthus(ctx, x, baseY, t) {
    C.rect(ctx, x - 4, baseY - 5, 9, 9, "#b88361");
    C.rect(ctx, x - 5, baseY - 6, 11, 2, "#dca17c");
    C.line(ctx, x, baseY - 6, x - 9, baseY - 26, "#596f4e");
    C.line(ctx, x + 1, baseY - 6, x + 10, baseY - 24, "#596f4e");
    C.line(ctx, x, baseY - 6, x + 2, baseY - 30, "#596f4e");
    for (let i = 0; i < 7; i++) {
      const a = i * 1.9;
      C.ellipse(ctx, x - 8 + Math.cos(a) * 9, baseY - 23 + Math.sin(a) * 6, 4, 2, "#66825a");
    }
    for (let i = 0; i < 12; i++) {
      const fx = x - 12 + ((i * 13) % 25);
      const fy = baseY - 31 + ((i * 7) % 15) + Math.sin(t * 0.8 + i) * 0.6;
      C.rect(ctx, fx, fy, 2, 2, i % 2 ? "#f4bd4f" : "#ffd978");
    }
  }

  function drawChrysanthemum(ctx, x, baseY, t) {
    C.rect(ctx, x - 5, baseY - 6, 11, 10, "#b27051");
    C.rect(ctx, x - 6, baseY - 7, 13, 2, "#d58e68");
    C.line(ctx, x, baseY - 7, x - 8, baseY - 27, "#627d50");
    C.line(ctx, x + 1, baseY - 7, x + 9, baseY - 24, "#627d50");
    C.line(ctx, x, baseY - 7, x + 1, baseY - 32, "#627d50");
    C.ellipse(ctx, x - 8, baseY - 20, 4, 2, "#78925f");
    C.ellipse(ctx, x + 8, baseY - 18, 4, 2, "#78925f");
    const blooms = [[x - 8, baseY - 29, "#f4bf4e"], [x + 9, baseY - 26, "#f0a947"], [x + 1, baseY - 35, "#ffd468"]];
    for (let b = 0; b < blooms.length; b++) {
      const bloom = blooms[b];
      C.circle(ctx, bloom[0] + Math.sin(t * 0.8 + b) * 0.6, bloom[1], 5, bloom[2]);
      C.circle(ctx, bloom[0], bloom[1], 3, "#f8dc7a");
      C.circle(ctx, bloom[0], bloom[1], 1, "#b27d38");
    }
  }

  function drawLotusLamp(ctx, x, baseY, t) {
    C.ellipse(ctx, x, baseY, 13, 3, "rgba(53, 31, 22, 0.18)");
    C.ellipse(ctx, x, baseY - 2, 11, 3, "#75a69b");
    C.ellipse(ctx, x, baseY - 2, 7, 2, "#a7d4c8");
    for (let i = -2; i <= 2; i++) {
      const px = x + i * 4;
      const py = baseY - 6 - Math.abs(i) * 1;
      C.poly(ctx, [[px, py - 5], [px + 4, py + 2], [px, py + 4], [px - 4, py + 2]], i === 0 ? "#f1b6c3" : "#e49aad");
      C.rect(ctx, px, py - 2, 1, 3, "rgba(255, 242, 228, 0.55)");
    }
    const glow = 0.35 + Math.abs(Math.sin(t * 2.2)) * 0.22;
    C.circle(ctx, x, baseY - 8, 2, `rgba(255, 224, 153, ${glow})`);
  }

  function drawBlossomBranch(ctx, x, baseY, t) {
    C.rect(ctx, x - 4, baseY - 5, 9, 9, "#c7b597");
    C.rect(ctx, x - 5, baseY - 6, 11, 2, "#e8d7b7");
    const sway = Math.sin(t * 0.8) * 0.8;
    C.line(ctx, x, baseY - 6, x - 9 + sway, baseY - 29, "#75523f");
    C.line(ctx, x + 1, baseY - 6, x + 8 + sway, baseY - 25, "#75523f");
    C.line(ctx, x, baseY - 6, x + sway, baseY - 33, "#75523f");
    C.rect(ctx, x + 2, baseY - 18, 3, 1, "#7d9869");
    C.rect(ctx, x - 9, baseY - 22, 3, 1, "#7d9869");
    const blooms = [
      [x - 9 + sway, baseY - 29, 5],
      [x + 8 + sway, baseY - 25, 4],
      [x + sway, baseY - 33, 5],
      [x - 3 + sway, baseY - 21, 3]
    ];
    for (let i = 0; i < blooms.length; i++) {
      const b = blooms[i];
      C.circle(ctx, b[0], b[1], b[2], "#efa9bf");
      C.circle(ctx, b[0], b[1], Math.max(1, b[2] - 3), "#ffd4df");
      C.rect(ctx, b[0], b[1], 1, 1, "#f2c96d");
    }
  }

  function drawLotusBlooms(ctx, x, baseY, t) {
    C.ellipse(ctx, x, baseY, 15, 3, "rgba(53, 31, 22, 0.17)");
    C.ellipse(ctx, x - 6, baseY - 4, 8, 2, "#6e9a77");
    C.ellipse(ctx, x + 7, baseY - 3, 7, 2, "#88b189");
    C.ellipse(ctx, x, baseY - 2, 11, 2, "#8db9ae");
    C.line(ctx, x - 5, baseY - 2, x - 6, baseY - 12, "#63825b");
    C.line(ctx, x + 6, baseY - 2, x + 7, baseY - 11, "#63825b");
    const blooms = [[x - 6, baseY - 15, 1], [x + 7, baseY - 14, 0.85]];
    for (let b = 0; b < blooms.length; b++) {
      const cx = blooms[b][0];
      const cy = blooms[b][1] + Math.sin(t * 0.9 + b) * 0.7;
      const s = blooms[b][2];
      for (let i = -2; i <= 2; i++) {
        const px = cx + i * 2.4 * s;
        C.poly(ctx, [[px, cy - 8 * s], [px + 3 * s, cy - 2 * s], [px, cy + 2 * s], [px - 3 * s, cy - 2 * s]], i % 2 ? "#f1b3c6" : "#e797b3");
      }
      C.rect(ctx, cx, cy - 2, 1, 2, "#f5d278");
    }
  }

  function drawRoseBouquet(ctx, x, baseY, t) {
    C.rect(ctx, x - 5, baseY - 5, 11, 9, "#c9b493");
    C.rect(ctx, x - 6, baseY - 6, 13, 2, "#e8d6b4");
    C.line(ctx, x, baseY - 6, x - 7, baseY - 24, "#5d7b53");
    C.line(ctx, x + 1, baseY - 6, x + 8, baseY - 23, "#5d7b53");
    C.line(ctx, x, baseY - 6, x + 2, baseY - 29, "#5d7b53");
    C.ellipse(ctx, x - 7, baseY - 17, 4, 2, "#6d8d5e");
    C.ellipse(ctx, x + 7, baseY - 16, 4, 2, "#6d8d5e");
    const roses = [[x - 7, baseY - 25, 4], [x + 8, baseY - 24, 4], [x + 2, baseY - 31, 5], [x - 1, baseY - 20, 3]];
    for (let i = 0; i < roses.length; i++) {
      const r = roses[i];
      C.circle(ctx, r[0], r[1] + Math.sin(t * 0.8 + i) * 0.5, r[2], i % 2 ? "#d15a62" : "#e8868e");
      C.circle(ctx, r[0], r[1], Math.max(1, r[2] - 2), "#f6b5b8");
      C.rect(ctx, r[0], r[1], 1, 1, "#a63f4c");
    }
  }

  function drawTulipBouquet(ctx, x, baseY, t) {
    C.rect(ctx, x - 6, baseY - 5, 13, 9, "#d9d2c2");
    C.rect(ctx, x - 7, baseY - 6, 15, 2, "#f0e7d6");
    const colors = ["#e9a0a9", "#f0c95d", "#db7d8b"];
    for (let i = -1; i <= 1; i++) {
      const tx = x + i * 7 + Math.sin(t * 0.7 + i) * 0.6;
      C.line(ctx, x + i * 3, baseY - 6, tx, baseY - 24, "#5f7f55");
      C.ellipse(ctx, x + i * 5, baseY - 15, 4, 2, "#739366");
      C.poly(ctx, [[tx - 4, baseY - 31], [tx - 5, baseY - 24], [tx, baseY - 21], [tx + 5, baseY - 24], [tx + 4, baseY - 31]], colors[i + 1]);
      C.rect(ctx, tx - 2, baseY - 29, 1, 2, "rgba(255, 244, 218, 0.4)");
    }
  }

  function drawCarnationBouquet(ctx, x, baseY, t) {
    C.rect(ctx, x - 5, baseY - 5, 11, 9, "#cdbfa9");
    C.rect(ctx, x - 6, baseY - 6, 13, 2, "#eee2cf");
    const stems = [[x - 8, baseY - 27], [x + 8, baseY - 25], [x, baseY - 33]];
    for (let i = 0; i < stems.length; i++) {
      C.line(ctx, x, baseY - 6, stems[i][0], stems[i][1], "#5d7c54");
      C.ellipse(ctx, x + (i - 1) * 6, baseY - 17, 4, 2, "#739364");
    }
    const colors = ["#e996ac", "#e3748a", "#f2b0be"];
    for (let i = 0; i < stems.length; i++) {
      const fx = stems[i][0] + Math.sin(t * 0.7 + i) * 0.6;
      const fy = stems[i][1];
      C.circle(ctx, fx, fy, 5, colors[i]);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        C.circle(ctx, fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 2, colors[i]);
      }
      C.circle(ctx, fx, fy, 2, colors[i] === "#e3748a" ? "#f4b7c3" : "#f8ccd5");
      C.rect(ctx, fx, fy, 1, 1, "#b75a6d");
    }
  }

  function drawNecktie(ctx, x, topY, t) {
    C.rect(ctx, x, topY - 8, 1, 9, "rgba(70, 45, 32, 0.68)");
    C.rect(ctx, x - 3, topY, 7, 2, "#6b4a3a");
    C.rect(ctx, x - 2, topY + 2, 5, 4, "#354967");
    C.poly(ctx, [[x - 3, topY + 6], [x + 3, topY + 6], [x + 7, topY + 38], [x, topY + 46], [x - 7, topY + 38]], "#405a7b");
    C.rect(ctx, x - 2, topY + 9, 2, 31, "rgba(255, 233, 194, 0.16)");
    for (let i = 0; i < 4; i++) {
      const y = topY + 15 + i * 7;
      C.rect(ctx, x - 5, y, 10, 2, i % 2 ? "#d5aa65" : "#a8515c");
    }
    C.rect(ctx, x - 2, topY + 3, 4, 2, "#c69a5d");
  }

  function drawBunting(ctx, colors, baseY, t) {
    const x0 = WIN.innerX + 7;
    const x1 = WIN.innerX + WIN.innerW - 7;
    const n = 8;
    for (let i = 0; i < n; i++) {
      const ax = x0 + ((x1 - x0) * i) / n;
      const bx = x0 + ((x1 - x0) * (i + 1)) / n;
      const ay = baseY + Math.sin((i / n) * Math.PI) * 4;
      const by = baseY + Math.sin(((i + 1) / n) * Math.PI) * 4;
      C.line(ctx, ax, ay, bx, by, "rgba(255, 238, 205, 0.55)");
      const color = colors[i % colors.length];
      const sway = Math.sin(t * 1.1 + i) * 0.8;
      C.poly(ctx, [[ax + 1, ay + 1], [bx - 1, by + 1], [(ax + bx) / 2 + sway, (ay + by) / 2 + 8]], color);
      if (color === "#c94a39") {
        C.rect(ctx, (ax + bx) / 2 - 1 + sway, (ay + by) / 2 + 2, 2, 2, "#f4d176");
      }
    }
  }

  function drawPumpkinLantern(ctx, x, baseY, t) {
    C.ellipse(ctx, x, baseY, 12, 3, "rgba(53, 31, 22, 0.18)");
    C.ellipse(ctx, x, baseY - 7, 10, 8, "#e78a3c");
    C.ellipse(ctx, x - 4, baseY - 8, 4, 7, "#f0a04d");
    C.ellipse(ctx, x + 4, baseY - 8, 4, 7, "#d67532");
    C.rect(ctx, x - 1, baseY - 17, 2, 4, "#638253");
    C.rect(ctx, x - 5, baseY - 11, 3, 2, "#5c3829");
    C.rect(ctx, x + 3, baseY - 11, 3, 2, "#5c3829");
    C.rect(ctx, x - 4, baseY - 6, 2, 2, "#5c3829");
    C.rect(ctx, x - 1, baseY - 6, 3, 2, "#5c3829");
    C.rect(ctx, x + 3, baseY - 6, 2, 2, "#5c3829");
    C.rect(ctx, x, baseY - 4, 1, 2, "#5c3829");
    const pulse = 0.35 + Math.abs(Math.sin(t * 2)) * 0.2;
    C.rect(ctx, x - 1, baseY - 8, 3, 2, `rgba(255, 228, 149, ${pulse})`);
  }

  function drawChristmasTree(ctx, x, baseY, t) {
    C.ellipse(ctx, x, baseY + 2, 22, 5, "rgba(40, 23, 16, 0.2)");
    C.rect(ctx, x - 3, baseY - 14, 6, 15, "#7d5436");
    C.rect(ctx, x + 1, baseY - 13, 1, 13, "rgba(55, 32, 22, 0.3)");
    C.poly(ctx, [[x - 21, baseY - 10], [x, baseY - 36], [x + 21, baseY - 10]], "#4b7955");
    C.poly(ctx, [[x - 17, baseY - 27], [x, baseY - 48], [x + 17, baseY - 27]], "#5c8b61");
    C.poly(ctx, [[x - 12, baseY - 41], [x, baseY - 57], [x + 12, baseY - 41]], "#6c9b6d");
    C.poly(ctx, [[x - 12, baseY - 14], [x + 1, baseY - 30], [x - 4, baseY - 14]], "rgba(165, 201, 155, 0.18)");
    C.poly(ctx, [[x - 8, baseY - 33], [x + 1, baseY - 46], [x - 3, baseY - 33]], "rgba(165, 201, 155, 0.16)");
    const lights = [
      [x - 10, baseY - 17, "#e55b52", 0], [x + 6, baseY - 21, "#f3ca61", 1], [x, baseY - 14, "#8bc7d8", 2],
      [x - 7, baseY - 31, "#f3ca61", 3], [x + 8, baseY - 34, "#e55b52", 4], [x - 1, baseY - 29, "#8bc7d8", 5],
      [x - 4, baseY - 44, "#e55b52", 6], [x + 5, baseY - 45, "#f3ca61", 7], [x - 9, baseY - 24, "#f3ca61", 8]
    ];
    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      const twinkle = 0.55 + 0.45 * Math.abs(Math.sin(t * 1.5 + l[3]));
      C.circle(ctx, l[0], l[1], i % 3 === 0 ? 2 : 1, l[2]);
      C.rect(ctx, l[0] - 1, l[1] - 1, 3, 1, `rgba(255, 247, 213, ${twinkle * 0.55})`);
    }
    // star on top
    const sy = baseY - 61;
    const pulse = 0.7 + 0.3 * Math.abs(Math.sin(t * 1.8));
    C.rect(ctx, x - 1, sy - 3, 3, 7, `rgba(255, 219, 111, ${pulse})`);
    C.rect(ctx, x - 3, sy - 1, 7, 3, `rgba(255, 219, 111, ${pulse})`);
    C.rect(ctx, x - 2, sy, 5, 1, "#fff5c7");
    // small presents under the tree
    C.rect(ctx, x - 18, baseY - 3, 11, 7, "#b94b55");
    C.rect(ctx, x - 14, baseY - 3, 3, 7, "#f8e7c9");
    C.rect(ctx, x + 5, baseY - 4, 12, 8, "#6c9eb3");
    C.rect(ctx, x + 10, baseY - 4, 3, 8, "#f8e7c9");
    C.rect(ctx, x - 17, baseY - 4, 9, 1, "#f7e0c1");
    C.rect(ctx, x + 6, baseY - 5, 10, 1, "#f7e0c1");
  }

  function drawWinterClothes(ctx, x, y) {
    C.rect(ctx, x, y, 24, 10, "#a85e4e");
    C.rect(ctx, x + 1, y + 1, 22, 8, "#c87962");
    C.rect(ctx, x + 5, y + 1, 3, 8, "#f0d5b1");
    C.rect(ctx, x + 15, y + 1, 3, 8, "#f0d5b1");
    C.rect(ctx, x + 1, y + 8, 22, 2, "#8e4c43");
    C.rect(ctx, x + 7, y + 9, 10, 2, "#e6c9a3");
    C.rect(ctx, x + 8, y + 2, 8, 1, "rgba(255, 238, 210, 0.32)");
  }

  function drawFestivalDecor(ctx, p, st, t) {
    const hasPaper = anyFestivalOn(st, ["chuxi", "chunjie", "xiaonian_n", "xiaonian_s"]);
    if (hasPaper) {
      drawPaperFlower(ctx, WIN.innerX + 32, WIN.innerY + 16, 6, "#c94837");
      drawPaperFlower(ctx, WIN.innerX + 99, WIN.innerY + 49, 5, "#d35b42");
      C.rect(ctx, WIN.innerX + 29, WIN.innerY + 45, 6, 1, "#f5d59b");
      C.rect(ctx, WIN.innerX + 96, WIN.innerY + 74, 6, 1, "#f5d59b");
    }
    if (festivalOn(st, "dongzhi")) {
      drawPaperSnowflake(ctx, WIN.innerX + 32, WIN.innerY + 16, 7);
      drawPaperSnowflake(ctx, WIN.innerX + 99, WIN.innerY + 49, 5);
    }
    if (anyFestivalOn(st, ["chuxi", "chunjie", "yuanxiao", "xiaonian_n", "xiaonian_s"])) {
      drawFestivalLantern(ctx, 151, 32, t, "#b94336");
      drawFestivalLantern(ctx, 329, 32, t, "#b94336");
    }
    if (festivalOn(st, "zhongqiu")) {
      drawFestivalLantern(ctx, 151, 32, t, "#c76a3f");
      drawOsmanthus(ctx, 271, 97, t);
    }
    if (festivalOn(st, "qingming") || festivalOn(st, "hanshi")) drawWillowBranch(ctx, 216, 96, t);
    if (festivalOn(st, "duanwu")) drawMugwort(ctx, 316, 61, t);
    if (festivalOn(st, "chongyang")) drawChrysanthemum(ctx, 240, 97, t);
    if (festivalOn(st, "zhongyuan")) drawLotusLamp(ctx, 258, 96, t);
    if (festivalOn(st, "guanlian")) drawLotusBlooms(ctx, 258, 96, t);
    if (anyFestivalOn(st, ["shangsi", "huazhao"])) drawBlossomBranch(ctx, 222, 96, t);
    if (festivalOn(st, "qingren")) drawRoseBouquet(ctx, 254, 96, t);
    if (festivalOn(st, "muqin")) drawCarnationBouquet(ctx, 254, 96, t);
    if (festivalOn(st, "fuqin")) drawNecktie(ctx, 374, 35, t);
    if (festivalOn(st, "funv")) drawTulipBouquet(ctx, 254, 96, t);
    if (festivalOn(st, "ertong")) drawBunting(ctx, ["#e882a0", "#f2c55f", "#83b7c9", "#91b97f"], 25, t);
    if (anyFestivalOn(st, ["qiyi", "bayi", "guoqing"])) drawBunting(ctx, ["#c94a39", "#d9a94f", "#c94a39", "#d9a94f"], 25, t);
    if (festivalOn(st, "wansheng")) drawPumpkinLantern(ctx, 258, 96, t);
  }

  function drawFoodSteam(ctx, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const phase = (t * 0.28 + i * 0.33) % 1;
      const sx = x + (i - 1) * 6 + Math.sin(t + i) * 2;
      const sy = y - phase * 9;
      ctx.globalAlpha = (1 - phase) * 0.35;
      C.rect(ctx, sx, sy, 1, 3, "#fff4df");
      ctx.globalAlpha = 1;
    }
  }

  function drawFoodPlate(ctx, x, y, w) {
    C.ellipse(ctx, x + w / 2, y + 11, w / 2, 2.5, "rgba(53, 31, 22, 0.17)");
    C.rect(ctx, x, y + 8, w, 3, "#dcc9a7");
    C.rect(ctx, x + 1, y + 8, w - 2, 1, "#fff4df");
    C.rect(ctx, x + 3, y + 11, w - 6, 1, "#b78c68");
  }

  function drawFestivalBowl(ctx, x, y, fillTop, fillBottom) {
    C.ellipse(ctx, x + 14, y + 11, 14, 3, "rgba(53, 31, 22, 0.18)");
    C.rect(ctx, x + 1, y + 4, 27, 2, "#fff2dd");
    C.rect(ctx, x + 3, y + 6, 23, 2, fillTop || "#e7cda6");
    C.rect(ctx, x + 6, y + 8, 17, 3, fillBottom || "#d5b48c");
    C.rect(ctx, x + 8, y + 11, 13, 1, "#b18a68");
    C.rect(ctx, x + 2, y + 4, 1, 3, "rgba(255, 250, 236, 0.6)");
  }

  function drawFestivalFood(ctx, key, p, t, x, y) {
    if (key === "chuxi" || key === "dongzhi") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 3; i++) {
        const cx = x + 6 + i * 8;
        const cy = y + 4 + (i % 2);
        C.ellipse(ctx, cx, cy + 1, 5, 3, "#f0d9b5");
        C.rect(ctx, cx - 3, cy - 1, 6, 3, "#fff0d2");
        C.rect(ctx, cx - 2, cy, 4, 1, "#ddbd93");
        C.rect(ctx, cx, cy + 2, 1, 1, "#9e6d4f");
      }
    } else if (key === "chunjie") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 3; i++) {
        const cx = x + 6 + i * 8;
        const cy = y + 5;
        C.circle(ctx, cx, cy, 3, "#e99a45");
        C.rect(ctx, cx - 1, cy - 2, 2, 1, "#ffd18b");
        C.rect(ctx, cx + 1, cy - 5, 2, 2, "#638354");
      }
    } else if (key === "yuanxiao") {
      drawFestivalBowl(ctx, x, y, "#f4e3c6", "#e4c99f");
      for (let i = 0; i < 4; i++) {
        const cx = x + 8 + i * 5;
        const cy = y + 3 + (i % 2);
        C.circle(ctx, cx, cy, 2, "#fff5df");
        C.rect(ctx, cx - 1, cy - 1, 1, 1, "#fffdf0");
      }
      drawFoodSteam(ctx, x + 14, y - 1, t);
    } else if (key === "longtaitou") {
      drawFestivalBowl(ctx, x, y, "#e6c489", "#d3aa6d");
      for (let i = 0; i < 3; i++) {
        const ny = y + 3 + i * 2;
        for (let j = 0; j < 5; j++) C.rect(ctx, x + 5 + j * 5, ny + (j % 2 ? 1 : 0), 4, 1, "#f4d286");
      }
      drawFoodSteam(ctx, x + 14, y - 1, t);
    } else if (key === "qingming") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 3; i++) {
        const cx = x + 6 + i * 8;
        const cy = y + 5;
        C.circle(ctx, cx, cy, 3, "#80a96a");
        C.rect(ctx, cx - 1, cy - 2, 2, 1, "#b5d194");
      }
    } else if (key === "duanwu") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 3; i++) {
        const cx = x + 6 + i * 8;
        const cy = y + 2;
        C.poly(ctx, [[cx, cy], [cx + 5, cy + 7], [cx - 5, cy + 7]], i % 2 ? "#78975a" : "#64824e");
        C.line(ctx, cx - 3, cy + 4, cx + 3, cy + 4, "#d8bb83");
        C.rect(ctx, cx - 1, cy + 1, 2, 1, "#a8c180");
      }
    } else if (key === "qixi") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 2; i++) {
        const cx = x + 9 + i * 10;
        const cy = y + 4;
        C.circle(ctx, cx, cy, 4, "#edc281");
        C.circle(ctx, cx, cy, 2, "#f8dc9e");
        C.rect(ctx, cx - 1, cy - 1, 2, 2, "#b17e51");
      }
    } else if (key === "zhongyuan") {
      return;
    } else if (key === "zhongqiu") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 2; i++) {
        const cx = x + 9 + i * 10;
        const cy = y + 4;
        C.circle(ctx, cx, cy, 4, "#b9784c");
        C.circle(ctx, cx, cy - 1, 3, "#d59a63");
        C.rect(ctx, cx - 2, cy - 1, 4, 1, "#f0c58d");
        C.rect(ctx, cx - 1, cy - 3, 2, 1, "#f0c58d");
      }
    } else if (key === "chongyang") {
      drawFoodPlate(ctx, x, y, 28);
      C.rect(ctx, x + 6, y + 1, 16, 8, "#b9794e");
      C.rect(ctx, x + 7, y + 2, 14, 2, "#f1d19e");
      C.rect(ctx, x + 7, y + 5, 14, 1, "#e5b180");
      C.rect(ctx, x + 7, y + 7, 14, 1, "#f1d19e");
      for (let i = 0; i < 4; i++) C.rect(ctx, x + 9 + i * 4, y + 1, 1, 1, "#b9473b");
    } else if (key === "laba") {
      drawFestivalBowl(ctx, x, y, "#8c5140", "#d1a476");
      C.rect(ctx, x + 5, y + 4, 19, 2, "#995747");
      for (let i = 0; i < 8; i++) {
        C.rect(ctx, x + 6 + (i * 7) % 17, y + 4 + (i % 2), 1, 1, i % 2 ? "#f1c37e" : "#6d3f35");
      }
      drawFoodSteam(ctx, x + 14, y - 1, t);
    } else if (key === "xiaonian_n" || key === "xiaonian_s") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 3; i++) {
        const cx = x + 6 + i * 8;
        const cy = y + 4;
        C.rect(ctx, cx - 2, cy, 5, 4, "#e8b04d");
        C.rect(ctx, cx - 1, cy - 1, 3, 2, "#ffdc8a");
        C.rect(ctx, cx, cy + 3, 1, 1, "#b77a39");
      }
    } else if (key === "hanshi") {
      drawFoodPlate(ctx, x, y, 28);
      C.rect(ctx, x + 5, y + 2, 18, 7, "#c6a47c");
      C.rect(ctx, x + 6, y + 3, 16, 2, "#f2ddb9");
      C.rect(ctx, x + 6, y + 6, 16, 1, "#e2c396");
      C.rect(ctx, x + 8, y + 8, 12, 1, "#a37a56");
      C.rect(ctx, x + 11, y + 1, 6, 2, "#7e9d68");
    } else if (key === "shangsi") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 3; i++) {
        const cx = x + 6 + i * 8;
        C.ellipse(ctx, cx, y + 5, 4, 3, "#f0dfc2");
        C.rect(ctx, cx - 2, y + 3, 4, 1, "#fff2df");
        C.rect(ctx, cx - 3, y + 6, 1, 1, "#79985f");
        C.rect(ctx, cx + 2, y + 4, 1, 1, "#79985f");
      }
    } else if (key === "huazhao") {
      drawFoodPlate(ctx, x, y, 28);
      C.circle(ctx, x + 14, y + 4, 5, "#e6b68d");
      C.circle(ctx, x + 14, y + 4, 3, "#f7d9ae");
      C.rect(ctx, x + 12, y + 3, 2, 2, "#e69ab2");
      C.rect(ctx, x + 16, y + 4, 2, 2, "#f3b8c8");
      C.rect(ctx, x + 10, y + 6, 2, 1, "#7d9b64");
    } else if (key === "guanlian") {
      drawFestivalBowl(ctx, x, y, "#f1e2c7", "#e2cba7");
      for (let i = 0; i < 7; i++) {
        const sx = x + 6 + ((i * 7) % 17);
        const sy = y + 4 + (i % 2);
        C.rect(ctx, sx, sy, 2, 1, i % 2 ? "#fff4dc" : "#d5b681");
      }
      drawFoodSteam(ctx, x + 14, y - 1, t);
    } else if (key === "xiayuan") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 3; i++) {
        const cx = x + 6 + i * 8;
        const cy = y + 4;
        C.circle(ctx, cx, cy, 4, "#f4e8d3");
        C.rect(ctx, cx - 1, cy - 3, 2, 1, "#d6b88f");
        C.rect(ctx, cx - 1, cy - 1, 2, 1, "#b94f4a");
      }
    } else if (key === "weiya") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 3; i++) {
        C.rect(ctx, x + 5 + i * 7, y + 3, 6, 5, "#efd29c");
        C.rect(ctx, x + 5 + i * 7, y + 3, 6, 1, "#f9e7c3");
        C.rect(ctx, x + 6 + i * 7, y + 6, 4, 1, "#d4a56d");
        C.rect(ctx, x + 7 + i * 7, y + 4, 1, 1, "#7e9b62");
      }
    } else if (key === "yuandan") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 2; i++) {
        const bx = x + 6 + i * 9;
        C.rect(ctx, bx, y + 2, 8, 7, "#b8835d");
        C.rect(ctx, bx + 1, y + 2, 6, 2, "#f7e6c8");
        C.rect(ctx, bx + 1, y + 5, 6, 1, "#e9c99d");
        C.rect(ctx, bx + 1, y + 7, 6, 1, "#f7e6c8");
      }
    } else if (key === "qingren") {
      drawFoodPlate(ctx, x, y, 28);
      C.rect(ctx, x + 4, y + 2, 20, 8, "#7e5140");
      C.rect(ctx, x + 5, y + 3, 18, 6, "#e8b0a8");
      for (let i = 0; i < 3; i++) C.rect(ctx, x + 8 + i * 5, y + 4, 3, 3, "#714638");
      drawHeart(ctx, x + 20, y + 2, "#f3c4c8", 1);
    } else if (key === "funv") {
      drawFoodPlate(ctx, x, y, 28);
      C.rect(ctx, x + 8, y + 1, 14, 8, "#d7a674");
      C.rect(ctx, x + 9, y + 2, 12, 2, "#fff1df");
      C.rect(ctx, x + 9, y + 5, 12, 2, "#f4d3ba");
      C.rect(ctx, x + 13, y, 2, 3, "#cf5357");
      C.rect(ctx, x + 12, y - 1, 2, 1, "#76955a");
    } else if (key === "laodong") {
      C.ellipse(ctx, x + 14, y + 11, 14, 3, "rgba(53, 31, 22, 0.18)");
      C.ellipse(ctx, x + 11, y + 6, 7, 5, "#b17a5d");
      C.rect(ctx, x + 4, y + 5, 15, 2, "#e2ac83");
      C.rect(ctx, x + 3, y + 6, 3, 1, "#d39970");
      C.rect(ctx, x + 4, y + 3, 4, 1, "#8d5c48");
      C.rect(ctx, x + 16, y + 4, 4, 3, "#8d5c48");
      C.rect(ctx, x + 19, y + 4, 1, 1, "#e2ac83");
      C.rect(ctx, x + 22, y + 6, 4, 4, "#f2e4ca");
      C.rect(ctx, x + 23, y + 5, 2, 1, "#8e6048");
      drawFoodSteam(ctx, x + 11, y, t);
    } else if (key === "ertong") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 2; i++) {
        const cx = x + 9 + i * 10;
        C.rect(ctx, cx, y + 5, 1, 5, "#f5e6c6");
        C.circle(ctx, cx, y + 2, 4, i ? "#f2c65d" : "#e997b0");
        C.circle(ctx, cx, y + 2, 2, i ? "#fbe7af" : "#ffd9e1");
        C.rect(ctx, cx, y + 2, 1, 1, "#b95e58");
      }
    } else if (key === "guoqing") {
      drawFoodPlate(ctx, x, y, 28);
      C.line(ctx, x + 4, y + 5, x + 24, y + 4, "#c7a071");
      for (let i = 0; i < 3; i++) {
        C.circle(ctx, x + 8 + i * 6, y + 4 - (i % 2), 3, "#bd3d38");
        C.rect(ctx, x + 6 + i * 6, y + 2 - (i % 2), 2, 1, "#ef9a8d");
      }
    } else if (key === "wansheng") {
      drawFoodPlate(ctx, x, y, 28);
      C.poly(ctx, [[x + 5, y + 8], [x + 14, y + 1], [x + 23, y + 8]], "#d78b43");
      C.poly(ctx, [[x + 9, y + 7], [x + 14, y + 3], [x + 19, y + 7]], "#f2b25f");
      C.rect(ctx, x + 5, y + 8, 18, 2, "#a16a44");
      C.rect(ctx, x + 14, y + 1, 2, 2, "#668757");
    } else if (key === "pinganye") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 2; i++) {
        const cx = x + 9 + i * 10;
        const cy = y + 3;
        C.circle(ctx, cx, cy, 2, "#a96c43");
        C.rect(ctx, cx - 2, cy + 2, 5, 4, "#a96c43");
        C.rect(ctx, cx - 3, cy + 3, 1, 2, "#a96c43");
        C.rect(ctx, cx + 3, cy + 3, 1, 2, "#a96c43");
        C.rect(ctx, cx, cy + 3, 1, 1, "#fff2dc");
        C.rect(ctx, cx, cy + 5, 1, 1, "#fff2dc");
      }
    } else if (key === "shengdan") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 3; i++) {
        const cx = x + 6 + i * 8;
        const cy = y + 4;
        C.circle(ctx, cx, cy, 3, "#d8a46a");
        C.rect(ctx, cx - 1, cy - 1, 2, 2, i % 2 ? "#b94942" : "#6a9a67");
        C.rect(ctx, cx + 1, cy + 2, 1, 1, "#f3dec0");
      }
    } else if (key === "kuanian") {
      drawFestivalBowl(ctx, x, y, "#7a5146", "#b47860");
      C.rect(ctx, x + 5, y + 4, 19, 2, "#6a4339");
      C.rect(ctx, x + 8, y + 4, 3, 1, "#fff3df");
      C.rect(ctx, x + 14, y + 5, 3, 1, "#fff3df");
      C.rect(ctx, x + 20, y + 4, 2, 1, "#fff3df");
      drawFoodSteam(ctx, x + 14, y - 1, t);
    } else if (key === "muqin" || key === "fuqin") {
      C.ellipse(ctx, x + 14, y + 11, 12, 3, "rgba(53, 31, 22, 0.18)");
      C.rect(ctx, x + 2, y + 9, 24, 2, "#e9d9c0");
      C.rect(ctx, x + 6, y + 2, 14, 8, "#b98566");
      C.rect(ctx, x + 7, y + 3, 12, 6, "#f4e8d3");
      C.rect(ctx, x + 8, y + 2, 10, 1, "#8d5e47");
      C.rect(ctx, x + 19, y + 4, 3, 4, "#b98566");
      C.rect(ctx, x + 20, y + 5, 2, 2, "#f4e8d3");
      C.rect(ctx, x + 10, y + 4, 6, 1, "#c98d62");
      drawFoodSteam(ctx, x + 12, y, t);
    } else if (key === "wusi") {
      C.ellipse(ctx, x + 14, y + 11, 14, 3, "rgba(53, 31, 22, 0.18)");
      C.rect(ctx, x + 2, y + 2, 15, 7, "#7b5947");
      C.rect(ctx, x + 3, y + 3, 6, 5, "#f7ebd4");
      C.rect(ctx, x + 10, y + 3, 6, 5, "#f2e0c4");
      C.rect(ctx, x + 9, y + 3, 1, 5, "#c2a485");
      C.rect(ctx, x + 5, y + 5, 3, 1, "#b4a188");
      C.rect(ctx, x + 12, y + 5, 3, 1, "#b4a188");
      C.rect(ctx, x + 21, y + 4, 5, 6, "#f2e4cc");
      C.rect(ctx, x + 22, y + 4, 3, 1, "#9a6c53");
      C.rect(ctx, x + 26, y + 6, 2, 2, "#f2e4cc");
    } else if (key === "qiyi") {
      drawFestivalBowl(ctx, x, y, "#8caa6b", "#6f8f59");
      C.rect(ctx, x + 5, y + 4, 19, 2, "#a8bf7c");
      for (let i = 0; i < 6; i++) C.rect(ctx, x + 7 + (i * 5) % 15, y + 4 + (i % 2), 2, 1, i % 2 ? "#d6df9e" : "#6f8c54");
      drawFoodSteam(ctx, x + 14, y - 1, t);
    } else if (key === "bayi") {
      drawFoodPlate(ctx, x, y, 28);
      for (let i = 0; i < 2; i++) {
        const wx = x + 4 + i * 11;
        C.poly(ctx, [[wx, y + 8], [wx + 2, y + 1], [wx + 9, y + 1], [wx + 12, y + 8]], "#e56f5c");
        C.poly(ctx, [[wx + 2, y + 7], [wx + 3, y + 2], [wx + 8, y + 2], [wx + 10, y + 7]], "#f08b72");
        C.rect(ctx, wx + 1, y + 8, 12, 1, "#6e985a");
        C.rect(ctx, wx + 4, y + 4, 1, 1, "#4f4338");
        C.rect(ctx, wx + 7, y + 5, 1, 1, "#4f4338");
      }
    } else if (key === "jiaoshi") {
      drawFoodPlate(ctx, x, y, 28);
      C.rect(ctx, x + 3, y + 2, 12, 7, "#6b8d7c");
      C.rect(ctx, x + 4, y + 3, 10, 5, "#d8c7a5");
      C.rect(ctx, x + 4, y + 3, 10, 1, "#f5ebd6");
      C.rect(ctx, x + 6, y + 5, 6, 1, "#b49a78");
      C.rect(ctx, x + 17, y + 1, 8, 7, "#f0d2c4");
      C.circle(ctx, x + 21, y + 3, 3, "#c64e48");
      C.rect(ctx, x + 20, y + 1, 2, 1, "#f29b8f");
      C.rect(ctx, x + 21, y - 1, 1, 2, "#6d8a57");
    } else if (key === "hanyi" || key === "zhongyuan") {
      return;
    }
  }

  function drawFestivalTableProp(ctx, p, st, t, x, y) {
    const keys = st.snapshot.todayFestivalKeys || [];
    const order = ["chuxi", "chunjie", "yuanxiao", "longtaitou", "huazhao", "shangsi", "hanshi", "qingming", "duanwu", "guanlian", "qixi", "zhongyuan", "zhongqiu", "chongyang", "hanyi", "xiayuan", "dongzhi", "laba", "weiya", "xiaonian_n", "xiaonian_s", "yuandan", "qingren", "funv", "laodong", "wusi", "ertong", "qiyi", "bayi", "jiaoshi", "guoqing", "wansheng", "pinganye", "shengdan", "kuanian", "muqin", "fuqin"];
    for (let i = 0; i < order.length; i++) {
      if (keys.indexOf(order[i]) !== -1) {
        drawFestivalFood(ctx, order[i], p, t, x, y);
        return;
      }
    }
  }

  /* ------------------------------------------------------------------ *
   * furniture
   * ------------------------------------------------------------------ */

  function drawBed(ctx, p, st, t) {
    const x = 34;
    const y = 98;
    const w = 91;
    const h = 101;

    C.ellipse(ctx, x + w / 2 + 2, y + h - 5, w / 2 - 2, 10, "rgba(45, 26, 19, 0.2)");

    // posts
    C.rect(ctx, x + 1, y + 4, 7, 94, p.trimDark);
    C.rect(ctx, x + 2, y + 4, 5, 92, p.bedFrame);
    C.rect(ctx, x + 2, y + 4, 1, 90, alpha("#ffe9c1", 0.25));
    C.rect(ctx, x + w - 8, y + 4, 7, 94, p.trimDark);
    C.rect(ctx, x + w - 7, y + 4, 5, 92, p.bedFrame);
    C.rect(ctx, x + w - 7, y + 4, 1, 90, alpha("#ffe9c1", 0.2));

    C.circle(ctx, x + 4, y + 3, 4, p.trimDark);
    C.circle(ctx, x + w - 4, y + 3, 4, p.trimDark);
    C.circle(ctx, x + 4, y + h - 2, 3, p.trimDark);
    C.circle(ctx, x + w - 4, y + h - 2, 3, p.trimDark);

    // headboard
    C.rect(ctx, x + 5, y + 8, w - 10, 17, p.trimDark);
    C.rect(ctx, x + 7, y + 10, w - 14, 14, p.bedFrame);
    C.rect(ctx, x + 11, y + 13, w - 22, 7, alpha(p.quiltAlt, 0.4));
    C.rect(ctx, x + 11, y + 13, w - 22, 1, alpha("#fff2d8", 0.25));

    // mattress
    C.rect(ctx, x + 8, y + 24, w - 16, 66, p.trimDark);
    C.rect(ctx, x + 10, y + 25, w - 20, 64, "#f7ead2");
    C.rect(ctx, x + 11, y + 26, w - 22, 61, "#fff4df");
    C.rect(ctx, x + 12, y + 27, w - 24, 2, alpha("#d8b890", 0.45));

    // pillow
    C.rect(ctx, x + 15, y + 27, 28, 19, "#ead5b9");
    C.rect(ctx, x + 16, y + 26, 26, 18, "#fff8e8");
    C.rect(ctx, x + 18, y + 28, 10, 1, "rgba(219, 194, 162, 0.42)");
    C.rect(ctx, x + 34, y + 30, 1, 10, "rgba(219, 194, 162, 0.35)");
    C.rect(ctx, x + 52, y + 28, 20, 17, "#e8d3b5");
    C.rect(ctx, x + 53, y + 27, 18, 16, "#f9edd8");

    // quilt
    const qx = x + 9;
    const qy = y + 45;
    const qw = w - 18;
    const qh = 45;
    C.rect(ctx, qx, qy + 3, qw, qh, p.trimDark);
    C.rect(ctx, qx, qy, qw, qh, p.quilt);
    C.rect(ctx, qx - 1, qy + 1, qw + 2, 5, p.quiltAlt);
    C.rect(ctx, qx, qy, qw, 2, "#fff2dc");
    C.rect(ctx, qx, qy + 5, qw, 1, alpha(p.quiltLine, 0.65));

    // side binding and hanging fold
    C.rect(ctx, qx, qy + 4, 2, qh - 5, alpha(p.quiltLine, 0.65));
    C.rect(ctx, qx + qw - 2, qy + 4, 2, qh - 5, alpha(p.quiltLine, 0.65));
    C.rect(ctx, qx + 7, qy + 8, 4, qh - 11, alpha(p.quiltLine, 0.18));

    // patchwork with a little more contrast
    C.rect(ctx, qx + 4, qy + 11, 18, 13, alpha(p.accent, 0.48));
    C.rect(ctx, qx + 26, qy + 9, 21, 12, p.quiltAlt);
    C.rect(ctx, qx + 51, qy + 14, 19, 13, alpha(p.accentSoft, 0.85));
    C.rect(ctx, qx + 9, qy + 29, 23, 11, alpha(p.quiltAlt, 0.9));
    C.rect(ctx, qx + 37, qy + 28, 21, 12, alpha(p.accent, 0.28));
    C.rect(ctx, qx + 4, qy + 11, 18, 1, alpha("#fff1d8", 0.35));
    C.rect(ctx, qx + 26, qy + 9, 21, 1, alpha("#fff1d8", 0.3));
    C.rect(ctx, qx + 51, qy + 14, 19, 1, alpha("#fff1d8", 0.3));

    // stitched grid
    for (let i = 1; i < 4; i++) {
      C.rect(ctx, qx + 3, qy + i * 11 + 1, qw - 6, 1, alpha(p.quiltLine, 0.4));
    }
    for (let i = 1; i < 4; i++) {
      C.rect(ctx, qx + i * 17, qy + 7, 1, qh - 12, alpha(p.quiltLine, 0.26));
    }

    // a stitched heart on the quilt
    drawHeart(ctx, qx + Math.floor(qw / 2) - 3, qy + 21, alpha(p.accent, 0.9), 2);

    C.rect(ctx, qx + 3, qy + qh - 3, qw - 6, 3, alpha(p.quiltLine, 0.5));
    C.rect(ctx, qx + 5, qy + qh - 5, qw - 10, 1, alpha("#fff4df", 0.22));

    // scalloped edge
    for (let i = 0; i < 9; i++) {
      C.rect(ctx, qx + 4 + i * 8, qy + qh, 4, 2, p.quilt);
    }

    // footboard
    C.rect(ctx, x + 8, y + 88, w - 16, 9, p.trimDark);
    C.rect(ctx, x + 9, y + 89, w - 18, 7, p.bedFrame);
    C.rect(ctx, x + 12, y + 91, w - 24, 1, alpha("#ffe9c1", 0.22));

    if (!st.sleeping && festivalOn(st, "hanyi")) drawWinterClothes(ctx, 92, 172);

    if (st.sleeping) {
      drawSleepingPerson(ctx, p, st, t);
    } else {
      drawBedBunny(ctx, x, y, p, t);
    }
  }

  function drawSleepingPerson(ctx, p, st, t) {
    const who = st.sleeping.who;
    const isHim = who === "him";
    const hx = 69;
    const hy = 123;
    const hair = isHim ? "#41312b" : "#5a3a30";
    const skin = isHim ? "#ecc0a2" : "#f2c8ad";

    // head on the pillow
    C.rect(ctx, hx, hy, 12, 10, hair);
    C.rect(ctx, hx + 2, hy + 2, 9, 8, skin);
    C.rect(ctx, hx + 3, hy + 5, 2, 1, "#7b5141");
    C.rect(ctx, hx + 8, hy + 5, 2, 1, "#7b5141");
    C.rect(ctx, hx + 5, hy + 8, 2, 1, "#c77f72");
    if (!isHim) {
      C.rect(ctx, hx - 2, hy + 1, 3, 13, hair);
      C.rect(ctx, hx + 11, hy + 2, 3, 11, hair);
    }

    // blanket mound over the body
    C.rect(ctx, 53, 137, 51, 30, alpha(p.quiltAlt, 0.9));
    C.rect(ctx, 56, 141, 45, 23, alpha(p.quilt, 0.9));
    C.rect(ctx, 60, 144, 37, 2, alpha("#fff4df", 0.22));
    C.rect(ctx, 52, 161, 56, 7, p.quilt);
    C.rect(ctx, 54, 168, 52, 3, alpha(p.quiltLine, 0.55));

    // one hand peeking out
    C.rect(ctx, 57, 143, 4, 3, skin);

    // floating zzz
    for (let i = 0; i < 3; i++) {
      const phase = (t * 0.32 + i * 0.3) % 1;
      const zx = 92 + i * 5 + Math.sin(t + i) * 2;
      const zy = 136 - phase * 25;
      ctx.globalAlpha = Math.max(0, 1 - phase) * 0.7;
      drawTinyZ(ctx, zx, zy, "#fff0d0");
      ctx.globalAlpha = 1;
    }
  }

  function drawTinyZ(ctx, x, y, color) {
    C.rect(ctx, x, y, 4, 1, color);
    C.rect(ctx, x + 2, y + 1, 1, 1, color);
    C.rect(ctx, x + 1, y + 2, 1, 1, color);
    C.rect(ctx, x, y + 3, 4, 1, color);
  }

  function drawBedBunny(ctx, x, y, p, t) {
    const bx = x + 73;
    const by = y + 51;
    C.ellipse(ctx, bx, by + 10, 7, 2, "rgba(45, 26, 19, 0.14)");
    C.circle(ctx, bx, by + 3, 6, "#f2dfc6");
    C.circle(ctx, bx + 3, by + 2, 4, "#fff3df");
    C.rect(ctx, bx - 3, by - 7, 2, 8, "#ead6ba");
    C.rect(ctx, bx + 2, by - 8, 2, 8, "#ead6ba");
    C.rect(ctx, bx - 3, by - 6, 1, 4, "#d8a6a4");
    C.rect(ctx, bx + 3, by - 6, 1, 4, "#d8a6a4");
    C.rect(ctx, bx + 1, by + 2, 1, 1, "#5c4034");
    C.rect(ctx, bx + 4, by + 2, 1, 1, "#5c4034");
    C.rect(ctx, bx + 2, by + 5, 1, 1, "#d58f8f");
    C.rect(ctx, bx - 4, by + 8, 8, 2, alpha(p.accentSoft, 0.85));
  }

  function drawFireplace(ctx, p, st, t) {
    const x = 385;
    const y = 76;
    const w = 69;
    const h = 112;

    C.ellipse(ctx, x + w / 2 + 2, y + h - 3, w / 2 - 2, 8, "rgba(43, 24, 17, 0.24)");

    // stone body
    C.rect(ctx, x + 4, y, w - 8, 8, "#756a62");
    C.rect(ctx, x, y + 8, w, h - 8, "#8d8177");
    C.rect(ctx, x + 2, y + 8, 2, h - 10, alpha("#c1b4a6", 0.35));

    for (let row = 0; row < 8; row++) {
      const sy = y + 9 + row * 13;
      const offset = (row % 2) * 11;
      for (let col = -1; col < 4; col++) {
        const sx = x + 2 + offset + col * 22;
        const sw = 19 + ((row + col) % 2) * 3;
        const shade = (row + col) % 3;
        const color = shade === 0 ? "#a99b8c" : shade === 1 ? "#94877c" : "#b5a697";
        if (sx + sw < x + w - 2 && sx > x + 1) {
          C.rect(ctx, sx, sy, Math.min(sw, x + w - 2 - sx), 11, color);
          C.rect(ctx, sx, sy, Math.min(sw, x + w - 2 - sx), 1, alpha("#f3e6d6", 0.18));
          C.rect(ctx, sx, sy + 10, Math.min(sw, x + w - 2 - sx), 1, alpha("#4f463f", 0.18));
        }
      }
    }

    // firebox opening
    C.rect(ctx, x + 14, y + 40, 41, 58, "#4d342c");
    C.rect(ctx, x + 17, y + 43, 35, 55, "#2d211f");
    C.rect(ctx, x + 20, y + 42, 29, 3, "#3a2a25");
    C.rect(ctx, x + 15, y + 96, 39, 4, "#6f5a4b");
    C.rect(ctx, x + 17, y + 99, 35, 2, "#5e493d");

    // fire level: 1 = embers / small, 2 = normal, 3 = roaring after adding wood
    const fireLevel = Math.max(1, Math.min(3, (st.data && st.data.fireLevel) || 2));
    const fireAnim = st.fireAnim || 0;
    const grow = fireAnim > 0 ? 1 + Math.min(0.28, fireAnim * 0.5) : 1;

    // logs — more logs appear as the fire gets bigger
    C.rect(ctx, x + 23, y + 86, 22, 4, "#5a3b2d");
    C.rect(ctx, x + 27, y + 82, 18, 4, "#6d4835");
    C.rect(ctx, x + 24, y + 89, 20, 3, "#493025");
    if (fireLevel >= 3) {
      C.rect(ctx, x + 20, y + 82, 6, 4, "#7a5239");
      C.rect(ctx, x + 46, y + 84, 5, 4, "#6b4632");
      C.rect(ctx, x + 34, y + 79, 14, 3, "#84593d");
      // glowing embers under the fresh wood
      C.rect(ctx, x + 25, y + 89, 4, 1, "#ff9a4d");
      C.rect(ctx, x + 33, y + 88, 3, 1, "#ffc35c");
      C.rect(ctx, x + 42, y + 89, 4, 1, "#ff7e3e");
    }

    // flames — taller and wider with every level
    const flameX = x + 34;
    const baseY = y + 87;
    const scale = fireLevel === 1 ? 0.62 : fireLevel === 2 ? 1 : 1.62;
    const count = fireLevel === 1 ? 2 : fireLevel === 2 ? 3 : 5;
    const halfBase = Math.round(7 * (0.7 + scale * 0.55));
    C.rect(ctx, flameX - halfBase, baseY - Math.round(8 * scale), halfBase * 2, Math.round(8 * scale), fireLevel === 1 ? "rgba(232, 103, 48, 0.32)" : "rgba(232, 103, 48, 0.55)");
    if (fireLevel >= 3) {
      // soft halo around the roaring fire
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      glow(ctx, flameX, baseY - 16, 26, "rgba(255, 158, 70, 0.28)");
      ctx.restore();
    }
    for (let i = 0; i < count; i++) {
      const center = i === Math.floor(count / 2);
      const fh = Math.round((11 + Math.sin(t * 7 + i * 2.1) * 4 + (center ? 4 : 0)) * scale * grow);
      const fx = flameX - Math.round(count * 2.6) + i * Math.round(count === 5 ? 3 : 5);
      const fw = fireLevel >= 3 ? 4 : 4;
      C.rect(ctx, fx, baseY - fh, fw, fh, center ? "#ffd26e" : "#f08a3e");
      C.rect(ctx, fx + 1, baseY - fh + 2, 2, Math.max(2, fh - 5), center ? "#fff0b0" : "#ffc35c");
      if (fireLevel >= 3 && i % 2 === 0) {
        C.rect(ctx, fx - 1, baseY - Math.round(fh * 0.45), 1, Math.round(fh * 0.4), "#ff9f4d");
      }
    }
    // a few upward flame tips for the biggest fire
    if (fireLevel >= 3) {
      for (let i = 0; i < 4; i++) {
        const tipX = flameX - 8 + i * 5 + Math.round(Math.sin(t * 6 + i) * 1.5);
        const tipH = 5 + Math.round(Math.abs(Math.sin(t * 5 + i * 1.7)) * 5);
        C.rect(ctx, tipX, baseY - Math.round(22 * grow) - tipH, 2, tipH, "rgba(255, 190, 96, 0.9)");
        C.rect(ctx, tipX, baseY - Math.round(22 * grow) - tipH, 1, 2, "rgba(255, 236, 170, 0.9)");
      }
    }

    // sparks — more of them when the fire is strong
    const sparkCount = fireLevel === 1 ? 2 : fireLevel === 2 ? 5 : 10;
    for (let i = 0; i < sparkCount; i++) {
      const ph = (t * (0.3 + i * 0.05) + i * 0.17) % 1;
      const sx = x + 29 + Math.sin(t * 2 + i) * 10 + (i % 3) * 2;
      const sy = y + 84 - ph * (40 + (fireLevel - 2) * 8);
      ctx.globalAlpha = Math.max(0, 0.8 - ph);
      C.rect(ctx, sx, sy, 1, 1, fireLevel >= 3 ? "#ffd98a" : "#ffcf7a");
      ctx.globalAlpha = 1;
    }

    // mantel
    C.rect(ctx, x - 5, y + 26, w + 10, 7, "#5b3a2a");
    C.rect(ctx, x - 5, y + 26, w + 10, 2, p.trim);
    C.rect(ctx, x - 5, y + 30, w + 10, 3, "#7f5138");
    C.rect(ctx, x + 2, y + 33, 7, 4, "#6e4632");
    C.rect(ctx, x + w - 9, y + 33, 7, 4, "#6e4632");

    // garland
    for (let i = 0; i < 13; i++) {
      const gx = x + 3 + i * 4.7;
      const gy = y + 24 + Math.round(Math.sin(i * 1.4) * 2);
      C.rect(ctx, gx, gy, 3, 2, i % 2 ? p.hillNear : p.hillFar);
      if (i % 4 === 0) C.rect(ctx, gx + 1, gy + 2, 2, 2, p.accent);
    }

    // hearth
    C.rect(ctx, x - 5, y + 101, w + 10, 7, "#7b6c5f");
    C.rect(ctx, x - 7, y + 106, w + 14, 4, "#5f5148");
    C.rect(ctx, x - 5, y + 101, w + 10, 1, alpha("#efe2d2", 0.25));

    // firewood pile shrinks as more wood is added to the fire
    const woodLeft = fireLevel === 1 ? 4 : fireLevel === 2 ? 3 : 1;
    if (woodLeft >= 3) {
      C.rect(ctx, 361, 177, 18, 5, "#6d4a35");
      C.rect(ctx, 362, 179, 2, 2, alpha("#b78a62", 0.4));
    }
    if (woodLeft >= 2) {
      C.rect(ctx, 358, 182, 22, 5, "#5c3d2d");
    }
    C.rect(ctx, 355, 187, 25, 4, "#4a3125");
    if (woodLeft === 1) {
      C.rect(ctx, 363, 183, 10, 3, "#6d4a35");
    }
  }

  function drawChair(ctx, p, key, st, t) {
    const chair = CHAIRS[key];
    const x = chair.x;
    const y = chair.y;
    const isLeft = key === "left";

    C.ellipse(ctx, x, y + 9, 13, 3, "rgba(44, 25, 18, 0.16)");

    // legs
    C.rect(ctx, x - 10, y - 1, 3, 13, p.trimDark);
    C.rect(ctx, x + 7, y - 1, 3, 13, p.trimDark);
    C.rect(ctx, x - 9, y - 1, 1, 11, alpha("#ffe9c1", 0.15));
    C.rect(ctx, x + 8, y - 1, 1, 11, alpha("#ffe9c1", 0.12));

    // seat
    C.rect(ctx, x - 12, y - 8, 24, 8, p.trimDark);
    C.rect(ctx, x - 11, y - 9, 22, 7, p.bedFrame);
    C.rect(ctx, x - 9, y - 8, 18, 4, alpha(p.accentSoft, 0.72));
    C.rect(ctx, x - 8, y - 8, 16, 1, alpha("#fff4dd", 0.28));

    // backrest
    if (isLeft) {
      C.rect(ctx, x - 14, y - 28, 5, 22, p.trimDark);
      C.rect(ctx, x - 13, y - 27, 3, 20, p.bedFrame);
      C.rect(ctx, x - 13, y - 25, 3, 2, alpha("#ffe9c1", 0.2));
      C.rect(ctx, x - 12, y - 20, 2, 2, alpha(p.accentSoft, 0.5));
    } else {
      C.rect(ctx, x + 9, y - 29, 5, 22, p.trimDark);
      C.rect(ctx, x + 10, y - 28, 3, 20, p.bedFrame);
      C.rect(ctx, x + 10, y - 26, 3, 2, alpha("#ffe9c1", 0.2));
      C.rect(ctx, x + 10, y - 21, 2, 2, alpha(p.accentSoft, 0.5));
    }

    // small cross slats
    C.rect(ctx, x - 9, y - 5, 18, 2, alpha(p.trimDark, 0.34));
  }

  function drawTable(ctx, p, st, t) {
    const x = 238;
    const y = 166;
    const w = 88;
    const h = 41;

    C.ellipse(ctx, x + w / 2 + 2, 219, w / 2 - 2, 8, "rgba(44, 25, 18, 0.17)");

    // legs
    C.rect(ctx, x + 10, y + 31, 6, 24, p.trimDark);
    C.rect(ctx, x + w - 16, y + 31, 6, 24, p.trimDark);
    C.rect(ctx, x + 11, y + 32, 2, 21, alpha("#ffe9c1", 0.12));

    // top
    C.rect(ctx, x, y + 4, w, h, "#5c3b2b");
    C.rect(ctx, x + 1, y + 3, w - 2, h - 2, p.trimDark);
    C.rect(ctx, x + 2, y + 1, w - 4, h - 2, p.bedFrame);
    C.rect(ctx, x + 3, y, w - 6, h - 4, p.trim);
    C.rect(ctx, x + 4, y + 1, w - 8, 3, alpha("#ffe8c3", 0.22));
    C.rect(ctx, x + 3, y + h - 5, w - 6, 3, alpha("#5c3b2b", 0.45));

    // wood grain
    for (let i = 0; i < 5; i++) {
      const gy = y + 7 + i * 6;
      C.rect(ctx, x + 8 + (i % 2) * 7, gy, 20 + (i % 3) * 7, 1, alpha(p.trimDark, 0.13));
    }

    // runner
    C.rect(ctx, x + 15, y + 7, w - 30, 26, "#f7ead4");
    C.rect(ctx, x + 17, y + 7, 2, 26, p.accentSoft);
    C.rect(ctx, x + w - 19, y + 7, 2, 26, p.accentSoft);
    C.rect(ctx, x + 18, y + 8, w - 36, 1, "rgba(255, 255, 255, 0.35)");

    drawEnvelope(ctx, p, st, t, 249, 176);
    drawFestivalTableProp(ctx, p, st, t, 257, 192);
    if (st.snapshot.isBirthday) {
      drawBirthdayCake(ctx, p, st, t, 286, 158);
    } else {
      drawGift(ctx, p, st, t, 289, 169);
      drawMug(ctx, p, t, 314, 183);
      drawCandle(ctx, p, t, 303, 193);
    }
  }

  /* ----- v2.0 props: diary, radio, postcard, wind chime, plaque, attic hatch ----- */

  function drawDiary(ctx, p, st, t, x, y) {
    // a small closed notebook lying on the table's front edge
    C.ellipse(ctx, x + 16, y + 20, 18, 4, "rgba(40, 24, 16, 0.22)");
    C.rect(ctx, x, y + 4, 34, 15, "#5f4231");
    C.rect(ctx, x + 1, y + 3, 32, 14, "#8d5b44");
    C.rect(ctx, x + 3, y + 4, 28, 11, "#f6ead2");
    C.rect(ctx, x + 4, y + 5, 25, 1, "rgba(120, 90, 60, 0.25)");
    C.rect(ctx, x + 4, y + 8, 20, 1, "rgba(120, 90, 60, 0.2)");
    C.rect(ctx, x + 4, y + 11, 22, 1, "rgba(120, 90, 60, 0.2)");
    C.rect(ctx, x, y + 4, 34, 3, "#c08a62");
    C.rect(ctx, x + 26, y + 1, 3, 13, "#c94f4a");
    C.rect(ctx, x + 27, y + 2, 1, 5, "#e57a70");
    // a tiny bookmark ribbon
    C.rect(ctx, x + 12, y + 16, 3, 5, p.accent);
  }

  function drawRadio(ctx, p, st, t, x, y) {
    // vintage tabletop radio; waves glow softly when music is on
    C.ellipse(ctx, x + 16, y + 22, 17, 4, "rgba(40, 24, 16, 0.22)");
    C.rect(ctx, x, y + 4, 32, 17, "#6b4a36");
    C.rect(ctx, x + 1, y + 3, 30, 16, "#9a6a4b");
    C.rect(ctx, x + 3, y + 5, 16, 11, "#3f2c22");
    for (let i = 0; i < 4; i++) C.rect(ctx, x + 4 + i * 4, y + 6, 1, 9, "rgba(230, 200, 150, 0.25)");
    C.circle(ctx, x + 25, y + 9, 3.2, "#e8d4a8");
    C.circle(ctx, x + 25, y + 9, 2, "#5d4332");
    C.rect(ctx, x + 22, y + 14, 6, 2, "#d7b47a");
    C.rect(ctx, x + 5, y + 2, 22, 1, "#c79a72");
    // little antenna
    C.line(ctx, x + 28, y + 3, x + 36, y - 9, "#8c6a50", 1);
    if (state_isRadioOn(st)) {
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.8 + i * 0.33) % 1;
        C.rect(ctx, x + 37 + i * 2, y - 12 - i * 2 - ph * 3, 1, 2, "rgba(255, 228, 160, " + (0.5 * (1 - ph)) + ")");
      }
    }
  }

  function state_isRadioOn(st) {
    return Boolean(st.data && st.data.radioOn);
  }

  function drawPostcard(ctx, p, st, t, x, y) {
    // leaning seasonal postcard in a little wooden stand
    C.ellipse(ctx, x + 16, y + 22, 17, 4, "rgba(40, 24, 16, 0.2)");
    C.rect(ctx, x, y + 4, 32, 18, "#7a563b");
    C.rect(ctx, x + 1, y + 3, 30, 17, "#f4e8d2");
    C.rect(ctx, x + 3, y + 5, 26, 8, p.accentSoft);
    C.circle(ctx, x + 9, y + 9, 2, p.accent);
    C.rect(ctx, x + 17, y + 9, 9, 1, "rgba(90, 60, 40, 0.35)");
    C.rect(ctx, x + 4, y + 15, 18, 1, "rgba(90, 60, 40, 0.28)");
    C.rect(ctx, x + 4, y + 17, 12, 1, "rgba(90, 60, 40, 0.22)");
    C.rect(ctx, x + 25, y + 14, 4, 4, p.accent);
    C.rect(ctx, x, y + 21, 32, 2, "#6b4a33");
  }

  function drawWindChime(ctx, p, st, t, x, y) {
    // hangs in front of the window; sways more on windy days
    const wind = windStrength(st);
    const chime = st.chimeAnim || 0;
    const sway = Math.sin(t * (1.2 + wind * 1.8)) * (1 + wind * 3.2) + Math.sin(t * 14) * chime * 5;
    C.rect(ctx, x - 7, y, 14, 2, "#6b4a33");
    C.line(ctx, x - 5, y + 2, x - 5 + sway * 0.4, y + 12, "#8c7a62", 1);
    C.line(ctx, x, y + 2, x + sway * 0.5, y + 16, "#8c7a62", 1);
    C.line(ctx, x + 5, y + 2, x + 5 + sway * 0.4, y + 10, "#8c7a62", 1);
    // metal tubes
    C.rect(ctx, x - 6 + sway * 0.4, y + 12, 2, 15, "#c9d4d8");
    C.rect(ctx, x - 1 + sway * 0.5, y + 16, 2, 19, "#b7c6cc");
    C.rect(ctx, x + 4 + sway * 0.4, y + 10, 2, 13, "#d5dfe2");
    C.rect(ctx, x - 1 + sway * 0.5, y + 35, 2, 3, "#9aa9af");
    // little bell at the bottom
    C.poly(ctx, [[x - 5 + sway * 0.6, y + 41], [x + 3 + sway * 0.6, y + 41], [x - 1 + sway * 0.6, y + 49]], "#e8c878");
    C.rect(ctx, x - 2 + sway * 0.6, y + 49, 2, 2, "#a8813f");
    if (chime > 0.05) {
      // little sound rings drifting out when the chime is touched
      for (let i = 0; i < 3; i++) {
        const a = (1 - chime) * 10 + i * 7;
        C.rect(ctx, x + 12 + a, y + 24 + i * 6 - a * 0.4, 2, 1, "rgba(255, 236, 180, " + (chime * 0.7) + ")");
        C.rect(ctx, x - 14 - a, y + 24 + i * 6 - a * 0.4, 2, 1, "rgba(255, 236, 180, " + (chime * 0.7) + ")");
      }
    }
  }

  function drawVersionPlaque(ctx, p, st, t, x, y) {
    // a small wooden plaque on the wall showing the current version
    C.rect(ctx, x - 16, y - 10, 32, 20, "#6b4a33");
    C.rect(ctx, x - 15, y - 9, 30, 18, "#b98b5e");
    C.rect(ctx, x - 15, y - 9, 30, 1, "rgba(255, 240, 210, 0.3)");
    C.rect(ctx, x - 16, y - 10, 3, 3, "#d8c8a8");
    C.rect(ctx, x + 13, y - 10, 3, 3, "#d8c8a8");
    C.rect(ctx, x - 16, y + 7, 3, 3, "#d8c8a8");
    C.rect(ctx, x + 13, y + 7, 3, 3, "#d8c8a8");
    const version = (window.CABIN_CHANGELOG && window.CABIN_CHANGELOG.current) || "2.0";
    ctx.save();
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#3f2a1c";
    ctx.fillText("v" + version, x, y + 1);
    ctx.restore();
    // tiny heart above
    drawHeart(ctx, x - 3, y - 17, p.accent, 2);
  }

  function drawAtticHatch(ctx, p, st, t) {
    // a small wooden hatch high on the left wall, just under the shelf — the hidden attic entrance
    const x = 52, y = 58, w = 40, h = 24;
    C.rect(ctx, x, y, w, h, "#6b4a33");
    C.rect(ctx, x + 2, y + 2, w - 4, h - 4, "#a67c54");
    for (let i = 1; i < 3; i++) C.rect(ctx, x + 2, y + 2 + i * 6, w - 4, 1, "rgba(50, 32, 20, 0.3)");
    C.rect(ctx, x + w / 2 - 1, y + 2, 2, h - 4, "#6b4a33");
    C.circle(ctx, x + w / 2, y + h - 7, 3, "#e8c878");
    C.circle(ctx, x + w / 2, y + h - 7, 1.5, "#5d4332");
    // a little cord hanging down
    C.line(ctx, x + w - 8, y + h, x + w - 8 + Math.sin(t * 1.1) * 1.5, y + h + 10, "#8c6a50", 1);
    C.circle(ctx, x + w - 8 + Math.sin(t * 1.1) * 1.5, y + h + 12, 2, "#d8b477");
  }

  function drawFloorTrapdoor(ctx, p, st, t) {
    // a small floor hatch at the bottom-right edge — the hidden cellar entrance
    const x = 430, y = 318, w = 46, h = 22;
    C.rect(ctx, x, y, w, h, "#5c3f2d");
    C.rect(ctx, x + 2, y + 2, w - 4, h - 4, "#8a6145");
    for (let i = 1; i < 3; i++) C.rect(ctx, x + 4 + i * 12, y + 2, 1, h - 4, "rgba(40, 26, 18, 0.4)");
    C.rect(ctx, x + 2, y + 2, w - 4, 1, "rgba(255, 226, 180, 0.22)");
    C.circle(ctx, x + w - 9, y + h / 2, 2.6, "#e8c878");
    C.circle(ctx, x + w - 9, y + h / 2, 1.2, "#3f2d21");
  }

  function drawEnvelope(ctx, p, st, t, x, y) {
    if (st.letterRead) {
      C.rect(ctx, x, y + 2, 27, 14, "#dcc5a4");
      C.rect(ctx, x + 1, y + 3, 25, 11, "#f9eed7");
      C.rect(ctx, x + 2, y + 4, 12, 1, "rgba(140, 100, 72, 0.22)");
      C.rect(ctx, x + 2, y + 7, 8, 1, "rgba(140, 100, 72, 0.18)");
      // opened flap
      C.poly(ctx, [[x, y + 2], [x + 13, y - 6], [x + 27, y + 2]], "#f1e0c4");
      C.line(ctx, x + 1, y + 2, x + 13, y - 5, "rgba(127, 82, 55, 0.4)");
      C.line(ctx, x + 26, y + 2, x + 13, y - 5, "rgba(127, 82, 55, 0.4)");
    } else {
      C.rect(ctx, x, y, 27, 16, "#d9c09d");
      C.rect(ctx, x + 1, y + 1, 25, 14, "#fbf0d9");
      C.poly(ctx, [[x + 1, y + 2], [x + 13, y + 9], [x + 26, y + 2]], "#f2e1c5");
      C.line(ctx, x + 2, y + 3, x + 13, y + 9, "rgba(140, 100, 72, 0.35)");
      C.line(ctx, x + 25, y + 3, x + 13, y + 9, "rgba(140, 100, 72, 0.35)");
      drawHeart(ctx, x + 12, y + 7, p.accent, 1);
      // tiny stamp
      C.rect(ctx, x + 19, y + 2, 4, 4, alpha(p.accentSoft, 0.85));
    }
    // soft glow when unread
    if (!st.letterRead) {
      const a = 0.1 + Math.abs(Math.sin(t * 1.4)) * 0.08;
      C.rect(ctx, x - 2, y - 2, 31, 20, `rgba(255, 223, 160, ${a})`);
    }
  }

  function drawBirthdayCake(ctx, p, st, t, x, y) {
    const lit = st.cakeLit !== false;
    const flick = Math.sin(t * 8.2) * 1.2;
    const flick2 = Math.sin(t * 9.6 + 1.7) * 1.1;

    C.ellipse(ctx, x + 19, y + 37, 20, 4, "rgba(52, 29, 20, 0.18)");

    // plate
    C.rect(ctx, x + 1, y + 32, 37, 3, "#d8c19d");
    C.rect(ctx, x + 3, y + 35, 33, 2, "#b88a66");
    C.rect(ctx, x + 4, y + 32, 31, 1, "#fff1d8");
    C.rect(ctx, x + 8, y + 34, 23, 1, "rgba(142, 104, 75, 0.3)");

    // bottom tier
    C.rect(ctx, x + 3, y + 19, 33, 14, "#754934");
    C.rect(ctx, x + 4, y + 20, 31, 12, "#f1c88f");
    C.rect(ctx, x + 4, y + 20, 31, 4, "#f9e7c7");
    C.rect(ctx, x + 5, y + 20, 29, 1, "#fff4dd");
    for (let i = 0; i < 6; i++) {
      const drip = i % 2 ? 2 : 3;
      C.rect(ctx, x + 5 + i * 5, y + 23, 3, drip, "#f9e7c7");
    }
    C.rect(ctx, x + 5, y + 30, 29, 2, "rgba(170, 112, 75, 0.34)");

    // top tier
    C.rect(ctx, x + 9, y + 10, 21, 10, "#754934");
    C.rect(ctx, x + 10, y + 11, 19, 8, "#f8dfb9");
    C.rect(ctx, x + 10, y + 11, 19, 3, "#fff0d4");
    C.rect(ctx, x + 11, y + 11, 17, 1, "#fff8e9");
    for (let i = 0; i < 4; i++) {
      C.rect(ctx, x + 11 + i * 5, y + 13, 3, i % 2 ? 1 : 2, "#f8dfb9");
    }

    // little heart and sprinkles
    drawHeart(ctx, x + 16, y + 23, p.accent, 2);
    C.rect(ctx, x + 7, y + 26, 1, 1, p.accentSoft);
    C.rect(ctx, x + 31, y + 27, 1, 1, "#ffe2a1");
    C.rect(ctx, x + 12, y + 16, 1, 1, p.accent);
    C.rect(ctx, x + 24, y + 15, 1, 1, p.accentSoft);

    // candles
    const candleA = x + 14;
    const candleB = x + 24;
    C.rect(ctx, candleA, y + 3, 3, 9, "#f6e4c4");
    C.rect(ctx, candleB, y + 4, 3, 8, "#f6e4c4");
    C.rect(ctx, candleA, y + 5, 3, 1, p.accent);
    C.rect(ctx, candleA, y + 8, 3, 1, p.accent);
    C.rect(ctx, candleB, y + 6, 3, 1, p.accent);
    C.rect(ctx, candleB, y + 9, 3, 1, p.accent);

    if (lit) {
      C.rect(ctx, candleA + 1, y + 1, 1, 2, "#6e4a35");
      C.rect(ctx, candleB + 1, y + 2, 1, 2, "#6e4a35");
      const flameAY = y - 2 - Math.round(flick);
      const flameBY = y - 1 - Math.round(flick2);
      C.rect(ctx, candleA + 1, flameAY, 2, 3, "rgba(255, 210, 109, 0.9)");
      C.rect(ctx, candleA + 2, flameAY + 1, 1, 1, "#fff3b0");
      C.rect(ctx, candleB + 1, flameBY, 2, 3, "rgba(255, 190, 91, 0.9)");
      C.rect(ctx, candleB + 2, flameBY + 1, 1, 1, "#fff3b0");
      C.rect(ctx, candleA - 1, y - 1, 5, 1, "rgba(255, 213, 125, 0.16)");
      C.rect(ctx, candleB - 1, y, 5, 1, "rgba(255, 213, 125, 0.14)");
    } else {
      C.rect(ctx, candleA + 1, y + 2, 1, 2, "#5f4232");
      C.rect(ctx, candleB + 1, y + 3, 1, 2, "#5f4232");
      C.rect(ctx, candleA + 2, y - 1, 1, 1, "rgba(207, 197, 178, 0.42)");
      C.rect(ctx, candleB + 2, y, 1, 1, "rgba(207, 197, 178, 0.36)");
    }
  }

  function drawGift(ctx, p, st, t, x, y) {
    if (st.giftOpened) {
      // box base
      C.rect(ctx, x, y + 7, 26, 19, "#7f4b3c");
      C.rect(ctx, x + 1, y + 8, 24, 17, p.accent);
      C.rect(ctx, x + 2, y + 9, 22, 3, alpha("#ffe8c3", 0.18));
      // open lid
      C.rect(ctx, x - 4, y - 1, 27, 6, "#6f4539");
      C.rect(ctx, x - 3, y - 2, 25, 5, p.accentSoft);
      C.rect(ctx, x - 2, y - 1, 23, 1, alpha("#fff4dd", 0.4));
      // ribbon
      C.rect(ctx, x + 11, y + 7, 4, 19, "#f8edd7");
      C.rect(ctx, x + 11, y + 9, 4, 1, alpha("#d8b991", 0.4));
      // little glow
      const a = 0.16 + Math.abs(Math.sin(t * 2)) * 0.08;
      C.rect(ctx, x + 9, y + 1, 8, 7, `rgba(255, 233, 176, ${a})`);
      C.rect(ctx, x + 12, y - 2, 2, 2, "#ffe8a7");
      C.rect(ctx, x + 7, y + 2, 1, 1, "#ffe8a7");
      C.rect(ctx, x + 19, y + 3, 1, 1, "#ffe8a7");
    } else {
      C.rect(ctx, x, y + 7, 26, 20, "#6d4134");
      C.rect(ctx, x + 1, y + 8, 24, 18, p.accent);
      C.rect(ctx, x + 2, y + 9, 22, 3, alpha("#ffe8c3", 0.2));
      C.rect(ctx, x - 2, y + 1, 30, 8, "#6d4134");
      C.rect(ctx, x - 1, y + 2, 28, 6, p.accentSoft);
      C.rect(ctx, x, y + 3, 26, 1, alpha("#fff4dd", 0.4));
      C.rect(ctx, x + 11, y + 8, 4, 18, "#f8edd7");
      C.rect(ctx, x + 11, y + 9, 4, 1, alpha("#d8b991", 0.35));
      // bow
      C.rect(ctx, x + 8, y - 2, 4, 4, "#f8edd7");
      C.rect(ctx, x + 14, y - 2, 4, 4, "#f8edd7");
      C.rect(ctx, x + 11, y, 4, 3, p.accentSoft);
      C.rect(ctx, x + 12, y + 1, 2, 2, p.accent);
      const a = 0.08 + Math.abs(Math.sin(t * 1.1)) * 0.07;
      C.rect(ctx, x - 2, y - 3, 31, 31, `rgba(255, 223, 160, ${a})`);
    }
  }

  function drawMug(ctx, p, t, x, y) {
    C.ellipse(ctx, x + 4, y + 10, 5, 2, "rgba(44, 25, 18, 0.14)");
    C.rect(ctx, x, y, 9, 10, "#e7d5ba");
    C.rect(ctx, x + 1, y + 1, 7, 8, "#fff1d8");
    C.rect(ctx, x + 7, y + 3, 4, 4, "#e7d5ba");
    C.rect(ctx, x + 8, y + 4, 2, 2, "#fff1d8");
    C.rect(ctx, x + 2, y + 2, 5, 1, "#8c5e43");
    for (let i = 0; i < 2; i++) {
      const phase = (t * 0.25 + i * 0.5) % 1;
      ctx.globalAlpha = (1 - phase) * 0.35;
      C.rect(ctx, x + 3 + Math.sin(t + i) * 1.5, y - 2 - phase * 8, 1, 3, "#fff4df");
      ctx.globalAlpha = 1;
    }
  }

  function drawCandle(ctx, p, t, x, y) {
    C.rect(ctx, x, y, 6, 8, "#f2e2c3");
    C.rect(ctx, x + 1, y + 1, 4, 6, "#fff7e7");
    C.rect(ctx, x + 1, y - 2, 1, 3, "#7b4b37");
    const flick = Math.sin(t * 8 + 1) * 0.6 + 0.4;
    C.rect(ctx, x + 3, y - 6 - Math.round(flick), 2, 3 + Math.round(flick), "#ffd26d");
    C.rect(ctx, x + 3, y - 5, 1, 2, "#fff2b7");
  }

  function drawPlant(ctx, p, st, t) {
    const x = 40;
    const y = 246;
    if (anyFestivalOn(st, ["pinganye", "shengdan"])) {
      drawChristmasTree(ctx, x, y, t);
      return;
    }
    C.ellipse(ctx, x, y + 4, 20, 5, "rgba(44, 25, 18, 0.18)");
    C.rect(ctx, x - 11, y - 12, 22, 16, "#9a5a43");
    C.rect(ctx, x - 9, y - 11, 18, 13, "#b86d50");
    C.rect(ctx, x - 10, y - 13, 20, 3, "#cc8160");
    C.rect(ctx, x - 8, y - 9, 16, 1, alpha("#ffe8c9", 0.18));

    const sway = Math.sin(t * 0.8) * 1.2;
    C.line(ctx, x, y - 13, x - 6 + sway, y - 35, "#557149");
    C.line(ctx, x + 2, y - 13, x + 8 + sway, y - 31, "#557149");
    C.line(ctx, x, y - 13, x + 1 + sway, y - 40, "#557149");
    C.circle(ctx, x - 8 + sway, y - 34, 6, p.hillNear);
    C.circle(ctx, x + 7 + sway, y - 31, 7, p.hillFar);
    C.circle(ctx, x + sway, y - 41, 6, p.hillNear);
    C.circle(ctx, x - 4 + sway, y - 27, 4, p.hillFar);
    if (st.snapshot.seasonKey === "spring") {
      C.rect(ctx, x - 8 + sway, y - 37, 2, 2, p.accent);
      C.rect(ctx, x + 8 + sway, y - 33, 2, 2, p.accentSoft);
    }
  }

  /* ------------------------------------------------------------------ *
   * expanded cabin: reading corner + tea nook
   * ------------------------------------------------------------------ */

  function drawExtensionRugs(ctx, p, st, t) {
    // right-side reading rug
    const rx = 466;
    const ry = 168;
    const rw = 168;
    const rh = 180;
    C.ellipse(ctx, rx + rw / 2 + 2, ry + rh - 6, rw / 2 - 6, 13, "rgba(48, 28, 20, 0.16)");
    for (let i = 0; i < 17; i++) {
      const fx = rx + 14 + i * 9;
      C.rect(ctx, fx, ry - 3, 2, 5, alpha(p.rugBorder, 0.55));
      C.rect(ctx, fx, ry + rh - 1, 2, 5, alpha(p.rugBorder, 0.45));
    }
    C.panel(ctx, rx + 4, ry + 1, rw - 8, rh - 2, p.rugBorder, 10);
    C.panel(ctx, rx + 10, ry + 7, rw - 20, rh - 14, p.rugAlt, 8);
    C.panel(ctx, rx + 19, ry + 16, rw - 38, rh - 32, p.rug, 7);
    C.rect(ctx, rx + 27, ry + 24, rw - 54, 2, alpha(p.rugDetail, 0.7));
    C.rect(ctx, rx + 27, ry + rh - 28, rw - 54, 2, alpha(p.rugDetail, 0.7));
    for (let i = 0; i < 5; i++) {
      const dx = rx + 48 + i * 18;
      const dy = ry + 38;
      C.rect(ctx, dx - 2, dy, 4, 1, alpha(p.rugDetail, 0.5));
      C.rect(ctx, dx - 1, dy - 1, 2, 3, alpha(p.rugDetail, 0.5));
    }
    drawHeart(ctx, rx + rw / 2 - 6, ry + rh - 50, alpha(p.rugDetail, 0.45), 2);

    // bottom-centre runner
    const mx = 210;
    const my = 272;
    const mw = 196;
    const mh = 70;
    C.ellipse(ctx, mx + mw / 2, my + mh - 4, mw / 2 - 8, 9, "rgba(48, 28, 20, 0.12)");
    C.panel(ctx, mx, my, mw, mh, p.rugBorder, 7);
    C.panel(ctx, mx + 6, my + 6, mw - 12, mh - 12, p.rugAlt, 6);
    C.panel(ctx, mx + 14, my + 13, mw - 28, mh - 26, p.rug, 5);
    for (let i = 0; i < 7; i++) {
      const dx = mx + 29 + i * 23;
      const dy = my + 28;
      C.rect(ctx, dx - 2, dy, 4, 1, alpha(p.rugDetail, 0.5));
      C.rect(ctx, dx - 1, dy - 1, 2, 3, alpha(p.rugDetail, 0.5));
    }
    drawHeart(ctx, mx + mw / 2 - 5, my + 36, alpha(p.rugDetail, 0.5), 2);

    // tea nook mat (bottom-left)
    const tx = 44;
    const ty = 274;
    const tw = 154;
    const th = 74;
    C.ellipse(ctx, tx + tw / 2, ty + th - 4, tw / 2 - 6, 9, "rgba(48, 28, 20, 0.12)");
    C.panel(ctx, tx, ty, tw, th, alpha(p.rugBorder, 0.85), 7);
    C.panel(ctx, tx + 5, ty + 5, tw - 10, th - 10, p.rugAlt, 6);
    C.panel(ctx, tx + 12, ty + 12, tw - 24, th - 24, alpha(p.rug, 0.78), 5);
    for (let i = 0; i < 5; i++) {
      C.rect(ctx, tx + 27 + i * 24, ty + 16, 5, 1, alpha(p.rugDetail, 0.5));
      C.rect(ctx, tx + 27 + i * 24, ty + th - 17, 5, 1, alpha(p.rugDetail, 0.5));
    }
    drawHeart(ctx, tx + tw / 2 - 4, ty + th - 30, alpha(p.rugDetail, 0.5), 2);
  }

  function drawExtensionWallDecor(ctx, p, st, t) {
    // round wall mirror between fireplace and bookshelf
    const cx = 490;
    const cy = 60;
    C.circle(ctx, cx, cy + 2, 18, "rgba(45, 26, 19, 0.18)");
    C.circle(ctx, cx, cy, 17, p.trimDark);
    C.circle(ctx, cx, cy, 14, p.trim);
    C.circle(ctx, cx, cy, 11, "#c9dde0");
    C.circle(ctx, cx - 2, cy - 2, 7, "#e5eff2");
    C.rect(ctx, cx - 8, cy - 8, 2, 2, "#f7fbfb");
    C.rect(ctx, cx - 6, cy - 10, 2, 1, "#f7fbfb");
    C.rect(ctx, cx + 3, cy + 4, 4, 1, "rgba(104, 135, 143, 0.35)");
    C.rect(ctx, cx - 12, cy - 1, 4, 2, p.trimDark);
  }

  function drawBookshelf(ctx, p, st, t) {
    const x = 516;
    const y = 42;
    const w = 92;
    const h = 68;
    C.rect(ctx, x - 2, y + 4, w + 4, h + 4, "rgba(45, 26, 19, 0.2)");
    C.rect(ctx, x, y, w, h, "#4a3025");
    C.rect(ctx, x + 3, y + 3, w - 6, h - 6, p.bedFrame);
    const colors = [p.accent, p.accentSoft, p.hillNear, p.hillFar, p.rugBorder, "#b98b6d", "#7d9aaf"];
    for (let row = 0; row < 3; row++) {
      const iy = y + 6 + row * 19;
      C.rect(ctx, x + 5, iy, w - 10, 16, "#5e4637");
      let bx = x + 8;
      let n = 0;
      while (bx < x + w - 12) {
        const bw = 3 + (n % 3 === 0 ? 1 : 0);
        const bh = 9 + ((row * 3 + n * 5) % 5);
        C.rect(ctx, bx, iy + 15 - bh, bw, bh, colors[(row * 3 + n * 2) % colors.length]);
        C.rect(ctx, bx, iy + 15 - bh, bw, 1, alpha("#fff1d5", 0.25));
        bx += bw + 1;
        n++;
        if (n % 7 === 0) bx += 2;
      }
      C.rect(ctx, x + 5, iy + 16, w - 10, 2, p.trimDark);
      C.rect(ctx, x + 5, iy + 16, w - 10, 1, alpha("#ffeac8", 0.22));
    }
    // things on top
    C.rect(ctx, x + 42, y - 5, 8, 8, p.trimDark);
    C.rect(ctx, x + 43, y - 4, 6, 6, "#a9664d");
    C.circle(ctx, x + 44, y - 7, 3, p.hillNear);
    C.circle(ctx, x + 48, y - 8, 3, p.hillFar);
    C.rect(ctx, x + 16, y - 4, 9, 4, p.accentSoft);
    C.rect(ctx, x + 17, y - 3, 7, 2, p.accent);
    C.rect(ctx, x + 26, y - 4, 4, 4, p.accentSoft);
    C.rect(ctx, x + 68, y - 7, 10, 7, "#6e8a60");
    C.rect(ctx, x + 70, y - 4, 6, 4, "#9bb589");
  }

  function drawSofa(ctx, p, st, t) {
    const x = 500;
    const y = 190;
    const w = 104;
    const h = 60;
    C.ellipse(ctx, x + w / 2, y + h + 2, w / 2 - 2, 9, "rgba(44, 25, 18, 0.2)");

    // legs
    C.rect(ctx, x + 11, y + 54, 5, 7, p.trimDark);
    C.rect(ctx, x + w - 16, y + 54, 5, 7, p.trimDark);

    // back rest
    C.panel(ctx, x + 3, y + 1, w - 6, 32, "#60796e", 5);
    C.panel(ctx, x + 7, y + 5, w - 14, 24, "#849d90", 4);
    C.rect(ctx, x + 11, y + 7, w - 22, 2, "rgba(238, 247, 231, 0.22)");

    // arms
    C.panel(ctx, x, y + 16, 12, 39, "#5b7267", 3);
    C.panel(ctx, x + w - 12, y + 16, 12, 39, "#5b7267", 3);
    C.rect(ctx, x + 3, y + 20, 3, 27, "rgba(233, 245, 231, 0.15)");
    C.rect(ctx, x + w - 8, y + 20, 3, 27, "rgba(233, 245, 231, 0.12)");

    // seat base
    C.rect(ctx, x + 10, y + 35, w - 20, 22, "#4f665c");
    C.panel(ctx, x + 13, y + 32, 38, 22, "#a1b9aa", 4);
    C.panel(ctx, x + 53, y + 32, 38, 22, "#9bb3a4", 4);
    C.rect(ctx, x + 17, y + 34, 30, 1, "rgba(255, 250, 232, 0.25)");
    C.rect(ctx, x + 57, y + 34, 30, 1, "rgba(255, 250, 232, 0.25)");
    C.rect(ctx, x + 12, y + 49, w - 24, 5, "#5c7569");
    C.rect(ctx, x + 14, y + 50, w - 28, 1, "rgba(238, 247, 231, 0.18)");

    // throw pillows
    C.panel(ctx, x + 17, y + 21, 17, 16, p.accentSoft, 3);
    drawHeart(ctx, x + 23, y + 26, p.accent, 2);
    C.panel(ctx, x + 69, y + 22, 18, 15, p.quiltAlt, 3);
    C.rect(ctx, x + 72, y + 26, 12, 1, alpha(p.quiltLine, 0.5));
    C.rect(ctx, x + 72, y + 30, 12, 1, alpha(p.quiltLine, 0.5));

    // folded throw on the right arm
    C.rect(ctx, x + w - 17, y + 18, 11, 20, p.accent);
    C.rect(ctx, x + w - 17, y + 20, 11, 2, p.accentSoft);
    C.rect(ctx, x + w - 17, y + 26, 11, 2, p.accentSoft);
    C.rect(ctx, x + w - 17, y + 33, 11, 2, p.accentSoft);
  }

  function drawFloorLamp(ctx, p, st, t) {
    const x = 620;
    const baseY = 238;
    C.ellipse(ctx, x, baseY + 2, 14, 4, "rgba(44, 25, 18, 0.2)");
    C.rect(ctx, x - 9, baseY - 2, 18, 3, p.trimDark);
    C.rect(ctx, x - 6, baseY - 4, 12, 2, p.trim);
    C.rect(ctx, x - 1, 192, 2, 46, "#7a5947");
    C.rect(ctx, x, 192, 1, 44, "rgba(255, 229, 193, 0.18)");
    C.poly(ctx, [[x - 15, 176], [x + 15, 176], [x + 10, 193], [x - 10, 193]], p.accentSoft);
    C.rect(ctx, x - 14, 176, 28, 2, p.trimDark);
    C.rect(ctx, x - 10, 193, 20, 2, p.trimDark);
    C.rect(ctx, x - 3, 194, 6, 2, p.lamp);
    C.circle(ctx, x, 194, 2, p.lamp);
    const flicker = 0.08 + 0.04 * Math.sin(t * 2.1);
    C.rect(ctx, x - 6, 178, 12, 12, `rgba(255, 235, 175, ${flicker})`);
  }

  function drawTeaNook(ctx, p, st, t) {
    const tx = 88;
    const ty = 304;
    const tw = 56;
    const th = 12;

    C.ellipse(ctx, 116, 338, 46, 8, "rgba(43, 25, 18, 0.16)");

    // floor cushions
    C.panel(ctx, 52, 320, 30, 17, p.accentSoft, 4);
    C.rect(ctx, 57, 323, 20, 1, alpha(p.accent, 0.55));
    C.rect(ctx, 66, 328, 3, 3, p.accent);
    C.panel(ctx, 150, 322, 30, 17, p.quiltAlt, 4);
    C.rect(ctx, 155, 325, 20, 1, alpha(p.quiltLine, 0.55));
    C.rect(ctx, 164, 330, 3, 3, p.accent);

    // low table
    C.rect(ctx, tx + 5, ty + 9, 4, 19, p.trimDark);
    C.rect(ctx, tx + tw - 9, ty + 9, 4, 19, p.trimDark);
    C.rect(ctx, tx, ty, tw, th, "#5b3c2c");
    C.rect(ctx, tx + 1, ty + 1, tw - 2, th - 2, p.trim);
    C.rect(ctx, tx + 3, ty + 1, tw - 6, 2, alpha("#ffe9c4", 0.25));
    C.rect(ctx, tx + 8, ty + 3, tw - 16, 6, "#f4e7d0");
    C.rect(ctx, tx + 10, ty + 3, 2, 6, p.accentSoft);
    C.rect(ctx, tx + tw - 12, ty + 3, 2, 6, p.accentSoft);
    C.rect(ctx, tx + 6, ty + th - 2, 3, 5, p.trimDark);
    C.rect(ctx, tx + tw - 9, ty + th - 2, 3, 5, p.trimDark);

    // teapot
    C.ellipse(ctx, tx + 19, ty - 1, 9, 6, "#b47a61");
    C.ellipse(ctx, tx + 19, ty - 3, 7, 4, "#d39472");
    C.rect(ctx, tx + 10, ty - 4, 4, 2, "#d39472");
    C.rect(ctx, tx + 8, ty - 4, 2, 3, "#b47a61");
    C.rect(ctx, tx + 27, ty - 4, 4, 4, "#9f6a54");
    C.rect(ctx, tx + 17, ty - 10, 4, 2, "#8f5d49");
    C.rect(ctx, tx + 18, ty - 11, 2, 2, p.accent);
    C.rect(ctx, tx + 14, ty - 7, 10, 1, alpha("#ffe9c9", 0.45));
    // two cups
    for (let i = 0; i < 2; i++) {
      const cx = tx + 37 + i * 8;
      C.rect(ctx, cx, ty - 4, 5, 4, "#f4e8d3");
      C.rect(ctx, cx + 1, ty - 3, 3, 2, p.accentSoft);
      C.rect(ctx, cx + 5, ty - 2, 2, 2, "#f4e8d3");
    }
    // snacks plate
    C.rect(ctx, tx + 8, ty - 2, 9, 2, "#ead5b3");
    C.circle(ctx, tx + 10, ty - 3, 2, "#c98f58");
    C.circle(ctx, tx + 14, ty - 3, 2, "#e1b074");
    drawFoodSteam(ctx, tx + 20, ty - 12, t);
  }

  function drawIndoorDoor(ctx, p, st, t) {
    const x = 418;
    const y = 294;
    const w = 50;
    const h = 66;
    C.ellipse(ctx, x + w / 2 + 2, y + h - 2, w / 2 + 4, 6, "rgba(38, 22, 16, 0.26)");
    C.rect(ctx, x - 5, y + h - 7, w + 10, 6, "#8c6650");
    C.rect(ctx, x - 3, y + h - 8, w + 6, 2, p.trim);
    C.panel(ctx, x, y, w, h, p.trimDark, 9);
    C.panel(ctx, x + 4, y + 4, w - 8, h - 4, "#63857c", 7);
    C.rect(ctx, x + 5, y + 5, w - 10, 3, "rgba(255, 245, 216, 0.2)");
    C.rect(ctx, x + 10, y + 8, w - 20, 19, p.trimDark);
    C.rect(ctx, x + 12, y + 10, w - 24, 15, st.snapshot.phase.lamp > 0.25 ? "#ffe4a2" : "#b9d9da");
    C.rect(ctx, x + w / 2 - 1, y + 10, 2, 15, p.trimDark);
    C.rect(ctx, x + 10, y + 33, w - 20, 2, p.trimDark);
    C.rect(ctx, x + 11, y + 38, w - 22, 12, "rgba(57, 80, 76, 0.52)");
    C.rect(ctx, x + 13, y + 40, w - 26, 1, "rgba(255, 235, 196, 0.18)");
    C.rect(ctx, x + 11, y + 53, w - 22, 7, "rgba(57, 80, 76, 0.44)");
    C.circle(ctx, x + w - 11, y + 39, 2.2, "#ffe3a0");
    C.rect(ctx, x + w - 11, y + 37, 1, 4, "#fff3c1");
    // little doorstep herb pots
    C.rect(ctx, x - 9, y + 44, 6, 8, "#a86f55");
    C.rect(ctx, x - 8, y + 40, 4, 5, "#6c965b");
    C.rect(ctx, x + w + 3, y + 46, 5, 7, "#a86f55");
    C.rect(ctx, x + w + 4, y + 43, 3, 4, "#83a66b");
    C.rect(ctx, x - 3, y + h - 4, w + 6, 2, alpha("#ffe6b8", 0.45));
  }

  /* ------------------------------------------------------------------ *
   * characters
   * ------------------------------------------------------------------ */

  function drawCharacter(ctx, ch, p, t, seated, chairKey) {
    if (!ch) return;
    if (seated) {
      const normalized = chairKey === "chairRight"
        ? "right"
        : chairKey === "chairLeft"
          ? "left"
          : (chairKey === "right" ? "right" : "left");
      const chair = CHAIRS[normalized] || CHAIRS.left;
      const spot = { x: chair.seatX, y: chair.seatY, facing: chair.facing };
      drawPersonAt(ctx, ch, p, t, spot.x, spot.y, spot.facing, true);
    } else {
      drawPersonAt(ctx, ch, p, t, ch.x, ch.y, ch.facing, false);
    }
  }

  function drawPersonAt(ctx, ch, p, t, x, y, facing, seated) {
    const fx = Math.round(x);
    const fy = Math.round(y - (ch.hop || 0));
    if (ch.id === "him") {
      drawHim(ctx, fx, fy, facing, ch, p, t, seated);
    } else {
      drawHer(ctx, fx, fy, facing, ch, p, t, seated);
    }
  }

  function drawHer(ctx, x, y, facing, ch, p, t, seated) {
    const moving = ch.moving && !seated;
    const anim = ch.anim || 0;
    const step = moving ? Math.sin(anim * 10) : 0;
    const bob = moving ? Math.abs(step) * 1 : (Math.sin(t * 1.7 + 0.8) > 0.94 ? 1 : 0);
    const headY = y - 28 - bob;
    const blink = ((t + (ch.blinkOffset || 0)) % 4.6) > 4.43;
    const isLeft = facing === "left";
    const eyeShift = isLeft ? -1 : 1;

    C.ellipse(ctx, x, y - 1, 6, 2, "rgba(45, 27, 20, 0.22)");

    // legs
    if (!seated) {
      const l1 = Math.round(Math.max(0, step) * 2);
      const l2 = Math.round(Math.max(0, -step) * 2);
      C.rect(ctx, x - 4, y - 7 + l1, 3, 6 - l1, "#66473c");
      C.rect(ctx, x + 1, y - 7 + l2, 3, 6 - l2, "#66473c");
      C.rect(ctx, x - 4, y - 2 + l1, 4, 2, "#4d342e");
      C.rect(ctx, x + 1, y - 2 + l2, 4, 2, "#4d342e");
    } else {
      C.rect(ctx, x - 5, y - 5, 10, 4, "#66473c");
      C.rect(ctx, x + (isLeft ? 3 : -7), y - 3, 5, 3, "#4d342e");
    }

    // skirt
    C.rect(ctx, x - 6, y - 12, 12, 7, p.accent);
    C.rect(ctx, x - 5, y - 12, 10, 2, alpha("#ffe8ce", 0.2));
    C.rect(ctx, x - 6, y - 6, 12, 1, alpha(p.quiltLine, 0.45));

    // sweater
    C.rect(ctx, x - 5, y - 20, 10, 9, "#f3e1c7");
    C.rect(ctx, x - 5, y - 20, 10, 2, "#fff4df");
    C.rect(ctx, x - 4, y - 12, 8, 1, "#dbc3a4");
    drawHeart(ctx, x - 2, y - 17, p.accent, 1);

    // arms
    const armSwing = moving ? Math.round(step * 2) : 0;
    C.rect(ctx, x - 7, y - 19 + armSwing, 2, 7, "#f3e1c7");
    C.rect(ctx, x + 5, y - 19 - armSwing, 2, 7, "#f3e1c7");
    C.rect(ctx, x - 7, y - 13 + armSwing, 2, 2, "#f2c7ad");
    C.rect(ctx, x + 5, y - 13 - armSwing, 2, 2, "#f2c7ad");

    // hair back
    C.rect(ctx, x - 6, headY - 1, 12, 13, "#5a3a30");
    C.rect(ctx, x - 7, headY + 5, 3, 9, "#5a3a30");
    C.rect(ctx, x + 4, headY + 5, 3, 9, "#5a3a30");
    C.rect(ctx, x - 7, headY + 12, 2, 3, "#4e322a");
    C.rect(ctx, x + 5, headY + 12, 2, 3, "#4e322a");

    // face
    C.rect(ctx, x - 4, headY + 2, 9, 8, "#f2c8ad");
    C.rect(ctx, x - 4, headY + 2, 9, 2, "#5a3a30");
    C.rect(ctx, x - 5, headY + 4, 2, 5, "#5a3a30");
    C.rect(ctx, x + 4, headY + 4, 2, 5, "#5a3a30");
    C.rect(ctx, x - 4, headY + 1, 9, 2, "#5a3a30");
    C.rect(ctx, x - 3, headY + 3, 3, 1, "#6b4738");
    C.rect(ctx, x + 2, headY + 3, 2, 1, "#6b4738");

    // eyes
    if (blink) {
      C.rect(ctx, x - 2 + eyeShift, headY + 5, 2, 1, "#4b3329");
      C.rect(ctx, x + 2 + eyeShift, headY + 5, 2, 1, "#4b3329");
    } else {
      C.rect(ctx, x - 2 + eyeShift, headY + 5, 1, 2, "#3f2a22");
      C.rect(ctx, x + 3 + eyeShift, headY + 5, 1, 2, "#3f2a22");
    }
    C.rect(ctx, x - 4 + eyeShift, headY + 8, 2, 1, "rgba(225, 139, 145, 0.55)");
    C.rect(ctx, x + 3 + eyeShift, headY + 8, 2, 1, "rgba(225, 139, 145, 0.55)");
    C.rect(ctx, x + eyeShift, headY + 9, 1, 1, "#b56f66");

    // bow
    C.rect(ctx, x - 8, headY + 1, 4, 3, p.accentSoft);
    C.rect(ctx, x - 7, headY + 2, 2, 1, p.accent);
    C.rect(ctx, x - 7, headY + 4, 2, 1, p.accent);
  }

  function drawHim(ctx, x, y, facing, ch, p, t, seated) {
    const moving = ch.moving && !seated;
    const anim = ch.anim || 0;
    const step = moving ? Math.sin(anim * 10) : 0;
    const bob = moving ? Math.abs(step) * 1 : (Math.sin(t * 1.6 + 2.1) > 0.94 ? 1 : 0);
    const headY = y - 30 - bob;
    const blink = ((t + 2.2 + (ch.blinkOffset || 0)) % 5.1) > 4.93;
    const isLeft = facing === "left";
    const eyeShift = isLeft ? -1 : 1;

    C.ellipse(ctx, x, y - 1, 7, 2, "rgba(45, 27, 20, 0.24)");

    // legs
    if (!seated) {
      const l1 = Math.round(Math.max(0, step) * 2);
      const l2 = Math.round(Math.max(0, -step) * 2);
      C.rect(ctx, x - 5, y - 8 + l1, 4, 7 - l1, "#4b3a34");
      C.rect(ctx, x + 1, y - 8 + l2, 4, 7 - l2, "#4b3a34");
      C.rect(ctx, x - 5, y - 2 + l1, 5, 2, "#3c2a22");
      C.rect(ctx, x + 1, y - 2 + l2, 5, 2, "#3c2a22");
    } else {
      C.rect(ctx, x - 6, y - 6, 12, 4, "#4b3a34");
      C.rect(ctx, x + (isLeft ? 4 : -8), y - 3, 5, 3, "#3c2a22");
    }

    // shirt
    C.rect(ctx, x - 6, y - 21, 12, 10, "#6f8b6f");
    C.rect(ctx, x - 6, y - 21, 12, 2, "#87a386");
    C.rect(ctx, x - 5, y - 12, 10, 1, "#566d57");
    C.rect(ctx, x - 1, y - 19, 2, 6, "#5e795f");
    C.rect(ctx, x - 6, y - 13, 12, 2, "#4b3a34");

    // scarf
    C.rect(ctx, x - 4, y - 21, 8, 3, p.accentSoft);
    C.rect(ctx, x + 2, y - 20, 3, 6, alpha(p.accentSoft, 0.85));
    C.rect(ctx, x - 4, y - 20, 8, 1, alpha("#fff4df", 0.25));

    // arms
    const armSwing = moving ? Math.round(step * 2) : 0;
    C.rect(ctx, x - 8, y - 20 + armSwing, 2, 8, "#6f8b6f");
    C.rect(ctx, x + 6, y - 20 - armSwing, 2, 8, "#6f8b6f");
    C.rect(ctx, x - 8, y - 13 + armSwing, 2, 2, "#ecc0a2");
    C.rect(ctx, x + 6, y - 13 - armSwing, 2, 2, "#ecc0a2");

    // hair
    C.rect(ctx, x - 5, headY, 10, 8, "#41312b");
    C.rect(ctx, x - 6, headY + 3, 2, 6, "#41312b");
    C.rect(ctx, x + 4, headY + 3, 2, 6, "#41312b");
    C.rect(ctx, x - 5, headY, 10, 2, "#382a25");
    C.rect(ctx, x - 4, headY + 1, 3, 2, "#4b3a33");
    C.rect(ctx, x + 1, headY + 1, 3, 1, "#4b3a33");

    // face
    C.rect(ctx, x - 4, headY + 4, 9, 7, "#ecc0a2");
    C.rect(ctx, x - 4, headY + 3, 9, 2, "#41312b");
    C.rect(ctx, x - 4, headY + 4, 1, 5, "#41312b");
    C.rect(ctx, x + 4, headY + 3, 1, 6, "#41312b");
    C.rect(ctx, x - 4, headY + 9, 9, 1, "#d9aa8c");

    // eyes
    if (blink) {
      C.rect(ctx, x - 2 + eyeShift, headY + 6, 2, 1, "#3b2a23");
      C.rect(ctx, x + 2 + eyeShift, headY + 6, 2, 1, "#3b2a23");
    } else {
      C.rect(ctx, x - 2 + eyeShift, headY + 6, 1, 2, "#3b2a23");
      C.rect(ctx, x + 3 + eyeShift, headY + 6, 1, 2, "#3b2a23");
    }
    C.rect(ctx, x + eyeShift, headY + 9, 1, 1, "#b47766");
  }

  function drawPersonShadow(ctx, x, y) {
    C.ellipse(ctx, x, y, 6, 2, "rgba(40, 23, 16, 0.2)");
  }

  /* ------------------------------------------------------------------ *
   * lighting, ambience, particles
   * ------------------------------------------------------------------ */

  function drawLighting(ctx, p, st, t) {
    const phase = st.snapshot.phase;

    if (phase.ambient && phase.ambient !== "rgba(255, 255, 255, 0)") {
      ctx.save();
      ctx.globalCompositeOperation = phase.ambientMode || "multiply";
      ctx.fillStyle = phase.ambient;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    const lamp = phase.lamp || 0;
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    if (lamp > 0.02) {
      glow(ctx, 129, 38, 175, `rgba(255, 208, 132, ${0.33 * lamp})`);
      glow(ctx, 418, 144, 155, `rgba(255, 144, 70, ${0.34 * lamp})`);
      glow(ctx, 220, 210, 190, `rgba(255, 174, 99, ${0.1 * lamp})`);
      glow(ctx, 620, 188, 112, `rgba(255, 199, 128, ${0.28 * lamp})`);
      glow(ctx, 550, 280, 120, `rgba(255, 186, 114, ${0.12 * lamp})`);
      for (let i = 0; i < STRING_BULBS.length; i++) {
        const b = STRING_BULBS[i];
        const pulse = 0.7 + Math.abs(Math.sin(t * 1.3 + b.phase)) * 0.3;
        glow(ctx, b.x, b.y, 14, `rgba(255, 211, 134, ${0.18 * lamp * pulse})`);
        C.rect(ctx, b.x, b.y, 1, 1, `rgba(255, 244, 196, ${0.7 * pulse})`);
      }
    }

    if (phase.key === "dusk" || phase.key === "evening" || phase.key === "night") {
      glow(ctx, WIN.innerX + WIN.innerW / 2, WIN.innerY + 40, 78, phase.windowGlow);
      glow(ctx, 240, 250, 130, "rgba(255, 205, 130, 0.04)");
    }

    if (phase.key === "day" || phase.key === "dawn") {
      glow(ctx, WIN.innerX + WIN.innerW / 2, WIN.innerY + 44, 96, phase.windowGlow);
    }

    ctx.restore();

    // soft candle pools
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    glow(ctx, 306, 188, 26, "rgba(255, 191, 99, 0.12)");
    glow(ctx, 192, 86, 20, "rgba(255, 205, 115, 0.1)");
    ctx.restore();

    // festival lights: lanterns, lotus lamp and osmanthus glow
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const festivalGlow = Math.max(0.3, phase.lamp || 0);
    if (anyFestivalOn(st, ["chuxi", "chunjie", "yuanxiao", "xiaonian_n", "xiaonian_s"])) {
      glow(ctx, 151, 32, 34, `rgba(255, 129, 82, ${0.24 * festivalGlow})`);
      glow(ctx, 329, 32, 34, `rgba(255, 129, 82, ${0.24 * festivalGlow})`);
    }
    if (festivalOn(st, "zhongqiu")) {
      glow(ctx, 151, 32, 30, `rgba(255, 141, 86, ${0.2 * festivalGlow})`);
      glow(ctx, 271, 78, 34, `rgba(255, 193, 99, ${0.16 * festivalGlow})`);
    }
    if (festivalOn(st, "zhongyuan")) {
      glow(ctx, 258, 89, 32, `rgba(255, 177, 130, ${0.24 * festivalGlow})`);
    }
    if (anyFestivalOn(st, ["pinganye", "shengdan"])) {
      glow(ctx, 40, 218, 64, `rgba(255, 205, 130, ${0.22 * festivalGlow})`);
      glow(ctx, 40, 188, 28, `rgba(255, 221, 132, ${0.2 * festivalGlow})`);
    }
    if (festivalOn(st, "wansheng")) {
      glow(ctx, 258, 88, 28, `rgba(255, 168, 82, ${0.2 * festivalGlow})`);
    }
    ctx.restore();

    // gentle vignette
    const v = ctx.createRadialGradient(W / 2, H * 0.52, 110, W / 2, H * 0.52, 430);
    v.addColorStop(0, "rgba(23, 13, 9, 0)");
    v.addColorStop(0.78, "rgba(23, 13, 9, 0.02)");
    v.addColorStop(1, "rgba(23, 13, 9, 0.24)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  function glow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(0.4, color);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function drawForegroundAmbience(ctx, p, st, t) {
    const phase = st.snapshot.phase;
    if (phase.stars < 0.5) return;
    // dust motes near the window at night
    for (let i = 0; i < 7; i++) {
      const x = 186 + ((i * 31 + t * 2.2) % 112);
      const y = 132 + ((i * 23 + t * 3.4) % 86);
      ctx.globalAlpha = 0.12 + Math.abs(Math.sin(t + i)) * 0.12;
      C.rect(ctx, x, y, 1, 1, "#ffe6bc");
      ctx.globalAlpha = 1;
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      pt.vy += (pt.gravity || 0) * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.type === "confetti") {
        pt.vx *= 0.995;
      }
    }
    if (particles.length > 220) particles.splice(0, particles.length - 220);
  }

  function burstHearts(x, y, count) {
    const n = count || 6;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 10 + Math.random() * 22;
      particles.push({
        type: "heart",
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(a) * speed * 0.45,
        vy: -18 - Math.random() * 24,
        gravity: 3,
        life: 0,
        maxLife: 1.3 + Math.random() * 0.8,
        size: 1 + (Math.random() > 0.55 ? 1 : 0),
        color: ["#e58ca3", "#d8783e", "#f5c4c7", "#ffd98a"][i % 4],
        phase: Math.random() * 6
      });
    }
  }

  function burstSparkles(x, y, count) {
    const n = count || 10;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 8 + Math.random() * 26;
      particles.push({
        type: "sparkle",
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 10,
        gravity: 9,
        life: 0,
        maxLife: 0.5 + Math.random() * 0.5,
        size: Math.random() > 0.6 ? 2 : 1,
        color: ["#ffe7a3", "#fff3cf", "#e7b56f"][i % 3]
      });
    }
  }

  function burstConfetti(x, y, count) {
    const n = count || 42;
    const colors = ["#e58ca3", "#f0b34f", "#9fc9bd", "#d8783e", "#f6d6ae", "#739bb0"];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
      const speed = 35 + Math.random() * 60;
      particles.push({
        type: "confetti",
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        gravity: 80,
        life: 0,
        maxLife: 1.4 + Math.random() * 1.1,
        size: Math.random() > 0.5 ? 2 : 1,
        tall: Math.random() > 0.5 ? 3 : 2,
        color: colors[i % colors.length],
        phase: Math.random() * 6
      });
    }
    burstHearts(x, y - 6, 5);
  }

  function burstZzz(x, y) {
    particles.push({
      type: "zzz",
      x,
      y,
      vx: 3,
      vy: -9,
      gravity: 0,
      life: 0,
      maxLife: 2.2,
      size: 1,
      color: "#fff0d0"
    });
  }

  function drawParticles(ctx) {
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      const a = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.globalAlpha = a;
      if (pt.type === "heart") {
        const wobble = Math.sin(pt.life * 5 + pt.phase) * 3;
        drawHeart(ctx, pt.x + wobble, pt.y, pt.color, pt.size);
      } else if (pt.type === "sparkle") {
        C.rect(ctx, pt.x, pt.y, pt.size, pt.size, pt.color);
      } else if (pt.type === "confetti") {
        C.rect(ctx, pt.x, pt.y, pt.size, pt.tall, pt.color);
        C.rect(ctx, pt.x, pt.y, pt.size, 1, "rgba(255, 247, 223, 0.5)");
      } else if (pt.type === "zzz") {
        drawTinyZ(ctx, pt.x, pt.y, pt.color);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawHeart(ctx, x, y, color, scale) {
    const s = scale || 1;
    const pattern = [
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 0]
    ];
    ctx.fillStyle = color;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (pattern[row][col]) {
          ctx.fillRect(Math.round(x + col * s), Math.round(y + row * s), s, s);
        }
      }
    }
  }

  function drawHoverAndMarker(ctx, st, t) {
    const outside = st.place === "outdoor" && window.CABIN_OUTDOOR;
    const pond = st.place === "pond" && window.CABIN_POND;
    const forest = st.place === "forest" && window.CABIN_FOREST;
    const attic = (st.place === "attic" || st.place === "cellar") && window.CABIN_ATTIC;
    const hoverLayout = outside
      ? window.CABIN_OUTDOOR.LAYOUT
      : pond
        ? window.CABIN_POND.LAYOUT
        : forest
          ? window.CABIN_FOREST.LAYOUT
          : attic
            ? (st.place === "cellar" ? window.CABIN_ATTIC.CELLAR_LAYOUT : window.CABIN_ATTIC.ATTIC_LAYOUT)
            : LAYOUT;
    if (st.hover) {
      let anchor = null;
      if (st.hover === "npc") {
        const ch = st.controlled === "her" ? st.characters.him : st.characters.her;
        if (ch) anchor = { x: ch.x, y: ch.y - 38 };
      } else if (hoverLayout[st.hover]) {
        anchor = hoverLayout[st.hover].hover;
      }
      if (anchor) {
        const bob = Math.sin(t * 4) * 2;
        drawHeart(ctx, anchor.x - 3, anchor.y - 14 + bob, "rgba(255, 236, 186, 0.9)", 2);
      }
    }

    if (st.marker) {
      const pulse = (Math.sin(t * 6) + 1) * 0.5;
      const x = st.marker.x;
      const y = st.marker.y + 3;
      ctx.globalAlpha = 0.35 + pulse * 0.35;
      C.rect(ctx, x - 3, y, 7, 1, "#ffe1a6");
      C.rect(ctx, x - 1, y - 2, 3, 5, "#ffe1a6");
      C.rect(ctx, x, y - 1, 1, 3, "#fff7df");
      ctx.globalAlpha = 1;
    }
  }

  window.CABIN_SCENE = {
    W,
    H,
    ROOM,
    LAYOUT,
    CHAIRS,
    draw,
    palette,
    drawCharacter,
    drawParticles,
    drawHoverAndMarker,
    burstHearts,
    burstSparkles,
    burstConfetti,
    burstZzz
  };
})();
