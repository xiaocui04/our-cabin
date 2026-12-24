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

  const GATE_SHIFT = 56;
  // How far the little gate is currently swung open (0 closed .. 1 open).
  // It opens by itself when either character walks up to the gate.
  let gateOpen = 0;

  const bounds = { left: 24, right: 616, top: 122, bottom: 346 };

  const SOLIDS = [
    { x: 36, y: 0, w: 252, h: 186 },       // house facade
    { x: 38, y: 254, w: 150, h: 82 },      // flower bed
    { x: 340, y: 200, w: 260, h: 126 },    // vegetable field
    { x: 286, y: 280, w: 58, h: 26 },      // garden bench seat/back (leaves a gap beside the gate post)
    { x: 574, y: 136, w: 20, h: 54 },      // tree trunk
    { x: 188, y: 207, w: 28, h: 37 },      // mailbox
    { x: 295, y: 196, w: 38, h: 40 },      // stone well
    // Only the two posts of the little gate are solid: the double doors swing
    // open automatically when a character walks up, so the passage between the
    // posts (local x 116..204 + GATE_SHIFT, i.e. 172..260) stays walkable.
    { x: 162, y: 276, w: 11, h: 68 },      // garden gate left post
    { x: 260, y: 276, w: 11, h: 68 }       // garden gate right post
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
      interact: { x: 306, y: 276 },
      hover: { x: 306, y: 284 },
      hit: { x: 274, y: 270, w: 68, h: 38 }
    },
    tree: {
      interact: { x: 552, y: 188 },
      hover: { x: 562, y: 118 },
      hit: { x: 532, y: 68, w: 100, h: 128 }
    },
    mailbox: {
      interact: { x: 204, y: 250 },
      hover: { x: 204, y: 220 },
      hit: { x: 188, y: 207, w: 28, h: 38 }
    },
    well: {
      interact: { x: 314, y: 244 },
      hover: { x: 314, y: 190 },
      hit: { x: 286, y: 172, w: 56, h: 68 }
    },
    gate: {
      interact: { x: 216, y: 268 },
      hover: { x: 216, y: 262 },
      hit: { x: 156, y: 274, w: 122, h: 72 }
    },
    pond: {
      interact: { x: 548, y: 330 },
      hover: { x: 548, y: 318 },
      hit: { x: 520, y: 318, w: 60, h: 36 }
    },
    forest: {
      interact: { x: 602, y: 332 },
      hover: { x: 602, y: 318 },
      hit: { x: 578, y: 318, w: 56, h: 36 }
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

  function weatherSky(phase, weather) {
    return window.CABIN_WEATHER ? window.CABIN_WEATHER.skyFor(phase, weather) : { top: phase.skyTop, bottom: phase.skyBottom, sunVisible: true, stars: phase.stars };
  }

  function drawSky(ctx, p, phase, t, weather, st) {
    const w = weather || { key: "sunny", cloud: 0.16, rain: 0, dim: 0 };
    const sky = weatherSky(phase, w);
    const g = ctx.createLinearGradient(0, 0, 0, 116);
    g.addColorStop(0, sky.top);
    g.addColorStop(1, sky.bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 116);

    // stars
    if (sky.stars > 0.02) {
      for (let i = 0; i < 44; i++) {
        const sx = Math.floor(hash(i + 1) * W);
        const sy = Math.floor(hash(i + 41) * 76);
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (1.1 + hash(i + 9)) + i));
        C.rect(ctx, sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1, "rgba(255, 244, 205, " + (sky.stars * tw * 0.85) + ")");
      }
    }

    // sun or crescent moon
    const night = phase.key === "evening" || phase.key === "night";
    const sx = 536;
    const sy = phase.key === "dusk" ? 62 : phase.key === "dawn" ? 58 : 42;
    if (!night) {
      if (sky.sunVisible) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        glow(ctx, sx, sy, 56, "rgba(255, 232, 167, " + (0.32 * (1 - w.dim * 1.7)) + ")");
        ctx.restore();
        C.circle(ctx, sx, sy, 15, phase.sun);
        C.circle(ctx, sx - 5, sy - 5, 4, "rgba(255, 248, 214, 0.5)");
        C.circle(ctx, sx + 5, sy + 4, 2, "rgba(255, 255, 255, 0.3)");
      }
    } else if (sky.stars > 0.05) {
      drawMoon(ctx, sx, sy, sky.top, phase, st);
    }

    // drifting clouds; thicker and darker as the weather gets cloudier
    const cloudCount = Math.round(3 + w.cloud * 9);
    for (let i = 0; i < cloudCount; i++) {
      const layer = i % 3;
      const speed = 1.4 + layer * 0.7 + hash(i + 9) * 0.8;
      const cx = ((hash(i + 23) * (W + 200) + t * speed) % (W + 200)) - 100;
      const cy = 16 + (i % 4) * 13 + hash(i + 4) * 12;
      const scale = (0.75 + hash(i + 17) * 0.85) * (0.9 + w.cloud * 0.55);
      let cloudColor;
      if (w.cloud > 0.8) {
        cloudColor = night ? "rgba(108, 121, 150, 0.62)" : "rgba(178, 187, 201, 0.78)";
      } else if (w.cloud > 0.35) {
        cloudColor = night ? "rgba(186, 198, 225, 0.28)" : "rgba(252, 250, 240, 0.68)";
      } else {
        cloudColor = night ? "rgba(201, 210, 233, 0.22)" : "rgba(255, 251, 238, 0.58)";
      }
      drawCloud(ctx, cx, cy, scale, cloudColor);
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

  function drawHouse(ctx, p, phase, t, seasonKey) {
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

    // winter: a thick blanket of snow on the roof and chimney cap
    if (seasonKey === "winter") drawRoofSnow(ctx, t);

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

  function drawTrailSign(ctx, x, baseY, kind, color) {
    // small wooden signpost with a painted icon: wave for pond, tree for forest
    C.rect(ctx, x - 2, baseY, 5, 26, "#7a563b");
    C.rect(ctx, x - 1, baseY + 2, 2, 22, "#a17853");
    C.panel(ctx, x - 20, baseY - 16, 40, 20, "#c9a06a", 4);
    C.rect(ctx, x - 20, baseY - 16, 40, 2, "#e6c896");
    C.rect(ctx, x - 20, baseY + 2, 40, 2, "#7a563b");
    if (kind === "pond") {
      C.rect(ctx, x - 13, baseY - 8, 26, 8, color);
      C.rect(ctx, x - 10, baseY - 10, 12, 2, "rgba(255,255,255,0.5)");
      C.rect(ctx, x - 2, baseY - 11, 10, 1, "rgba(255,255,255,0.4)");
      C.rect(ctx, x - 8, baseY - 6, 8, 1, "rgba(255,255,255,0.55)");
      C.rect(ctx, x + 3, baseY - 4, 8, 1, "rgba(255,255,255,0.4)");
    } else {
      C.rect(ctx, x - 2, baseY - 9, 4, 9, "#6d4a33");
      C.circle(ctx, x, baseY - 11, 8, color);
      C.circle(ctx, x - 6, baseY - 8, 5, "#86b378");
      C.circle(ctx, x + 6, baseY - 8, 5, "#7aa86e");
      C.rect(ctx, x - 1, baseY - 13, 2, 2, "#e8f5d6");
    }
    // little arrow pointing right
    C.rect(ctx, x + 22, baseY - 6, 8, 2, "#e9d6b1");
    C.rect(ctx, x + 27, baseY - 8, 2, 2, "#e9d6b1");
    C.rect(ctx, x + 27, baseY - 4, 2, 2, "#e9d6b1");
  }

  function drawRoofSnow(ctx, t) {
    const snow = "#f3fafd";
    const snowShade = "#d5e8f0";
    const snowLight = "#ffffff";
    // main snow layer clipped to the roof triangle
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(24, 68);
    ctx.lineTo(160, 18);
    ctx.lineTo(298, 68);
    ctx.closePath();
    ctx.clip();
    // Thick snow blanket: from the ridge down to about 70% of the roof slope,
    // following the two slopes of the triangle.
    C.poly(ctx, [[24, 32], [160, 6], [298, 38], [298, 64], [24, 64]], snow);
    // soft blue shading along the left (windward) slope
    C.poly(ctx, [[24, 32], [160, 6], [160, 13], [24, 41]], snowShade);
    // rounded clumps where the snow has piled up unevenly
    for (let x = 26; x < 300; x += 14) {
      const h = 3 + Math.round(Math.abs(Math.sin(x * 0.23 + 0.4)) * 4);
      C.ellipse(ctx, x, 34 + Math.abs(x - 160) * 0.17, 8, h, snow);
    }
    // a few drifting highlights on the sunny side
    C.line(ctx, 64, 33, 156, 12, snowLight, 2);
    C.line(ctx, 164, 12, 262, 36, "rgba(255, 255, 255, 0.7)", 1);
    for (let i = 0; i < 6; i++) {
      const hx = 76 + i * 32;
      const hy = 20 + Math.abs(hx - 160) * 0.17 + 8;
      C.ellipse(ctx, hx, hy, 5, 1.4, "rgba(255, 255, 255, 0.65)");
    }
    ctx.restore();
    // snow overhanging the eaves
    for (let x = 22; x < 300; x += 8) {
      const depth = 2 + Math.round(Math.abs(Math.sin(x * 0.3 + 0.7)) * 3);
      C.ellipse(ctx, x + 3, 63 + Math.round(Math.abs(Math.sin(x * 0.21)) * 2), 5, depth, snow);
    }
    C.rect(ctx, 20, 64, 284, 3, snowShade);
    C.rect(ctx, 20, 63, 284, 2, snow);
    // icicles hanging under the eaves
    for (let i = 0; i < 16; i++) {
      const ix = 32 + i * 17 + (i % 3) * 3;
      const len = 3 + (i % 4) * 2;
      C.poly(ctx, [[ix, 69], [ix + 3, 69], [ix + 1.5, 69 + len]], "rgba(214, 238, 247, 0.9)");
      C.rect(ctx, ix + 1, 70, 1, Math.max(1, len - 2), "rgba(255, 255, 255, 0.7)");
    }
    // snow cap on the chimney
    C.ellipse(ctx, 233, 21, 16, 4, snow);
    C.ellipse(ctx, 231, 20, 9, 2, snowLight);
    C.rect(ctx, 219, 21, 28, 2, snowShade);
    // a little snow piled on the door step
    C.ellipse(ctx, 161, 188, 34, 3, "rgba(243, 250, 253, 0.9)");
    // slow falling snowflakes that drift across the roof
    for (let i = 0; i < 26; i++) {
      const fx = (hash(i + 3) * 290 + Math.sin(t * 0.5 + i) * 10) % 290 + 10;
      const fy = 6 + ((hash(i + 17) * 100 + t * (6 + (i % 4) * 2)) % 60);
      C.rect(ctx, fx, fy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1, "rgba(255, 255, 255, 0.85)");
    }
  }

  function drawTree(ctx, p, st, t) {
    const tx = 584;
    const base = 190;
    const season = st.snapshot.seasonKey;
    const windSway = window.CABIN_STORY && st.snapshot.windKey ? window.CABIN_STORY.WIND_LEVELS[st.snapshot.windKey].sway : 1;
    const sway = Math.sin(t * 0.8) * 1.4 * windSway;
    C.ellipse(ctx, tx, base + 2, 25, 6, "rgba(35, 24, 18, 0.2)");

    // winter snow bed behind the trunk
    if (season === "winter") {
      C.ellipse(ctx, tx, base + 2, 25, 6, "#e4f0f5");
      C.ellipse(ctx, tx - 6, base, 16, 4, "#f5fbfd");
    }

    // trunk + roots
    C.poly(ctx, [[tx - 10, base], [tx - 4, 136], [tx + 4, 136], [tx + 10, base]], p.treeTrunk);
    C.poly(ctx, [[tx - 10, base], [tx - 17, base + 3], [tx - 8, base - 4]], p.treeTrunk);
    C.poly(ctx, [[tx + 10, base], [tx + 17, base + 3], [tx + 8, base - 4]], p.treeTrunk);
    C.rect(ctx, tx - 2, 142, 3, 44, alpha("#ffe5c2", 0.16));
    C.rect(ctx, tx + 3, 146, 1, 39, "rgba(62, 37, 25, 0.2)");

    // limbs (visible in spring and winter; peeking through the summer canopy)
    const limbs = [
      [tx, 150, tx - 21, 128, 4], [tx - 21, 128, tx - 32, 112, 3],
      [tx - 21, 128, tx - 38, 118, 2], [tx, 153, tx + 21, 128, 4],
      [tx + 21, 128, tx + 32, 111, 3], [tx + 21, 128, tx + 38, 119, 2],
      [tx, 141, tx - 10, 114, 3], [tx - 10, 114, tx - 16, 94, 2],
      [tx, 143, tx + 10, 112, 3], [tx + 10, 112, tx + 17, 93, 2],
      [tx, 132, tx - 1, 108, 3], [tx - 1, 108, tx + 2, 80, 2],
      [tx - 10, 114, tx - 25, 100, 2], [tx + 10, 112, tx + 25, 99, 2],
      [tx - 32, 112, tx - 36, 103, 1], [tx + 32, 111, tx + 38, 104, 1],
      [tx - 16, 94, tx - 20, 85, 1], [tx + 17, 93, tx + 22, 85, 1],
      [tx + 2, 80, tx - 2, 73, 1], [tx + 2, 80, tx + 6, 74, 1]
    ];
    for (let i = 0; i < limbs.length; i++) {
      C.line(ctx, limbs[i][0], limbs[i][1], limbs[i][2], limbs[i][3], p.treeTrunk, limbs[i][4]);
    }
    C.line(ctx, tx, 149, tx - 15, 127, alpha("#ffe5c2", 0.22), 1);
    C.line(ctx, tx, 151, tx + 15, 127, alpha("#ffe5c2", 0.18), 1);

    function blossom(x, y, color) {
      C.rect(ctx, x - 3, y - 1, 2, 2, color);
      C.rect(ctx, x + 1, y - 1, 2, 2, color);
      C.rect(ctx, x - 1, y - 3, 2, 2, color);
      C.rect(ctx, x - 1, y + 1, 2, 2, color);
      C.rect(ctx, x - 1, y - 1, 2, 2, "#ffe6a4");
    }

    function clusters(list, shadow) {
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        C.circle(ctx, c[0] + sway * (0.6 + (i % 4) * 0.1), c[1], c[2], c[3]);
        if (shadow && i % 3 === 0) {
          C.circle(ctx, c[0] - 2 + sway, c[1] - 2, c[2] * 0.46, alpha("#fff3c9", 0.18));
        }
      }
    }

    if (season === "spring") {
      // fresh green buds waking up on the branches
      clusters([
        [tx - 28, 111, 11, "#9acb7c"], [tx + 27, 109, 12, "#a6d585"],
        [tx - 12, 92, 11, "#b3d996"], [tx + 12, 90, 12, "#99ca7a"],
        [tx + 2, 79, 13, "#a9d688"], [tx - 2, 116, 12, "#8ec172"],
        [tx - 37, 106, 8, "#b4da99"], [tx + 37, 105, 8, "#9dcd82"],
        [tx - 22, 95, 8, "#c4e0a4"], [tx + 25, 99, 7, "#b7dc9b"]
      ], true);
      blossom(tx - 22, 108, "#ffd6e0");
      blossom(tx + 18, 103, "#f7b6c7");
      blossom(tx - 5, 85, "#fff2da");
      blossom(tx + 29, 111, "#ffd6e0");
      blossom(tx - 40, 108, "#f7b6c7");
      blossom(tx + 3, 118, "#fff2da");
      blossom(tx + 14, 92, "#ffd6e0");
      // scattered petals and tiny shoots at the foot of the tree
      C.ellipse(ctx, tx - 20, base - 1, 6, 2, "rgba(151, 197, 115, 0.8)");
      C.rect(ctx, tx - 24, base - 3, 2, 3, "#8fbe72");
      C.rect(ctx, tx - 17, base - 2, 2, 2, "#8fbe72");
      for (let i = 0; i < 7; i++) {
        C.rect(ctx, tx - 34 + i * 9, base + 3 + (i % 3), 2, 1, i % 2 ? "#f6bfd0" : "#ffe1e8");
      }
    } else if (season === "summer") {
      // full, dark green crown
      clusters([
        [tx - 27, 115, 20, p.treeLeaf2], [tx + 24, 114, 21, p.treeLeaf],
        [tx, 98, 28, p.treeLeaf], [tx - 14, 87, 17, p.treeLeaf2],
        [tx + 15, 88, 18, p.treeLeaf], [tx + 2, 124, 23, p.treeLeaf2],
        [tx + 36, 105, 13, p.treeLeaf], [tx - 37, 105, 13, p.treeLeaf2],
        [tx - 21, 103, 12, "#7bb968"], [tx + 22, 100, 11, "#8bc578"]
      ], true);
      // summer blossoms tucked into the leaves
      const colors = ["#fff3da", "#ffd2e2", "#ffe68e", "#f7b6cd"];
      const spots = [[tx - 29, 106], [tx + 18, 101], [tx - 6, 80], [tx + 33, 111], [tx - 39, 112], [tx + 5, 123], [tx + 13, 89], [tx - 17, 90], [tx + 43, 100]];
      for (let i = 0; i < spots.length; i++) blossom(spots[i][0] + sway * 0.5, spots[i][1], colors[i % colors.length]);
      // a few leaves in the breeze and grass at its feet
      for (let i = 0; i < 6; i++) {
        C.rect(ctx, tx - 32 + i * 11, base - 1 - (i % 3), 4, 2, alpha(p.treeLeaf2, 0.8));
      }
      C.ellipse(ctx, tx - 19, base - 1, 5, 2, alpha("#4c8a52", 0.6));
    } else if (season === "autumn") {
      // golden crown with orange and russet edges
      clusters([
        [tx - 27, 115, 20, "#d98d43"], [tx + 24, 113, 21, "#e5a946"],
        [tx, 97, 28, "#efc25f"], [tx - 14, 86, 18, "#f1d17b"],
        [tx + 15, 88, 18, "#e3aa4d"], [tx + 2, 123, 23, "#d27d3e"],
        [tx + 36, 105, 13, "#eabd5b"], [tx - 37, 105, 13, "#c9683e"],
        [tx - 18, 104, 11, "#f3ce70"], [tx + 20, 99, 10, "#dc9a46"],
        [tx + 43, 112, 7, "#e7b650"]
      ], true);
      C.circle(ctx, tx - 10 + sway, 91, 9, alpha("#ffe29a", 0.45));
      C.circle(ctx, tx + 12 + sway, 118, 8, alpha("#b95f35", 0.45));
      // fallen golden leaves around the roots
      const fallen = [[-35, 3, "#d78a43"], [-26, 0, "#efc35f"], [-13, 4, "#c9683e"], [3, 3, "#e5a946"], [14, 0, "#f2cf78"], [28, 4, "#d98d43"], [39, 1, "#e8ad4b"], [-8, -2, "#c9683e"], [23, -2, "#b95f35"]];
      for (let i = 0; i < fallen.length; i++) {
        C.rect(ctx, tx + fallen[i][0], base + fallen[i][1], i % 3 === 0 ? 4 : 3, 2, fallen[i][2]);
        if (i % 4 === 0) C.rect(ctx, tx + fallen[i][0] + 1, base + fallen[i][1] - 1, 2, 1, fallen[i][2]);
      }
    } else {
      // winter: bare branches, snow caps and a few bright berries
      const snowCaps = [[tx - 32, 110, 10, 3], [tx + 30, 109, 11, 3], [tx - 16, 92, 9, 3], [tx + 16, 91, 9, 3], [tx + 1, 79, 10, 3], [tx - 37, 116, 6, 2], [tx + 37, 117, 6, 2], [tx - 22, 95, 5, 2], [tx + 23, 94, 5, 2]];
      for (let i = 0; i < snowCaps.length; i++) {
        C.ellipse(ctx, snowCaps[i][0] + sway * 0.4, snowCaps[i][1], snowCaps[i][2], snowCaps[i][3], "#f2fafd");
      }
      const berries = [[tx - 36, 104], [tx + 37, 103], [tx - 19, 86], [tx + 21, 85], [tx + 2, 75], [tx - 25, 99]];
      for (let i = 0; i < berries.length; i++) {
        C.circle(ctx, berries[i][0], berries[i][1], 2, "#b94d42");
        C.rect(ctx, berries[i][0] - 1, berries[i][1] - 1, 1, 1, "#ef9b7e");
      }
      // snow accumulated on the fork and around the roots
      C.ellipse(ctx, tx - 21, 128, 9, 2.5, alpha("#f2fafd", 0.9));
      C.ellipse(ctx, tx + 21, 128, 9, 2.5, alpha("#f2fafd", 0.9));
      C.ellipse(ctx, tx - 7, base + 3, 17, 4, "#f4fbfe");
      C.ellipse(ctx, tx + 8, base + 4, 11, 3, "#e9f4f8");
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
      // leave a gap for the little garden gate
      if (x + 11 > 102 + GATE_SHIFT && x < 222 + GATE_SHIFT) continue;
      C.rect(ctx, x, 350, 11, 13, picket);
      C.poly(ctx, [[x, 350], [x + 5, 345], [x + 11, 350]], picket);
      C.rect(ctx, x, 350, 11, 2, "#ead8b5");
    }
    C.rect(ctx, 0, 352, W, 3, picketDark);
    C.rect(ctx, 0, 357, W, 2, alpha("#5b3d2d", 0.35));
  }

  /* ------------------------------------------------------------------ *
   * little garden gate (bottom of the yard, end of the stone path)
   * ------------------------------------------------------------------ */

  function drawGateHeart(ctx, x, y, scale, color) {
    const s = scale || 1;
    const pattern = [[1, 0, 1], [1, 1, 1], [0, 1, 0]];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (pattern[row][col]) C.rect(ctx, x + col * s, y + row * s, s, s, color);
      }
    }
  }

  function drawGardenGate(ctx, p, st, t) {
    // The whole gate (and its lantern, vines, snow and glow) is drawn in local
    // coordinates and shifted right so it no longer overlaps the flower bed.
    ctx.save();
    ctx.translate(GATE_SHIFT, 0);
    const season = st.snapshot.seasonKey;
    const cx = 160;
    const sway = Math.sin(t * 0.9) * 0.8;
    const night = st.snapshot.phase.lamp > 0.25;

    // soft ground shadow
    C.ellipse(ctx, cx, 352, 60, 6, "rgba(38, 28, 19, 0.2)");

    // two posts
    const postL = 106;
    const postR = 205;
    const pw = 9;
    [postL, postR].forEach(function (px) {
      C.rect(ctx, px, 288, pw, 64, "#8c6248");
      C.rect(ctx, px + 1, 290, 2, 58, "#a97b58");
      C.rect(ctx, px + pw - 2, 290, 2, 58, "#6f4c37");
      C.rect(ctx, px - 2, 348, pw + 4, 5, "#7a563f");
    });
    // post caps
    C.poly(ctx, [[postL - 2, 289], [postL + 4.5, 279], [postL + pw + 2, 289]], "#b98560");
    C.poly(ctx, [[postR - 2, 289], [postR + 4.5, 279], [postR + pw + 2, 289]], "#b98560");
    C.rect(ctx, postL - 2, 288, pw + 4, 2, "#6f4c37");
    C.rect(ctx, postR - 2, 288, pw + 4, 2, "#6f4c37");

    // beam across the top
    C.rect(ctx, 100, 274, 120, 9, "#9b6c4b");
    C.rect(ctx, 100, 274, 120, 2, "#c08f64");
    C.rect(ctx, 100, 281, 120, 2, "#77503a");
    C.rect(ctx, 98, 272, 4, 13, "#855b42");
    C.rect(ctx, 218, 272, 4, 13, "#855b42");

    // a little carved heart in the middle of the beam
    drawGateHeart(ctx, cx - 3, 275, 2, "#f3c7c8");

    // a little hanging lantern on the left post
    C.rect(ctx, 102, 296, 9, 1, "#6d4b37");
    C.rect(ctx, 104, 297, 1, 5, "#6d4b37");
    C.panel(ctx, 101, 302, 7, 9, night ? "#ffd98f" : "#d8bd8f", 2);
    C.rect(ctx, 101, 302, 7, 1, "#6d4b37");
    C.rect(ctx, 101, 310, 7, 1, "#6d4b37");
    C.rect(ctx, 104, 303, 1, 6, night ? "#fff1c2" : "#e9d6b4");

    // two gate leaves with planks, rails, braces, carved hearts and knobs
    // When gateOpen goes to 1 the leaves foreshorten towards their hinges, so
    // the passage between the posts reads as swung open.
    const leafTop = 294;
    const leafBottom = 349;
    const leafH = leafBottom - leafTop;
    function gateLeaf(hingeX, outerSide, fullW, knobOffset) {
      const openW = Math.max(5, Math.round(fullW * (1 - 0.82 * gateOpen)));
      const x = outerSide === "left" ? hingeX : hingeX - openW;
      const w = openW;
      const knobX = outerSide === "left" ? x + w - 6 : x + 6;
      C.rect(ctx, x, leafTop, w, leafH, "#a97752");
      for (let gx = x + 8; gx < x + w - 2; gx += 8) C.rect(ctx, gx, leafTop + 2, 1, leafH - 4, "#8a5f43");
      C.rect(ctx, x, leafTop, w, 5, "#bb8a62");
      C.rect(ctx, x, leafTop, w, 1, "#d3a67b");
      C.rect(ctx, x, leafBottom - 6, w, 6, "#8f6447");
      C.rect(ctx, x, leafBottom - 6, w, 1, "#a97b58");
      if (w > 16) {
        C.line(ctx, x + 3, leafBottom - 8, x + w - 4, leafTop + 7, "#93684a");
        C.line(ctx, x + 4, leafBottom - 8, x + w - 3, leafTop + 7, "#a97b52");
        drawGateHeart(ctx, x + Math.round(w / 2) - 3, leafTop + 20, 2, "#f0d6b4");
      }
      C.circle(ctx, knobX, leafTop + 31, 2, "#f2d48a");
      C.rect(ctx, knobX - 1, leafTop + 29, 1, 1, "#fff3c8");
      // hinges on the post side
      const hx = outerSide === "left" ? x : x + w - 3;
      C.rect(ctx, hx, leafTop + 5, 3, 3, "#5f4432");
      C.rect(ctx, hx, leafBottom - 10, 3, 3, "#5f4432");
    }
    // Left leaf hinges on the left post (116), right leaf hinges on the right post (204).
    gateLeaf(116, "left", 42, 36);
    gateLeaf(204, "right", 42, 36);
    // ---- climbing vines and seasonal dressing ----
    if (season === "winter") {
      // bare twigs with snow caps and a few red berries
      for (let i = 0; i < 6; i++) {
        const lx = 110 + i * 19;
        C.line(ctx, lx, 274, lx - 4, 268, "#6b5a48");
        C.line(ctx, lx + 2, 274, lx + 6, 269, "#6b5a48");
      }
      for (let i = 0; i < 4; i++) {
        const ly = 300 + i * 12;
        C.line(ctx, postL + 3, ly, postL - 3, ly - 6, "#6b5a48");
        C.line(ctx, postR + 6, ly, postR + 12, ly - 6, "#6b5a48");
      }
      C.rect(ctx, 100, 272, 120, 2, "#f4fbfe");
      C.ellipse(ctx, 126, 271, 13, 2.5, "#f8fdff");
      C.ellipse(ctx, 184, 271, 15, 2.5, "#f8fdff");
      C.ellipse(ctx, postL + 4.5, 280, 6, 2.5, "#f4fbfe");
      C.ellipse(ctx, postR + 4.5, 280, 6, 2.5, "#f4fbfe");
      // berries
      const berries = [[118, 272], [138, 270], [156, 272], [172, 270], [194, 272], [209, 300], [209, 328], [111, 318]];
      for (let i = 0; i < berries.length; i++) {
        C.circle(ctx, berries[i][0], berries[i][1], 2, "#c2493f");
        C.rect(ctx, berries[i][0] - 1, berries[i][1] - 1, 1, 1, "#ef9b7e");
      }
    } else {
      const leafColors = season === "autumn"
        ? ["#d99a45", "#e8b659", "#c96f3c"]
        : season === "summer"
          ? ["#4f8a50", "#69a25f", "#7bb06a"]
          : ["#86b06b", "#a6cb85", "#98bf77"];
      function leafAt(x, y, color, flip) {
        const d = flip ? -1 : 1;
        C.ellipse(ctx, x + d * 3, y, 4, 2.4, color);
        C.ellipse(ctx, x + d * 6, y - 3, 3, 2, color);
      }
      // vine along the beam
      for (let i = 0; i < 8; i++) {
        const lx = 104 + i * 15 + sway * 0.6;
        const ly = 272 + (i % 2) * 3;
        leafAt(lx, ly, leafColors[i % 3], i % 2 === 0);
        leafAt(lx + 5, ly - 2, leafColors[(i + 1) % 3], i % 2 !== 0);
      }
      // vines up the posts
      for (let i = 0; i < 6; i++) {
        const ly = 298 + i * 10;
        leafAt(postL + 4, ly, leafColors[i % 3], i % 2 === 0);
        leafAt(postR + 5, ly + 3, leafColors[(i + 1) % 3], i % 2 !== 0);
      }
      // seasonal blossoms / fruit
      const blooms = season === "spring"
        ? ["#f4b7c8", "#fff3e4", "#f7d2dc"]
        : season === "summer"
          ? ["#e07182", "#f2b5bf", "#fff0d9"]
          : ["#f2d27a", "#e3a33f", "#c96f3c"];
      const spots = [[118, 270], [142, 272], [160, 269], [176, 271], [200, 270], [210, 312], [210, 336], [110, 304], [110, 332], [126, 273]];
      for (let i = 0; i < spots.length; i++) {
        const bx = spots[i][0] + Math.sin(t * 1.1 + i) * 0.6;
        const by = spots[i][1];
        if (season === "autumn") {
          C.ellipse(ctx, bx, by, 3, 2, blooms[i % 3]);
        } else {
          C.circle(ctx, bx, by, 2.4, blooms[i % 3]);
          C.circle(ctx, bx, by, 1, season === "spring" ? "#f2d57a" : "#ffe9a0");
        }
      }
    }

    // warm lantern glow at night
    if (night) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      glow(ctx, 160, 304, 34, "rgba(255, 205, 130, 0.2)");
      ctx.restore();
    }
    ctx.restore();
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
    // short spur from the branch path down to the garden gate
    const spur = [[204, 258], [213, 267]];
    for (let i = 0; i < spur.length; i++) {
      const x = spur[i][0];
      const y = spur[i][1];
      C.ellipse(ctx, x + 1, y + 2, 11, 4, "rgba(38, 30, 20, 0.13)");
      C.panel(ctx, x - 10, y - 2, 20, 6, "#c9b99f", 3);
      C.rect(ctx, x - 7, y - 2, 8, 1, "rgba(255, 246, 222, 0.3)");
    }
  }

  function flowerDaisy(ctx, x, y, r, petal, center, petals) {
    const n = petals || 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      C.circle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.64, petal);
    }
    C.circle(ctx, x, y, r * 0.54, center);
  }

  function drawFlowerBed(ctx, p, st, t) {
    const season = st.snapshot.seasonKey;
    C.ellipse(ctx, 113, 338, 79, 7, "rgba(38, 28, 19, 0.18)");
    C.rect(ctx, 38, 254, 150, 82, "#6d4c39");
    C.panel(ctx, 42, 258, 142, 74, "#76513d", 4);
    C.rect(ctx, 42, 258, 142, 3, "rgba(255, 228, 188, 0.14)");
    for (let y = 272; y < 328; y += 18) C.rect(ctx, 48, y, 132, 2, "rgba(46, 29, 20, 0.23)");

    if (season === "spring") {
      // back row: 迎春花 arching shrubs with tiny golden stars
      for (let i = 0; i < 4; i++) {
        const fx = 63 + i * 34;
        const fy = 276;
        const sway = Math.sin(t * 1.1 + i) * 0.8;
        C.ellipse(ctx, fx, fy + 4, 16, 6, "#6f9b60");
        C.ellipse(ctx, fx - 7 + sway, fy, 9, 5, "#86b374");
        C.ellipse(ctx, fx + 7 + sway, fy + 1, 9, 5, "#78a766");
        for (let j = 0; j < 6; j++) {
          const bx = fx - 10 + j * 4 + (j % 2) * 2 + sway;
          const by = fy - 4 - (j % 2) * 3;
          C.rect(ctx, bx - 1, by, 3, 3, "#f2cc4f");
          C.rect(ctx, bx, by + 1, 1, 1, "#fff0a2");
        }
      }
      // middle row: 郁金香 cups
      const tulipColors = ["#f3cb55", "#ef8fa8", "#e56d6d", "#f7d9e2", "#f0a1b8", "#f6c84d"];
      for (let c = 0; c < 6; c++) {
        const fx = 58 + c * 21;
        const fy = 299;
        const sway = Math.sin(t * 1.25 + c * 0.7) * 0.9;
        C.rect(ctx, fx + sway, fy - 10, 1, 11, "#57874f");
        C.rect(ctx, fx - 4 + sway, fy - 7, 4, 2, "#6b9b60");
        C.rect(ctx, fx + 1 + sway, fy - 5, 4, 2, "#6b9b60");
        C.poly(ctx, [[fx - 3 + sway, fy - 15], [fx + 3 + sway, fy - 15], [fx + 2 + sway, fy - 8], [fx - 2 + sway, fy - 8]], tulipColors[c]);
        C.rect(ctx, fx - 2 + sway, fy - 16, 1, 2, tulipColors[c]);
        C.rect(ctx, fx + 1 + sway, fy - 16, 1, 2, tulipColors[c]);
        C.rect(ctx, fx + sway, fy - 12, 1, 3, "rgba(255, 244, 210, 0.35)");
      }
      // front row: 二月兰 + one 芍药
      for (let c = 0; c < 6; c++) {
        const fx = 58 + c * 21;
        const fy = 322;
        const sway = Math.sin(t * 1.2 + c) * 0.8;
        C.rect(ctx, fx + sway, fy - 7, 1, 8, "#638d56");
        C.rect(ctx, fx - 3 + sway, fy - 6, 3, 1, "#719e63");
        if (c === 4) {
          flowerDaisy(ctx, fx + sway, fy - 12, 4.4, "#f0b7c6", "#ffe5a0", 8);
        } else if (c === 5) {
          flowerDaisy(ctx, fx + sway, fy - 12, 4.2, "#f7e8ef", "#e5a0b4", 8);
        } else {
          C.circle(ctx, fx - 2 + sway, fy - 10, 2.2, "#9a80c4");
          C.circle(ctx, fx + 2 + sway, fy - 10, 2.2, "#a98fce");
          C.circle(ctx, fx + sway, fy - 13, 2.2, "#8f73bb");
          C.circle(ctx, fx + sway, fy - 10, 1.1, "#f4e2a0");
        }
      }
    } else if (season === "summer") {
      // back row: 向日葵 + rose bushes
      for (let i = 0; i < 2; i++) {
        const fx = i === 0 ? 65 : 170;
        const fy = 282;
        const sway = Math.sin(t * 1.1 + i * 2) * 1.1;
        C.rect(ctx, fx + sway, 256, 2, 27, "#56864b");
        C.poly(ctx, [[fx + sway, 267], [fx - 11 + sway, 261], [fx - 4 + sway, 270]], "#6d9b5e");
        C.poly(ctx, [[fx + sway, 273], [fx + 11 + sway, 267], [fx + 4 + sway, 277]], "#5e8d55");
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          C.circle(ctx, fx + sway + Math.cos(a) * 6, 250 + Math.sin(a) * 6, 3.3, "#f3c64d");
        }
        C.circle(ctx, fx + sway, 250, 5.2, "#8a593b");
        C.circle(ctx, fx + sway - 1, 249, 2, "#b57a4d");
      }
      for (let i = 0; i < 2; i++) {
        const fx = i === 0 ? 113 : 144;
        const sway = Math.sin(t * 1.1 + i + 1) * 0.5;
        C.ellipse(ctx, fx, 285, 14, 8, "#4f814a");
        C.circle(ctx, fx - 6 + sway, 281, 6, "#609456");
        C.circle(ctx, fx + 6 + sway, 282, 6, "#689c5c");
        C.circle(ctx, fx - 7 + sway, 279, 2.7, "#ea8aa3");
        C.circle(ctx, fx + 4 + sway, 278, 2.8, "#f4d0da");
        C.circle(ctx, fx + 9 + sway, 283, 2.4, "#d85d72");
        C.circle(ctx, fx - 3 + sway, 285, 2.2, "#f6e2b5");
      }
      // middle row: 百日草 / 波斯菊 mixed daisies
      const zinniaColors = ["#e88ab0", "#f3c85c", "#f7efe0", "#c79bd8", "#ee916e", "#f2a1c2"];
      for (let c = 0; c < 6; c++) {
        const fx = 58 + c * 21;
        const fy = 307;
        const sway = Math.sin(t * 1.3 + c * 0.8) * 0.9;
        C.rect(ctx, fx + sway, fy - 8, 1, 9, "#59884f");
        C.rect(ctx, fx - 3 + sway, fy - 6, 3, 1, "#6a9860");
        flowerDaisy(ctx, fx + sway, fy - 11, 3.7, zinniaColors[c], c % 2 ? "#a8693f" : "#f3d46a", 6);
      }
      // front row: 牵牛花 on small stakes + low 太阳花
      for (let c = 0; c < 6; c++) {
        const fx = 58 + c * 21;
        const fy = 323;
        const sway = Math.sin(t * 1.2 + c * 1.1) * 0.7;
        if (c % 2 === 0) {
          C.rect(ctx, fx + sway, fy - 16, 1, 17, "#6e9270");
          C.rect(ctx, fx - 4 + sway, fy - 10, 4, 2, "#648d5c");
          C.poly(ctx, [[fx - 3 + sway, fy - 12], [fx + 3 + sway, fy - 12], [fx + 5 + sway, fy - 17], [fx - 5 + sway, fy - 17]], c % 4 === 0 ? "#8d79c0" : "#d87ea3");
          C.circle(ctx, fx + sway, fy - 14, 1.4, "#f7e9b1");
        } else {
          C.circle(ctx, fx - 4 + sway, fy - 2, 2.2, "#e980a7");
          C.circle(ctx, fx + 4 + sway, fy - 2, 2.2, "#f4c54d");
          C.circle(ctx, fx + sway, fy - 5, 2.5, "#f7a2bb");
          C.circle(ctx, fx + sway, fy - 3, 1.2, "#f9e6a0");
          C.rect(ctx, fx + sway, fy, 1, 3, "#5f8b54");
        }
      }
    } else if (season === "autumn") {
      // back row: 菊花 — yellow, white, orange and violet
      const mumColors = ["#f2c74d", "#f8f0df", "#e99a48", "#b58ac0"];
      for (let i = 0; i < 4; i++) {
        const fx = 63 + i * 34;
        const fy = 280;
        const sway = Math.sin(t * 1.1 + i) * 0.6;
        C.ellipse(ctx, fx, fy + 5, 15, 6, "#5d8453");
        C.circle(ctx, fx - 6 + sway, fy + 1, 7, "#6a915b");
        C.circle(ctx, fx + 6 + sway, fy + 1, 7, "#618957");
        flowerDaisy(ctx, fx + sway, fy - 5, 4.5, mumColors[i], "#e8b64a", 10);
        C.circle(ctx, fx + sway, fy - 5, 2.5, i === 2 ? "#f3d17d" : "#7e5738");
      }
      // middle row: 大丽花 — big layered blooms
      const dahliaColors = ["#e88b9c", "#d86565", "#e9a857"];
      for (let i = 0; i < 3; i++) {
        const fx = 77 + i * 43;
        const fy = 301;
        const sway = Math.sin(t * 1.2 + i) * 0.8;
        C.rect(ctx, fx + sway, fy - 8, 1, 10, "#5e8651");
        C.rect(ctx, fx - 4 + sway, fy - 6, 4, 2, "#6d935a");
        flowerDaisy(ctx, fx + sway, fy - 12, 5.2, dahliaColors[i], "#f5d58a", 8);
        flowerDaisy(ctx, fx + sway, fy - 12, 3.0, dahliaColors[i], "#b45d56", 6);
      }
      // front row: 一串红 spikes and 鸡冠花 crests
      for (let c = 0; c < 6; c++) {
        const fx = 58 + c * 21;
        const fy = 325;
        const sway = Math.sin(t * 1.15 + c) * 0.8;
        if (c % 2 === 0) {
          C.rect(ctx, fx + sway, fy - 14, 1, 15, "#5f8852");
          C.rect(ctx, fx - 4 + sway, fy - 6, 4, 1, "#6f945c");
          for (let j = 0; j < 5; j++) {
            C.rect(ctx, fx - 2 + sway - (j % 2), fy - 19 + j * 3, 4, 3, "#c9423e");
            C.rect(ctx, fx + sway + (j % 2), fy - 19 + j * 3, 2, 2, "#e16050");
          }
          C.rect(ctx, fx - 1 + sway, fy - 21, 2, 2, "#f08a6c");
        } else {
          C.rect(ctx, fx + sway, fy - 9, 2, 10, "#668b56");
          C.panel(ctx, fx - 5 + sway, fy - 19, 11, 10, "#c33f3d", 4);
          C.poly(ctx, [[fx - 5 + sway, fy - 18], [fx - 2 + sway, fy - 22], [fx + 1 + sway, fy - 20], [fx + 4 + sway, fy - 22], [fx + 7 + sway, fy - 17], [fx + 4 + sway, fy - 10], [fx - 3 + sway, fy - 10]], "#d64947");
          for (let k = 0; k < 5; k++) C.rect(ctx, fx - 3 + k * 2 + sway, fy - 16 + (k % 2), 1, 4, "rgba(255, 153, 131, 0.4)");
        }
      }
    } else {
      // winter: snow blanket, 腊梅 branches and 南天竹 red berries
      C.panel(ctx, 42, 258, 142, 74, "#e4eff4", 4);
      C.rect(ctx, 42, 258, 142, 3, "#f5fbfe");
      for (let i = 0; i < 6; i++) C.ellipse(ctx, 52 + i * 25, 310 + (i % 2) * 10, 12, 4, "#f8fdff");

      // 腊梅 — bare fragrant branches with golden blossoms
      const golden = "#806a4d";
      const winterBranches = [[64, 327, 53, 300], [64, 327, 74, 295], [64, 327, 83, 307], [56, 310, 47, 286], [73, 306, 87, 280], [71, 300, 63, 272], [81, 289, 95, 271], [58, 297, 51, 278]];
      for (let i = 0; i < winterBranches.length; i++) C.line(ctx, winterBranches[i][0], winterBranches[i][1], winterBranches[i][2], winterBranches[i][3], golden, 2);
      const wintersweet = [[50, 288], [56, 280], [63, 274], [70, 278], [76, 285], [85, 281], [92, 273], [60, 301], [74, 302], [88, 293], [48, 297]];
      for (let i = 0; i < wintersweet.length; i++) {
        const bx = wintersweet[i][0];
        const by = wintersweet[i][1];
        C.circle(ctx, bx - 1, by, 1.8, "#f1cb4e");
        C.circle(ctx, bx + 1, by, 1.8, "#f1cb4e");
        C.circle(ctx, bx, by - 1, 1.8, "#f6d969");
        C.circle(ctx, bx, by, 1.2, "#9a5d3b");
      }
      // 南天竹 — green-red leaves and bright red berry clusters
      for (let i = 0; i < 3; i++) {
        const fx = 143 + i * 13;
        C.line(ctx, fx, 329, fx + 1, 296, "#6b6a50", 1);
        for (let k = 0; k < 4; k++) {
          const ly = 311 - k * 6;
          C.rect(ctx, fx - 4, ly, 4, 2, k % 2 ? "#5d7d62" : "#7c8867");
          C.rect(ctx, fx + 2, ly - 2, 4, 2, k % 2 ? "#6d8b6e" : "#8f8e6b");
        }
        C.circle(ctx, fx + 1, 294, 2.1, "#b9413d");
        C.circle(ctx, fx + 5, 298, 2.1, "#cf4d44");
        C.circle(ctx, fx - 2, 302, 2.1, "#c6443e");
        C.circle(ctx, fx + 2, 305, 2.1, "#b9413d");
        C.circle(ctx, fx + 6, 302, 1.7, "#e16a54");
        C.ellipse(ctx, fx + 1, 294, 4, 1.5, "#f7fcff");
      }
      // little snow mounds and a few evergreen tips
      for (let i = 0; i < 4; i++) {
        C.ellipse(ctx, 92 + i * 22, 328, 10, 3, "#f8fdff");
      }
      C.rect(ctx, 150, 318, 2, 8, "#5c7e5e");
      C.rect(ctx, 146, 315, 6, 3, "#648869");
      C.ellipse(ctx, 150, 313, 7, 2, "#f6fcff");
    }

    // little heart plant marker (kept on the left, clear of the gate)
    C.rect(ctx, 56, 322, 3, 15, "#79563f");
    C.rect(ctx, 50, 315, 15, 10, "#dfc79f");
    C.rect(ctx, 55, 318, 2, 2, p.accent);
    C.rect(ctx, 58, 318, 2, 2, p.accent);
    C.rect(ctx, 56, 320, 3, 2, p.accent);
    C.rect(ctx, 57, 322, 1, 1, p.accent);
  }

  /* ------------------------------------------------------------------ *
   * crops the player chose for the field (one crop fills the whole field)
   * ------------------------------------------------------------------ */

  function drawCropAt(ctx, id, x, y, sway, r, c) {
    if (id === "bocai" || id === "baicai") {
      const dark = c % 2 === 0;
      C.ellipse(ctx, x - 2 + sway, y - 4, 5, 3, dark ? "#4f8050" : "#78a865");
      C.ellipse(ctx, x + 3 + sway, y - 4, 5, 3, dark ? "#5b8c56" : "#86b370");
      C.ellipse(ctx, x + sway, y - 7, 4, 3, dark ? "#6a9a5e" : "#98c27a");
      C.rect(ctx, x + sway, y - 6, 1, 6, dark ? "#3f6b42" : "#628e55");
    } else if (id === "xiaocong") {
      C.rect(ctx, x - 3 + sway, y - 13, 1, 13, "#5c8d4e");
      C.rect(ctx, x + sway, y - 16, 1, 16, "#6da05b");
      C.rect(ctx, x + 3 + sway, y - 12, 1, 12, "#4f7d46");
      C.rect(ctx, x - 2 + sway, y - 6, 1, 6, "#e0e3ba");
      C.rect(ctx, x + 1 + sway, y - 4, 1, 4, "#d8dfad");
    } else if (id === "jiucai") {
      for (let k = 0; k < 4; k++) C.rect(ctx, x - 4 + k * 3 + sway, y - 14 - (k % 2) * 3, 1, 15 + (k % 2) * 3, k % 2 ? "#4f8148" : "#5f9455");
      C.rect(ctx, x - 3 + sway, y - 3, 7, 3, "#e4e5bb");
    } else if (id === "wandou") {
      C.rect(ctx, x - 1 + sway, y - 10, 1, 11, "#6b9b5c");
      C.ellipse(ctx, x - 4 + sway, y - 8, 3, 1.5, "#78a967");
      C.ellipse(ctx, x + 3 + sway, y - 6, 3, 1.5, "#6b9b58");
      C.ellipse(ctx, x + 5 + sway, y - 11, 2.5, 1.2, "#7dae6d");
      C.circle(ctx, x - 4 + sway, y - 11, 2, c % 3 === 0 ? "#ae8bc5" : "#f5e9ef");
      C.circle(ctx, x + 4 + sway, y - 8, 1.8, c % 2 ? "#f5e9ef" : "#d6b5dd");
      C.rect(ctx, x + sway, y - 4, 1, 4, "#5e8a51");
    } else if (id === "chunluobo") {
      C.rect(ctx, x - 3 + sway, y - 12, 1, 8, "#5f8e54");
      C.rect(ctx, x + sway, y - 14, 1, 10, "#6d9b5f");
      C.rect(ctx, x + 3 + sway, y - 11, 1, 8, "#58864f");
      C.ellipse(ctx, x - 4 + sway, y - 16, 3, 4, "#76a364");
      C.ellipse(ctx, x + 4 + sway, y - 15, 3, 4, "#7daa6a");
      C.ellipse(ctx, x + sway, y - 2, 4, 5, c % 2 ? "#e2d7c2" : "#cf635b");
      C.ellipse(ctx, x + sway, y - 3, 2, 2.5, c % 2 ? "#f2ead8" : "#e07b70");
    } else if (id === "shengcai") {
      C.circle(ctx, x - 4 + sway, y - 4, 4, "#98bd78");
      C.circle(ctx, x + 4 + sway, y - 4, 4, "#8eb571");
      C.circle(ctx, x + sway, y - 7, 4.3, "#bed58f");
      C.circle(ctx, x + sway, y - 5, 2.2, "#dce7aa");
      C.rect(ctx, x + sway, y - 2, 1, 4, "#7da365");
    } else if (id === "yumi") {
      C.rect(ctx, x + sway, y - 27, 2, 28, "#528247");
      C.poly(ctx, [[x + 1 + sway, y - 20], [x - 10 + sway, y - 26], [x - 2 + sway, y - 18]], "#659552");
      C.poly(ctx, [[x + 1 + sway, y - 15], [x + 11 + sway, y - 21], [x + 3 + sway, y - 13]], "#5d8e4d");
      C.rect(ctx, x + 2 + sway, y - 30, 1, 5, "#d8bd6a");
      C.rect(ctx, x - 1 + sway, y - 28, 1, 3, "#d8bd6a");
      C.rect(ctx, x + 6 + sway, y - 19, 1, 4, "#c9ad5f");
      C.ellipse(ctx, x + 5 + sway, y - 14, 2.7, 5, "#e7be55");
      C.rect(ctx, x + 4 + sway, y - 17, 1, 7, "#f3da87");
    } else if (id === "xihongshi") {
      C.rect(ctx, x + 6 + sway, y - 21, 1, 22, "#a17b57");
      C.rect(ctx, x + sway, y - 15, 1, 16, "#588646");
      C.ellipse(ctx, x - 4 + sway, y - 12, 4, 2, "#639452");
      C.ellipse(ctx, x + 3 + sway, y - 8, 4, 2, "#5a8a4b");
      C.circle(ctx, x - 4 + sway, y - 9, 2.7, "#d75b4d");
      C.circle(ctx, x + 3 + sway, y - 5, 2.6, "#e36b50");
      C.rect(ctx, x - 4 + sway, y - 12, 1, 2, "#5d8247");
      C.rect(ctx, x + 2 + sway, y - 8, 1, 2, "#5d8247");
      C.circle(ctx, x + 4 + sway, y - 12, 1.8, "#f1ca57");
    } else if (id === "huanggua") {
      C.rect(ctx, x + 5 + sway, y - 18, 1, 20, "#9b7c58");
      C.rect(ctx, x - 1 + sway, y - 13, 1, 15, "#4e8449");
      C.ellipse(ctx, x - 3 + sway, y - 9, 3.5, 2, "#609654");
      C.ellipse(ctx, x + 3 + sway, y - 6, 3.5, 2, "#5a8d4e");
      C.ellipse(ctx, x + 5 + sway, y - 12, 2.7, 1.1, "#6b9d5c");
      C.ellipse(ctx, x - 2 + sway, y - 3, 2, 4.3, "#75a856");
      C.ellipse(ctx, x + 2 + sway, y - 4, 1.7, 3.7, "#8ab665");
      C.circle(ctx, x + 4 + sway, y - 10, 2, "#f2ca54");
      C.circle(ctx, x - 3 + sway, y - 6, 1.7, "#f5d86d");
    } else if (id === "doujiao") {
      C.rect(ctx, x + 5 + sway, y - 18, 1, 20, "#9b7c58");
      C.rect(ctx, x - 1 + sway, y - 13, 1, 15, "#4e8449");
      C.ellipse(ctx, x - 3 + sway, y - 11, 3.5, 2, "#609654");
      C.ellipse(ctx, x + 3 + sway, y - 8, 3.5, 2, "#5a8d4e");
      C.ellipse(ctx, x + 5 + sway, y - 13, 2.7, 1.1, "#6b9d5c");
      C.rect(ctx, x - 3 + sway, y - 9, 1, 10, "#7fa857");
      C.rect(ctx, x + 1 + sway, y - 7, 1, 11, "#93b765");
      C.rect(ctx, x + 4 + sway, y - 8, 1, 9, "#72a153");
      C.rect(ctx, x - 4 + sway, y - 4, 1, 5, "#87ad5e");
      C.circle(ctx, x - 3 + sway, y - 11, 1.8, "#b18bc9");
      C.circle(ctx, x + 4 + sway, y - 9, 1.6, "#e8d9ef");
    } else if (id === "qiezi") {
      C.rect(ctx, x + sway, y - 14, 1, 15, "#5e8a4b");
      C.ellipse(ctx, x - 3 + sway, y - 9, 3.6, 1.7, "#6f9b57");
      C.ellipse(ctx, x + 2 + sway, y - 5, 3.3, 5.2, "#6f4c8e");
      C.ellipse(ctx, x + 2 + sway, y - 5, 1.8, 4.1, "#9270b0");
      C.rect(ctx, x + sway, y - 10, 4, 2, "#4f7844");
    } else if (id === "lajiao") {
      C.rect(ctx, x + sway, y - 14, 1, 15, "#5e8a4b");
      C.ellipse(ctx, x - 3 + sway, y - 9, 3.6, 1.7, "#6f9b57");
      C.ellipse(ctx, x + 2 + sway, y - 5, 2.8, 3.9, c % 3 === 0 ? "#d94f44" : "#7fa04b");
      C.rect(ctx, x + sway, y - 9, 3, 2, "#4f7844");
      C.rect(ctx, x + 2 + sway, y - 8, 1, 1, "#f1d878");
    } else if (id === "nangua") {
      C.ellipse(ctx, x - 4 + sway, y - 5, 7, 3, "#4d8048");
      C.ellipse(ctx, x + 5 + sway, y - 5, 6, 3, "#5e9257");
      C.circle(ctx, x + sway, y - 8, 3.2, "#f2c94d");
      C.circle(ctx, x + sway, y - 8, 1.2, "#d38a43");
      if (c % 3 === 0) {
        C.ellipse(ctx, x - 4 + sway, y - 1, 6, 4.5, "#da8a3e");
        C.ellipse(ctx, x - 4 + sway, y - 1, 4.4, 3.6, "#eda44f");
        C.rect(ctx, x - 5 + sway, y - 6, 2, 2, "#61864b");
        C.rect(ctx, x - 4 + sway, y - 3, 1, 6, "#b66b31");
      }
    } else if (id === "dabaicai") {
      C.ellipse(ctx, x + sway, y - 5, 7, 6, "#7ca36b");
      C.ellipse(ctx, x + sway, y - 6, 5.6, 5, "#a8bf8a");
      C.ellipse(ctx, x + sway, y - 6, 3.4, 4.2, "#dfe3b1");
      C.rect(ctx, x - 3 + sway, y - 3, 1, 5, "#5e8856");
      C.rect(ctx, x + 3 + sway, y - 3, 1, 5, "#5e8856");
    } else if (id === "luobo") {
      C.rect(ctx, x - 3 + sway, y - 13, 1, 9, "#608b52");
      C.rect(ctx, x + sway, y - 16, 1, 11, "#709c5f");
      C.rect(ctx, x + 3 + sway, y - 12, 1, 8, "#59854e");
      C.ellipse(ctx, x - 4 + sway, y - 16, 3.5, 4, "#7da66a");
      C.ellipse(ctx, x + sway, y - 18, 3, 4, "#84ad72");
      C.ellipse(ctx, x + sway, y - 3, 5, 6, c % 3 === 0 ? "#9db48a" : "#e8e2cf");
      C.ellipse(ctx, x + sway, y - 4, 2.5, 3.5, c % 3 === 0 ? "#b8c8a3" : "#f7f1df");
    } else if (id === "huluobo") {
      C.rect(ctx, x - 4 + sway, y - 11, 1, 7, "#658e55");
      C.rect(ctx, x + sway, y - 14, 1, 9, "#76a064");
      C.rect(ctx, x + 4 + sway, y - 11, 1, 7, "#5a844d");
      C.rect(ctx, x - 2 + sway, y - 13, 1, 5, "#83aa70");
      C.rect(ctx, x + 2 + sway, y - 15, 1, 6, "#83aa70");
      C.poly(ctx, [[x - 3 + sway, y - 3], [x + 3 + sway, y - 3], [x + sway, y + 5]], "#dc873c");
      C.rect(ctx, x - 1 + sway, y - 1, 1, 4, "#f3a451");
    } else if (id === "dongxiaomai") {
      C.ellipse(ctx, x, y + 2, 9, 3, "#eaf3f7");
      C.ellipse(ctx, x + sway, y - 1, 7.5, 2.5, "#f5fbfe");
      C.rect(ctx, x - 4 + sway, y - 6, 1, 7, "#64936a");
      C.rect(ctx, x - 1 + sway, y - 9, 1, 10, "#7ba77b");
      C.rect(ctx, x + 2 + sway, y - 7, 1, 8, "#66966b");
      C.rect(ctx, x + 4 + sway, y - 4, 1, 5, "#5e8e66");
      C.ellipse(ctx, x + sway, y + 1, 5, 1.5, "#f7fcff");
    } else if (id === "dasuan") {
      C.ellipse(ctx, x, y + 2, 9, 3, "#eaf3f7");
      C.ellipse(ctx, x + sway, y - 1, 7.5, 2.5, "#f5fbfe");
      C.rect(ctx, x - 2 + sway, y - 8, 2, 9, "#5b8a60");
      C.rect(ctx, x + 2 + sway, y - 10, 2, 10, "#70a071");
      C.rect(ctx, x - 4 + sway, y - 5, 2, 6, "#56835a");
      C.rect(ctx, x + sway, y - 4, 1, 4, "#d0dabd");
    }
  }

  function drawChosenCrop(ctx, cropId, season, t, rows) {
    for (let r = 0; r < rows.length; r++) {
      const y = rows[r];
      for (let c = 0; c < 13; c++) {
        const x = 360 + c * 19 + (r % 2) * 2;
        if (r < 2 && x > 552) continue;
        const sway = Math.sin(t * 1.1 + c * 0.6 + r) * 0.8;
        drawCropAt(ctx, cropId, x, y, sway, r, c);
      }
    }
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

    const cropId = st.data && st.data.crop && st.data.crop[season];
    const rows = [232, 252, 272, 292, 312];
    if (cropId) {
      drawChosenCrop(ctx, cropId, season, t, rows);
    } else {
    for (let r = 0; r < rows.length; r++) {
      const y = rows[r];
      for (let c = 0; c < 13; c++) {
        const x = 360 + c * 19 + (r % 2) * 2;
        // Leave the scarecrow's corner open in the two back rows.
        if (r < 2 && x > 552) continue;
        const sway = Math.sin(t * 1.1 + c * 0.6 + r) * 0.8;

        if (season === "spring") {
          if (r === 0) {
            // 菠菜 / 小白菜: small leafy rosettes
            const dark = c % 2 === 0;
            C.ellipse(ctx, x - 2 + sway, y - 4, 5, 3, dark ? "#4f8050" : "#78a865");
            C.ellipse(ctx, x + 3 + sway, y - 4, 5, 3, dark ? "#5b8c56" : "#86b370");
            C.ellipse(ctx, x + sway, y - 7, 4, 3, dark ? "#6a9a5e" : "#98c27a");
            C.rect(ctx, x + sway, y - 6, 1, 6, dark ? "#3f6b42" : "#628e55");
          } else if (r === 1) {
            // 小葱 / 韭菜: thin upright blades
            C.rect(ctx, x - 3 + sway, y - 13, 1, 13, "#5c8d4e");
            C.rect(ctx, x + sway, y - 16, 1, 16, "#6da05b");
            C.rect(ctx, x + 3 + sway, y - 12, 1, 12, "#4f7d46");
            C.rect(ctx, x - 2 + sway, y - 6, 1, 6, "#e0e3ba");
            C.rect(ctx, x + 1 + sway, y - 4, 1, 4, "#d8dfad");
          } else if (r === 2) {
            // 豌豆: low vines with white and lilac flowers
            C.rect(ctx, x - 1 + sway, y - 10, 1, 11, "#6b9b5c");
            C.ellipse(ctx, x - 4 + sway, y - 8, 3, 1.5, "#78a967");
            C.ellipse(ctx, x + 3 + sway, y - 6, 3, 1.5, "#6b9b58");
            C.ellipse(ctx, x + 5 + sway, y - 11, 2.5, 1.2, "#7dae6d");
            C.circle(ctx, x - 4 + sway, y - 11, 2, c % 3 === 0 ? "#ae8bc5" : "#f5e9ef");
            C.circle(ctx, x + 4 + sway, y - 8, 1.8, c % 2 ? "#f5e9ef" : "#d6b5dd");
            C.rect(ctx, x + sway, y - 4, 1, 4, "#5e8a51");
          } else if (r === 3) {
            // 春萝卜: leafy tops with red or white shoulders in the soil
            C.rect(ctx, x - 3 + sway, y - 12, 1, 8, "#5f8e54");
            C.rect(ctx, x + sway, y - 14, 1, 10, "#6d9b5f");
            C.rect(ctx, x + 3 + sway, y - 11, 1, 8, "#58864f");
            C.ellipse(ctx, x - 4 + sway, y - 16, 3, 4, "#76a364");
            C.ellipse(ctx, x + 4 + sway, y - 15, 3, 4, "#7daa6a");
            C.ellipse(ctx, x + sway, y - 2, 4, 5, c % 2 ? "#e2d7c2" : "#cf635b");
            C.ellipse(ctx, x + sway, y - 3, 2, 2.5, c % 2 ? "#f2ead8" : "#e07b70");
          } else {
            // 生菜: soft pale-green rosettes
            C.circle(ctx, x - 4 + sway, y - 4, 4, "#98bd78");
            C.circle(ctx, x + 4 + sway, y - 4, 4, "#8eb571");
            C.circle(ctx, x + sway, y - 7, 4.3, "#bed58f");
            C.circle(ctx, x + sway, y - 5, 2.2, "#dce7aa");
            C.rect(ctx, x + sway, y - 2, 1, 4, "#7da365");
          }
        } else if (season === "summer") {
          if (r === 0) {
            // 玉米: tall stalks, tassels and a golden ear
            C.rect(ctx, x + sway, y - 27, 2, 28, "#528247");
            C.poly(ctx, [[x + 1 + sway, y - 20], [x - 10 + sway, y - 26], [x - 2 + sway, y - 18]], "#659552");
            C.poly(ctx, [[x + 1 + sway, y - 15], [x + 11 + sway, y - 21], [x + 3 + sway, y - 13]], "#5d8e4d");
            C.rect(ctx, x + 2 + sway, y - 30, 1, 5, "#d8bd6a");
            C.rect(ctx, x - 1 + sway, y - 28, 1, 3, "#d8bd6a");
            C.rect(ctx, x + 6 + sway, y - 19, 1, 4, "#c9ad5f");
            C.ellipse(ctx, x + 5 + sway, y - 14, 2.7, 5, "#e7be55");
            C.rect(ctx, x + 4 + sway, y - 17, 1, 7, "#f3da87");
          } else if (r === 1) {
            // 西红柿: staked vines with red fruit and yellow blossoms
            C.rect(ctx, x + 6 + sway, y - 21, 1, 22, "#a17b57");
            C.rect(ctx, x + sway, y - 15, 1, 16, "#588646");
            C.ellipse(ctx, x - 4 + sway, y - 12, 4, 2, "#639452");
            C.ellipse(ctx, x + 3 + sway, y - 8, 4, 2, "#5a8a4b");
            C.circle(ctx, x - 4 + sway, y - 9, 2.7, "#d75b4d");
            C.circle(ctx, x + 3 + sway, y - 5, 2.6, "#e36b50");
            C.rect(ctx, x - 4 + sway, y - 12, 1, 2, "#5d8247");
            C.rect(ctx, x + 2 + sway, y - 8, 1, 2, "#5d8247");
            C.circle(ctx, x + 4 + sway, y - 12, 1.8, "#f1ca57");
          } else if (r === 2) {
            // 黄瓜 / 豆角: climbing vines on short stakes
            C.rect(ctx, x + 5 + sway, y - 18, 1, 20, "#9b7c58");
            C.rect(ctx, x - 1 + sway, y - 13, 1, 15, "#4e8449");
            if (c % 3 === 1) {
              // 豆角: long thin pods hanging from the vine with lilac blooms
              C.ellipse(ctx, x - 3 + sway, y - 11, 3.5, 2, "#609654");
              C.ellipse(ctx, x + 3 + sway, y - 8, 3.5, 2, "#5a8d4e");
              C.ellipse(ctx, x + 5 + sway, y - 13, 2.7, 1.1, "#6b9d5c");
              C.rect(ctx, x - 3 + sway, y - 9, 1, 10, "#7fa857");
              C.rect(ctx, x + 1 + sway, y - 7, 1, 11, "#93b765");
              C.rect(ctx, x + 4 + sway, y - 8, 1, 9, "#72a153");
              C.rect(ctx, x - 4 + sway, y - 4, 1, 5, "#87ad5e");
              C.circle(ctx, x - 3 + sway, y - 11, 1.8, "#b18bc9");
              C.circle(ctx, x + 4 + sway, y - 9, 1.6, "#e8d9ef");
            } else {
              // 黄瓜: green fruit and yellow flowers
              C.ellipse(ctx, x - 3 + sway, y - 9, 3.5, 2, "#609654");
              C.ellipse(ctx, x + 3 + sway, y - 6, 3.5, 2, "#5a8d4e");
              C.ellipse(ctx, x + 5 + sway, y - 12, 2.7, 1.1, "#6b9d5c");
              C.ellipse(ctx, x - 2 + sway, y - 3, 2, 4.3, "#75a856");
              C.ellipse(ctx, x + 2 + sway, y - 4, 1.7, 3.7, "#8ab665");
              C.circle(ctx, x + 4 + sway, y - 10, 2, "#f2ca54");
              C.circle(ctx, x - 3 + sway, y - 6, 1.7, "#f5d86d");
            }
          } else if (r === 3) {
            // 茄子 / 辣椒, alternating plants
            C.rect(ctx, x + sway, y - 14, 1, 15, "#5e8a4b");
            C.ellipse(ctx, x - 3 + sway, y - 9, 3.6, 1.7, "#6f9b57");
            if (c % 2 === 0) {
              C.ellipse(ctx, x + 2 + sway, y - 5, 3.3, 5.2, "#6f4c8e");
              C.ellipse(ctx, x + 2 + sway, y - 5, 1.8, 4.1, "#9270b0");
              C.rect(ctx, x + sway, y - 10, 4, 2, "#4f7844");
            } else {
              C.ellipse(ctx, x + 2 + sway, y - 5, 2.8, 3.9, c % 4 === 1 ? "#d94f44" : "#7fa04b");
              C.rect(ctx, x + sway, y - 9, 3, 2, "#4f7844");
              C.rect(ctx, x + 2 + sway, y - 8, 1, 1, "#f1d878");
            }
          } else {
            // 南瓜 / 西葫芦: trailing vines, big leaves and yellow blossoms
            C.ellipse(ctx, x - 4 + sway, y - 5, 7, 3, "#4d8048");
            C.ellipse(ctx, x + 5 + sway, y - 5, 6, 3, "#5e9257");
            C.circle(ctx, x + sway, y - 8, 3.2, "#f2c94d");
            C.circle(ctx, x + sway, y - 8, 1.2, "#d38a43");
            if (c % 3 === 0) {
              C.ellipse(ctx, x - 4 + sway, y - 1, 6, 4.5, "#da8a3e");
              C.ellipse(ctx, x - 4 + sway, y - 1, 4.4, 3.6, "#eda44f");
              C.rect(ctx, x - 5 + sway, y - 6, 2, 2, "#61864b");
              C.rect(ctx, x - 4 + sway, y - 3, 1, 6, "#b66b31");
            }
          }
        } else if (season === "autumn") {
          if (r === 0) {
            // 玉米成熟: golden leaves and cobs
            C.rect(ctx, x + sway, y - 25, 2, 26, "#8d844b");
            C.poly(ctx, [[x + 1 + sway, y - 19], [x - 10 + sway, y - 25], [x - 2 + sway, y - 17]], "#c29d52");
            C.poly(ctx, [[x + 1 + sway, y - 14], [x + 11 + sway, y - 20], [x + 3 + sway, y - 12]], "#b38d4a");
            C.rect(ctx, x + 2 + sway, y - 28, 1, 5, "#d9b86a");
            C.ellipse(ctx, x + 6 + sway, y - 13, 3.1, 5.8, "#e6b94f");
            C.rect(ctx, x + 5 + sway, y - 17, 1, 8, "#f5d57d");
            C.rect(ctx, x + 7 + sway, y - 15, 1, 3, "#d39c3e");
          } else if (r === 1) {
            // 大白菜: layered pale-green heads
            C.ellipse(ctx, x + sway, y - 5, 7, 6, "#7ca36b");
            C.ellipse(ctx, x + sway, y - 6, 5.6, 5, "#a8bf8a");
            C.ellipse(ctx, x + sway, y - 6, 3.4, 4.2, "#dfe3b1");
            C.rect(ctx, x - 3 + sway, y - 3, 1, 5, "#5e8856");
            C.rect(ctx, x + 3 + sway, y - 3, 1, 5, "#5e8856");
          } else if (r === 2) {
            // 白萝卜 / 青萝卜: leafy tops and plump shoulders
            C.rect(ctx, x - 3 + sway, y - 13, 1, 9, "#608b52");
            C.rect(ctx, x + sway, y - 16, 1, 11, "#709c5f");
            C.rect(ctx, x + 3 + sway, y - 12, 1, 8, "#59854e");
            C.ellipse(ctx, x - 4 + sway, y - 16, 3.5, 4, "#7da66a");
            C.ellipse(ctx, x + sway, y - 18, 3, 4, "#84ad72");
            C.ellipse(ctx, x + sway, y - 3, 5, 6, c % 3 === 0 ? "#9db48a" : "#e8e2cf");
            C.ellipse(ctx, x + sway, y - 4, 2.5, 3.5, c % 3 === 0 ? "#b8c8a3" : "#f7f1df");
          } else if (r === 3) {
            // 胡萝卜: orange shoulders under feathery green tops
            C.rect(ctx, x - 4 + sway, y - 11, 1, 7, "#658e55");
            C.rect(ctx, x + sway, y - 14, 1, 9, "#76a064");
            C.rect(ctx, x + 4 + sway, y - 11, 1, 7, "#5a844d");
            C.rect(ctx, x - 2 + sway, y - 13, 1, 5, "#83aa70");
            C.rect(ctx, x + 2 + sway, y - 15, 1, 6, "#83aa70");
            C.poly(ctx, [[x - 3 + sway, y - 3], [x + 3 + sway, y - 3], [x + sway, y + 5]], "#dc873c");
            C.rect(ctx, x - 1 + sway, y - 1, 1, 4, "#f3a451");
          } else {
            // 南瓜 / 红薯: pumpkins and trailing sweet-potato leaves
            C.ellipse(ctx, x - 4 + sway, y - 5, 7, 3, "#668d54");
            C.ellipse(ctx, x + 5 + sway, y - 4, 6, 3, "#5a824b");
            if (c % 3 === 0) {
              C.ellipse(ctx, x - 3 + sway, y - 1, 8, 5.2, "#c9772f");
              C.ellipse(ctx, x - 3 + sway, y - 1, 6, 4.1, "#e2913d");
              C.rect(ctx, x - 4 + sway, y - 7, 2, 3, "#5c824b");
              C.rect(ctx, x - 4 + sway, y - 3, 1, 7, "#a95e2c");
            } else {
              C.circle(ctx, x + sway, y - 7, 2.4, "#e6ad4b");
              C.circle(ctx, x + sway, y - 7, 1, "#c98b43");
              C.ellipse(ctx, x - 3 + sway, y - 1, 4, 2.2, "#a95e36");
              C.rect(ctx, x - 2 + sway, y - 1, 3, 1, "#cf7c46");
            }
          }
        } else {
          // winter: 冬小麦 in the upper rows, 越冬大蒜 in the lower rows
          const garlic = r >= 3;
          C.ellipse(ctx, x, y + 2, 9, 3, "#eaf3f7");
          C.ellipse(ctx, x + sway, y - 1, 7.5, 2.5, "#f5fbfe");
          if (garlic) {
            C.rect(ctx, x - 2 + sway, y - 8, 2, 9, "#5b8a60");
            C.rect(ctx, x + 2 + sway, y - 10, 2, 10, "#70a071");
            C.rect(ctx, x - 4 + sway, y - 5, 2, 6, "#56835a");
            C.rect(ctx, x + sway, y - 4, 1, 4, "#d0dabd");
          } else {
            C.rect(ctx, x - 4 + sway, y - 6, 1, 7, "#64936a");
            C.rect(ctx, x - 1 + sway, y - 9, 1, 10, "#7ba77b");
            C.rect(ctx, x + 2 + sway, y - 7, 1, 8, "#66966b");
            C.rect(ctx, x + 4 + sway, y - 4, 1, 5, "#5e8e66");
            C.ellipse(ctx, x + sway, y + 1, 5, 1.5, "#f7fcff");
          }
        }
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
    if (season === "winter") {
      C.ellipse(ctx, 574, 220, 9, 2.3, "#f4fbfe");
      C.ellipse(ctx, 566, 235, 7, 1.6, "#f4fbfe");
    }

    // little leaf sign
    C.rect(ctx, 349, 191, 3, 17, "#7a5941");
    C.rect(ctx, 354, 188, 50, 17, "#e4cba1");
    C.rect(ctx, 356, 190, 46, 2, "rgba(255, 248, 220, 0.45)");
    const signColor = season === "spring" ? "#75a360" : season === "summer" ? "#e9b84d" : season === "autumn" ? "#d58a45" : "#9bb9c5";
    C.rect(ctx, 361, 196, 2, 5, signColor);
    C.rect(ctx, 359, 198, 6, 2, signColor);
    C.rect(ctx, 367, 193, 3, 3, season === "winter" ? "#b3d7e3" : "#e9b64f");
    C.rect(ctx, 374, 195, 3, 2, season === "autumn" ? "#b65b3e" : "#c97b5a");
    C.rect(ctx, 381, 193, 3, 3, season === "summer" ? "#e58c69" : "#7c9d62");
    C.rect(ctx, 388, 195, 3, 2, "#e0bd6a");
  }

  function drawBench(ctx, p, st, t) {
    ctx.save();
    ctx.translate(GATE_SHIFT, 0);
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
    ctx.restore();
  }

  function drawMailbox(ctx, p, st, t) {
    C.rect(ctx, 200, 218, 3, 24, "#76523c");
    C.panel(ctx, 188, 207, 26, 13, "#a77859", 4);
    C.rect(ctx, 188, 214, 26, 6, "#865b42");
    C.rect(ctx, 212, 206, 2, 15, "#c34e46");
    C.rect(ctx, 212, 206, 9, 5, "#d9655b");
    C.rect(ctx, 197, 211, 3, 2, p.accentSoft);
  }

  function drawWell(ctx, p, st, t) {
    const cx = 314;
    const baseY = 236;
    C.ellipse(ctx, cx, baseY + 3, 23, 6, "rgba(38, 28, 19, 0.2)");

    // old stone well
    C.rect(ctx, cx - 17, baseY - 21, 34, 22, "#8f8d83");
    C.ellipse(ctx, cx, baseY + 1, 17, 6, "#9e9b90");
    C.rect(ctx, cx - 15, baseY - 17, 3, 15, "rgba(255, 247, 220, 0.16)");
    for (let i = 0; i < 3; i++) {
      C.rect(ctx, cx - 16 + i * 11, baseY - 18 + (i % 2) * 4, 9, 1, "rgba(70, 61, 50, 0.3)");
      C.rect(ctx, cx - 13 + i * 10, baseY - 9 - (i % 2) * 3, 8, 1, "rgba(70, 61, 50, 0.24)");
    }
    C.ellipse(ctx, cx, baseY - 21, 20, 7, "#b3b0a3");
    C.ellipse(ctx, cx, baseY - 22, 16, 5, "#6b939b");
    C.ellipse(ctx, cx, baseY - 22, 12, 3.5, "#4e7883");
    C.rect(ctx, cx - 9, baseY - 24, 7, 1, "rgba(210, 239, 241, 0.45)");
    C.rect(ctx, cx + 3, baseY - 22, 4, 1, "rgba(210, 239, 241, 0.3)");

    // wooden posts, crossbar and little roof
    C.rect(ctx, cx - 19, baseY - 50, 4, 31, "#8d644a");
    C.rect(ctx, cx + 15, baseY - 50, 4, 31, "#8d644a");
    C.rect(ctx, cx - 18, baseY - 49, 1, 28, "rgba(255, 224, 180, 0.22)");
    C.rect(ctx, cx - 22, baseY - 49, 44, 4, "#76513c");
    C.poly(ctx, [[cx - 27, baseY - 47], [cx, baseY - 61], [cx + 27, baseY - 47], [cx + 21, baseY - 43], [cx, baseY - 54], [cx - 21, baseY - 43]], "#9a5d49");
    C.rect(ctx, cx - 24, baseY - 47, 48, 2, "#6d4035");
    C.rect(ctx, cx - 3, baseY - 58, 1, 10, "rgba(255, 223, 185, 0.22)");
    // rope and bucket
    C.rect(ctx, cx - 1, baseY - 48, 2, 20, "#dcc69e");
    C.rect(ctx, cx - 6, baseY - 31, 12, 9, "#8d6347");
    C.rect(ctx, cx - 4, baseY - 29, 8, 5, "#b58860");
    C.rect(ctx, cx - 1, baseY - 32, 1, 10, "#6f4c38");
    C.rect(ctx, cx - 6, baseY - 31, 12, 1, "#d0a276");
    if (st.snapshot.seasonKey === "winter") {
      C.ellipse(ctx, cx, baseY - 60, 11, 2.3, "#f4fbfe");
      C.rect(ctx, cx - 24, baseY - 48, 11, 2, "#eef8fc");
    }
  }

  function drawForeground(ctx, p, st, t) {
    drawBottomFence(ctx, p);
    drawGardenGate(ctx, p, st, t);
    // two little trail signs at the bottom-right: to the pond and to the forest
    drawTrailSign(ctx, 548, 330, "pond", "#7fb7c4");
    drawTrailSign(ctx, 602, 332, "forest", "#6f9c62");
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

  // ---- moon phase, moonlight, rainbow, shadows, fireflies, bird feeder ----
  // 0 = new, 0.5 = full, 1 = new again. Computed from the date so it changes
  // night by night without any storage.
  function moonPhaseValue(st) {
    const date = st.snapshot.date || new Date();
    const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
    return ((dayNumber % 295) / 295 + 0.5) % 1;
  }

  function drawMoon(ctx, sx, sy, skyColor, phase, st) {
    const phaseValue = moonPhaseValue(st);
    const illumination = (1 - Math.cos(phaseValue * Math.PI * 2)) / 2;
    C.circle(ctx, sx, sy, 15, phase.sun);
    // always draw a soft halo
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    glow(ctx, sx, sy, 40, "rgba(210, 225, 255, 0.16)");
    ctx.restore();
    // draw the dark part with the sky colour to leave a lit phase shape
    if (illumination < 0.9) {
      const k = Math.min(15, Math.abs(illumination - 0.5) * 30);
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, 15, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = skyColor;
      if (illumination < 0.5) {
        ctx.fillRect(sx - 16, sy - 16, 32, 32);
        ctx.fillStyle = phase.sun;
        ctx.beginPath();
        ctx.arc(sx, sy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = skyColor;
        ctx.beginPath();
        ctx.arc(sx + (phaseValue < 0.5 ? -k : k), sy, 15, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(sx + (phaseValue < 0.5 ? k : -k), sy, 15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    C.rect(ctx, sx - 8, sy - 3, 2, 1, "rgba(150, 150, 140, 0.45)");
    C.rect(ctx, sx + 4, sy + 4, 3, 2, "rgba(150, 150, 140, 0.35)");
  }

  function drawShadows(ctx, st, t) {
    const snap = st.snapshot;
    const phase = snap.phase;
    const isDay = phase.key === "day" || phase.key === "dawn" || phase.key === "dusk";
    if (!isDay) return;
    const m = snap.minutes;
    const rise = snap.sunrise;
    const set = snap.sunset;
    const span = Math.max(1, set - rise);
    const progress = Math.max(0, Math.min(1, (m - rise) / span));
    const noon = Math.abs(progress - 0.5) * 2; // 0 noon, 1 sunrise/sunset
    const weather = snap.weather;
    const clear = weather ? (weather.key === "sunny" ? 1 : weather.key === "partly" ? 0.55 : 0.2) : 1;
    // shadow length: short at noon, long near sunrise/sunset
    const length = 0.45 + noon * 1.5;
    const dir = progress < 0.5 ? 1 : -1; // morning shadows to the right, evening to the left
    const alphaMul = clear * (phase.key === "day" ? 1 : 0.6);

    // house shadow: a slanted band from the base of the house across the lawn
    ctx.save();
    ctx.globalAlpha = 0.2 * alphaMul;
    C.poly(ctx, [[60, 186], [282, 186], [282 + dir * 90 * length, 186 + 60 * length], [60 + dir * 90 * length, 186 + 60 * length]], "#2a2118");
    ctx.restore();

    // tree shadow: ellipse stretching away from the sun
    ctx.save();
    ctx.globalAlpha = 0.2 * alphaMul;
    C.ellipse(ctx, 584 + dir * 34 * length, 194 + 10 * length, 30 * length, 8, "#2a2118");
    C.ellipse(ctx, 584 + dir * 16 * length, 192 + 4 * length, 22, 6, "#2a2118");
    ctx.restore();

    // flower pot / flower bed shadows
    ctx.save();
    ctx.globalAlpha = 0.16 * alphaMul;
    C.ellipse(ctx, 113 + dir * 18 * length, 336, 22 * length, 5, "#2a2118");
    C.ellipse(ctx, 470 + dir * 14 * length, 330, 26 * length, 5, "#2a2118");
    ctx.restore();

    // character shadows already drawn under each character; add a subtle long shadow
    ctx.save();
    ctx.globalAlpha = 0.14 * alphaMul;
    Object.keys(st.characters || {}).forEach(function (k) {
      const ch = st.characters[k];
      if (!ch) return;
      C.ellipse(ctx, ch.x + dir * 9 * length, ch.y + 1, 7 * length, 2.4, "#2a2118");
    });
    ctx.restore();
  }

  function drawMoonlight(ctx, st, t) {
    const snap = st.snapshot;
    const night = snap.phase.key === "evening" || snap.phase.key === "night";
    const weather = snap.weather;
    if (!night) return;
    if (!weather || weather.key !== "sunny") return;
    const strength = snap.phase.key === "night" ? 0.16 : 0.1;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const g = ctx.createLinearGradient(0, 110, 0, H);
    g.addColorStop(0, "rgba(150, 185, 240, " + (strength * 0.5) + ")");
    g.addColorStop(1, "rgba(120, 160, 230, " + (strength * 0.8) + ")");
    ctx.fillStyle = g;
    ctx.fillRect(0, 104, W, H - 104);
    // moonlit patches on the lawn
    glow(ctx, 480, 250, 150, "rgba(170, 200, 255, 0.1)");
    glow(ctx, 200, 280, 120, "rgba(170, 200, 255, 0.07)");
    ctx.restore();
  }

  function drawRainbow(ctx, st, t) {
    // a soft rainbow appears for a short while after rain on a sunny day
    const snap = st.snapshot;
    if (!snap.rainbow) return;
    const colors = ["#e46a6a", "#e9a14f", "#f2d35e", "#7fbf6a", "#64a8d6", "#8d7cc9"];
    const cx = 470, cy = 236;
    ctx.save();
    ctx.globalAlpha = 0.42;
    colors.forEach(function (color, i) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 120 - i * 6, Math.PI, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
    // tiny sparkle at the foot of the rainbow
    for (let i = 0; i < 4; i++) {
      const sx = cx - 120 + i * 80 + Math.sin(t * 2 + i) * 4;
      C.rect(ctx, sx, cy - 6 + (i % 2) * 3, 2, 2, "rgba(255, 255, 255, 0.7)");
    }
  }

  function drawFireflies(ctx, st, t) {
    const snap = st.snapshot;
    if (snap.seasonKey !== "summer") return;
    if (snap.phase.key !== "evening" && snap.phase.key !== "night") return;
    if (snap.weather && snap.weather.key !== "sunny") return;
    for (let i = 0; i < 12; i++) {
      const bx = 70 + (hash(i + 3) * 500 + Math.sin(t * 0.35 + i) * 34) % 500;
      const by = 250 + hash(i + 17) * 80 + Math.cos(t * 0.5 + i * 1.3) * 14;
      const glowA = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 2.1));
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      glow(ctx, bx, by, 9, "rgba(230, 255, 140, " + (0.5 * glowA) + ")");
      ctx.restore();
      C.rect(ctx, bx, by, 2, 2, "rgba(248, 255, 190, " + glowA + ")");
    }
  }

  function drawWindLeaves(ctx, st, t) {
    const wind = window.CABIN_STORY && st.snapshot.windKey ? window.CABIN_STORY.WIND_LEVELS[st.snapshot.windKey] : null;
    if (!wind || wind.leaves <= 1) return;
    const count = wind.leaves * 4;
    for (let i = 0; i < count; i++) {
      const speed = 26 + hash(i + 3) * 30;
      const x = (hash(i + 11) * W + t * speed) % W;
      const y = 130 + hash(i + 23) * 180 + Math.sin(t * 1.6 + i) * 12;
      const c = i % 3 === 0 ? "#d99a52" : i % 3 === 1 ? "#e6b45c" : "#c96f3c";
      C.rect(ctx, x, y, 3, 2, c);
      C.rect(ctx, x + 1, y - 1, 2, 1, "rgba(255, 240, 210, 0.35)");
    }
  }

  function drawBirdFeeder(ctx, st, t) {
    const snap = st.snapshot;
    if (snap.seasonKey !== "winter") return;
    // a little wooden feeder mounted on the right side of the window sill
    const fx = 206, fy = 132;
    C.rect(ctx, fx - 8, fy + 4, 22, 2, "#8c6a50");
    C.rect(ctx, fx - 6, fy + 6, 18, 5, "#a67c54");
    C.rect(ctx, fx - 5, fy + 2, 14, 4, "#d9b477");
    C.rect(ctx, fx - 4, fy + 1, 12, 2, "#e8c888");
    for (let i = 0; i < 5; i++) C.rect(ctx, fx - 3 + i * 2, fy + 2 + (i % 2), 1, 1, "#7a5a3c");
    C.rect(ctx, fx + 14, fy - 2, 1, 10, "#6b4a33");
    if (st.data && st.data.birdsFed) {
      // a few little birds hop around the feeder
      for (let i = 0; i < 4; i++) {
        const bx = fx - 18 + i * 12 + Math.sin(t * 1.3 + i * 1.7) * 3;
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

  function drawSpecimens(ctx, st, t) {
    const snap = st.snapshot;
    const season = snap.seasonKey;
    const weather = snap.weatherKey || "sunny";
    const night = snap.phase.key === "evening" || snap.phase.key === "night";
    const owned = (st.data && st.data.specimens) || [];
    // butterfly — spring, sunny, near the flower bed
    if (season === "spring" && weather === "sunny") {
      const bx = 188 + Math.sin(t * 1.8) * 14;
      const by = 238 + Math.cos(t * 2.3) * 8;
      const flap = Math.abs(Math.sin(t * 12)) * 3 + 1;
      C.ellipse(ctx, bx - flap, by, flap, 4, "#f2b7c8");
      C.ellipse(ctx, bx + flap, by, flap, 4, "#f2b7c8");
      C.rect(ctx, bx - 1, by - 4, 2, 8, "#7a4e3a");
      C.rect(ctx, bx - flap, by - 1, 2, 2, "#fff3d8");
      C.rect(ctx, bx + flap - 2, by - 1, 2, 2, "#fff3d8");
      if (owned.indexOf("butterfly") !== -1) C.rect(ctx, bx - 1, by - 9, 2, 2, "#ffe28a");
    }
    // wildflower — summer, sunny, at the edge of the field
    if (season === "summer" && weather === "sunny") {
      const fx = 330, fy = 310;
      C.rect(ctx, fx, fy - 9, 1, 10, "#5f8b52");
      C.ellipse(ctx, fx - 3, fy - 4, 3, 1.4, "#6a9b5c");
      const sway = Math.sin(t * 1.2) * 0.8;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        C.circle(ctx, fx + sway + Math.cos(a) * 4, fy - 12 + Math.sin(a) * 4, 2.3, "#f7e9a0");
      }
      C.circle(ctx, fx + sway, fy - 12, 2, "#c78b3e");
    }
    // fallen golden leaf — autumn, partly cloudy, under the big tree
    if (season === "autumn" && weather === "partly") {
      const lx = 534 + Math.sin(t * 0.9) * 3;
      const ly = 338;
      C.ellipse(ctx, lx, ly, 5, 2.6, "#e2a94d");
      C.ellipse(ctx, lx + 2, ly - 1, 3, 1.8, "#c9793e");
      C.rect(ctx, lx - 5, ly, 9, 1, "#8d5b3a");
    }
    // firefly — summer, sunny night, in the grass
    if (season === "summer" && weather === "sunny" && night) {
      const fx = 210 + Math.sin(t * 0.7) * 10;
      const fy = 300 + Math.cos(t * 0.9) * 6;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      glow(ctx, fx, fy, 12, "rgba(232, 255, 140, 0.5)");
      ctx.restore();
      C.rect(ctx, fx, fy, 2, 2, "#f6ffc2");
    }
    // snowflake — winter, rainy day, drifting past the window
    if (season === "winter" && weather === "rain") {
      const sx = 310 + Math.sin(t * 0.6) * 6;
      const sy = 120 + ((t * 12) % 24);
      C.rect(ctx, sx - 3, sy, 7, 1, "#f4fbff");
      C.rect(ctx, sx, sy - 3, 1, 7, "#f4fbff");
      C.rect(ctx, sx - 2, sy - 2, 1, 1, "#f4fbff");
      C.rect(ctx, sx + 2, sy - 2, 1, 1, "#f4fbff");
      C.rect(ctx, sx - 2, sy + 2, 1, 1, "#f4fbff");
      C.rect(ctx, sx + 2, sy + 2, 1, 1, "#f4fbff");
    }
    // marker dot for already collected butterflies etc. are subtle glints
    void owned;
  }

  // "哈气": a small puff of white breath at the door when it is opened in winter
  function drawBreathPuff(ctx, st, t) {
    const snap = st.snapshot;
    if (snap.seasonKey !== "winter") return;
    if (st.place !== "outdoor") return;
    const doorX = 158;
    const doorY = 184;
    for (let i = 0; i < 3; i++) {
      const life = ((t * 0.35 + i * 0.33) % 1);
      const px = doorX + Math.sin(t * 1.3 + i * 2) * 10 + (i - 1) * 12;
      const py = doorY - 4 - life * 26;
      const r = 4 + life * 10;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - life) * 0.5);
      C.circle(ctx, px, py, r, "#ffffff");
      C.circle(ctx, px + r * 0.6, py - 2, r * 0.7, "#ffffff");
      C.circle(ctx, px - r * 0.5, py + 1, r * 0.55, "#ffffff");
      ctx.restore();
    }
  }

  // rain/snow blowing in at the door threshold while the scene transition plays
  function drawDoorWeather(ctx, st, t) {
    const snap = st.snapshot;
    const weather = snap.weather;
    if (!weather) return;
    if (snap.seasonKey === "winter") {
      for (let i = 0; i < 18; i++) {
        const fx = 122 + (hash(i + 3) * 70 + Math.sin(t * 1.2 + i) * 6);
        const fy = 184 - ((hash(i + 17) * 40 + t * 18) % 40);
        C.rect(ctx, fx, fy, 2, 2, "rgba(255, 255, 255, 0.85)");
        C.rect(ctx, fx - 1, fy, 1, 1, "rgba(255, 255, 255, 0.5)");
      }
      return;
    }
    if (weather.rain) {
      for (let i = 0; i < 14; i++) {
        const fx = 122 + (hash(i + 3) * 70 + t * 22) % 70;
        const fy = 120 + ((hash(i + 17) * 60 + t * 80) % 60);
        C.line(ctx, fx, fy, fx - 4, fy + 10, "rgba(214, 232, 245, 0.6)", 1);
      }
    }
  }

  function drawAtmosphere(ctx, p, st, t) {
    const phase = st.snapshot.phase;
    const lamp = phase.lamp || 0;

    // window and porch light pools when it gets dark
    if (!st.noHouse && lamp > 0.06) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      glow(ctx, 92, 109, 64, "rgba(255, 207, 128, " + (0.28 * lamp) + ")");
      glow(ctx, 227, 109, 64, "rgba(255, 207, 128, " + (0.25 * lamp) + ")");
      glow(ctx, 158, 156, 54, "rgba(255, 196, 121, " + (0.22 * lamp) + ")");
      glow(ctx, 196, 114, 27, "rgba(255, 212, 134, " + (0.3 * lamp) + ")");
      ctx.restore();
    }

    drawSeasonBits(ctx, p, st, t);

    // gentle rain splashes on the yard ground are drawn in drawField instead

    // Weather overlay: cloudy days dim the light, rainy days add a cool tint.
    const weather = st.snapshot.weather;
    if (weather) {
      if (weather.dim > 0.02) {
        ctx.save();
        ctx.fillStyle = weather.rain > 0.5 ? "rgba(86, 105, 128, " + (weather.dim * 0.42) + ")" : "rgba(150, 160, 176, " + (weather.dim * 0.34) + ")";
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      if (weather.rain) {
        if (window.CABIN_WEATHER) {
          window.CABIN_WEATHER.rain(ctx, 0, 0, W, H, t, 70, 0.44);
          window.CABIN_WEATHER.splashes(ctx, 20, 200, W - 40, H - 210, t, 26, "rgba(218, 235, 246, 0.45)");
        }
      }
    }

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
    // Indoor wallpaper/rug makes only apply inside the cabin.
    const p = window.CABIN_DATA.SEASONS[st.snapshot.seasonKey].palette;
    const t = now / 1000;
    const phase = st.snapshot.phase;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);

    drawSky(ctx, p, phase, t, st.snapshot.weather, st);
    drawHills(ctx, p);
    drawGround(ctx, p);
    drawShadows(ctx, st, t);
    if (!st.noHouse) drawHouse(ctx, p, phase, t, st.snapshot.seasonKey);
    drawFence(ctx, p);
    drawPath(ctx, p);
    drawFlowerBed(ctx, p, st, t);
    drawField(ctx, p, st, t);
    drawBench(ctx, p, st, t);
    drawMailbox(ctx, p, st, t);
    drawWell(ctx, p, st, t);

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
      fn: function () { drawTree(ctx, p, st, t); }
    });
    renderables.sort(function (a, b) { return a.y - b.y; });
    for (let i = 0; i < renderables.length; i++) renderables[i].fn();

    drawForeground(ctx, p, st, t);
    drawRainbow(ctx, st, t);
    drawFireflies(ctx, st, t);
    drawWindLeaves(ctx, st, t);
    drawBirdFeeder(ctx, st, t);
    drawSpecimens(ctx, st, t);
    drawMoonlight(ctx, st, t);
    drawBreathPuff(ctx, st, t);
    drawDoorWeather(ctx, st, t);
    drawAtmosphere(ctx, p, st, t);
    if (!st.noParticles) {
      S.drawParticles(ctx);
      S.drawHoverAndMarker(ctx, st, t);
    }
  }

  // Called every frame from the game loop: decides whether the gate should be
  // open (a character is standing in or near the passage between the posts).
  function updateGate(dt, characters) {
    let near = false;
    if (characters) {
      const keys = Object.keys(characters);
      for (let i = 0; i < keys.length; i++) {
        const ch = characters[keys[i]];
        if (!ch) continue;
        const cx = ch.x;
        const cy = ch.y;
        // local coordinates of the gate (after GATE_SHIFT)
        if (cx > 168 && cx < 266 && cy > 252 && cy < 346) { near = true; break; }
      }
    }
    const target = near ? 1 : 0;
    const speed = dt * 7.5;
    if (gateOpen < target) gateOpen = Math.min(target, gateOpen + speed);
    else if (gateOpen > target) gateOpen = Math.max(target, gateOpen - speed);
    return gateOpen;
  }

  window.CABIN_OUTDOOR = {
    W: W,
    H: H,
    bounds: bounds,
    SOLIDS: SOLIDS,
    LAYOUT: LAYOUT,
    draw: draw,
    updateGate: updateGate,
    getGateOpen: function () { return gateOpen; }
  };
})();
