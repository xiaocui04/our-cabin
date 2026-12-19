/* =========================================================
   我们的小屋 · 窗外风景
   ---------------------------------------------------------
   点屋里的窗户，会打开一个"趴在窗台往外看"的大窗景：
   用屋外院子的同一套画法，把整个院子（小屋、花圃、菜地、
   水井、大树和天空）画进来，所以窗外的天空、云、雨和院子完全同步。
   ========================================================= */

(function () {
  "use strict";

  let buffer = null;
  let bufferCtx = null;
  const VIEW = { x: 0, y: 0, w: 640, h: 360 };

  function ensureBuffer() {
    if (!buffer) {
      buffer = document.createElement("canvas");
      buffer.width = 640;
      buffer.height = 360;
      bufferCtx = buffer.getContext("2d");
    }
  }

  function draw(canvas, st, now, dt) {
    if (!canvas || !window.CABIN_OUTDOOR) return;
    ensureBuffer();
    const ctx = canvas.getContext("2d");
    const t = now / 1000;
    const viewState = {
      snapshot: st.snapshot,
      data: st.data,
      place: "outdoor",
      characters: {},
      hover: null,
      marker: null,
      sit: null,
      noParticles: true,
      noHouse: true
    };
    window.CABIN_OUTDOOR.draw(bufferCtx, viewState, now, dt || 0.016);

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // From inside looking out, left and right are the opposite of the
    // outside-facing yard view, so mirror the whole scene horizontally.
    // That puts the tree back on the left and the little gate on the right.
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(buffer, VIEW.x, VIEW.y, VIEW.w, VIEW.h, 0, 0, canvas.width, canvas.height);
    ctx.restore();
    // a little condensation and a few raindrops on the glass when it rains
    const weather = st.snapshot.weather;
    if (weather && weather.rain) {
      ctx.save();
      ctx.fillStyle = "rgba(214, 229, 240, 0.14)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < 22; i++) {
        const rx = (window.CABIN_WEATHER.hash(i + 61) * canvas.width + Math.sin(t * 0.6 + i) * 2) % canvas.width;
        const ry = (window.CABIN_WEATHER.hash(i + 71) * canvas.height + t * (8 + i % 5)) % canvas.height;
        const len = 5 + (i % 3) * 3;
        ctx.fillStyle = "rgba(228, 241, 250, 0.28)";
        ctx.fillRect(Math.round(rx), Math.round(ry), 2, len);
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.fillRect(Math.round(rx), Math.round(ry), 1, 2);
      }
      ctx.restore();
    }

    // soft inner glass shadow
    const shade = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.height * 0.35, canvas.width / 2, canvas.height / 2, canvas.width * 0.62);
    shade.addColorStop(0, "rgba(20, 14, 10, 0)");
    shade.addColorStop(1, "rgba(20, 14, 10, 0.3)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function weatherLine(snapshot) {
    const weather = snapshot.weather || { key: "sunny" };
    const season = snapshot.seasonKey;
    const night = snapshot.phase.key === "evening" || snapshot.phase.key === "night";
    const lines = {
      sunny: night ? "夜空很干净，星星看得清清楚楚。" : "阳光落在院子和田地上，暖洋洋的。",
      partly: night ? "云被风推着走，月亮和星星时隐时现。" : "云朵慢慢飘过，阳光一会儿躲进云里，一会儿又出来。",
      overcast: night ? "厚厚的云把月亮藏起来了，院子暗得很安静。" : "云层厚厚的，天色灰白，风里有一点凉。",
      rain: night ? "雨在夜里沙沙地下，窗玻璃上挂着水珠。" : "雨丝斜斜地落下来，菜叶和花上都挂着水珠。"
    };
    const seasonal = {
      sunny: season === "winter" ? "冬天的阳光很珍贵，院子的雪在慢慢化。" : "",
      rain: season === "winter" ? "雨夹着一点雪意，屋檐下滴滴答答。" : ""
    };
    return (lines[weather.key] || lines.sunny) + (seasonal[weather.key] || "");
  }

  function weatherName(snapshot) {
    return snapshot.weather ? snapshot.weather.name : "晴天";
  }

  window.CABIN_WINDOWVIEW = {
    draw: draw,
    weatherLine: weatherLine,
    weatherName: weatherName,
    VIEW: VIEW
  };
})();
