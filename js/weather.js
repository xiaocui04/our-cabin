/* =========================================================
   我们的小屋 · 天气与窗外风景
   ---------------------------------------------------------
   四种天气：晴天 sunny / 多云 partly / 阴天 overcast / 下雨 rain。
   天气按日期在本地随机生成，一整天不变，不依赖网络。
   屋内窗外和院子用同一份天气数据，所以两边天空是同步的。
   ========================================================= */

(function () {
  "use strict";

  const WEATHERS = {
    sunny: {
      key: "sunny",
      name: "晴天",
      icon: "☀️",
      short: "晴",
      desc: "阳光很好，云很少",
      cloud: 0.16,
      rain: 0,
      dim: 0,
      wind: 0.25,
      birds: 3
    },
    partly: {
      key: "partly",
      name: "多云",
      icon: "⛅",
      short: "多云",
      desc: "云和阳光轮流值班",
      cloud: 0.55,
      rain: 0,
      dim: 0.05,
      wind: 0.55,
      birds: 2
    },
    overcast: {
      key: "overcast",
      name: "阴天",
      icon: "☁️",
      short: "阴",
      desc: "云层厚厚的，天色灰白",
      cloud: 0.94,
      rain: 0,
      dim: 0.2,
      wind: 0.75,
      birds: 0
    },
    rain: {
      key: "rain",
      name: "下雨",
      icon: "🌧️",
      short: "雨",
      desc: "雨丝斜斜地落下来",
      cloud: 1,
      rain: 1,
      dim: 0.32,
      wind: 1,
      birds: 0
    }
  };

  const ORDER = ["sunny", "partly", "overcast", "rain"];

  // The four weather types have equal chances on any given day.
  function pickForDate(date) {
    const d = date instanceof Date ? date : new Date();
    const dayNumber = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    // Small deterministic hash -> 0..3.
    let h = Math.imul(dayNumber ^ 0x9e3779b9, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return ORDER[(h >>> 0) % ORDER.length];
  }

  function getWeather(date) {
    return WEATHERS[pickForDate(date)];
  }

  // A single rAF loop is shared by the in-page window view and the outdoor scene.
  // Both draw from this state so the glass and the yard always show the same sky.
  const state = { clock: 0, dt: 0, started: false, last: 0 };
  function startWeatherLoop() {
    if (state.started || typeof window.requestAnimationFrame !== "function") return;
    state.started = true;
    function tick(now) {
      const dt = Math.min(0.06, Math.max(0, (now - state.last) / 1000));
      state.last = now;
      state.clock = now / 1000;
      state.dt = dt;
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(function (now) {
      state.last = now;
      tick(now);
    });
  }
  startWeatherLoop();

  // Per-weather sky palette layered over the time-of-day palette.
  function skyFor(phase, weather) {
    const w = weather || WEATHERS.sunny;
    const isNight = phase.key === "evening" || phase.key === "night";
    if (w.key === "sunny") {
      return { top: phase.skyTop, bottom: phase.skyBottom, sunVisible: true, stars: phase.stars };
    }
    if (w.key === "partly") {
      return isNight
        ? { top: mix(phase.skyTop, "#4a5a82", 0.24), bottom: mix(phase.skyBottom, "#8993b5", 0.22), sunVisible: true, stars: phase.stars * 0.55 }
        : { top: mix(phase.skyTop, "#b7cfdb", 0.28), bottom: mix(phase.skyBottom, "#f1ede0", 0.25), sunVisible: true, stars: 0 };
    }
    if (w.key === "overcast") {
      return isNight
        ? { top: "#2b344d", bottom: "#48526d", sunVisible: false, stars: 0 }
        : { top: mix(phase.skyTop, "#9ea8b5", 0.68), bottom: mix(phase.skyBottom, "#c5cbd2", 0.7), sunVisible: false, stars: 0 };
    }
    return isNight
      ? { top: "#1c2638", bottom: "#36435c", sunVisible: false, stars: 0 }
      : { top: mix(phase.skyTop, "#77818f", 0.72), bottom: mix(phase.skyBottom, "#a8b0bb", 0.72), sunVisible: false, stars: 0 };
  }

  function hexToRgb(hex) {
    let h = hex.replace("#", "");
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function mix(a, b, t) {
    if (a.charAt(0) !== "#" || b.charAt(0) !== "#") return a;
    const ca = hexToRgb(a);
    const cb = hexToRgb(b);
    const r = Math.round(ca.r + (cb.r - ca.r) * t);
    const g = Math.round(ca.g + (cb.g - ca.g) * t);
    const bl = Math.round(ca.b + (cb.b - ca.b) * t);
    return "rgb(" + r + ", " + g + ", " + bl + ")";
  }

  function alpha(hex, a) {
    if (!hex || hex.charAt(0) !== "#") return hex;
    const c = hexToRgb(hex);
    return "rgba(" + c.r + ", " + c.g + ", " + c.b + ", " + a + ")";
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function hash(n) {
    const x = Math.sin(n * 127.1 + 7.13) * 43758.5453;
    return x - Math.floor(x);
  }

  // Slanted rain streaks that fall across a rectangle. Works for the tiny
  // window pane, the full yard and the enlarged window view.
  function rain(ctx, x, y, w, h, t, count, alphaValue) {
    ctx.save();
    ctx.strokeStyle = "rgba(206, 226, 242, " + (alphaValue == null ? 0.52 : alphaValue) + ")";
    ctx.lineWidth = 1;
    for (let i = 0; i < count; i++) {
      const speed = 210 + hash(i + 11) * 170;
      const drift = (hash(i + 7) * (w + 40) + t * (48 + hash(i + 19) * 34)) % (w + 40) - 20;
      const yy = (hash(i + 3) * (h + 30) + t * speed) % (h + 30) - 15;
      const len = Math.max(4, (h / 360) * (16 + hash(i + 13) * 12));
      ctx.beginPath();
      ctx.moveTo(Math.round(x + w - drift), Math.round(y + yy));
      ctx.lineTo(Math.round(x + w - drift - len * 0.42), Math.round(y + yy + len));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Tiny splash ripples on the ground.
  function splashes(ctx, x, y, w, h, t, count, color) {
    ctx.save();
    ctx.fillStyle = color || "rgba(214, 232, 244, 0.5)";
    for (let i = 0; i < count; i++) {
      const cycle = (t * (1.2 + hash(i + 5) * 0.9) + hash(i + 23)) % 1;
      if (cycle > 0.55) continue;
      const sx = x + hash(i + 31) * w;
      const sy = y + hash(i + 41) * h;
      const rw = 1 + cycle * 5;
      ctx.fillRect(Math.round(sx - rw), Math.round(sy), Math.round(rw * 2), 1);
      ctx.fillRect(Math.round(sx - rw * 0.5), Math.round(sy - 1), Math.round(rw), 1);
    }
    ctx.restore();
  }

  window.CABIN_WEATHER = {
    WEATHERS,
    ORDER,
    getWeather,
    pickForDate,
    skyFor,
    mix,
    alpha,
    hash,
    clamp,
    rain,
    splashes,
    state
  };
})();
