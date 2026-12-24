/* =========================================================
   我们的小屋 · 林间角落
   ---------------------------------------------------------
   院子右下角那条小路再往里走，篱笆外有一小片林地。
   可以捡枯枝（总是）、野果（夏秋）、蘑菇（雨后/夏秋阴雨）。
   ========================================================= */

(function () {
  "use strict";

  const W = 640;
  const H = 360;
  const WEATHER = window.CABIN_WEATHER;

  const ITEMS = {
    twig: { id: "twig", name: "干枯枝", icon: "🪵", desc: "可以拿回去当柴火，也可以生火。" },
    berry: { id: "berry", name: "野果", icon: "🫐", desc: "秋天林子边的野果，酸酸甜甜。" },
    mushroom: { id: "mushroom", name: "林间蘑菇", icon: "🍄", desc: "雨后才会冒出来，伞盖上还挂着水珠。" }
  };

  // what is available right now (season + weather)
  function available(seasonKey, weatherKey) {
    const list = ["twig"];
    if (seasonKey === "summer" || seasonKey === "autumn") list.push("berry");
    if ((seasonKey === "summer" || seasonKey === "autumn") && (weatherKey === "rain" || weatherKey === "overcast")) list.push("mushroom");
    return list;
  }

  function hash(n) {
    const x = Math.sin(n * 127.1 + 7.13) * 43758.5453;
    return x - Math.floor(x);
  }

  function rc(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
  function ell(ctx, x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
  function circ(ctx, x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

  // Locations of the gatherable items in the forest clearing
  const SPOTS = [
    { id: "twig", x: 388, y: 296, r: 22 },
    { id: "berry", x: 470, y: 226, r: 20 },
    { id: "mushroom", x: 520, y: 302, r: 20 }
  ];

  // ---- static forest background, cached per season + phase + weather ----
  const bgCache = {};
  const bgOrder = [];

  function drawForestStatic(ctx, seasonKey, phaseKey, weatherKey) {
    const weather = WEATHER.WEATHERS[weatherKey] || WEATHER.WEATHERS.sunny;
    const phase = window.CABIN_DATA.PHASES[phaseKey];
    const sky = WEATHER.skyFor(phase, weather);
    const night = phaseKey === "evening" || phaseKey === "night";
    const season = seasonKey;

    // sky through the canopy
    const sg = ctx.createLinearGradient(0, 0, 0, 190);
    sg.addColorStop(0, sky.top);
    sg.addColorStop(1, sky.bottom);
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, W, 190);
    if (sky.stars > 0.2) {
      for (let i = 0; i < 36; i++) rc(ctx, hash(i + 5) * W, hash(i + 19) * 150, i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 2 : 1, "rgba(255,244,205," + (sky.stars * 0.8) + ")");
    }

    // far tree trunks
    for (let i = 0; i < 9; i++) {
      const tx = 20 + i * 72 + (i % 3) * 14;
      rc(ctx, tx, 60 + (i % 3) * 8, 16 + (i % 2) * 6, 150, night ? "#22302c" : "#3e4a34");
      rc(ctx, tx + 2, 62, 3, 140, "rgba(255,236,198,0.06)");
    }
    // mid canopy masses
    const leaf = season === "autumn" ? ["#b9783c", "#d39a45", "#8e5a32", "#e4b257"]
      : season === "winter" ? ["#4f5c58", "#3b4846", "#6a7773", "#dbe8ec"]
        : season === "spring" ? ["#7fae60", "#9bc577", "#689b52", "#f2c5d2"]
          : ["#3f7a4c", "#4f8b58", "#346846", "#5e9a63"];
    for (let i = 0; i < 26; i++) {
      const lx = (i * 53 + 20) % W;
      const ly = 30 + (i % 5) * 22 + (i % 3) * 6;
      circ(ctx, lx, ly, 22 + (i % 4) * 8, leaf[i % leaf.length]);
    }
    if (season === "winter") {
      for (let i = 0; i < 14; i++) ell(ctx, (i * 73 + 30) % W, 46 + (i % 4) * 18, 22, 6, "rgba(240,248,251,0.8)");
    }
    // ground
    rc(ctx, 0, 172, W, H - 172, night ? "#263a2f" : season === "winter" ? "#d8e6e8" : "#5e8452");
    const gg = ctx.createLinearGradient(0, 172, 0, H);
    gg.addColorStop(0, "rgba(255,246,200,0.12)");
    gg.addColorStop(1, "rgba(8,20,12,0.36)");
    ctx.fillStyle = gg;
    ctx.fillRect(0, 172, W, H - 172);
    // grass / snow tufts
    for (let i = 0; i < 64; i++) {
      const gx = hash(i + 3) * W, gy = 186 + hash(i + 17) * 150;
      if (season === "winter") {
        ell(ctx, gx, gy, 7, 2, "rgba(246,252,255,0.8)");
      } else {
        rc(ctx, gx, gy - 3, 1, 4, night ? "rgba(110,150,110,0.4)" : "#6f9c62");
        rc(ctx, gx + 2, gy - 2, 1, 3, night ? "rgba(110,150,110,0.35)" : "#7dab6c");
      }
    }
    // a winding trail back toward the yard at left
    for (let i = 0; i < 6; i++) {
      ell(ctx, 34 + i * 22, 322 - i * 8, 15, 6, night ? "rgba(150,150,130,0.25)" : "rgba(205,190,155,0.55)");
    }
    // stump for sitting on
    rc(ctx, 576, 286, 40, 26, "#6a4c37");
    ell(ctx, 596, 286, 20, 7, "#8d6a4c");
    ell(ctx, 596, 286, 14, 4.5, "#b0865d");
    ell(ctx, 596, 286, 7, 2.2, "#8a6444");
    // big tree at right-back, with a low branch
    const tx = 566;
    rc(ctx, tx - 14, 150, 28, 166, night ? "#2d2a25" : "#4f4033");
    rc(ctx, tx - 10, 152, 4, 160, "rgba(255,228,186,0.10)");
    ctx.strokeStyle = night ? "#2d2a25" : "#4f4033";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(tx - 8, 200);
    ctx.quadraticCurveTo(tx - 50, 176, tx - 72, 148);
    ctx.stroke();
    if (season === "winter") {
      ell(ctx, tx - 54, 158, 18, 5, "rgba(246,252,255,0.85)");
      ell(ctx, tx - 12, 148, 22, 6, "rgba(246,252,255,0.85)");
    } else {
      for (let i = 0; i < 9; i++) circ(ctx, tx - 74 + i * 16, 138 + (i % 3) * 9, 17, leaf[(i + 1) % 3]);
    }

    // ferns / low plants
    function fern(x, y, col) {
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x - 18 + i * 9, y - 22 - (i % 2) * 8, x - 26 + i * 13, y - 30 - (i % 3) * 4);
        ctx.stroke();
      }
    }
    const fernCol = night ? "#2c4636" : season === "autumn" ? "#9d8a44" : season === "winter" ? "#9bb0b2" : "#56854b";
    fern(78, 268, fernCol); fern(310, 280, fernCol); fern(246, 232, fernCol); fern(610, 330, fernCol);
    // rocks
    ell(ctx, 200, 320, 26, 9, night ? "#5c6868" : "#a3ada0");
    ell(ctx, 194, 316, 12, 4, night ? "#7a8888" : "#c4ccbc");
    ell(ctx, 344, 330, 18, 7, night ? "#5c6868" : "#98a398");
    // wild flowers
    if (season !== "winter") {
      for (let i = 0; i < 10; i++) {
        const fx = 100 + hash(i + 4) * 440, fy = 236 + hash(i + 21) * 86;
        circ(ctx, fx, fy, 2.5, i % 2 ? "#f7e7a0" : (season === "spring" ? "#f7c6d3" : "#f2e5ef"));
        rc(ctx, fx, fy + 2, 1, 5, "#5f8b52");
      }
    }
    // firefly dots drawn dynamically, but a few glow sources in bg for night
    void seasonKey; void night;
  }

  function getBg(season, phase, weather) {
    const key = season + "|" + phase + "|" + weather;
    if (!bgCache[key]) {
      if (bgOrder.length >= 16) delete bgCache[bgOrder.shift()];
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      drawForestStatic(c.getContext("2d"), season, phase, weather);
      bgCache[key] = c;
      bgOrder.push(key);
    }
    return bgCache[key];
  }

  function draw(ctx, st, now, dt) {
    const t = now / 1000;
    const snap = st.snapshot;
    const season = snap.seasonKey;
    const phase = snap.phase;
    const weather = snap.weather || { key: "sunny" };
    const night = phase.key === "evening" || phase.key === "night";
    const bg = getBg(season, phase.key, weather.key);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bg, 0, 0);

    const owned = (st.data && st.data.foraged) || [];
    const avail = available(season, weather.key);

    // ground items (drawn only if available and not just taken? once taken today it disappears until day changes)
    const dayKey = snapshotDayKey(snap);

    // SMILING: items are drawn if not collected today
    SPOTS.forEach(function (s) {
      if (avail.indexOf(s.id) === -1) return;
      const taken = isTakenToday(st, s.id, dayKey);
      if (taken) return;
      if (s.id === "twig") {
        rc(ctx, s.x - 12, s.y, 24, 3, "#7a5a3e");
        rc(ctx, s.x - 8, s.y - 3, 16, 3, "#9a7652");
        rc(ctx, s.x + 6, s.y - 6, 3, 4, "#b08a60");
        rc(ctx, s.x - 9, s.y - 5, 2, 2, "#c9a878");
      } else if (s.id === "berry") {
        ell(ctx, s.x - 10, s.y + 2, 12, 5, "#3f6b3f");
        ell(ctx, s.x + 8, s.y, 11, 5, "#4b7a46");
        circ(ctx, s.x - 6, s.y - 4, 4, "#b5445c"); circ(ctx, s.x + 2, s.y - 7, 4, "#c9556b"); circ(ctx, s.x + 7, s.y - 2, 3.6, "#9f3a52");
        circ(ctx, s.x - 4, s.y - 6, 1.4, "rgba(255,220,220,0.65)");
      } else if (s.id === "mushroom") {
        for (let k = 0; k < 3; k++) {
          const mx = s.x - 12 + k * 12, my = s.y + (k % 2) * 4;
          rc(ctx, mx - 1, my - 6, 3, 8, "#efe2c6");
          ell(ctx, mx, my - 7, 7 - k, 4.5, k === 1 ? "#c9533f" : "#b9814c");
          circ(ctx, mx - 2, my - 8, 1.2, "#f4e7c9"); circ(ctx, mx + 3, my - 7, 1, "#f4e7c9");
        }
      }
    });

    // falling leaves in autumn, blossoms in spring, snow in winter
    if (season === "spring") {
      for (let i = 0; i < 10; i++) {
        const fx = (hash(i + 6) * W + t * (8 + i % 4)) % W;
        const fy = (hash(i + 22) * 280 + t * (7 + i % 3 * 2)) % 280 + 30;
        rc(ctx, fx, fy, 2, 1, i % 2 ? "#f7c6d3" : "rgba(255,240,244,0.8)");
      }
    } else if (season === "autumn") {
      for (let i = 0; i < 14; i++) {
        const fx = (hash(i + 6) * W + t * (14 + i % 4 * 3)) % W;
        const fy = (hash(i + 22) * 290 + t * (12 + i % 3 * 3)) % 290 + 20;
        rc(ctx, fx, fy, 3, 2, i % 3 === 0 ? "#d69b4c" : i % 3 === 1 ? "#c9753f" : "#e6b95a");
      }
    } else if (season === "winter") {
      for (let i = 0; i < 30; i++) {
        const fx = (hash(i + 3) * W + Math.sin(t * 0.5 + i) * 10) % W;
        const fy = (hash(i + 17) * H + t * (10 + i % 4 * 3)) % H;
        rc(ctx, fx, fy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1, "rgba(250,253,255,0.85)");
      }
    }
    if (weather.rain && WEATHER) {
      WEATHER.rain(ctx, 0, 0, W, H, t, 54, 0.4);
    }
    // fireflies at summer night
    if (season === "summer" && night && weather.key === "sunny") {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 12; i++) {
        const fx = 60 + hash(i + 4) * 520 + Math.sin(t * 0.4 + i) * 18;
        const fy = 190 + hash(i + 22) * 130 + Math.cos(t * 0.55 + i * 1.3) * 9;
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
      ctx.save(); ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(150,180,240,0.10)"; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (weather.dim > 0.02) {
      ctx.save();
      ctx.fillStyle = weather.rain ? "rgba(70,92,116," + (weather.dim * 0.3) + ")" : "rgba(120,134,150," + (weather.dim * 0.24) + ")";
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // characters
    const chars = [];
    Object.keys(st.characters || {}).forEach(function (k) { if (st.characters[k]) chars.push(st.characters[k]); });
    chars.sort(function (a, b) { return a.y - b.y; });
    const pal = window.CABIN_DATA.SEASONS[season].palette;
    chars.forEach(function (ch) { window.CABIN_SCENE.drawCharacter(ctx, ch, pal, t, false, null); });

    if (window.CABIN_SCENE) {
      if (!st.noParticles) {
        window.CABIN_SCENE.drawParticles(ctx);
        window.CABIN_SCENE.drawHoverAndMarker(ctx, st, t);
      }
    }
    const v = ctx.createRadialGradient(W / 2, H / 2, 160, W / 2, H / 2, 430);
    v.addColorStop(0, "rgba(10,16,12,0)");
    v.addColorStop(1, "rgba(10,16,12,0.24)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  function snapshotDayKey(snap) {
    const d = snap.date || new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  // per-day taken flags live on state.forageDay (not persisted; resets on reload/day change)
  function isTakenToday(st, id, dayKey) {
    const fd = st.forageDay;
    if (!fd || fd.day !== dayKey) return false;
    return fd.taken.indexOf(id) !== -1;
  }

  function markTakenToday(st, id) {
    const dayKey = snapshotDayKey(st.snapshot);
    if (!st.forageDay || st.forageDay.day !== dayKey) st.forageDay = { day: dayKey, taken: [] };
    if (st.forageDay.taken.indexOf(id) === -1) st.forageDay.taken.push(id);
  }

  const BOUNDS = { left: 24, right: 616, top: 232, bottom: 346 };

  const LAYOUT = {
    back: {
      interact: { x: 64, y: 300 },
      hover: { x: 52, y: 292 },
      hit: { x: 20, y: 270, w: 76, h: 70 }
    },
    twig: {
      interact: { x: 398, y: 306 },
      hover: { x: 388, y: 286 },
      hit: { x: 360, y: 278, w: 58, h: 44 }
    },
    berry: {
      interact: { x: 470, y: 266 },
      hover: { x: 470, y: 214 },
      hit: { x: 442, y: 200, w: 56, h: 44 }
    },
    mushroom: {
      interact: { x: 520, y: 322 },
      hover: { x: 520, y: 288 },
      hit: { x: 494, y: 278, w: 54, h: 46 }
    }
  };

  window.CABIN_FOREST = {
    W: W, H: H,
    ITEMS: ITEMS,
    available: available,
    draw: draw,
    BOUNDS: BOUNDS,
    SOLIDS: [],
    LAYOUT: LAYOUT,
    isTakenToday: isTakenToday,
    markTakenToday: markTakenToday,
    snapshotDayKey: snapshotDayKey
  };
})();
