/* =========================================================
   我们的小屋 · 交互与时间
   ---------------------------------------------------------
   季节与昼夜读取设备本地现实时间，不做时间穿越。
   ========================================================= */

(function () {
  "use strict";

  const DECOR = window.CABIN_DECOR;
  const D = window.CABIN_DATA;
  const S = window.CABIN_SCENE;
  const O = window.CABIN_OUTDOOR;
  const STORAGE_KEY = "our-cabin-memory-v1";
  const W = S.W;
  const H = S.H;

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const stage = document.getElementById("stage");
  const bubbleLayer = document.getElementById("bubbleLayer");
  const hoverTip = document.getElementById("hoverTip");
  const toastEl = document.getElementById("toast");
  const interactHint = document.getElementById("interactHint");
  const interactText = document.getElementById("interactText");
  const statusLine = document.getElementById("statusLine");
  const nightVeil = document.getElementById("nightVeil");
  const nightTitle = document.getElementById("nightTitle");
  const nightSub = document.getElementById("nightSub");
  const seasonFlash = document.getElementById("seasonFlash");
  const overlay = document.getElementById("overlay");
  const modal = document.getElementById("modal");
  const modalContent = document.getElementById("modalContent");
  const modalClose = document.getElementById("modalClose");

  const seasonChip = document.getElementById("seasonChip");
  const dayChip = document.getElementById("dayChip");
  const timeChip = document.getElementById("timeChip");
  const seasonIcon = document.getElementById("seasonIcon");
  const seasonLabel = document.getElementById("seasonLabel");
  const dayLabel = document.getElementById("dayLabel");
  const timeIcon = document.getElementById("timeIcon");
  const timeLabelEl = document.getElementById("timeLabel");
  const weatherChip = document.getElementById("weatherChip");
  const weatherIcon = document.getElementById("weatherIcon");
  const weatherLabel = document.getElementById("weatherLabel");
  const seasonLineEl = document.getElementById("seasonLine");
  const birthdayCountdown = document.getElementById("birthdayCountdown");
  const birthdayCountdownText = document.getElementById("birthdayCountdownText");
  const festivalCountdown = document.getElementById("festivalCountdown");
  const festivalCountdownIcon = document.getElementById("festivalCountdownIcon");
  const festivalCountdownText = document.getElementById("festivalCountdownText");
  const cabinTitle = document.getElementById("cabinTitle");
  const footerQuote = document.getElementById("footerQuote");
  const soundBtn = document.getElementById("soundBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const aboutBtn = document.getElementById("aboutBtn");
  const shareBtn = document.getElementById("shareBtn");
  const versionBadge = document.getElementById("versionBadge");
  const changelogBtn = document.getElementById("changelogBtn");
  const actionBtn = document.getElementById("actionBtn");
  const placeQuickBtn = document.getElementById("placeQuickBtn");
  const placeQuickText = document.getElementById("placeQuickText");
  const sceneTransition = document.getElementById("sceneTransition");
  const sceneFade = document.getElementById("sceneFade");
  const sceneTransitionTitle = document.getElementById("sceneTransitionTitle");
  const sceneTransitionSub = document.getElementById("sceneTransitionSub");

  const previewFromUrl = D.getPreviewDateFromUrl();
  let previewDate = previewFromUrl ? new Date(previewFromUrl) : null;

  function nowDate() {
    return previewDate ? new Date(previewDate.getTime()) : new Date();
  }

  function loadData() {
    const fresh = JSON.parse(JSON.stringify(D.DEFAULTS));
    let saved = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (err) {
      saved = null;
    }
    if (!saved || typeof saved !== "object") {
      return { data: fresh, hadSaved: false };
    }
    const data = Object.assign({}, fresh, saved);
    data.names = Object.assign({}, fresh.names, saved.names || {});
    data.letterRead = Boolean(saved.letterRead);
    data.giftOpened = Boolean(saved.giftOpened);
    data.candlesBlown = Boolean(saved.candlesBlown);
    data.sound = Boolean(saved.sound);
    data.decor = DECOR.normalize(saved.decor);
    const savedCrop = saved.crop && typeof saved.crop === "object" ? saved.crop : {};
    data.crop = {
      spring: typeof savedCrop.spring === "string" ? savedCrop.spring : null,
      summer: typeof savedCrop.summer === "string" ? savedCrop.summer : null,
      autumn: typeof savedCrop.autumn === "string" ? savedCrop.autumn : null,
      winter: typeof savedCrop.winter === "string" ? savedCrop.winter : null
    };
    const fire = Number(saved.fireLevel);
    data.fireLevel = Math.max(1, Math.min(3, Number.isFinite(fire) ? Math.round(fire) : 1));
    data.flowersWatered = Boolean(saved.flowersWatered);
    data.specimens = Array.isArray(saved.specimens) ? saved.specimens.filter(function (s) { return typeof s === "string"; }) : [];
    data.birdsFed = Boolean(saved.birdsFed);
    data.radioOn = Boolean(saved.radioOn);
    data.lastTrack = typeof saved.lastTrack === "string" ? saved.lastTrack : "";
    data.diaryLast = typeof saved.diaryLast === "string" ? saved.diaryLast : "";
    data.fireLastMemory = Number.isFinite(Number(saved.fireLastMemory)) ? Number(saved.fireLastMemory) : -1;
    data.windChimeHits = Number.isFinite(Number(saved.windChimeHits)) ? Number(saved.windChimeHits) : 0;
    data.fishCaught = Array.isArray(saved.fishCaught) ? saved.fishCaught.filter(function (s) { return typeof s === "string"; }) : [];
    data.fishRecords = saved.fishRecords && typeof saved.fishRecords === "object" ? saved.fishRecords : {};
    data.foraged = Array.isArray(saved.foraged) ? saved.foraged.filter(function (s) { return typeof s === "string"; }) : [];
    data.gifts = Array.isArray(saved.gifts) ? saved.gifts.filter(function (g) { return g && typeof g === "object" && typeof g.id === "string"; }) : [];
    return { data, hadSaved: true };
  }

  const loaded = loadData();

  const state = {
    snapshot: D.getRealSnapshot(nowDate()),
    characters: {
      her: {
        id: "her",
        x: 185,
        y: 231,
        facing: "right",
        moving: false,
        anim: 0,
        hop: 0,
        blinkOffset: 0.4,
        path: null
      },
      him: {
        id: "him",
        x: 335,
        y: 158,
        facing: "left",
        moving: false,
        anim: 0,
        hop: 0,
        blinkOffset: 2.3,
        path: null
      }
    },
    controlled: "her",
    place: "inside",
    sit: null,
    sleeping: null,
    cutscene: false,
    modalOpen: false,
    modalKind: null,
    waterAnim: 0,
    fireAnim: 0,
    chimeAnim: 0,
    fireplaceMemory: "",
    pathStoryStep: 0,
    pathStoryTimer: 0,
    fade: 0,
    fadeDir: 0,
    fadeValue: 1,
    fishing: { phase: "idle", timer: 0, wait: 0, rain: false, season: "spring", weather: "sunny" },
    cakeLit: true,
    hover: null,
    marker: null,
    pending: null,
    near: null,
    speech: null,
    data: loaded.data,
    hadSaved: loaded.hadSaved,
    hasGreeted: false,
    input: { up: false, down: false, left: false, right: false },
    partnerHold: 0,
    companionTimer: 2.8,
    ambientHeartTimer: 7,
    lastSeasonKey: null,
    lastPhaseKey: null,
    lastHudKey: "",
    lastNearKey: null,
    lastStatus: ""
  };

  let modalOnClose = null;
  let toastTimer = null;
  let bubbleTimer = null;
  let hideBubbleTimer = null;
  let sleepTimers = [];
  let hoverTipTarget = null;

  const SPEED = 58;
  const COMPANION_SPEED = 40;
  const GRID = 6;
  const COLS = Math.ceil(W / GRID);
  const ROWS = Math.ceil(H / GRID);

  const SOLIDS = [
    { x: 32, y: 102, w: 98, h: 100 },  // bed
    { x: 384, y: 80, w: 70, h: 116 },  // fireplace
    { x: 238, y: 166, w: 88, h: 52 },  // table
    { x: 208, y: 198, w: 30, h: 28 },  // left chair
    { x: 326, y: 200, w: 30, h: 28 },  // right chair
    { x: 354, y: 176, w: 28, h: 24 },  // firewood
    { x: 26, y: 218, w: 34, h: 34 },   // plant
    { x: 496, y: 194, w: 112, h: 58 }, // reading-corner sofa
    { x: 88, y: 304, w: 56, h: 34 },   // tea nook table
    { x: 52, y: 320, w: 30, h: 17 },   // left floor cushion
    { x: 150, y: 322, w: 30, h: 17 },  // right floor cushion
    { x: 418, y: 330, w: 50, h: 30 }   // front door threshold
  ];

  const WAKE_LINES = {
    night: [
      "睡了一小会儿。灯还亮着，我也还在。",
      "晚安。现实的时间没有走快，但梦可以很长。",
      "醒啦？外面还是深夜，再躺一会儿也可以。"
    ],
    day: [
      "小憩一会儿也很好。醒来时，阳光还在原来的位置。",
      "做了个短短的梦，梦里也在这间小屋。",
      "醒啦？我一直在旁边。"
    ]
  };

  const LETTER_SEASON_LINES = {
    spring: "窗外的花开了。我想起你笑起来的样子，也是这样亮晶晶的。",
    summer: "夏天很热烈，但我最喜欢的，还是和你一起躲进小屋里的那阵凉风。",
    autumn: "秋天把日子烤成了蜂蜜色。我想和你慢慢过，慢慢变老。",
    winter: "外面下雪了。别怕冷，屋里有火，有我，还有一整晚的拥抱。"
  };

  const HOVER_LABELS = {
    bed: "床 · 躺下休息",
    chairLeft: "椅子 · 坐下休息",
    chairRight: "椅子 · 坐下休息",
    envelope: "桌上的信 · 读一读",
    gift: "生日礼物 · 拆开看看"
  };

  /* ------------------------------------------------------------------ *
   * helpers
   * ------------------------------------------------------------------ */

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pick(list, avoid) {
    if (!list || !list.length) return "";
    if (list.length === 1) return list[0];
    let value = list[Math.floor(Math.random() * list.length)];
    let guard = 0;
    while (value === avoid && guard < 8) {
      value = list[Math.floor(Math.random() * list.length)];
      guard++;
    }
    return value;
  }

  function himName() {
    return (state.data.names.him || "").trim() || "我";
  }

  function herName() {
    return (state.data.names.her || "").trim() || "你";
  }

  function otherKey() {
    return state.controlled === "her" ? "him" : "her";
  }

  function otherDisplay() {
    const key = otherKey();
    const custom = (state.data.names[key] || "").trim();
    if (custom) return custom;
    return key === "him" ? "他" : "她";
  }

  function controlledChar() {
    return state.characters[state.controlled];
  }

  function otherChar() {
    return state.characters[otherKey()];
  }

  function isDoorLocked() {
    return Boolean(window.CABIN_DOOR && window.CABIN_DOOR.isLocked());
  }

  function saveData() {
    try {
      const payload = Object.assign({}, state.data, { version: 1 });
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      // Private mode / blocked storage should never break the cabin.
    }
  }

  function applyIdentity() {
    const title = (state.data.cabinName || "").trim() || "我们的小屋";
    cabinTitle.textContent = title;
    document.title = title + (state.snapshot && state.snapshot.isBirthday ? " · 生日快乐" : " · 四季都和你一起");
  }

  /* ------------------------------------------------------------------ *
   * sound
   * ------------------------------------------------------------------ */

  const audio = (function () {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    let ac = null;
    let master = null;
    let enabled = Boolean(state.data.sound);
    let timer = null;
    let step = 0;
    const SCALES = {
      spring: [261.63, 329.63, 392.0, 440.0, 523.25],
      summer: [293.66, 369.99, 440.0, 493.88, 587.33],
      autumn: [220.0, 261.63, 329.63, 392.0, 440.0],
      winter: [174.61, 220.0, 261.63, 349.23, 392.0]
    };
    const PATTERN = [0, 2, 4, 3, 2, 4, 1, 0];

    function ensure() {
      if (!AudioCtor) return null;
      if (!ac) {
        ac = new AudioCtor();
        master = ac.createGain();
        master.gain.value = 0.085;
        master.connect(ac.destination);
      }
      if (ac.state === "suspended") ac.resume().catch(function () {});
      return ac;
    }

    function tone(freq, duration, type, volume, delay) {
      if (!enabled) return;
      const context = ensure();
      if (!context) return;
      const start = context.currentTime + (delay || 0);
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume || 0.04), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    }

    function next() {
      if (!enabled) return;
      window.clearTimeout(timer);
      if (!document.hidden && !state.modalOpen) {
        const scale = SCALES[state.snapshot.seasonKey] || SCALES.autumn;
        const phase = state.snapshot.phase.key;
        const slow = phase === "night" || phase === "evening";
        // Radio: if it is on, the notes follow the season/weather track list.
        const story = window.CABIN_STORY;
        let track = null;
        if (state.data.radioOn && story && story.tracksFor) {
          const list = story.tracksFor(state.snapshot.seasonKey, state.snapshot.weatherKey || "sunny");
          if (list && list.length) {
            let t = null;
            if (state.data.lastTrack) t = list.filter(function (x) { return x.id === state.data.lastTrack; })[0];
            if (!t) {
              t = list[Math.floor(Math.random() * list.length)];
              state.data.lastTrack = t.id;
              try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.assign({}, state.data, { version: 1 }))); } catch (err) {}
            }
            track = t;
          }
        }
        const notes = track ? PATTERN.map(function (n, i) { return scale[(n + step) % scale.length]; }) : PATTERN;
        const note = scale[PATTERN[step % PATTERN.length]] * (step % 8 >= 4 ? 2 : 1);
        tone(note, slow ? 2.1 : 1.6, "sine", 0.032);
        if (step % 4 === 0) {
          tone(scale[0] / 2, slow ? 2.8 : 2.2, "sine", 0.024);
        }
        if (step % 6 === 3) {
          tone(scale[4] * 2, 1.2, "triangle", 0.012);
        }
        step++;
      }
      const phase = state.snapshot.phase.key;
      timer = window.setTimeout(next, phase === "night" || phase === "evening" ? 2350 : 1750);
    }

    function setEnabled(on) {
      if (on && !AudioCtor) {
        showToast("这个浏览器暂时不支持小屋的声音。");
        return false;
      }
      enabled = Boolean(on);
      if (enabled) {
        ensure();
        window.clearTimeout(timer);
        next();
      } else {
        window.clearTimeout(timer);
      }
      updateSoundUi();
      return enabled;
    }

    function unlock() {
      if (enabled) {
        ensure();
        if (!timer) next();
      }
    }

    function sfx(name) {
      if (!enabled) return;
      if (name === "talk") {
        tone(523.25, 0.5, "triangle", 0.035, 0);
        tone(659.25, 0.65, "triangle", 0.028, 0.09);
      } else if (name === "letter") {
        tone(440, 0.6, "sine", 0.035, 0);
        tone(554.37, 0.7, "sine", 0.03, 0.1);
        tone(659.25, 0.9, "sine", 0.025, 0.2);
      } else if (name === "gift") {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          tone(f, 0.8, "triangle", 0.03, i * 0.08);
        });
      } else if (name === "sit") {
        tone(392, 0.7, "sine", 0.03, 0);
        tone(493.88, 0.8, "sine", 0.024, 0.08);
      } else if (name === "sleep") {
        tone(261.63, 1.6, "sine", 0.03, 0);
        tone(196, 2.0, "sine", 0.026, 0.18);
      } else if (name === "toggle") {
        tone(587.33, 0.4, "sine", 0.03, 0);
      } else if (name === "chime") {
        tone(1318.5, 1.4, "sine", 0.028, 0);
        tone(1567.98, 1.6, "sine", 0.022, 0.05);
        tone(2093.0, 1.8, "sine", 0.016, 0.11);
        tone(2637.0, 1.2, "sine", 0.01, 0.18);
      }
    }

    return {
      setEnabled,
      unlock,
      sfx,
      isEnabled: function () { return enabled; },
      supported: Boolean(AudioCtor)
    };
  })();

  function updateSoundUi() {
    const on = audio.isEnabled();
    soundBtn.classList.toggle("is-on", on);
    soundBtn.classList.toggle("is-off", !on);
    soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    soundBtn.setAttribute("aria-label", on ? "关闭背景音乐" : "开启背景音乐");
    soundBtn.title = on ? "关闭背景音乐" : "开启背景音乐";
  }

  function toggleSound() {
    const next = !audio.isEnabled();
    const applied = audio.setEnabled(next);
    if (applied === false) return;
    state.data.sound = next;
    if (!next) state.data.radioOn = false;
    saveData();
    if (next) audio.sfx("toggle");
    showToast(next ? "小屋的音乐响起来了。" : "小屋安静下来了。", 2200);
  }

  /* ------------------------------------------------------------------ *
   * time + hud
   * ------------------------------------------------------------------ */

  function updateSnapshot(force) {
    const previousSeason = state.lastSeasonKey;
    const previousPhase = state.lastPhaseKey;
    const snap = D.getRealSnapshot(nowDate());
    state.snapshot = snap;

    if (snap.isBirthday) {
      const birthdayYear = snap.date.getFullYear();
      if (state.data.candlesYear !== birthdayYear) {
        state.data.candlesYear = birthdayYear;
        state.data.candlesBlown = false;
        saveData();
      }
    }
    state.cakeLit = Boolean(snap.isBirthday && !state.data.candlesBlown);

    const hudKey = [
      snap.seasonKey,
      snap.dateLabel,
      snap.timeLabel,
      snap.phase.key,
      snap.daysToNext,
      snap.weatherKey
    ].join("|");

    if (force || hudKey !== state.lastHudKey) {
      state.lastHudKey = hudKey;
      applyHud(snap);
    }

    if (previousSeason && previousSeason !== snap.seasonKey) {
      onSeasonChange(snap);
    }
    if (previousPhase && previousPhase !== snap.phase.key) {
      onPhaseChange(snap);
    }

    state.lastSeasonKey = snap.seasonKey;
    state.lastPhaseKey = snap.phase.key;
  }

  function applyHud(snap) {
    document.body.dataset.season = snap.seasonKey;
    seasonIcon.textContent = snap.season.icon;
    seasonLabel.textContent = snap.season.name;
    dayLabel.textContent = snap.dateLabel;
    timeIcon.textContent = snap.phase.icon;
    timeLabelEl.textContent = snap.timeLabel;
    if (weatherChip && weatherIcon && weatherLabel && snap.weather) {
      weatherIcon.textContent = snap.weather.icon;
      weatherLabel.textContent = snap.weather.name;
      weatherChip.title = "今天" + snap.weather.name + "：" + snap.weather.desc + " · 点开看看窗外";
      weatherChip.setAttribute("aria-label", "今天" + snap.weather.name + "，点开看看窗外");
      weatherChip.dataset.weather = snap.weather.key;
    }
    const todayFestival = snap.todayFestivals && snap.todayFestivals[0];
    seasonLineEl.textContent = snap.isBirthday
      ? (todayFestival ? "今天是生日，也是" + todayFestival.name + "。" + todayFestival.note : "今天是生日。桌上有只属于你的蛋糕。")
      : (todayFestival ? "今天是" + todayFestival.name + "。" + todayFestival.note : snap.season.subtitle);
    if (birthdayCountdown && birthdayCountdownText) {
      const countdownText = snap.isBirthday
        ? "今天生日 · 蛋糕在桌上"
        : "距离生日还有 " + snap.daysUntilBirthday + " 天";
      birthdayCountdownText.textContent = countdownText;
      birthdayCountdown.classList.toggle("is-today", snap.isBirthday);
      birthdayCountdown.title = snap.isBirthday
        ? "生日快乐，桌上有蛋糕"
        : "生日是 " + snap.birthdayLabel + "，还有 " + snap.daysUntilBirthday + " 天";
      birthdayCountdown.setAttribute("aria-label", countdownText);
    }
    if (festivalCountdown && festivalCountdownText) {
      const nextFestival = snap.nextFestival;
      if (todayFestival) {
        festivalCountdownText.textContent = "今天" + todayFestival.name;
        festivalCountdown.classList.add("is-today");
        festivalCountdown.title = "今天" + todayFestival.name + "：" + todayFestival.note;
        if (festivalCountdownIcon) festivalCountdownIcon.textContent = todayFestival.icon;
      } else if (nextFestival) {
        festivalCountdownText.textContent = "距离" + nextFestival.name + "还有 " + nextFestival.days + " 天";
        festivalCountdown.classList.remove("is-today");
        festivalCountdown.title = nextFestival.name + "：" + nextFestival.note + " · 点击看全部节日";
        if (festivalCountdownIcon) festivalCountdownIcon.textContent = nextFestival.icon;
      } else {
        festivalCountdownText.textContent = "传统节日";
        festivalCountdown.classList.remove("is-today");
        if (festivalCountdownIcon) festivalCountdownIcon.textContent = "🏮";
      }
      festivalCountdown.setAttribute("aria-label", festivalCountdownText.textContent + "，查看全部节日");
    }
    footerQuote.textContent = snap.isBirthday
      ? "今天是生日 · 蛋糕和灯都为你亮着"
      : (todayFestival
        ? "今天是" + todayFestival.name + " · 小屋换上了节日装饰"
        : "四季与现实同步 · 距离" + snap.nextSeason.name + "还有 " + snap.daysToNext + " 天");
    document.title = (state.data.cabinName || "我们的小屋") + (snap.isBirthday ? " · 生日快乐" : " · 四季都和你一起");

    seasonChip.title = snap.season.name + " · 点开看看此刻的四季";
    dayChip.title = snap.weekday + " · 现实时间 " + snap.dateLabel;
    timeChip.title = snap.phase.name + " · 现实时间 " + snap.timeLabel;
    dayChip.setAttribute("aria-label", "现实日期 " + snap.dateLabel + " " + snap.weekday);
    timeChip.setAttribute("aria-label", "现实时间 " + snap.timeLabel + "，" + snap.phase.name);
  }

  function onSeasonChange(snap) {
    state.lastSeasonKey = snap.seasonKey;
    seasonFlash.classList.remove("is-active");
    void seasonFlash.offsetWidth;
    seasonFlash.classList.add("is-active");
    window.setTimeout(function () { seasonFlash.classList.remove("is-active"); }, 950);
    if (!state.modalOpen && !state.cutscene && !isDoorLocked()) {
      showToast("季节走到了" + snap.season.name + "。小屋换了一种颜色。", 3600);
      window.setTimeout(function () {
        if (!state.modalOpen && !state.cutscene && !isDoorLocked() && !state.speech) {
          showBubble("him", D.SEASON_ENTER_LINES[snap.seasonKey], 6200);
        }
      }, 900);
    }
  }

  function onPhaseChange(snap) {
    if (!state.modalOpen && !state.cutscene && !isDoorLocked()) {
      showToast(snap.phase.hint, 3200);
    }
  }

  /* ------------------------------------------------------------------ *
   * pathfinding + movement
   * ------------------------------------------------------------------ */

  function isWalkable(x, y, radius) {
    const r = radius == null ? 5 : radius;
    if (isPond() && window.CABIN_POND) {
      const b = window.CABIN_POND.BOUNDS;
      return x >= b.left + r && x <= b.right - r && y >= b.top + r && y <= b.bottom - r;
    }
    if (isForest() && window.CABIN_FOREST) {
      const b = window.CABIN_FOREST.BOUNDS;
      return x >= b.left + r && x <= b.right - r && y >= b.top + r && y <= b.bottom - r;
    }
    if (isAtticSide() && window.CABIN_ATTIC) {
      const b = state.place === "cellar" ? window.CABIN_ATTIC.CELLAR_BOUNDS : window.CABIN_ATTIC.ATTIC_BOUNDS;
      if (x < b.left + r || x > b.right - r || y < b.top + r || y > b.bottom - r) return false;
      const solids = state.place === "cellar" ? window.CABIN_ATTIC.CELLAR_SOLIDS : window.CABIN_ATTIC.ATTIC_SOLIDS;
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        if (x + r > s.x && x - r < s.x + s.w && y + r > s.y && y - r < s.y + s.h) return false;
      }
      return true;
    }
    const outside = isOutside() && O;
    const areas = outside ? O.SOLIDS : SOLIDS;
    if (outside) {
      const b = O.bounds;
      if (x < b.left + r || x > b.right - r || y < b.top + r || y > b.bottom - r) return false;
    } else if (x < 30 + r || x > W - 30 - r || y < 118 + r || y > H - 18 - r) {
      return false;
    }
    for (let i = 0; i < areas.length; i++) {
      const s = areas[i];
      if (x + r > s.x && x - r < s.x + s.w && y + r > s.y && y - r < s.y + s.h) {
        return false;
      }
    }
    return true;
  }

  function cellCenter(cx, cy) {
    return { x: cx * GRID + GRID / 2, y: cy * GRID + GRID / 2 };
  }

  function nearestCell(x, y) {
    const baseX = clamp(Math.floor(x / GRID), 0, COLS - 1);
    const baseY = clamp(Math.floor(y / GRID), 0, ROWS - 1);
    let best = null;
    let bestDist = Infinity;
    for (let ring = 0; ring <= 10; ring++) {
      for (let dy = -ring; dy <= ring; dy++) {
        for (let dx = -ring; dx <= ring; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
          const cx = baseX + dx;
          const cy = baseY + dy;
          if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) continue;
          const center = cellCenter(cx, cy);
          if (!isWalkable(center.x, center.y, 5)) continue;
          const d = (center.x - x) * (center.x - x) + (center.y - y) * (center.y - y);
          if (d < bestDist) {
            bestDist = d;
            best = { cx, cy, x: center.x, y: center.y };
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  function lineClear(x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / 3));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      if (!isWalkable(x0 + dx * t, y0 + dy * t, 5)) return false;
    }
    return true;
  }

  function findPath(sx, sy, tx, ty) {
    const start = nearestCell(sx, sy);
    const goal = nearestCell(tx, ty);
    if (!start || !goal) return null;
    const startIdx = start.cy * COLS + start.cx;
    const goalIdx = goal.cy * COLS + goal.cx;
    if (startIdx === goalIdx) {
      return [{ x: goal.x, y: goal.y }];
    }

    const total = COLS * ROWS;
    const g = new Float32Array(total);
    g.fill(Infinity);
    const came = new Int32Array(total);
    came.fill(-1);
    const closed = new Uint8Array(total);
    const heap = [];

    function heuristic(cx, cy) {
      return Math.hypot(cx - goal.cx, cy - goal.cy);
    }

    function heapPush(item) {
      heap.push(item);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p].f <= heap[i].f) break;
        const temp = heap[p];
        heap[p] = heap[i];
        heap[i] = temp;
        i = p;
      }
    }

    function heapPop() {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length && last) {
        heap[0] = last;
        let i = 0;
        for (;;) {
          const l = i * 2 + 1;
          const r = l + 1;
          let smallest = i;
          if (l < heap.length && heap[l].f < heap[smallest].f) smallest = l;
          if (r < heap.length && heap[r].f < heap[smallest].f) smallest = r;
          if (smallest === i) break;
          const temp = heap[i];
          heap[i] = heap[smallest];
          heap[smallest] = temp;
          i = smallest;
        }
      }
      return top;
    }

    g[startIdx] = 0;
    heapPush({ idx: startIdx, f: heuristic(start.cx, start.cy) });

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]
    ];

    while (heap.length) {
      const current = heapPop();
      if (!current) break;
      const idx = current.idx;
      if (closed[idx]) continue;
      closed[idx] = 1;
      if (idx === goalIdx) break;

      const cx = idx % COLS;
      const cy = Math.floor(idx / COLS);
      for (let i = 0; i < dirs.length; i++) {
        const dir = dirs[i];
        const nx = cx + dir[0];
        const ny = cy + dir[1];
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const center = cellCenter(nx, ny);
        if (!isWalkable(center.x, center.y, 5)) continue;
        if (dir[0] !== 0 && dir[1] !== 0) {
          const sideA = cellCenter(cx + dir[0], cy);
          const sideB = cellCenter(cx, cy + dir[1]);
          if (!isWalkable(sideA.x, sideA.y, 5) || !isWalkable(sideB.x, sideB.y, 5)) continue;
        }
        const nIdx = ny * COLS + nx;
        if (closed[nIdx]) continue;
        const tentative = g[idx] + dir[2];
        if (tentative < g[nIdx]) {
          g[nIdx] = tentative;
          came[nIdx] = idx;
          heapPush({ idx: nIdx, f: tentative + heuristic(nx, ny) });
        }
      }
    }

    if (came[goalIdx] === -1 && goalIdx !== startIdx) return null;

    const cells = [];
    let cursor = goalIdx;
    let guard = 0;
    while (cursor !== -1 && guard < total + 5) {
      const cx = cursor % COLS;
      const cy = Math.floor(cursor / COLS);
      cells.push(cellCenter(cx, cy));
      if (cursor === startIdx) break;
      cursor = came[cursor];
      guard++;
    }
    if (guard >= total + 5) return null;
    cells.reverse();

    const points = [];
    let anchorX = sx;
    let anchorY = sy;
    let i = 0;
    while (i < cells.length) {
      let j = cells.length - 1;
      for (; j > i; j--) {
        if (lineClear(anchorX, anchorY, cells[j].x, cells[j].y)) break;
      }
      const pt = cells[j];
      points.push(pt);
      anchorX = pt.x;
      anchorY = pt.y;
      i = j + 1;
    }
    return points;
  }

  function moveCharacter(ch, vx, vy, dt, speed) {
    const mag = Math.hypot(vx, vy);
    if (!mag) {
      ch.moving = false;
      return false;
    }
    const step = speed * dt;
    const nx = (vx / mag) * step;
    const ny = (vy / mag) * step;
    let moved = false;

    if (isWalkable(ch.x + nx, ch.y, 4.5)) {
      ch.x += nx;
      moved = true;
    }
    if (isWalkable(ch.x, ch.y + ny, 4.5)) {
      ch.y += ny;
      moved = true;
    }

    if (Math.abs(nx) > 0.05) ch.facing = nx > 0 ? "right" : "left";
    ch.moving = moved;
    if (moved) {
      ch.anim += dt * 1.35;
    }
    return moved;
  }

  function followPath(ch, dt, speed, onDone) {
    if (!ch.path || !ch.path.length) return false;
    const target = ch.path[0];
    const dx = target.x - ch.x;
    const dy = target.y - ch.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 2.2) {
      ch.x = target.x;
      ch.y = target.y;
      ch.path.shift();
      if (!ch.path.length) {
        ch.path = null;
        ch.moving = false;
        if (onDone) onDone();
      }
      return true;
    }

    const beforeX = ch.x;
    const beforeY = ch.y;
    const step = Math.min(dist, speed * dt);
    const moved = moveCharacter(ch, dx, dy, dt, speed);
    if (!moved || (Math.abs(ch.x - beforeX) < 0.01 && Math.abs(ch.y - beforeY) < 0.01)) {
      // If a corner is too tight, stop rather than vibrate forever.
      ch.path = null;
      ch.moving = false;
      return false;
    }
    if (step < 0.01) return true;
    return true;
  }

  function beginKeyboardMove() {
    if (state.modalOpen || state.cutscene || state.sleeping) return false;
    if (state.sit) standUp(false);
    const ch = controlledChar();
    if (ch) ch.path = null;
    state.pending = null;
    state.marker = null;
    return true;
  }

  function inputVector() {
    const left = state.input.left ? 1 : 0;
    const right = state.input.right ? 1 : 0;
    const up = state.input.up ? 1 : 0;
    const down = state.input.down ? 1 : 0;
    return { x: right - left, y: down - up };
  }

  function updateControlled(dt) {
    if (isDoorLocked() || state.modalOpen || state.cutscene || state.sleeping) {
      const ch = controlledChar();
      if (ch) ch.moving = false;
      return;
    }
    const ch = controlledChar();
    if (!ch) return;
    if (state.sit) {
      ch.moving = false;
      return;
    }
    // while a line is in the water, the angler stays put until they reel in
    if (isPond() && state.fishing && state.fishing.phase !== "idle") {
      ch.moving = false;
      ch.path = null;
      return;
    }

    const vec = inputVector();
    if (vec.x || vec.y) {
      if (ch.path) ch.path = null;
      state.pending = null;
      state.marker = null;
      moveCharacter(ch, vec.x, vec.y, dt, SPEED);
      return;
    }

    if (ch.path) {
      followPath(ch, dt, SPEED, onControlledPathDone);
    } else {
      ch.moving = false;
    }
  }

  function onControlledPathDone() {
    const pending = state.pending;
    if (!pending) return;
    const ch = controlledChar();
    if (!ch) {
      state.pending = null;
      state.marker = null;
      return;
    }

    if (pending.type === "partner") {
      const other = otherChar();
      if (other && Math.hypot(ch.x - other.x, ch.y - other.y) < 48) {
        state.pending = null;
        state.marker = null;
        talkToPartner();
      } else {
        state.pending = null;
        state.marker = null;
        showToast("他刚刚走开了一点，再点一次吧。", 2300);
      }
      return;
    }

    const layout = currentLayout()[pending.key];
    if (!layout) {
      state.pending = null;
      state.marker = null;
      return;
    }
    const target = layout.interact;
    const dist = Math.hypot(ch.x - target.x, ch.y - target.y);
    state.pending = null;
    state.marker = null;
    if (dist <= 38) {
      performInteraction(pending.key);
    } else {
      showToast("再靠近一点，才能碰到它。", 2200);
    }
  }

  function updateCompanion(dt) {
    if (isDoorLocked() || state.modalOpen || state.cutscene || state.sleeping) {
      const other = otherChar();
      if (other) other.moving = false;
      return;
    }
    const partner = otherChar();
    const leader = controlledChar();
    if (!partner || !leader) return;

    state.partnerHold = Math.max(0, state.partnerHold - dt);
    if (state.partnerHold > 0) {
      partner.moving = false;
      return;
    }

    if (partner.path) {
      followPath(partner, dt, COMPANION_SPEED, null);
      return;
    }

    const dist = Math.hypot(partner.x - leader.x, partner.y - leader.y);
    const desired = state.sit ? 39 : 48;
    if (dist < desired + 12) {
      partner.moving = false;
      return;
    }

    state.companionTimer -= dt;
    if (state.companionTimer > 0) {
      partner.moving = false;
      return;
    }
    state.companionTimer = 0.8;

    const angle = Math.atan2(partner.y - leader.y, partner.x - leader.x);
    const targetX = leader.x + Math.cos(angle) * desired;
    const targetY = leader.y + Math.sin(angle) * desired * 0.8;
    const path = findPath(partner.x, partner.y, targetX, targetY);
    if (path) {
      partner.path = path;
      followPath(partner, dt, COMPANION_SPEED, null);
    }
  }

  function updateCharacters(dt) {
    if (isDoorLocked()) {
      state.characters.her.moving = false;
      state.characters.him.moving = false;
      refreshNear();
      updateBubblePosition();
      return;
    }
    if (state.waterAnim > 0) state.waterAnim = Math.max(0, state.waterAnim - dt * 0.9);
    if (state.fireAnim > 0) state.fireAnim = Math.max(0, state.fireAnim - dt * 0.8);
    if (state.chimeAnim > 0) state.chimeAnim = Math.max(0, state.chimeAnim - dt * 0.8);
    if (state.pathStoryTimer > 0) state.pathStoryTimer -= dt;
    updateFishing(dt);
    if (isPond() && state.fishing && state.fishing.phase !== "idle") {
      const ch = controlledChar();
      if (ch) {
        if (state.fishing.phase === "bite") ch.hop = Math.max(ch.hop, 1.2 + Math.sin(performance.now() / 90) * 0.6);
        ch.moving = false;
        ch.path = null;
      }
    }
    if (isOutside() && O.updateGate) O.updateGate(dt, state.characters);
    else if (O.updateGate) O.updateGate(dt, null);
    updateControlled(dt);
    updateCompanion(dt);
    Object.keys(state.characters).forEach(function (key) {
      const ch = state.characters[key];
      ch.hop = Math.max(0, ch.hop - dt * 10);
    });
    refreshNear();
    updateBubblePosition();
    if (state.speech && performance.now() > state.speech.until) {
      hideBubble();
    }
    if (state.partnerHold <= 0) {
      state.ambientHeartTimer -= dt;
      if (state.ambientHeartTimer <= 0) {
        state.ambientHeartTimer = 10 + Math.random() * 8;
        const other = otherChar();
        if (otherKey() === "him" && other && Math.hypot(other.x - controlledChar().x, other.y - controlledChar().y) < 110) {
          S.burstHearts(other.x, other.y - 28, 1);
        }
      }
    }
  }

  /* ------------------------------------------------------------------ *
   * proximity + interaction
   * ------------------------------------------------------------------ */

  function isOutside() {
    return state.place === "outdoor";
  }

  function isPond() {
    return state.place === "pond";
  }

  function isForest() {
    return state.place === "forest";
  }

  function isFarPlace() {
    return isOutside() || isPond() || isForest();
  }

  function isAtticSide() {
    return state.place === "attic" || state.place === "cellar";
  }

  function currentLayout() {
    if (isAtticSide() && window.CABIN_ATTIC) {
      return state.place === "cellar" ? window.CABIN_ATTIC.CELLAR_LAYOUT : window.CABIN_ATTIC.ATTIC_LAYOUT;
    }
    if (isPond() && window.CABIN_POND) return window.CABIN_POND.LAYOUT;
    if (isForest() && window.CABIN_FOREST) return window.CABIN_FOREST.LAYOUT;
    return isOutside() && O ? O.LAYOUT : S.LAYOUT;
  }

  function setPlaceUi() {
    if (placeQuickText) placeQuickText.textContent = isOutside() ? "回屋" : isAtticSide() ? "回小屋" : isFarPlace() ? "回院子" : "去院子";
    if (placeQuickBtn) {
      placeQuickBtn.setAttribute("aria-label", isFarPlace() ? (isOutside() ? "回到小屋" : "回到院子") : isAtticSide() ? "回到小屋" : "去院子里走走");
      placeQuickBtn.classList.toggle("is-outside", isFarPlace() || isAtticSide());
    }
  }

  let placeTimerA = null;
  let placeTimerB = null;

  // Smooth cross-fade between scenes. The old scene stays visible underneath,
  // a dark veil fades in, the world switches at full darkness, then fades out.
  function goToPlace(target) {
    if (isDoorLocked() || state.modalOpen || state.sleeping || state.cutscene) return;
    if (["inside", "outdoor", "attic", "cellar", "pond", "forest"].indexOf(target) === -1) return;
    if (state.place === target) return;
    if (state.sit) standUp(false);

    clearInputs();
    clearHover();
    hideBubble(true);
    state.pending = null;
    state.marker = null;
    state.near = null;
    state.lastNearKey = null;
    state.cutscene = true;
    state.fishing = { phase: "idle", timer: 0, wait: 0, rain: false, season: "spring", weather: "sunny" };

    const leavingToOut = target === "outdoor";
    const leavingToAttic = target === "attic" || target === "cellar";
    const leavingToPond = target === "pond";
    const leavingToForest = target === "forest";

    // v2.1: fade out the current scene into warm darkness, switch underneath,
    // then fade the new pre-rendered scene back in. All timing is JS-driven.
    if (sceneFade) {
      sceneFade.style.transition = "opacity 430ms ease-in";
      sceneFade.style.opacity = "1";
    }
    if (sceneTransition) sceneTransition.hidden = true;

    window.clearTimeout(placeTimerA);
    window.clearTimeout(placeTimerB);
    placeTimerA = window.setTimeout(function () {
      state.place = target;
      const lead = controlledChar();
      const follow = otherChar();
      if (leavingToOut) {
        if (lead) { lead.x = 158; lead.y = 232; lead.facing = "down"; lead.moving = false; lead.path = null; lead.hop = 0; }
        if (follow) { follow.x = 198; follow.y = 236; follow.facing = "down"; follow.moving = false; follow.path = null; follow.hop = 0; }
      } else if (leavingToPond) {
        if (lead) { lead.x = 450; lead.y = 312; lead.facing = "right"; lead.moving = false; lead.path = null; lead.hop = 0; }
        if (follow) { follow.x = 410; follow.y = 326; follow.facing = "right"; follow.moving = false; follow.path = null; follow.hop = 0; }
      } else if (leavingToForest) {
        if (lead) { lead.x = 300; lead.y = 318; lead.facing = "right"; lead.moving = false; lead.path = null; lead.hop = 0; }
        if (follow) { follow.x = 262; follow.y = 326; follow.facing = "right"; follow.moving = false; follow.path = null; follow.hop = 0; }
      } else if (leavingToAttic) {
        if (lead) { lead.x = 320; lead.y = 250; lead.facing = "down"; lead.moving = false; lead.path = null; lead.hop = 0; }
        if (follow) { follow.x = 288; follow.y = 256; follow.facing = "down"; follow.moving = false; follow.path = null; follow.hop = 0; }
      } else {
        if (lead) { lead.x = 442; lead.y = 316; lead.facing = "up"; lead.moving = false; lead.path = null; lead.hop = 0; }
        if (follow) { follow.x = 410; follow.y = 316; follow.facing = "up"; follow.moving = false; follow.path = null; follow.hop = 0; }
      }
      state.companionTimer = 1.2;
      state.partnerHold = 0;
      setPlaceUi();
      updateStatus();
      refreshNear();
      // warm the new scene's pre-rendered pixel background while still dark
      S.draw(ctx, state, performance.now(), 0.016);

      placeTimerB = window.setTimeout(function () {
        if (sceneFade) {
          sceneFade.style.transition = "opacity 560ms ease-out";
          sceneFade.style.opacity = "0";
        }
        state.cutscene = false;
        updateStatus();
        refreshNear();
      }, 180);
    }, 450);
  }

  function outdoorFlavor(key) {
    const season = state.snapshot.seasonKey;
    const fieldLines = {
      spring: "北方的春天，菜地里有菠菜、小白菜、小葱、韭菜和豌豆，还种下了春萝卜。",
      summer: "夏天的北方菜地最热闹：玉米、西红柿、黄瓜、豆角、茄子和辣椒都长起来了。",
      autumn: "秋收啦：大白菜、萝卜、胡萝卜、南瓜和玉米，北方人开始准备冬储菜了。",
      winter: "北方冬天的露地菜园，盖着雪的冬小麦和越冬大蒜在等春天。"
    };
    const gardenLines = {
      spring: "花圃里有迎春、郁金香、二月兰和芍药，春天一下子热闹起来。",
      summer: "月季、向日葵、百日草和牵牛花，把北方的夏天开得热热闹闹。",
      autumn: "秋天的花圃是菊花的舞台，还有大丽花、一串红和鸡冠花。",
      winter: "雪里的腊梅开了小黄花，南天竹挂着红果，花圃在静静等春。"
    };
    const treeLines = {
      spring: "新芽和花落在树梢上，风一吹，像下了一场春天的小雪。",
      summer: "树荫底下很凉快，风一吹，叶子沙沙地响，花也轻轻摇。",
      autumn: "树叶黄了，落了一地金黄，像给院子铺了一小块毯子。",
      winter: "树枝上挂着雪，几颗红果在风里轻轻晃呀晃。"
    };
    let line;
    if (key === "field") line = fieldLines[season];
    else if (key === "garden") line = gardenLines[season];
    else if (key === "tree") line = treeLines[season];
    else if (key === "mailbox") line = "信箱里躺着一封还没寄出的信，收信人写着你的名字。";
    else if (key === "well") line = "井水清清凉凉的，井口映着一小块蓝天。";
    else if (key === "gate") {
      const gateLines = {
        spring: "小院门爬上了新叶和小花，藤蔓在风里轻轻晃。",
        summer: "小院门上绿藤缠绕，开满了粉白色的小花。",
        autumn: "小院门的藤蔓染成了金黄，挂着小灯笼一样的果实。",
        winter: "小院门落满了雪，挂着几颗红果，等着春天再发芽。"
      };
      line = gateLines[season] || "小院门上缠着绿藤，门楣上刻着一颗小小的心。";
    }
    else line = "在院子里的长椅上坐一会儿，风里都是青草和泥土的味道。";
    showBubble(state.controlled, line, 4400);
    const ch = controlledChar();
    if (ch) ch.hop = 1.8;
    if (ch) S.burstHearts(ch.x, ch.y - 30, 4);
    audio.sfx("talk");
  }

  function waterFlowers() {
    const already = Boolean(state.data.flowersWatered);
    state.data.flowersWatered = true;
    state.waterAnim = 1;
    saveData();
    showBubble(state.controlled, already
      ? "又给小雏菊浇了一点水，花瓣上挂着亮晶晶的水珠。"
      : "给小雏菊浇了水，叶子一下子精神了，花也开得更大了。", 4400);
    const ch = controlledChar();
    if (ch) ch.hop = 1.5;
    if (ch) S.burstHearts(ch.x, ch.y - 30, 3);
    audio.sfx("toggle");
    refreshNear();
  }

  function addFirewood() {
    const before = state.data.fireLevel || 2;
    const next = Math.min(3, before + 1);
    state.data.fireLevel = next;
    state.fireAnim = 1;
    saveData();
    let line;
    if (next === 3) line = "添了一把柴，火苗一下子窜高了，整间屋子都暖烘烘的。";
    else if (next === 2) line = "添了柴，壁炉里的火旺起来了。";
    else line = "火已经烧得很旺啦，再添就要把屋子烤热了。";
    showBubble(state.controlled, line, 4400);
    // winter: once the fire is really going, a memory from past winters drifts up
    if (state.snapshot.seasonKey === "winter" && next >= 2) {
      const memories = window.CABIN_STORY ? window.CABIN_STORY.FIRE_MEMORIES : [];
      if (memories.length) {
        let idx = state.data.fireLastMemory;
        let tries = 0;
        while (idx === state.data.fireLastMemory && tries < 10 && memories.length > 1) {
          idx = Math.floor(Math.random() * memories.length);
          tries++;
        }
        state.data.fireLastMemory = idx;
        saveData();
        state.fireplaceMemory = memories[idx];
        window.setTimeout(function () {
          if (!state.modalOpen && !state.cutscene && !state.speech) {
            showBubble("him", state.fireplaceMemory, 6200);
            const ch2 = controlledChar();
            if (ch2) S.burstHearts(ch2.x, ch2.y - 30, 3);
          }
        }, 900);
      }
    }
    const ch = controlledChar();
    if (ch) ch.hop = 1.5;
    audio.sfx("toggle");
    refreshNear();
  }

  function openCropPicker() {
    if (state.modalOpen) return;
    openModal("crops", buildCropHtmlForCurrent());
  }

  function onCropChoice(event) {
    const button = event.target && event.target.closest ? event.target.closest("[data-crop-id]") : null;
    if (!button) return;
    const id = button.getAttribute("data-crop-id");
    const season = state.snapshot.seasonKey;
    state.data.crop[season] = id === "auto" ? null : id;
    saveData();
    const scroll = modal.scrollTop;
    const fromDecor = state.modalKind === "decor";
    modalContent.innerHTML = fromDecor ? buildDecorHtml() : buildCropHtmlForCurrent();
    modal.scrollTop = scroll;
    const next = modalContent.querySelector('[data-crop-id="' + id + '"]');
    if (next) next.focus({ preventScroll: true });
    audio.sfx("toggle");
    refreshNear();
  }

  function buildCropHtmlForCurrent() {
    const season = state.snapshot.seasonKey;
    const items = window.CABIN_CROPS.list(season);
    const selected = state.data.crop[season] || "auto";
    const cards = items.map(function (item) {
      const active = item.id === selected;
      return '<button class="crop-option' + (active ? " is-active" : "") + '" type="button" data-crop-id="' + esc(item.id) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        '<span class="crop-icon" aria-hidden="true">' + esc(item.icon) + "</span>" +
        '<span class="crop-name">' + esc(item.name) + "</span>" +
        '<span class="crop-tip">' + esc(item.tip) + "</span>" +
        "</button>";
    }).join("");
    return [
      '<p class="modal-kicker">FIELD · 小菜地</p>',
      '<h2 id="modalTitle">今年种点什么？</h2>',
      '<p class="modal-sub">现在是小屋里的' + esc(state.snapshot.season.name) + '，点一种北方当季的菜，菜地会立刻种满它。</p>',
      '<div class="crop-grid">' + cards + "</div>",
      '<button class="crop-auto' + (selected === "auto" ? " is-active" : "") + '" type="button" data-crop-id="auto" aria-pressed="' + (selected === "auto" ? "true" : "false") + '">🌱 跟随默认：每季混种几样</button>',
      '<p class="real-note">选择会保存在这台设备上，每个季节各记一种；到了下一个季节会自动换成当季可选的新菜。</p>',
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>种好啦</button></div>'
    ].join("");
  }

  function indoorFlavor(key) {
    let line;
    if (key === "window") {
      const windowLines = {
        spring: "窗外的花开了，风把春天吹进屋里来了。",
        summer: "窗外的树叶绿得发亮，蝉声一阵一阵的。",
        autumn: "窗外有金黄的落叶，风里带着一点凉意。",
        winter: "窗外飘着雪，屋里暖烘烘的，玻璃上起了薄雾。"
      };
      line = windowLines[state.snapshot.seasonKey] || "窗外的风正轻轻吹着。";
    } else if (key === "bookshelf") {
      line = pick([
        "书架上有本翻到一半的书，扉页上写着你的名字。",
        "随手抽出一本旧书，里面夹着一片干了的枫叶。",
        "书脊上落着一点阳光，像有人刚刚翻过。"
      ]);
    } else if (key === "sofa") {
      line = pick([
        "在沙发上靠一会儿，软软的，像把一整天的疲惫都放下了。",
        "沙发上还留着晒过太阳的味道。"
      ]);
    } else if (key === "tea") {
      line = pick([
        "茶壶里温着热茶，倒一杯，慢慢喝。",
        "热茶冒着白气，手心也暖起来了。"
      ]);
    } else {
      line = pick([
        "落地灯亮着暖黄的光，把阅读角照成一小块黄昏。",
        "灯下的书页是暖的，连时间都慢了下来。"
      ]);
    }
    showBubble(state.controlled, line, 4200);
    const ch = controlledChar();
    if (ch) ch.hop = 1.5;
    if (ch) S.burstHearts(ch.x, ch.y - 30, 3);
    audio.sfx("talk");
  }

  function actionLabel(key) {
    if (key === "door") return isOutside() ? "回小屋" : "去院子里走走";
    if (key === "field") return "去菜地种点东西";
    if (key === "garden") return "看看花圃";
    if (key === "bench") return "在院子里歇一会儿";
    if (key === "tree") return "在树下待一会儿";
    if (key === "mailbox") return "看看信箱";
    if (key === "well") return "看看水井";
    if (key === "gate") return "看看小院门";
    if (key === "window") return "看看窗外";
    if (key === "bookshelf") return "翻一翻书架";
    if (key === "sofa") return "在沙发上靠一会儿";
    if (key === "tea") return "倒一杯热茶";
    if (key === "lamp") return "看看落地灯";
    if (key === "flowers") return state.data.flowersWatered ? "再给花浇点水" : "给窗台的花浇水";
    if (key === "fireplace") return "给壁炉添柴火";
    if (key === "diary") return "翻翻小屋日记";
    if (key === "radio") return state.data.radioOn ? "关掉收音机" : "打开收音机";
    if (key === "postcard") return "看看季节明信片";
    if (key === "windchime") return "碰一下风铃";
    if (key === "versionplaque") return "看看小屋版本";
    if (key === "attic") return "推开活板门，爬上阁楼";
    if (key === "cellar") return "掀开盖板，下去地窖";
    if (key === "birdfeeder") return state.data.birdsFed ? "再喂喂小鸟" : "给窗台的小鸟喂食";
    if (key === "pond") return "沿着小路去小池塘";
    if (key === "forest") return "去林间角落看看";
    if (key === "fish") {
      const f = state.fishing || {};
      if (f.phase === "bite") return "提竿！鱼上钩了";
      if (f.phase === "waiting") return "收竿（正在等鱼）";
      if (f.phase === "landed") return "把鱼收进鱼篓";
      return "在池塘边钓鱼";
    }
    if (key === "guide") return "看看池塘边的鱼牌";
    if (key === "back") return isPond() ? "回院子" : isForest() ? "回院子" : "回到小屋";
    if (key === "twig") return "捡一根枯枝";
    if (key === "berry") return "摘一把野果";
    if (key === "mushroom") return "采一朵蘑菇";
    if (key === "display") return "看看收到的礼物和旧照片";
    if (key === "cabinet") return "打开标本柜";
    if (key === "box") return "翻翻旧箱子";
    if (key === "album") return "翻开旧相册";
    if (key === "hatch") return "回到小屋";
    if (key === "jars") return "看看腌菜坛子";
    if (key === "barrels") return "敲敲木桶";
    if (key === "potatoes") return "看看储藏的土豆";
    if (key === "bed") return "躺下休息";
    if (key === "chairLeft" || key === "chairRight") return "坐下休息";
    if (key === "envelope") return state.data.letterRead ? "再读一遍那封信" : "读桌上的信";
    if (key === "gift") {
      if (state.snapshot.isBirthday) {
        return state.data.candlesBlown ? "看看生日蛋糕" : "吹蜡烛许愿";
      }
      return state.data.giftOpened ? "再看看生日礼物" : "拆开生日礼物";
    }
    if (key === "partner") return "和" + otherDisplay() + "说说话";
    if (key === "stand") return "站起身";
    return "互动";
  }

  function hoverLabel(key) {
    if (key === "door") return isOutside() ? "小屋的门 · 回到屋里" : "院门 · 去院子里走走";
    if (key === "field") return "菜地 · 看看今年种了什么";
    if (key === "garden") return "花圃 · 看看花";
    if (key === "bench") return "院子里的小长椅";
    if (key === "tree") return "院子里的大树 · 看看四季";
    if (key === "mailbox") return "小信箱 · 看看有没有信";
    if (key === "well") return "水井 · 打一桶井水";
    if (key === "gate") return "小院门 · 藤蔓和小灯笼";
    if (key === "window") return "窗户 · 看看窗外";
    if (key === "flowers") return "窗台的花 · 浇一浇";
    if (key === "fireplace") return "壁炉 · 添柴生火";
    if (key === "diary") return "桌上的日记本 · 翻一翻";
    if (key === "radio") return "小收音机 · 换一首歌";
    if (key === "postcard") return "季节明信片 · 看看";
    if (key === "windchime") return "窗边的风铃 · 碰一下";
    if (key === "versionplaque") return "墙上的木牌 · 打开更新日志";
    if (key === "attic") return "天花板上的活板门";
    if (key === "cellar") return "地板上的小盖板";
    if (key === "birdfeeder") return "冬天窗台上的鸟食盒 · 喂鸟";
    if (key === "pond") return "小路牌 · 去小池塘钓鱼";
    if (key === "forest") return "小路牌 · 去林间角落捡东西";
    if (key === "fish") return "小池塘 · 钓鱼";
    if (key === "guide") return "鱼牌 · 本季的鱼";
    if (key === "back") return "小路牌 · 回院子";
    if (key === "twig") return "地上的枯枝 · 捡起来";
    if (key === "berry") return "灌木上的野果 · 摘";
    if (key === "mushroom") return "树下的蘑菇 · 采";
    if (key === "display") return "收藏架 · 收到的礼物与旧照片";
    if (key === "cabinet") return "标本柜 · 收藏图鉴";
    if (key === "box") return "阁楼旧箱子";
    if (key === "album") return "旧相册";
    if (key === "hatch") return "活板门 · 回到小屋";
    if (key === "jars") return "地窖的腌菜坛";
    if (key === "barrels") return "木桶";
    if (key === "potatoes") return "一筐土豆";
    if (key === "field") {
      const crop = state.data.crop[state.snapshot.seasonKey];
      if (crop && window.CABIN_CROPS) {
        const item = window.CABIN_CROPS.find(state.snapshot.seasonKey, crop);
        if (item) return "菜地 · 现在种着" + item.name + " · 点一下换一种";
      }
      return "菜地 · 看看今年种了什么 · 点一下换一种";
    }
    if (key === "bookshelf") return "书架 · 翻一翻书";
    if (key === "sofa") return "沙发 · 靠一会儿";
    if (key === "tea") return "茶桌 · 倒杯热茶";
    if (key === "lamp") return "落地灯 · 暖黄的光";
    if (key === "gift") {
      return state.snapshot.isBirthday ? "生日蛋糕 · 吹蜡烛许愿" : "生日礼物 · 拆开看看";
    }
    return HOVER_LABELS[key] || "互动";
  }

  function getNearby() {
    if (state.sit) {
      return state.controlled === state.sit.who
        ? { key: "stand", label: "站起身", distance: 0 }
        : null;
    }
    const ch = controlledChar();
    if (!ch) return null;
    const list = [];

    const layoutMap = currentLayout();
    let keys;
    if (isPond()) {
      keys = ["fish", "guide", "back"];
    } else if (isForest()) {
      keys = ["twig", "berry", "mushroom", "back"];
    } else if (isAtticSide()) {
      keys = state.place === "cellar"
        ? ["jars", "barrels", "potatoes", "hatch"]
        : ["cabinet", "display", "box", "album", "hatch"];
    } else if (isOutside()) {
      keys = ["door", "field", "garden", "bench", "tree", "mailbox", "well", "gate", "pond", "forest"];
    } else {
      keys = ["bed", "chairLeft", "chairRight", "envelope", "gift", "door", "window", "bookshelf", "sofa", "tea", "lamp", "flowers", "fireplace", "diary", "radio", "postcard", "windchime", "versionplaque", "attic", "cellar", "birdfeeder"];
    }

    keys.forEach(function (key) {
      const layout = layoutMap[key];
      if (!layout) return;
      const d = Math.hypot(ch.x - layout.interact.x, ch.y - layout.interact.y);
      if (d < 31) {
        list.push({ key: key, label: actionLabel(key), distance: d });
      }
    });

    const other = otherChar();
    if (other) {
      const d = Math.hypot(ch.x - other.x, ch.y - other.y);
      if (d < 38) {
        list.push({ key: "partner", label: actionLabel("partner"), distance: d - 2 });
      }
    }

    list.sort(function (a, b) { return a.distance - b.distance; });
    return list[0] || null;
  }

  function refreshNear() {
    if (isDoorLocked() || state.modalOpen || state.cutscene || state.sleeping) {
      interactHint.hidden = true;
      state.lastNearKey = null;
      state.near = null;
      return;
    }
    const near = getNearby();
    state.near = near;
    const nearKey = near ? near.key + ":" + near.label : null;
    if (nearKey !== state.lastNearKey) {
      state.lastNearKey = nearKey;
      if (near) {
        interactText.textContent = near.label;
        interactHint.hidden = false;
        interactHint.setAttribute("aria-label", "互动：" + near.label);
      } else {
        interactHint.hidden = true;
      }
    }
  }

  function interactNearest() {
    if (isDoorLocked() || state.modalOpen || state.cutscene || state.sleeping) return;
    if (state.sit) {
      standUp(true);
      return;
    }
    refreshNear();
    const near = state.near;
    if (!near) {
      showToast("再走近一点，才能碰到它。", 1900);
      return;
    }
    if (near.key === "partner") {
      talkToPartner();
      return;
    }
    performInteraction(near.key);
  }

  function performInteraction(key) {
    if (state.modalOpen || state.cutscene || state.sleeping) return;
    if (key === "door") {
      goToPlace(isOutside() ? "inside" : "outdoor");
      return;
    }
    if (key === "field") {
      openCropPicker();
      return;
    }
    if (key === "garden" || key === "bench" || key === "tree" || key === "mailbox" || key === "well" || key === "gate") {
      outdoorFlavor(key);
      return;
    }
    if (key === "window") {
      openWindowView();
      return;
    }
    if (key === "flowers") {
      waterFlowers();
      return;
    }
    if (key === "fireplace") {
      addFirewood();
      return;
    }
    if (key === "bookshelf") {
      openBookshelf();
      return;
    }
    if (key === "sofa" || key === "tea" || key === "lamp") {
      indoorFlavor(key);
      return;
    }
    if (key === "diary") {
      openDiary();
      return;
    }
    if (key === "radio") {
      toggleRadio();
      return;
    }
    if (key === "birdfeeder") {
      feedBirds();
      return;
    }
    if (key === "postcard") {
      openPostcard();
      return;
    }
    if (key === "windchime") {
      ringWindChime();
      return;
    }
    if (key === "versionplaque") {
      openChangelog();
      return;
    }
    if (key === "attic") {
      goToPlace("attic");
      return;
    }
    if (key === "cellar") {
      goToPlace("cellar");
      return;
    }
    if (key === "pond") {
      goToPlace("pond");
      return;
    }
    if (key === "forest") {
      goToPlace("forest");
      return;
    }
    if (key === "back") {
      goToPlace(isAtticSide() ? "inside" : "outdoor");
      return;
    }
    if (key === "fish") {
      if (state.snapshot.seasonKey === "winter" && state.fishing && state.fishing.phase === "idle" && !state.data.winterFishedHinted) {
        showToast("冬天的池塘结了薄冰，只能凿开一个小口慢慢等。", 2600);
        state.data.winterFishedHinted = true;
      }
      interactFishing();
      return;
    }
    if (key === "guide") {
      openFishGuide();
      return;
    }
    if (key === "twig" || key === "berry" || key === "mushroom") {
      collectForage(key);
      return;
    }
    if (key === "display") {
      openCollectionCorner();
      return;
    }
    if (key === "hatch") {
      goToPlace("inside");
      return;
    }
    if (key === "cabinet") {
      openSpecimenCabinet();
      return;
    }
    if (key === "box") {
      openAtticBox();
      return;
    }
    if (key === "album") {
      openAlbum();
      return;
    }
    if (key === "jars" || key === "barrels" || key === "potatoes") {
      cellarFlavor(key);
      return;
    }
    if (key === "bed") {
      openSleepPrompt();
    } else if (key === "chairLeft" || key === "chairRight") {
      sitDown(key);
    } else if (key === "envelope") {
      openLetter();
    } else if (key === "gift") {
      openGift();
    }
  }

  function requestApproach(key) {
    if (state.modalOpen || state.cutscene || state.sleeping) return;
    if (state.sit) standUp(false);

    const ch = controlledChar();
    if (!ch) return;
    ch.path = null;
    state.pending = null;
    state.marker = null;

    if (key === "partner") {
      const other = otherChar();
      if (!other) return;
      const d = Math.hypot(ch.x - other.x, ch.y - other.y);
      if (d < 38) {
        talkToPartner();
        return;
      }
      state.partnerHold = 5;
      const path = findPath(ch.x, ch.y, other.x, other.y);
      if (!path) {
        showToast("好像过不去，换条路试试。", 2100);
        return;
      }
      ch.path = path;
      state.pending = { type: "partner" };
      state.marker = { x: other.x, y: other.y + 3 };
      return;
    }

    const layout = currentLayout()[key];
    if (!layout) return;
    const target = layout.interact;
    const d = Math.hypot(ch.x - target.x, ch.y - target.y);
    if (d < 30) {
      performInteraction(key);
      return;
    }
    const path = findPath(ch.x, ch.y, target.x, target.y);
    if (!path) {
      showToast("那里好像过不去，换个方向试试。", 2100);
      return;
    }
    ch.path = path;
    state.pending = { type: "object", key: key };
    state.marker = { x: target.x, y: target.y + 3 };
  }

  function moveToFloor(x, y) {
    if (state.modalOpen || state.cutscene || state.sleeping) return;
    if (state.sit) standUp(false);
    const ch = controlledChar();
    if (!ch) return;
    state.pending = null;
    state.marker = null;
    const cell = nearestCell(x, y);
    if (!cell) return;
    const path = findPath(ch.x, ch.y, cell.x, cell.y);
    if (!path) {
      ch.path = null;
      showToast("那里好像过不去，换个方向试试。", 1900);
      return;
    }
    if (isOutside()) pathStoryAdvance();
    ch.path = path;
    state.marker = { x: cell.x, y: cell.y + 3 };
  }

  function sitDown(chairKey) {
    const ch = controlledChar();
    if (!ch) return;
    const layout = S.LAYOUT[chairKey];
    if (!layout) return;
    ch.x = layout.interact.x;
    ch.y = layout.interact.y;
    ch.facing = chairKey === "chairLeft" ? "right" : "left";
    ch.moving = false;
    ch.path = null;
    state.pending = null;
    state.marker = null;
    state.sit = { who: state.controlled, chair: chairKey };
    state.partnerHold = 1.5;
    showBubble(state.controlled, pick(D.SIT_LINES), 4300);
    S.burstHearts(ch.x, ch.y - 24, 4);
    audio.sfx("sit");
    updateStatus();
    refreshNear();
  }

  function standUp(withLine) {
    if (!state.sit) return;
    const chairKey = state.sit.chair;
    const who = state.sit.who;
    const ch = state.characters[who];
    state.sit = null;
    if (ch) {
      const layout = S.LAYOUT[chairKey];
      if (layout) {
        ch.x = layout.interact.x;
        ch.y = layout.interact.y;
      }
      ch.moving = false;
      ch.path = null;
      if (withLine) showBubble(who, "坐够啦，活动一下。", 2800);
    }
    updateStatus();
    refreshNear();
  }

  function switchControl() {
    if (state.modalOpen || state.cutscene || state.sleeping) return;
    if (state.sit) standUp(false);
    const previous = state.controlled;
    state.controlled = otherKey();
    state.characters.her.path = null;
    state.characters.him.path = null;
    state.pending = null;
    state.marker = null;
    state.partnerHold = 2.2;
    state.companionTimer = 1.8;
    hideBubble();
    updateStatus();
    refreshNear();
    showToast("现在由「" + (previous === "her" ? himName() : herName()) + "」行动。", 2100);
    audio.sfx("toggle");
  }

  function talkToPartner() {
    if (state.modalOpen || state.cutscene || state.sleeping) return;
    const key = otherKey();
    const other = otherChar();
    if (!other) return;
    state.partnerHold = 2.4;

    if (key === "him") {
      const seasonLines = D.SEASON_LOVE_LINES[state.snapshot.seasonKey] || [];
      const pool = D.LOVE_LINES.concat(seasonLines);
      const line = pick(pool, state.lastLoveLine);
      state.lastLoveLine = line;
      showBubble("him", line, 6600);
      other.hop = 2.4;
      S.burstHearts(other.x, other.y - 30, 7);
    } else {
      const line = pick(D.HER_REPLIES, state.lastHerLine);
      state.lastHerLine = line;
      showBubble("her", line, 6000);
      other.hop = 1.8;
      S.burstHearts(other.x, other.y - 28, 5);
    }
    audio.sfx("talk");
  }

  /* ------------------------------------------------------------------ *
   * speech + toast
   * ------------------------------------------------------------------ */

  function showBubble(who, text, duration) {
    if (isDoorLocked() || state.modalOpen || state.cutscene) return;
    const ch = state.characters[who];
    if (!ch || !text) return;

    window.clearTimeout(bubbleTimer);
    window.clearTimeout(hideBubbleTimer);
    if (state.speech && state.speech.node) {
      state.speech.node.remove();
    }

    const node = document.createElement("div");
    node.className = "speech-bubble";
    const speaker = document.createElement("div");
    speaker.className = "speech-speaker";
    speaker.textContent = who === "him" ? himName() : herName();
    const body = document.createElement("p");
    body.className = "speech-text";
    body.textContent = text;
    node.appendChild(speaker);
    node.appendChild(body);
    bubbleLayer.appendChild(node);

    state.speech = {
      who: who,
      text: text,
      node: node,
      until: performance.now() + (duration || 5600)
    };
    positionBubble();
    window.requestAnimationFrame(function () {
      if (state.speech && state.speech.node === node) node.classList.add("is-visible");
    });
  }

  function positionBubble() {
    if (!state.speech || !state.speech.node) return;
    const ch = state.characters[state.speech.who];
    if (!ch) return;
    const left = clamp((ch.x / W) * 100, 18, 82);
    const top = clamp(((ch.y - 37) / H) * 100, 16, 88);
    state.speech.node.style.left = left + "%";
    state.speech.node.style.top = top + "%";
  }

  function updateBubblePosition() {
    if (state.speech) positionBubble();
  }

  function hideBubble(immediate) {
    if (!state.speech) {
      if (immediate && bubbleLayer) bubbleLayer.innerHTML = "";
      return;
    }
    const node = state.speech.node;
    state.speech = null;
    window.clearTimeout(hideBubbleTimer);
    if (node) {
      node.classList.remove("is-visible");
      if (immediate) {
        node.remove();
      } else {
        hideBubbleTimer = window.setTimeout(function () { node.remove(); }, 220);
      }
    }
  }

  function showToast(text, duration) {
    if (!toastEl) return;
    window.clearTimeout(toastTimer);
    toastEl.textContent = text;
    toastEl.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, duration || 2600);
  }

  function updateStatus() {
    let text = "";
    if (state.sit) {
      text = "正坐在椅子上休息。按方向键或 E 起身。";
    } else if (isOutside()) {
      text = state.controlled === "him"
        ? "院子里由「" + (state.data.names.him || "我") + "」行动 · 看看菜地和花圃。"
        : "院子里可以看看菜地、花圃，或者到小屋门口回屋。";
    } else if (isPond()) {
      const f = state.fishing || {};
      text = f.phase === "waiting" || f.phase === "bite"
        ? (f.phase === "bite" ? "上钩了！快按 E 或点水面提竿。" : "鱼漂还稳稳的，耐心等一等……")
        : "小池塘边：点水面或按 E 钓鱼。不同的季节有不一样的鱼，雨天更容易上钩。";
    } else if (isForest()) {
      text = "林间角落：枯枝、野果和蘑菇散落在地上，走近按 E 或点它就能捡起来。";
    } else if (state.place === "attic") {
      text = "阁楼里摆着标本柜、收到的礼物和旧照片，还有旧箱子和旧相册。";
    } else if (state.place === "cellar") {
      text = "地窖里凉凉的，腌菜坛、木桶和一筐土豆。中间的盖板可以回小屋。";
    } else if (state.controlled === "him") {
      text = "现在由「" + (state.data.names.him || "我") + "」行动 · Tab 换回" + herName() + "。";
    } else {
      text = "轻点地板走走；靠近桌子、床、椅子或" + otherDisplay() + "，按 E 互动。";
    }
    if (text !== state.lastStatus) {
      state.lastStatus = text;
      statusLine.textContent = text;
    }
  }

  /* ------------------------------------------------------------------ *
   * click / hover
   * ------------------------------------------------------------------ */

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H
    };
  }

  function hitTest(x, y) {
    const other = otherChar();
    if (other) {
      if (x > other.x - 12 && x < other.x + 12 && y > other.y - 35 && y < other.y + 5) {
        return { type: "partner", key: "partner" };
      }
    }
    const outside = isOutside();
    const pond = isPond();
    const forest = isForest();
    const attic = isAtticSide();
    const layout = currentLayout();
    const order = pond
      ? ["guide", "fish", "back"]
      : forest
        ? ["twig", "berry", "mushroom", "back"]
        : attic
          ? (state.place === "cellar"
            ? ["potatoes", "barrels", "jars", "hatch"]
            : ["display", "album", "box", "cabinet", "hatch"])
          : outside
            ? ["pond", "forest", "gate", "tree", "well", "mailbox", "bench", "garden", "field", "door"]
            : ["birdfeeder", "attic", "cellar", "versionplaque", "windchime", "diary", "radio", "postcard", "tea", "flowers", "fireplace", "window", "bookshelf", "lamp", "sofa", "door", "gift", "envelope", "chairRight", "chairLeft", "bed"];
    for (let i = 0; i < order.length; i++) {
      const key = order[i];
      const hit = layout[key] && layout[key].hit;
      if (!hit) continue;
      if (x > hit.x && x < hit.x + hit.w && y > hit.y && y < hit.y + hit.h) {
        return { type: "object", key: key };
      }
    }
    return null;
  }

  function updateHover(event) {
    if (state.modalOpen || state.cutscene || state.sleeping) {
      clearHover();
      return;
    }
    const p = canvasPoint(event);
    const target = hitTest(p.x, p.y);
    hoverTipTarget = target;
    state.hover = target ? (target.type === "partner" ? "npc" : target.key) : null;
    canvas.classList.toggle("is-pointing", Boolean(target));

    if (!target) {
      hoverTip.hidden = true;
      return;
    }
    const stageRect = stage.getBoundingClientRect();
    const left = clamp(((event.clientX - stageRect.left) / stageRect.width) * 100, 8, 92);
    const top = clamp(((event.clientY - stageRect.top) / stageRect.height) * 100, 12, 92);
    hoverTip.style.left = left + "%";
    hoverTip.style.top = top + "%";
    hoverTip.textContent = target.type === "partner"
      ? (otherDisplay() + " · 说说话")
      : hoverLabel(target.key);
    hoverTip.hidden = false;
  }

  function clearHover() {
    state.hover = null;
    hoverTipTarget = null;
    hoverTip.hidden = true;
    canvas.classList.remove("is-pointing");
  }

  function onCanvasPointerDown(event) {
    if (isDoorLocked() || state.modalOpen || state.cutscene || state.sleeping) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    canvas.focus({ preventScroll: true });
    hoverTip.hidden = true;
    const p = canvasPoint(event);
    if (isOutside() && tryOutdoorSpecimenClick(p.x, p.y)) return;
    const target = hitTest(p.x, p.y);
    if (target) {
      if (target.type === "partner") {
        requestApproach("partner");
      } else {
        requestApproach(target.key);
      }
    } else {
      moveToFloor(p.x, p.y);
    }
  }

  /* ----- outdoor clickable specimens (butterfly, leaf, wildflower, ...) ----- */
  function specimenHotspots() {
    // positions match the drawing in outdoor.js
    return [
      { id: "butterfly", x: 188, y: 238, r: 16 },
      { id: "wildflower", x: 330, y: 310, r: 16 },
      { id: "leaf", x: 534, y: 338, r: 16 },
      { id: "rainbow", x: 470, y: 140, r: 24 },
      { id: "firefly", x: 210, y: 300, r: 22 },
      { id: "snowflake", x: 310, y: 120, r: 22 }
    ];
  }

  function specimenAvailable(id) {
    const snap = state.snapshot;
    const season = snap.seasonKey;
    const weather = snap.weatherKey || "sunny";
    const night = snap.phase.key === "evening" || snap.phase.key === "night";
    if (id === "butterfly") return season === "spring" && weather === "sunny";
    if (id === "wildflower") return season === "summer" && weather === "sunny";
    if (id === "leaf") return season === "autumn" && weather === "partly";
    if (id === "rainbow") return Boolean(snap.rainbow);
    if (id === "firefly") return season === "summer" && weather === "sunny" && night;
    if (id === "snowflake") return season === "winter" && weather === "rain";
    return false;
  }

  function tryOutdoorSpecimenClick(x, y) {
    const list = specimenHotspots();
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (Math.hypot(x - s.x, y - s.y) <= s.r) {
        if (!specimenAvailable(s.id)) return false;
        if (state.data.specimens && state.data.specimens.indexOf(s.id) !== -1) {
          const item = STORY.SPECIMENS.filter(function (z) { return z.id === s.id; })[0];
          showToast(item ? item.name + "已经收进标本柜啦。" : "已经收集过啦。", 2200);
          return true;
        }
        collectSpecimen(s.id);
        return true;
      }
    }
    return false;
  }

  function pathStoryAdvance() {
    const story = STORY.PATH_STORY || [];
    if (!story.length) return;
    if (state.pathStoryTimer > 0) return;
    const idx = Math.min(state.pathStoryStep, story.length - 1);
    showToast(story[idx], 3000);
    state.pathStoryStep = state.pathStoryStep >= story.length - 1 ? 0 : state.pathStoryStep + 1;
    state.pathStoryTimer = 2.6;
  }

  /* ------------------------------------------------------------------ *
   * modal shell
   * ------------------------------------------------------------------ */

  function openModal(kind, html, onClose) {
    if (state.modalOpen) return;
    hideBubble(true);
    clearHover();
    state.modalOpen = true;
    state.modalKind = kind;
    state.input.up = false;
    state.input.down = false;
    state.input.left = false;
    state.input.right = false;
    const ch = controlledChar();
    if (ch) {
      ch.path = null;
      ch.moving = false;
    }
    state.pending = null;
    state.marker = null;
    interactHint.hidden = true;

    modalContent.innerHTML = html;
    modalOnClose = onClose || null;
    overlay.hidden = false;
    overlay.scrollTop = 0;
    modal.scrollTop = 0;
    void overlay.offsetWidth;
    window.requestAnimationFrame(function () {
      overlay.classList.add("is-visible");
      const focusTarget = modalContent.querySelector("[data-autofocus]") || modalClose;
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (!state.modalOpen) return;
    state.modalOpen = false;
    state.modalKind = null;
    window.cancelAnimationFrame(windowViewTimer);
    // fishing: once the catch card has been put away the angler can fish again
    if (state.fishing && state.fishing.phase === "landed") {
      state.fishing.phase = "idle";
      state.fishing.timer = 0;
      state.fishing.fishId = null;
      updateStatus();
    }
    overlay.classList.remove("is-visible");
    const callback = modalOnClose;
    modalOnClose = null;
    window.setTimeout(function () {
      if (!state.modalOpen) {
        overlay.hidden = true;
        modalContent.innerHTML = "";
      }
      if (callback) callback();
      refreshNear();
      canvas.focus({ preventScroll: true });
    }, 190);
  }

  modalClose.addEventListener("click", closeModal);
  overlay.addEventListener("pointerdown", function (event) {
    if (event.target === overlay) closeModal();
  });
  modalContent.addEventListener("click", function (event) {
    const closer = event.target.closest("[data-close]");
    if (closer) {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.target.closest("[data-decor-kind]")) onDecorChoice(event);
    if (event.target.closest("[data-crop-id]")) onCropChoice(event);
    if (event.target.closest("[data-book-id]") || event.target.closest("#copyPostcardBtn")) onStoryChoice(event);
  });

  /* ------------------------------------------------------------------ *
   * letter
   * ------------------------------------------------------------------ */

  function openLetter() {
    if (state.modalOpen) return;
    const snap = state.snapshot;
    const wasRead = state.data.letterRead;
    state.data.letterRead = true;
    saveData();
    const seasonLine = LETTER_SEASON_LINES[snap.seasonKey] || "";
    const customNote = (state.data.letterNote || "").trim();
    const noteLine = customNote
      ? customNote
      : "以后也请多多指教，我最喜欢的" + (herName() === "你" ? "你" : herName()) + "。";
    const birthday = herName() === "你"
      ? "生日快乐，我的宝贝。愿你新的一岁，被爱包围，万事顺意。"
      : "生日快乐，" + herName() + "。愿你新的一岁，被爱包围，万事顺意。";

    const html = [
      '<p class="modal-kicker">A LETTER FOR YOU · 见字如面</p>',
      '<h2 id="modalTitle">给最爱的' + esc(herName()) + "</h2>",
      '<p class="modal-sub">桌上的信，被你轻轻拆开了。</p>',
      '<div class="letter-wrap">',
      '<div class="letter-head"><h3>见字如面</h3><span class="letter-date">' + esc(snap.dateLabel) + " · " + esc(snap.season.name) + "</span></div>",
      '<div class="letter-body">',
      "<p>这间小屋，是我一点一点想出来的：窗边的光、壁炉的火、桌上这封你正在读的信，还有每次你推门进来时，我假装平静的心跳。</p>",
      "<p>春天想和你看花开，夏天想和你听雨，秋天想和你踩落叶，冬天想把你冰凉的手塞进我的口袋。</p>",
      '<p class="letter-emphasis">' + esc(seasonLine) + "</p>",
      "<p>如果日子很长，我们就慢慢过；如果世界很大，我们就常常回家。</p>",
      "<p>" + esc(birthday) + "</p>",
      "<p>" + esc(noteLine) + "</p>",
      "</div>",
      '<div class="letter-sign">永远爱你的' + esc(himName()) + "<small>写在我们的小屋里</small></div>",
      '<div class="letter-stamp" aria-hidden="true">♥</div>',
      '<div class="wax-seal" aria-hidden="true">♥</div>',
      "</div>",
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>把信收好</button><span class="field-hint">这封信会一直留在桌上，随时可以再读。</span></div>'
    ].join("");

    openModal("letter", html, function () {
      if (!wasRead) {
        S.burstHearts(controlledChar().x, controlledChar().y - 28, 5);
        showBubble("her", "信我看完啦，收进心里了。", 4600);
      }
    });
    if (!wasRead) audio.sfx("letter");
  }

  /* ------------------------------------------------------------------ *
   * gift
   * ------------------------------------------------------------------ */

  function openGift() {
    if (state.modalOpen) return;
    if (state.snapshot.isBirthday) {
      openBirthdayCake();
    } else {
      openGiftBox();
    }
  }

  function openBirthdayCake() {
    const year = state.snapshot.date.getFullYear();
    const newCake = state.data.cakeOpenedYear !== year;
    state.data.cakeOpenedYear = year;
    if (state.data.candlesYear !== year) {
      state.data.candlesYear = year;
      state.data.candlesBlown = false;
    }
    state.data.giftOpened = true;
    saveData();

    const note = (state.data.giftNote || "").trim() || "以后的每一个生日，我都想陪你过。";
    const blown = Boolean(state.data.candlesBlown);
    const her = herName() === "你" ? "我的宝贝" : herName();

    const html = [
      '<p class="modal-kicker">HAPPY BIRTHDAY · ' + esc(state.snapshot.birthdayLabel) + "</p>",
      '<h2 id="modalTitle">生日快乐，' + esc(her) + "</h2>",
      '<p class="modal-sub">今天的桌上没有别的，只有一块等了整整一年的蛋糕。</p>',
      '<div class="gift-layout">',
      '<div class="gift-scene' + (blown ? " is-blown" : "") + '" id="giftScene" aria-hidden="true">',
      '<div class="cake">',
      '<div class="cake-plate"></div>',
      '<div class="cake-base"></div>',
      '<div class="cake-frosting"></div>',
      '<div class="candle candle-a"><span class="flame"></span></div>',
      '<div class="candle candle-b"><span class="flame"></span></div>',
      "</div>",
      "</div>",
      '<div class="gift-copy">',
      "<h3>一块只属于今天的蛋糕</h3>",
      '<p class="gift-note">' + esc(note) + "</p>",
      '<p class="gift-from">—— ' + esc(himName()) + "</p>",
      "</div>",
      "</div>",
      '<div class="modal-actions">',
      '<button class="pixel-btn" type="button" id="blowCandles" data-autofocus' + (blown ? " disabled" : "") + ">",
      blown ? "愿望已经许好啦" : "吹灭蜡烛，许个愿",
      "</button>",
      '<button class="pixel-btn secondary" type="button" data-close>把蛋糕收好</button>',
      "</div>",
      '<p class="field-hint" style="margin-top:10px">蛋糕只在 12 月 22 日出现。蜡烛吹灭后，愿望会留到明年。</p>'
    ].join("");

    openModal("gift", html, function () {
      S.burstHearts(controlledChar().x, controlledChar().y - 30, 4);
      showBubble("her", "蛋糕很甜。愿望也是。", 4600);
    });

    if (newCake) {
      S.burstSparkles(305, 178, 18);
      audio.sfx("gift");
    }

    const blow = document.getElementById("blowCandles");
    const scene = document.getElementById("giftScene");
    if (blow && !blown) {
      blow.addEventListener("click", function () {
        state.data.candlesBlown = true;
        state.data.candlesYear = year;
        state.cakeLit = false;
        saveData();
        if (scene) {
          scene.classList.add("is-blown");
          sprinkleConfetti(scene);
        }
        blow.disabled = true;
        blow.textContent = "愿望已经许好啦";
        S.burstConfetti(305, 178, 32);
        S.burstHearts(305, 178, 6);
        audio.sfx("gift");
        showToast("愿望会慢慢实现的。", 2600);
      });
    }
  }

  function openGiftBox() {
    const newlyOpened = !state.data.giftOpened;
    state.data.giftOpened = true;
    saveData();
    const note = (state.data.giftNote || "").trim() || "以后的每一个生日，我都想陪你过。";

    const html = [
      '<p class="modal-kicker">A PRESENT FOR 12.22 · 生日礼物</p>',
      '<h2 id="modalTitle">一份藏起来的生日礼物</h2>',
      '<p class="modal-sub">今天是平常的一天。距离 ' + esc(state.snapshot.birthdayLabel) + ' 还有 ' + state.snapshot.daysUntilBirthday + ' 天，礼物盒先放在桌上，等到那天再变成蛋糕。</p>',
      '<div class="gift-layout">',
      '<div class="gift-scene" aria-hidden="true">',
      '<div class="gift-box-art">',
      '<span class="gift-box-lid"></span>',
      '<span class="gift-box-body"></span>',
      '<span class="gift-box-ribbon"></span>',
      '<span class="gift-box-bow"></span>',
      "</div>",
      "</div>",
      '<div class="gift-copy">',
      "<h3>12 月 22 日，等你来拆</h3>",
      '<p class="gift-note">' + esc(note) + "</p>",
      '<p class="gift-from">—— ' + esc(himName()) + "</p>",
      "</div>",
      "</div>",
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>把礼物收好</button></div>',
      '<p class="field-hint" style="margin-top:10px">生日蛋糕只在 12 月 22 日出现。那天桌上会亮起蜡烛。</p>'
    ].join("");

    openModal("gift", html, function () {
      S.burstHearts(controlledChar().x, controlledChar().y - 30, 3);
      showBubble("her", "礼物盒先放在这里。生日那天，桌上会有蛋糕。", 4600);
    });

    if (newlyOpened) {
      S.burstSparkles(305, 174, 14);
      audio.sfx("gift");
    }
  }

  function sprinkleConfetti(container) {
    const colors = ["#d8783e", "#f0b34f", "#e58ca3", "#9fc9bd", "#739bb0", "#f6d6ae"];
    for (let i = 0; i < 30; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty("--dx", (Math.random() * 180 - 90) + "px");
      piece.style.setProperty("--dy", (Math.random() * -150 - 30) + "px");
      piece.style.setProperty("--rot", (Math.random() * 540 - 270) + "deg");
      piece.style.animationDelay = (Math.random() * 0.08) + "s";
      container.appendChild(piece);
      window.setTimeout(function () { piece.remove(); }, 1700);
    }
  }

  /* ------------------------------------------------------------------ *
   * sleep
   * ------------------------------------------------------------------ */

  function openSleepPrompt() {
    if (state.modalOpen || state.cutscene) return;
    const night = state.snapshot.phase.key === "night" || state.snapshot.phase.key === "evening";
    const title = night ? "要躺下睡一会儿吗？" : "要躺下休息一会儿吗？";
    const sub = night
      ? "夜深了。把今天放在床边，和小屋一起安静下来。"
      : "现在还是白天。小睡一会儿也好，醒来时再一起看窗外的光。";
    const html = [
      '<p class="modal-kicker">TAKE A REST · 休息一会儿</p>',
      '<h2 id="modalTitle">' + title + "</h2>",
      '<p class="modal-sub">' + sub + "</p>",
      '<div class="rest-card">',
      '<span class="rest-icon" aria-hidden="true">☾</span>',
      "<div><strong>小屋的时间与现实同步</strong><p>躺下只是休息，不会把真实的时间拨快。醒来以后，窗外还是此刻的天色。</p></div>",
      "</div>",
      '<div class="modal-actions">',
      '<button class="pixel-btn" type="button" id="confirmSleep" data-autofocus>躺下</button>',
      '<button class="pixel-btn secondary" type="button" data-close>再待一会儿</button>',
      "</div>"
    ].join("");

    openModal("sleep", html);
    const confirm = document.getElementById("confirmSleep");
    if (confirm) {
      confirm.addEventListener("click", function () {
        closeModal();
        window.setTimeout(startSleep, 190);
      });
    }
  }

  function startSleep() {
    if (state.cutscene || state.sleeping) return;
    if (state.sit) standUp(false);
    clearSleepTimers();
    state.cutscene = true;
    state.sleeping = { who: state.controlled };
    state.pending = null;
    state.marker = null;
    state.partnerHold = 0;
    hideBubble(true);
    interactHint.hidden = true;
    state.input.up = false;
    state.input.down = false;
    state.input.left = false;
    state.input.right = false;
    const ch = controlledChar();
    if (ch) {
      ch.path = null;
      ch.moving = false;
      ch.x = 92;
      ch.y = 176;
    }

    const other = otherChar();
    if (other) {
      other.path = null;
      other.moving = false;
      other.x = 158;
      other.y = 187;
      other.facing = "left";
    }

    const night = state.snapshot.phase.key === "night" || state.snapshot.phase.key === "evening";
    nightTitle.textContent = night ? "晚安，好梦" : "小憩一会儿";
    nightSub.textContent = "这一刻，只属于我们。";
    nightVeil.classList.add("is-active");
    audio.sfx("sleep");
    S.burstZzz(88, 112);

    sleepTimers.push(window.setTimeout(function () {
      nightSub.textContent = "现实的时间还在走，小屋陪你停一停。";
    }, 1300));

    sleepTimers.push(window.setTimeout(function () {
      nightVeil.classList.remove("is-active");
    }, 2850));

    sleepTimers.push(window.setTimeout(function () {
      state.sleeping = null;
      state.cutscene = false;
      const wakeCh = controlledChar();
      if (wakeCh) {
        wakeCh.x = 136;
        wakeCh.y = 176;
        wakeCh.facing = "right";
        wakeCh.moving = false;
      }
      refreshNear();
      updateStatus();
      const line = pick(night ? WAKE_LINES.night : WAKE_LINES.day);
      window.setTimeout(function () {
        if (!state.modalOpen && !state.cutscene) {
          if (otherKey() === "him") {
            showBubble("him", line, 5200);
          } else {
            showBubble("her", line, 5200);
          }
          S.burstHearts(otherChar().x, otherChar().y - 28, 3);
        }
      }, 700);
    }, 3700));
  }

  function clearSleepTimers() {
    sleepTimers.forEach(function (id) { window.clearTimeout(id); });
    sleepTimers = [];
  }

  /* ------------------------------------------------------------------ *
   * calendar / settings / about
   * ------------------------------------------------------------------ */

  function openCalendar() {
    if (state.modalOpen) return;
    const snap = state.snapshot;
    const steps = D.SEASON_ORDER.map(function (key) {
      const season = D.SEASONS[key];
      return '<div class="season-step' + (key === snap.seasonKey ? " is-active" : "") + '">' +
        '<span aria-hidden="true">' + season.icon + "</span>" +
        "<b>" + season.name + "</b>" +
        "</div>";
    }).join("");
    const progress = Math.round((snap.dayOfSeason / snap.seasonLength) * 100);
    const isPreview = Boolean(previewDate);

    const html = [
      '<p class="modal-kicker">REAL TIME · 与现实同步</p>',
      '<h2 id="modalTitle">此刻，' + snap.season.name + "</h2>",
      '<p class="modal-sub">小屋的四季和昼夜，直接跟着你设备上的现实时间走。你什么时候来，它就是什么天色。</p>',
      '<div class="now-card">',
      '<div class="now-icon" aria-hidden="true">' + snap.season.icon + "</div>",
      '<div class="now-copy"><strong>' + esc(snap.dateLabel) + " " + snap.weekday + " · " + snap.timeLabel + "</strong>",
      "<p>" + snap.phase.name + " · " + esc(snap.phase.hint) + "</p></div>",
      '<span class="live-pill">' + (isPreview ? "PREVIEW" : "LIVE") + "</span>",
      "</div>",
      '<div class="season-strip">' + steps + "</div>",
      '<div class="season-progress"><span style="width:' + progress + '%"></span></div>',
      '<p class="season-count">' + snap.season.name + "已经走过 " + progress + "% · 距离" + snap.nextSeason.name + "还有 " + snap.daysToNext + " 天</p>",
      '<div class="birthday-count-card' + (snap.isBirthday ? " is-today" : "") + '">',
      '<span class="birthday-count-icon" aria-hidden="true">🎂</span>',
      "<div><strong>" + (snap.isBirthday ? "今天生日 · 蛋糕在桌上" : "距离生日还有 " + snap.daysUntilBirthday + " 天") + "</strong>",
      "<small>生日是 " + esc(snap.birthdayLabel) + " · 生日蛋糕只在当天出现</small></div>",
      "</div>",
      '<div class="modal-section"><p class="modal-section-title">小屋的光照节奏</p>',
      '<div class="light-grid">',
      "<div><span>天亮</span><b>约 " + esc(D.formatClock(snap.sunrise - 40)) + "</b></div>",
      "<div><span>日出</span><b>约 " + esc(snap.sunriseLabel) + "</b></div>",
      "<div><span>日落</span><b>约 " + esc(snap.sunsetLabel) + "</b></div>",
      "<div><span>夜深</span><b>22:30</b></div>",
      "</div>",
      '<p class="real-note">小屋不会拨快时间，也没有“穿越”按钮。桌上的信、礼物和灯，会一直等你回来。</p>',
      "</div>",
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>知道啦</button></div>'
    ].join("");
    openModal("calendar", html);
  }

  function festivalDateLabel(festival) {
    const sameYear = festival.year === state.snapshot.date.getFullYear();
    return (sameYear ? "" : festival.year + "年") + festival.month + "月" + festival.day + "日";
  }

  function openFestivals() {
    if (state.modalOpen) return;
    const snap = state.snapshot;
    const festivals = snap.festivals || [];
    const todayFestivals = snap.todayFestivals || [];
    const today = todayFestivals[0] || null;
    const upcoming = festivals.find(function (festival) { return !festival.isToday; }) || null;
    const focus = today || upcoming || festivals[0] || null;

    const cards = festivals.map(function (festival, index) {
      const isNext = !today && index === 0;
      const classes = "festival-card" +
        (festival.isToday ? " is-today" : "") +
        (isNext ? " is-next" : "");
      const daysText = festival.isToday ? "今天" : festival.days + " 天";
      return '<div class="' + classes + '">' +
        '<div class="festival-card-top">' +
        '<span class="festival-card-icon" aria-hidden="true">' + festival.icon + "</span>" +
        '<div class="festival-card-name"><strong>' + esc(festival.name) + "</strong>" +
        "<small>" + esc(festivalDateLabel(festival)) + "</small></div>" +
        '<span class="festival-card-days">' + daysText + "</span>" +
        "</div>" +
        '<p class="festival-card-note">' + esc(festival.note) + "</p>" +
        "</div>";
    }).join("");

    const focusHtml = focus
      ? '<div class="festival-now' + (today ? " is-today" : "") + '">' +
        '<span class="festival-now-icon" aria-hidden="true">' + focus.icon + "</span>" +
        "<div><strong>" + (today ? "今天" + esc(focus.name) : "下一个节日 · " + esc(focus.name)) + "</strong>" +
        "<p>" + esc(focus.note) + "</p>" +
        "<small>" + (today ? "就是今天，小屋已经换好了装饰" : "还有 " + focus.days + " 天") + "</small></div>" +
        "</div>"
      : "";

    const html = [
      '<p class="modal-kicker">FESTIVALS · 岁时记</p>',
      '<h2 id="modalTitle">节日日历</h2>',
      '<p class="modal-sub">传统节日和公历节日都在这里，日期按现实时间计算。每个节日当天，小屋会换上对应的装饰和吃食。</p>',
      focusHtml,
      '<div class="festival-grid">' + cards + "</div>",
      '<p class="real-note">农历日期按常用的农历历法换算，清明、冬至按节气日期计算，寒食在清明前一天。小年分北方腊月廿三和南方腊月廿四。节日当天 0 点会自动换景，不需要刷新。</p>',
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>知道啦</button></div>'
    ].join("");
    openModal("festivals", html);
  }

  function openSettings() {
    if (state.modalOpen) return;
    const html = [
      '<p class="modal-kicker">LITTLE SETTINGS · 小屋设置</p>',
      '<h2 id="modalTitle">把小屋变成你们的样子</h2>',
      '<p class="modal-sub">名字和悄悄话只会留在这台设备的浏览器里。留空时，就用「我」和「你」。</p>',
      '<form class="settings-form" id="settingsForm">',
      '<label class="field"><span>小屋的名字</span><input id="setCabin" maxlength="24" value="' + esc(state.data.cabinName || "我们的小屋") + '" autocomplete="off"></label>',
      '<div class="field-row">',
      '<label class="field"><span>他的称呼</span><input id="setHim" maxlength="12" value="' + esc(state.data.names.him || "") + '" placeholder="默认：我" autocomplete="off"></label>',
      '<label class="field"><span>她的称呼</span><input id="setHer" maxlength="12" value="' + esc(state.data.names.her || "") + '" placeholder="默认：你" autocomplete="off"></label>',
      "</div>",
      '<label class="field"><span>信末想加的一句话</span><textarea id="setLetter" maxlength="180" placeholder="例如：以后也请多多指教，我最喜欢的你。">' + esc(state.data.letterNote || "") + "</textarea></label>",
      '<label class="field"><span>生日礼物里的话</span><textarea id="setGift" maxlength="220" placeholder="写一句只属于你们的话">' + esc(state.data.giftNote || "") + "</textarea></label>",
      '<p class="field-hint">保存后，桌子上的信和礼物会立刻用上新的名字与话。</p>',
      '<div class="settings-foot"><button class="pixel-btn" type="submit" data-autofocus>保存小屋</button><button class="reset-btn" type="button" id="resetCabin">重置小屋记忆</button></div>',
      "</form>"
    ].join("");

    openModal("settings", html);
    const form = document.getElementById("settingsForm");
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        state.data.cabinName = (document.getElementById("setCabin").value || "").trim().slice(0, 24) || "我们的小屋";
        state.data.names.him = (document.getElementById("setHim").value || "").trim().slice(0, 12);
        state.data.names.her = (document.getElementById("setHer").value || "").trim().slice(0, 12);
        state.data.letterNote = (document.getElementById("setLetter").value || "").trim().slice(0, 180);
        state.data.giftNote = (document.getElementById("setGift").value || "").trim().slice(0, 220) || D.DEFAULTS.giftNote;
        saveData();
        applyIdentity();
        updateStatus();
        closeModal();
        showToast("小屋记住啦。", 2400);
      });
    }
    const reset = document.getElementById("resetCabin");
    if (reset) {
      reset.addEventListener("click", function () {
        const sure = window.confirm("要重置这间小屋的记忆吗？\n名字、信和礼物会回到最初的样子，季节与时间仍然跟随现实。");
        if (!sure) return;
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch (err) {
          // ignore
        }
        state.data = JSON.parse(JSON.stringify(D.DEFAULTS));
        state.data.sound = false;
        audio.setEnabled(false);
        applyIdentity();
        updateSoundUi();
        closeModal();
        updateStatus();
        showToast("小屋回到最初的样子了。", 2600);
      });
    }
  }

  function buildDecorHtml() {
    const selected = DECOR.normalize(state.data.decor);
    function options(list, kind) {
      return list.map(function (item) {
        const active = item.id === selected[kind];
        const swatch = item.swatch.map(function (color) {
          return '<i style="background:' + esc(color) + '"></i>';
        }).join("");
        return '<button class="decor-option' + (active ? " is-active" : "") + '" type="button" data-decor-kind="' + kind + '" data-decor-id="' + esc(item.id) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
          '<span class="decor-swatch" aria-hidden="true">' + swatch + "</span>" +
          '<span class="decor-name">' + esc(item.name) + "</span>" +
          '<span class="decor-desc">' + (active ? "正在使用" : esc(item.desc)) + "</span>" +
          "</button>";
      }).join("");
    }
    return [
      '<p class="modal-kicker">DECOR · 小屋装修</p>',
      '<h2 id="modalTitle">给小屋换个颜色</h2>',
      '<p class="modal-sub">点一下就会立刻换好，选择会保存在这台设备上。四季、昼夜和节日装饰会继续变化。</p>',
      '<section class="decor-section" aria-label="地毯颜色">',
      '<div class="decor-section-head"><h3>地毯</h3><span>主地毯、阅读地毯和茶歇地毯一起换色</span></div>',
      '<div class="decor-options">' + options(DECOR.RUGS, "rug") + "</div>",
      "</section>",
      '<section class="decor-section" aria-label="墙纸颜色">',
      '<div class="decor-section-head"><h3>墙纸</h3><span>墙面的底色、条纹和小枝叶图案一起换色</span></div>',
      '<div class="decor-options">' + options(DECOR.WALLS, "wallpaper") + "</div>",
      "</section>",
      '<section class="decor-section" aria-label="菜地作物">',
      '<div class="decor-section-head"><h3>菜地</h3><span>现在种的是' + esc(state.snapshot.season.name) + '的菜</span></div>',
      cropOptionsHtml(),
      "</section>",
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>回到小屋</button></div>'
    ].join("");
  }

  function cropOptionsHtml() {
    const season = state.snapshot.seasonKey;
    const items = window.CABIN_CROPS.list(season);
    const selected = state.data.crop[season] || "auto";
    const cards = items.map(function (item) {
      const active = item.id === selected;
      return '<button class="crop-option' + (active ? " is-active" : "") + '" type="button" data-crop-id="' + esc(item.id) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        '<span class="crop-icon" aria-hidden="true">' + esc(item.icon) + "</span>" +
        '<span class="crop-name">' + esc(item.name) + "</span>" +
        '<span class="crop-tip">' + esc(item.tip) + "</span>" +
        "</button>";
    }).join("");
    return '<div class="crop-grid">' + cards + "</div>" +
      '<button class="crop-auto' + (selected === "auto" ? " is-active" : "") + '" type="button" data-crop-id="auto" aria-pressed="' + (selected === "auto" ? "true" : "false") + '">🌱 跟随默认：每季混种几样</button>';
  }

  let windowViewTimer = 0;

  function windowViewFrame(now) {
    const viewCanvas = document.getElementById("windowViewCanvas");
    if (!viewCanvas || !state.modalOpen || state.modalKind !== "window") return;
    if (window.CABIN_WINDOWVIEW) window.CABIN_WINDOWVIEW.draw(viewCanvas, state, now, 0.016);
    windowViewTimer = window.requestAnimationFrame(windowViewFrame);
  }

  function openWindowView() {
    if (state.modalOpen) return;
    const snap = state.snapshot;
    const weather = snap.weather || { name: "晴天", icon: "☀️", key: "sunny" };
    const line = window.CABIN_WINDOWVIEW ? window.CABIN_WINDOWVIEW.weatherLine(snap) : "";
    const html = [
      '<p class="modal-kicker">WINDOW · 窗外</p>',
      '<h2 id="modalTitle">趴在窗台上看一会儿</h2>',
      '<p class="modal-sub">窗外的天空和院子是同一片。看看今天的天气，也看看四季里的院子。</p>',
      '<div class="window-view-frame">',
      '<canvas id="windowViewCanvas" width="640" height="360" aria-label="窗外的院子风景"></canvas>',
      '<div class="window-view-vignette" aria-hidden="true"></div>',
      "</div>",
      '<div class="window-view-meta">',
      '<div class="window-view-weather"><span class="window-view-weather-icon" aria-hidden="true">' + esc(weather.icon) + "</span>",
      "<div><strong>" + esc(weather.name) + "</strong><small>" + esc(snap.season.name) + " · " + esc(snap.phase.name) + "</small></div></div>",
      '<div class="window-view-pills"><span>' + esc(snap.dateLabel) + "</span><span>" + esc(snap.timeLabel) + "</span><span>" + esc(snap.weather.desc || "") + "</span></div>",
      "</div>",
      '<p class="window-view-line">' + esc(line) + "</p>",
      '<p class="real-note">窗外和院子共享同一份天气：每天的晴天、多云、阴天和下雨会随机出现，一整天不变。</p>',
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>从窗边回来</button></div>'
    ].join("");
    openModal("window", html);
    window.cancelAnimationFrame(windowViewTimer);
    windowViewTimer = window.requestAnimationFrame(windowViewFrame);
  }

  /* ------------------------------------------------------------------ *
   * v2.0 narrative: diary, bookshelf, postcards, radio, specimens, attic
   * ------------------------------------------------------------------ */

  const STORY = window.CABIN_STORY;

  function openDiary() {
    if (state.modalOpen) return;
    const season = state.snapshot.seasonKey;
    const weatherKey = state.snapshot.weatherKey || "sunny";
    const byWeather = STORY.DIARY[season] || STORY.DIARY.spring;
    let pool = byWeather[weatherKey] || byWeather.sunny || [];
    if (!pool.length) pool = byWeather.sunny || [];
    let line = "";
    if (pool.length) {
      let tries = 0;
      do {
        line = pool[Math.floor(Math.random() * pool.length)];
        tries++;
      } while (line === state.data.diaryLast && tries < 8 && pool.length > 1);
      state.data.diaryLast = line;
      saveData();
    }
    const seasonName = state.snapshot.season.name;
    const weatherName = state.snapshot.weather ? state.snapshot.weather.name : "晴天";
    const html = [
      '<p class="modal-kicker">DIARY · 小屋日记</p>',
      '<h2 id="modalTitle">今天的小屋</h2>',
      '<div class="diary-page">',
      '<div class="diary-page-top"><span>' + esc(state.snapshot.dateLabel) + " · " + esc(seasonName) + "</span><span>" + esc(weatherName) + "</span></div>",
      '<p class="diary-text">' + esc(line) + "</p>",
      '<div class="diary-page-sign">—— 写在小屋的日记本里</div>',
      "</div>",
      '<p class="real-note">日记会按季节和天气变化：现在翻开，看到的就是' + esc(seasonName) + "·" + esc(weatherName) + "的那一页。</p>",
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>合上日记</button></div>'
    ].join("");
    openModal("diary", html);
  }

  function openBookshelf() {
    if (state.modalOpen) return;
    const books = STORY.BOOKS.map(function (book) {
      return '<button class="book-spine" type="button" data-book-id="' + esc(book.id) + '" aria-label="翻开' + esc(book.title) + '">' +
        '<span class="book-spine-color" style="background:' + esc(book.color) + '"></span>' +
        '<span class="book-spine-title">' + esc(book.title) + "</span></button>";
    }).join("");
    const html = [
      '<p class="modal-kicker">BOOKSHELF · 书架</p>',
      '<h2 id="modalTitle">抽一本书来看看</h2>',
      '<p class="modal-sub">每一本书里都夹着一段小东西：一句诗、一页笔记，或者一张通往别处的纸条。</p>',
      '<div class="book-spines">' + books + "</div>",
      '<div class="book-page" id="bookPage"><p class="book-page-empty">点一本书，翻开它。</p></div>',
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>放回书架</button></div>'
    ].join("");
    openModal("bookshelf", html);
  }

  function openBook(bookId) {
    const book = STORY.BOOKS.filter(function (b) { return b.id === bookId; })[0];
    if (!book) return;
    const page = document.getElementById("bookPage");
    if (!page) return;
    const link = book.type === "link" && book.href
      ? '<p class="book-page-link"><a href="' + esc(book.href) + '" target="_blank" rel="noopener">' + esc(book.label || "打开链接") + " ↗</a></p>"
      : "";
    page.innerHTML = '<p class="book-page-title">' + esc(book.title) + "</p>" +
      '<p class="book-page-text">' + esc(book.text) + "</p>" + link;
    const spines = document.querySelectorAll(".book-spine");
    spines.forEach(function (s) { s.classList.toggle("is-open", s.getAttribute("data-book-id") === bookId); });
    audio.sfx("toggle");
  }

  function openPostcard() {
    if (state.modalOpen) return;
    const season = state.snapshot.seasonKey;
    const card = STORY.POSTCARDS[season];
    const html = [
      '<p class="modal-kicker">POSTCARD · 季节明信片</p>',
      '<h2 id="modalTitle">' + esc(card.title) + "</h2>",
      '<div class="postcard">',
      '<div class="postcard-stamp" aria-hidden="true">' + (season === "spring" ? "🌷" : season === "summer" ? "🌻" : season === "autumn" ? "🍁" : "❄️") + "</div>",
      '<div class="postcard-tag">' + esc(card.tag) + "</div>",
      '<div class="postcard-art" aria-hidden="true">' + postcardArt(season) + "</div>",
      '<p class="postcard-text">' + esc(card.text) + "</p>",
      '<p class="postcard-sign">' + esc(card.sign) + "</p>",
      "</div>",
      '<p class="real-note">每个季节都有一张固定的像素明信片；可以截图分享，也可以一键复制文案。</p>',
      '<div class="modal-actions"><button class="pixel-btn" type="button" id="copyPostcardBtn" data-autofocus>复制明信片文案</button><button class="pixel-btn pixel-btn-ghost" type="button" data-close>收起来</button></div>'
    ].join("");
    openModal("postcard", html);
  }

  function postcardArt(season) {
    const bg = { spring: "#f7dbe2", summer: "#cfe9f0", autumn: "#f6e2b8", winter: "#dbe9f4" }[season];
    const hill = { spring: "#a9d18f", summer: "#8fc48a", autumn: "#d9a557", winter: "#eef6fa" }[season];
    const sun = { spring: "#ffd7a0", summer: "#ffe27a", autumn: "#ffc36b", winter: "#e8f2fb" }[season];
    return '<svg viewBox="0 0 240 120" preserveAspectRatio="none" width="100%" height="100%">' +
      '<rect width="240" height="120" fill="' + bg + '"/>' +
      '<circle cx="190" cy="30" r="14" fill="' + sun + '"/>' +
      '<path d="M0 92 Q60 64 120 86 T240 78 L240 120 L0 120Z" fill="' + hill + '"/>' +
      '<path d="M0 104 Q80 88 160 100 T240 98 L240 120 L0 120Z" fill="' + hill + '" opacity="0.75"/>' +
      '<rect x="36" y="72" width="34" height="24" fill="#f6e7c8"/><path d="M30 74 L53 58 L76 74Z" fill="#a35c4a"/><rect x="48" y="82" width="9" height="14" fill="#8d5b44"/>' +
      '<rect x="101" y="86" width="4" height="16" fill="#8d5b44"/><circle cx="103" cy="80" r="11" fill="' + (season === "autumn" ? "#e7a94e" : season === "winter" ? "#dbe9f0" : "#7cb968") + '"/>' +
      "</svg>";
  }

  function copyPostcardText() {
    const season = state.snapshot.seasonKey;
    const card = STORY.POSTCARDS[season];
    const text = card.text + "\n" + card.sign + "\n—— 我们的小屋 · " + state.snapshot.season.name;
    const done = function (ok) {
      showToast(ok ? "明信片文案复制好啦，去分享吧。" : "复制没有成功，可以手动选中文案复制。", 2600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }

  function feedBirds() {
    const first = !state.data.birdsFed;
    state.data.birdsFed = true;
    saveData();
    showToast(first ? "在窗台撒了一把鸟食——看，小鸟们来啦！" : "又添了一把鸟食，小鸟们吃得很开心。", 3000);
    audio.sfx("toggle");
    refreshNear();
  }

  function toggleRadio() {
    const on = !state.data.radioOn;
    state.data.radioOn = on;
    saveData();
    if (on) {
      if (!audio.isEnabled()) {
        const applied = audio.setEnabled(true);
        if (applied !== false) state.data.sound = true;
      }
      saveData();
    } else {
      audio.setEnabled(false);
      state.data.sound = false;
      saveData();
    }
    updateSoundUi();
    const track = currentRadioTrack();
    showToast(on ? "收音机打开了，正在放：" + track.name : "收音机安静下来了。", 2400);
    refreshNear();
  }

  function currentRadioTrack() {
    if (!STORY || !STORY.RADIO_TRACKS) return { name: "小屋的歌" };
    const list = STORY.tracksFor(state.snapshot.seasonKey, state.snapshot.weatherKey || "sunny");
    let track = null;
    if (state.data.lastTrack) {
      track = list.filter(function (t) { return t.id === state.data.lastTrack; })[0] || STORY.RADIO_TRACKS.filter(function (t) { return t.id === state.data.lastTrack; })[0];
    }
    if (!track) track = list[0] || STORY.RADIO_TRACKS[0];
    return track;
  }

  function ringWindChime() {
    state.chimeAnim = 1;
    state.data.windChimeHits = (state.data.windChimeHits || 0) + 1;
    saveData();
    if (!audio.isEnabled()) {
      // the chime is a small sound of its own; turn the cabin sound on briefly
      const applied = audio.setEnabled(true);
      if (applied !== false) { state.data.sound = true; updateSoundUi(); }
    }
    audio.sfx("chime");
    const wind = STORY.WIND_LEVELS[state.snapshot.windKey] || STORY.WIND_LEVELS.breeze;
    const lines = ["叮铃——风铃轻轻响了一声。", "叮咚——风铃转了一下，声音很清脆。", "叮铃铃——今天" + wind.name + "，风铃自己也在轻轻晃。"];
    showToast(lines[Math.floor(Math.random() * lines.length)], 2300);
    refreshNear();
  }

  function openSpecimenCabinet() {
    if (state.modalOpen) return;
    const owned = state.data.specimens || [];
    const items = STORY.SPECIMENS.map(function (s) {
      const has = owned.indexOf(s.id) !== -1;
      return '<div class="specimen-card' + (has ? " is-owned" : "") + '">' +
        '<span class="specimen-icon" aria-hidden="true">' + (has ? esc(s.icon) : "🔒") + "</span>" +
        '<span class="specimen-name">' + esc(has ? s.name : "还没收集到") + "</span>" +
        '<span class="specimen-hint">' + esc(s.hint) + "</span>" +
        "</div>";
    }).join("");
    const pct = Math.round((owned.length / STORY.SPECIMENS.length) * 100);
    const html = [
      '<p class="modal-kicker">SPECIMENS · 标本柜</p>',
      '<h2 id="modalTitle">院子里的收藏</h2>',
      '<p class="modal-sub">在对应的季节和天气里，点一点院子里的蝴蝶、落叶、野花……把它们收进标本柜。</p>',
      '<div class="specimen-progress"><div class="specimen-progress-bar"><i style="width:' + pct + '%"></i></div><span>' + owned.length + " / " + STORY.SPECIMENS.length + "</span></div>",
      '<div class="specimen-grid">' + items + "</div>",
      '<p class="real-note">标本会保存在这台设备上；天气和季节都跟着现实时间走。</p>',
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>合上柜门</button></div>'
    ].join("");
    openModal("specimens", html);
  }

  function collectSpecimen(id) {
    const spec = STORY.SPECIMENS.filter(function (s) { return s.id === id; })[0];
    if (!spec) return false;
    if (!Array.isArray(state.data.specimens)) state.data.specimens = [];
    if (state.data.specimens.indexOf(id) !== -1) return false;
    state.data.specimens.push(id);
    saveData();
    const ch = controlledChar();
    if (ch) S.burstSparkles(ch.x, ch.y - 30, 10);
    audio.sfx("gift");
    showToast("收集到标本：" + spec.name + "（" + state.data.specimens.length + "/" + STORY.SPECIMENS.length + "）", 3200);
    refreshNear();
    return true;
  }

  /* ------------------------------------------------------------------ *
   * v2.1: pond fishing, forest foragables, collection corner
   * ------------------------------------------------------------------ */

  const POND = window.CABIN_POND;
  const FOREST = window.CABIN_FOREST;

  function interactFishing() {
    if (state.modalOpen || state.cutscene || state.sleeping) return;
    const f = state.fishing || (state.fishing = { phase: "idle", timer: 0, wait: 0, rain: false, season: "spring", weather: "sunny" });
    const weatherKey = state.snapshot.weatherKey || "sunny";
    if (f.phase === "waiting") {
      // reel in before anything bites
      f.phase = "idle";
      f.timer = 0;
      showToast("收起了鱼竿，水面恢复了平静。", 2200);
      updateStatus();
      audio.sfx("toggle");
      return;
    }
    if (f.phase === "bite") {
      f.phase = "landing";
      f.timer = 0.85;
      audio.sfx("toggle");
      updateStatus();
      return;
    }
    if (f.phase === "landing" || f.phase === "landed") return;

    const params = POND.fishingParams(weatherKey);
    f.rain = params.rain;
    f.wait = params.waitMin + Math.random() * (params.waitMax - params.waitMin);
    f.biteChance = params.biteChance;
    f.window = params.window;
    f.season = state.snapshot.seasonKey;
    f.weather = weatherKey;
    f.phase = "waiting";
    f.timer = 0;
    showToast(params.rain ? "雨天鱼口好，挂上饵甩一竿……" : "挂上饵，把鱼线甩进池塘里……", 2400);
    updateStatus();
    audio.sfx("toggle");
  }

  function onFishBite() {
    const f = state.fishing;
    f.phase = "bite";
    f.timer = 0;
    audio.sfx("toggle");
    updateStatus();
  }

  function landFish(auto) {
    const f = state.fishing;
    const fish = POND.pickFish(f.season || state.snapshot.seasonKey, f.weather || state.snapshot.weatherKey || "sunny");
    state.lastFish = fish;
    f.phase = "landed";
    f.fishId = fish.id;
    state.pendingFish = fish;
    const list = state.data.fishCaught;
    if (list.indexOf(fish.id) === -1) list.push(fish.id);
    const firstTime = !state.data.fishRecords[fish.id];
    const prev = state.data.fishRecords[fish.id] || { count: 0, best: 0 };
    const size = fish.rarity === "rare" ? 40 + Math.floor(Math.random() * 30) : fish.rarity === "uncommon" ? 18 + Math.floor(Math.random() * 20) : 10 + Math.floor(Math.random() * 20);
    state.data.fishRecords[fish.id] = { count: (prev.count || 0) + 1, best: Math.max(prev.best || 0, size) };
    saveData();
    const ch = controlledChar();
    if (ch) { ch.hop = 2; S.burstSparkles(ch.x, ch.y - 30, 10); }
    audio.sfx("gift");
    // open the catch card after a tiny beat so the fish can be shown
    window.setTimeout(function () {
      if (!state.modalOpen && state.place === "pond") openFishCard(fish, size, firstTime);
    }, 420);
  }

  function openFishCard(fish, size, isNew) {
    if (state.modalOpen) return;
    const rarity = POND.RARITY[fish.rarity] || POND.RARITY.common;
    const seasonName = { spring: "春天", summer: "夏天", autumn: "秋天", winter: "冬天" }[fish.season] || "";
    const rec = state.data.fishRecords[fish.id] || { count: 1, best: size };
    const html = [
      '<p class="modal-kicker">CATCH · 今天的渔获</p>',
      '<h2 id="modalTitle">' + esc(fish.name) + (isNew ? ' <span class="fish-new">新图鉴</span>' : "") + "</h2>",
      '<div class="fish-card">',
      '<canvas id="fishThumb" width="150" height="96" aria-label="' + esc(fish.name) + '"></canvas>',
      '<div class="fish-card-info">',
      '<p class="fish-line"><span class="fish-rarity" style="color:' + rarity.color + '">' + esc(rarity.name) + "</span> · " + esc(seasonName) + "的鱼</p>",
      '<p class="fish-line">体长 <strong>' + size + " cm</strong></p>",
      '<p class="fish-line">已钓到 <strong>' + rec.count + " 次</strong> · 最大 <strong>" + rec.best + " cm</strong></p>",
      '<p class="fish-note">' + esc(fish.note) + "</p>",
      "</div></div>",
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>放进鱼篓</button><button class="pixel-btn pixel-btn-ghost" type="button" id="fishGuideBtn">看看鱼图鉴</button></div>'
    ].join("");
    openModal("fish", html);
    const c = document.getElementById("fishThumb");
    if (c) POND.paintThumb(c, fish);
    const btn = document.getElementById("fishGuideBtn");
    if (btn) btn.addEventListener("click", function () { closeModal(); window.setTimeout(function () { openFishGuide(); }, 260); });
  }

  function openFishGuide() {
    if (state.modalOpen) return;
    const season = state.snapshot.seasonKey;
    const list = POND.FISH[season] || POND.FISH.spring;
    const caught = state.data.fishCaught || [];
    const seasonName = state.snapshot.season.name;
    const total = POND.allFish().length;
    const cards = list.map(function (fish) {
      const owned = caught.indexOf(fish.id) !== -1;
      const rarity = POND.RARITY[fish.rarity];
      return '<div class="fish-entry' + (owned ? " is-owned" : "") + '">' +
        '<canvas class="fish-mini" data-fish="' + esc(fish.id) + '" width="86" height="56" aria-hidden="true"></canvas>' +
        '<div class="fish-entry-body"><p class="fish-entry-name">' + esc(owned ? fish.name : "？ ？") + ' <span class="fish-rarity" style="color:' + rarity.color + '">' + rarity.name + "</span></p>" +
        '<p class="fish-entry-meta">' + esc(owned ? ("体长 " + fish.size) : "还没钓到，" + "继续试试") + "</p>" +
        '<p class="fish-entry-note">' + esc(owned ? fish.note : "在" + seasonName + "的池塘里，或许能遇见它。") + "</p></div></div>";
    }).join("");
    const html = [
      '<p class="modal-kicker">FISH GUIDE · 鱼图鉴</p>',
      '<h2 id="modalTitle">' + esc(seasonName) + "的鱼</h2>",
      '<p class="modal-sub">每个季节池塘里都有四种鱼。雨天鱼口更好，也更容易遇到稀有的大家伙。当前已收集 <strong>' + caught.length + " / " + total + "</strong> 种。</p>",
      '<div class="fish-grid">' + cards + "</div>",
      '<p class="real-note">鱼图鉴只保存在这台设备上；每天的季节和天气都会变，记得常来池塘边看看。</p>',
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>收起鱼牌</button></div>'
    ].join("");
    openModal("fishguide", html);
    modalContent.querySelectorAll(".fish-mini").forEach(function (c) {
      POND.paintThumb(c, POND.fishById(c.getAttribute("data-fish")));
    });
  }

  function updateFishing(dt) {
    const f = state.fishing;
    if (!f || f.phase === "idle" || !isPond()) return;
    if (f.phase === "waiting") {
      f.timer += dt;
      if (f.timer >= f.wait) {
        if (Math.random() < (f.biteChance == null ? 0.8 : f.biteChance)) onFishBite();
        else { f.timer = 0; f.wait = 0.5; } // a nibble without a bite; try again shortly
      }
    } else if (f.phase === "bite") {
      f.timer += dt;
      if (f.timer > (f.window || 1.25)) {
        f.phase = "idle";
        f.timer = 0;
        showToast("鱼跑掉了……再甩一竿试试吧。", 2600);
        updateStatus();
      }
    } else if (f.phase === "landing") {
      f.timer -= dt;
      if (f.timer <= 0) landFish();
    }
  }

  function collectForage(kind) {
    if (state.modalOpen || state.cutscene || state.sleeping) return;
    const avail = FOREST.available(state.snapshot.seasonKey, state.snapshot.weatherKey || "sunny");
    if (avail.indexOf(kind) === -1) {
      const hints = { twig: "现在地上没有枯枝，等刮风或换个季节再来。", berry: "野果要在夏天或秋天才有，再等等。", mushroom: "蘑菇要等雨后或阴雨天才会冒出来。" };
      showToast(hints[kind] || "现在没有找到。", 2600);
      return;
    }
    if (FOREST.isTakenToday(state, kind, FOREST.snapshotDayKey(state.snapshot))) {
      showToast("今天已经捡过这样东西啦，明天再来吧。", 2400);
      return;
    }
    FOREST.markTakenToday(state, kind);
    if (state.data.foraged.indexOf(kind) === -1) state.data.foraged.push(kind);
    saveData();
    const item = FOREST.ITEMS[kind];
    const ch = controlledChar();
    if (ch) { ch.hop = 1.6; S.burstSparkles(ch.x, ch.y - 26, 8); }
    audio.sfx("toggle");
    showToast("捡到了：" + item.name + " — " + item.desc, 3000);
    refreshNear();
  }

  // Attic collection shelf: gifts received + old photos. If a player has not
  // sent any gift yet, a default "first gift" card is already on display.
  function openCollectionCorner() {
    if (state.modalOpen) return;
    const gifts = state.data.gifts || [];
    const photos = [
      { title: "旧照片 · 春", art: "一扇打开的窗，窗台上摆着一盆花。", tone: "#f7d6dc" },
      { title: "旧照片 · 夏", art: "井边的木桶，水面上有晃动的光。", tone: "#bfe0e6" },
      { title: "旧照片 · 秋", art: "金黄的落叶铺在石板上，像一条毯子。", tone: "#f5dfb0" },
      { title: "旧照片 · 冬", art: "屋顶积了雪，烟囱冒着细细的烟。", tone: "#dbe9f4" }
    ];
    const giftHtml = gifts.length
      ? gifts.map(function (g) {
        return '<div class="gift-card"><span class="gift-icon">🎁</span><p>' + esc(g.title || "收到的礼物") + "</p><small>" + esc(g.from || "来自小屋") + "</small></div>";
      }).join("")
      : '<div class="gift-card"><span class="gift-icon">🎁</span><p>第一份礼物，已经收好啦</p><small>来自我们的小屋</small></div>';
    const photoHtml = photos.map(function (p) {
      return '<div class="photo-card" style="--tone:' + p.tone + '"><p>' + esc(p.title) + "</p><small>" + esc(p.art) + "</small></div>";
    }).join("");
    const html = [
      '<p class="modal-kicker">MEMORIES · 收藏架</p>',
      '<h2 id="modalTitle">阁楼里的记忆</h2>',
      '<section class="attic-section"><h3>收到的礼物</h3><div class="gift-grid">' + giftHtml + "</div></section>",
      '<section class="attic-section"><h3>旧照片</h3><div class="photo-grid">' + photoHtml + "</div></section>",
      '<p class="real-note">收到的礼物会好好收在这里；标本柜里的收藏也在这个阁楼里。</p>',
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>收好这些回忆</button></div>'
    ].join("");
    openModal("collection", html);
  }

  function openAtticBox() {
    if (state.modalOpen) return;
    const lines = [
      "旧箱子里是一摞摞的信，每一封都写着同一个收信人。最上面那封的封口还没拆。",
      "箱底压着一件旧毛衣，闻起来有晒过太阳的味道。",
      "里面还有一张拍立得：两个人站在小屋门口，笑得很开心。",
      "一本旧日历，每一页都圈了一个日期，旁边写着“今天也很喜欢你”。"
    ];
    const line = lines[Math.floor(Math.random() * lines.length)];
    openModal("box", '<p class="modal-kicker">ATTIC · 阁楼储物间</p><h2 id="modalTitle">旧箱子</h2><div class="about-card"><p class="about-quote">' + esc(line) + '</p></div><div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>合上箱盖</button></div>');
  }

  function openAlbum() {
    if (state.modalOpen) return;
    const pages = [
      ["那年春天", "院子里的第一朵花开的时候，我们在窗边拍了第一张合照。"],
      ["那年夏天", "井水很凉，西瓜很甜，蝉叫得整间屋子都听得见。"],
      ["那年秋天", "满地金黄的落叶，你说要捡一片夹进书里。"],
      ["那年冬天", "下了好大一场雪，屋顶白了，壁炉里的火一直没熄。"]
    ];
    const cards = pages.map(function (p) {
      return '<div class="album-page"><h3>' + esc(p[0]) + "</h3><p>" + esc(p[1]) + "</p></div>";
    }).join("");
    openModal("album", '<p class="modal-kicker">ALBUM · 旧相册</p><h2 id="modalTitle">一页一页的四季</h2><div class="album-pages">' + cards + '</div><div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>合上相册</button></div>');
  }

  function cellarFlavor(key) {
    let line;
    if (key === "jars") line = pick(["腌菜坛子里是去年秋天腌的酸菜，盖子一掀，酸香扑鼻。", "一坛萝卜干，一坛糖蒜，还有一坛不知道是什么的宝贝。"]);
    else if (key === "barrels") line = pick(["木桶里装着今年的新米，敲一敲，声音闷闷的。", "桶盖上积了一点灰，说明很久没人来过了。"]);
    else line = pick(["一筐土豆，还有几个红薯。地窖里冬暖夏凉，它们能放到开春。", "土豆芽眼还没冒出来，看来还能再存一阵子。"]);
    showBubble(state.controlled, line, 4200);
    const ch = controlledChar();
    if (ch) ch.hop = 1.5;
    audio.sfx("talk");
  }

  /* ----- v2.0 event handlers ----- */

  function onStoryChoice(event) {
    const bookBtn = event.target.closest ? event.target.closest("[data-book-id]") : null;
    if (bookBtn) {
      openBook(bookBtn.getAttribute("data-book-id"));
      return;
    }
    const copyBtn = event.target.closest ? event.target.closest("#copyPostcardBtn") : null;
    if (copyBtn) {
      copyPostcardText();
    }
  }

  function openDecor() {
    if (state.modalOpen) return;
    openModal("decor", buildDecorHtml());
  }

  function onDecorChoice(event) {
    const button = event.target && event.target.closest ? event.target.closest("[data-decor-kind]") : null;
    if (!button) return;
    const kind = button.getAttribute("data-decor-kind");
    const id = button.getAttribute("data-decor-id");
    const selected = DECOR.normalize(state.data.decor);
    if (kind === "rug") selected.rug = id;
    else if (kind === "wallpaper") selected.wallpaper = id;
    else return;
    state.data.decor = DECOR.normalize(selected);
    saveData();
    const scroll = modal.scrollTop;
    modalContent.innerHTML = buildDecorHtml();
    modal.scrollTop = scroll;
    const next = modalContent.querySelector('[data-decor-kind="' + kind + '"][aria-pressed="true"]');
    if (next) next.focus({ preventScroll: true });
    audio.sfx("toggle");
  }

  function openChangelog() {
    if (state.modalOpen) return;
    const log = window.CABIN_CHANGELOG || { current: "1.1", releases: [] };
    const current = log.current || "1.1";
    const cards = (log.releases || []).map(function (release) {
      const isCurrent = release.version === current;
      const changes = (release.changes || []).map(function (change) {
        return "<li>" + esc(change) + "</li>";
      }).join("");
      return '<section class="release-card' + (isCurrent ? " is-current" : "") + '">' +
        '<div class="release-head">' +
        '<span class="version-chip">v' + esc(release.version) + "</span>" +
        '<div class="release-title"><h3>' + esc(release.title || "") + "</h3><p>" + esc(release.date || "") + "</p></div>" +
        (isCurrent ? '<span class="current-tag">当前版本</span>' : "") +
        "</div>" +
        (release.summary ? '<p class="release-summary">' + esc(release.summary) + "</p>" : "") +
        '<ul class="release-changes">' + changes + "</ul>" +
        "</section>";
    }).join("");

    const html = [
      '<p class="modal-kicker">CHANGELOG · 小屋成长记录</p>',
      '<h2 id="modalTitle">更新日志</h2>',
      '<p class="modal-sub">当前版本 <strong>v' + esc(current) + "</strong>。每次改动都会记在这里，GitHub 仓库里的 CHANGELOG.md 也会同步展示。</p>",
      '<div class="release-list">' + cards + "</div>",
      '<p class="real-note">从 v1.1 起：每次更新都必须写更新日志、更新版本号，再把文件同步到 GitHub。</p>',
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>知道啦</button></div>'
    ].join("");
    openModal("changelog", html);
  }

  function openAbout() {
    if (state.modalOpen) return;
    const version = (window.CABIN_CHANGELOG && window.CABIN_CHANGELOG.current) || "1.1";
    const html = [
      '<p class="modal-kicker">ABOUT THIS CABIN · 关于这里</p>',
      '<h2 id="modalTitle">一间只属于你们的小屋</h2>',
      '<div class="about-card">',
      '<p class="about-quote">“四季会变，小屋的灯一直亮着。”</p>',
      "<p>这间像素小屋，是为她搭的。窗边的光、壁炉的火、桌上的信和生日礼物，都是留给她的小小机关。</p>",
      "<p>季节和昼夜读取设备上的现实时间：春天、夏天、秋天、冬天，清晨、午后、黄昏、深夜。不需要调时钟，她来的那一刻，就是小屋的时刻。</p>",
      "<p>可以走走、坐下、躺一会儿，也可以点一点「我」，听一句随机的喜欢。按 <kbd>Tab</kbd> 还能换人，让他也走两步。</p>",
      "<p>名字、信件、礼物和读过的记忆只保存在这台设备的浏览器里，不会上传到任何地方。把地址收藏起来，它就一直在。</p>",
      '<div class="about-meta"><span class="meta-tag">WASD / 方向键 · 移动</span><span class="meta-tag">E · 互动</span><span class="meta-tag">Tab · 换人</span><span class="meta-tag">现实时间 · 同步</span><span class="meta-tag">当前版本 v' + esc(version) + "</span></div>",
      "</div>",
      '<div class="modal-actions"><button class="pixel-btn" type="button" data-close data-autofocus>回到小屋</button></div>'
    ].join("");
    openModal("about", html);
  }

  async function shareCabin() {
    const url = window.location.href;
    const shareData = {
      title: (state.data.cabinName || "我们的小屋") + " · 四季都和你一起",
      text: "给你留了一间小屋。桌上的信和生日礼物，等你来拆。",
      url: url
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("小屋的地址复制好啦。", 2600);
    } catch (err) {
      showToast("把浏览器地址栏里的链接复制给她吧。", 3200);
    }
  }

  /* ------------------------------------------------------------------ *
   * keyboard, touch, buttons
   * ------------------------------------------------------------------ */

  const KEY_DIRS = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    a: "left",
    s: "down",
    d: "right"
  };

  function onKeyDown(event) {
    const tag = event.target && event.target.tagName ? event.target.tagName : "";
    if (isDoorLocked()) return;
    if (event.key === "Escape") {
      if (state.modalOpen) {
        closeModal();
        return;
      }
      if (state.sit) {
        standUp(true);
        return;
      }
      return;
    }
    if (state.modalOpen) return;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (state.cutscene || state.sleeping) return;

    if ((event.key === " " || event.key === "Enter") && tag === "BUTTON") return;

    if (event.key === "Tab") {
      event.preventDefault();
      if (!event.repeat) switchControl();
      return;
    }

    if (event.key === "e" || event.key === "E" || event.key === " ") {
      event.preventDefault();
      if (!event.repeat) interactNearest();
      return;
    }

    if (event.key === "m" || event.key === "M") {
      if (!event.repeat) toggleSound();
      return;
    }

    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const dir = KEY_DIRS[key];
    if (dir) {
      event.preventDefault();
      if (state.sit) standUp(false);
      state.input[dir] = true;
      const ch = controlledChar();
      if (ch) ch.path = null;
      state.pending = null;
      state.marker = null;
    }
  }

  function onKeyUp(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const dir = KEY_DIRS[key];
    if (dir) state.input[dir] = false;
  }

  function clearInputs() {
    state.input.up = false;
    state.input.down = false;
    state.input.left = false;
    state.input.right = false;
  }

  document.addEventListener("keydown", onKeyDown, { passive: false });
  document.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearInputs);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) clearInputs();
    if (!document.hidden) updateSnapshot(true);
  });

  let pointerUnlocked = false;
  function unlockAudioOnce() {
    if (pointerUnlocked) return;
    pointerUnlocked = true;
    audio.unlock();
  }
  window.addEventListener("pointerdown", unlockAudioOnce, { once: true });
  window.addEventListener("keydown", unlockAudioOnce, { once: true });

  document.querySelectorAll(".dpad-btn").forEach(function (button) {
    const dir = button.dataset.dir;
    function press(event) {
      event.preventDefault();
      if (state.modalOpen || state.cutscene || state.sleeping) return;
      if (button.setPointerCapture) {
        try { button.setPointerCapture(event.pointerId); } catch (err) {}
      }
      if (state.sit) standUp(false);
      const ch = controlledChar();
      if (ch) ch.path = null;
      state.pending = null;
      state.marker = null;
      state.input[dir] = true;
    }
    function release(event) {
      if (event) event.preventDefault();
      state.input[dir] = false;
    }
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", function () { state.input[dir] = false; });
    button.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  });

  canvas.addEventListener("pointerdown", onCanvasPointerDown);
  canvas.addEventListener("pointermove", function (event) {
    if (event.pointerType && event.pointerType !== "mouse") return;
    updateHover(event);
  });
  canvas.addEventListener("pointerleave", clearHover);

  actionBtn.addEventListener("click", interactNearest);
  interactHint.addEventListener("click", interactNearest);
  seasonChip.addEventListener("click", openCalendar);
  dayChip.addEventListener("click", openCalendar);
  timeChip.addEventListener("click", openCalendar);
  if (festivalCountdown) festivalCountdown.addEventListener("click", openFestivals);
  settingsBtn.addEventListener("click", openSettings);
  soundBtn.addEventListener("click", toggleSound);
  aboutBtn.addEventListener("click", openAbout);
  if (changelogBtn) changelogBtn.addEventListener("click", openChangelog);
  shareBtn.addEventListener("click", shareCabin);
  if (weatherChip) weatherChip.addEventListener("click", function () {
    if (state.modalOpen || state.cutscene || state.sleeping) return;
    if (isOutside()) {
      showToast("回屋后，在窗边看看今天的天空吧。", 2300);
      return;
    }
    openWindowView();
  });
  if (placeQuickBtn) {
    placeQuickBtn.addEventListener("click", function () {
      if (state.modalOpen || state.cutscene || state.sleeping) return;
      goToPlace(isOutside() ? "inside" : isAtticSide() ? "inside" : isPond() || isForest() ? "outdoor" : "outdoor");
    });
  }

  document.querySelectorAll(".quick-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      if (state.modalOpen || state.cutscene || state.sleeping) return;
      if (button === placeQuickBtn) return;
      const action = button.dataset.action;
      if (isOutside() && (action === "letter" || action === "gift")) {
        showToast("先回屋，再看桌上的信和礼物吧。", 2300);
        return;
      }
      if (action === "switch") switchControl();
      if (action === "letter") requestApproach("envelope");
      if (action === "gift") requestApproach("gift");
      if (action === "festivals") openFestivals();
      if (action === "calendar") openCalendar();
      if (action === "decor") openDecor();
    });
  });

  /* ------------------------------------------------------------------ *
   * startup
   * ------------------------------------------------------------------ */

  function initialGreeting() {
    if (state.hasGreeted || isDoorLocked()) return;
    state.hasGreeted = true;
    window.setTimeout(function () {
      if (isDoorLocked() || state.modalOpen || state.cutscene) return;
      const phase = state.snapshot.phase.key;
      const pool = D.NPC_GREETINGS[phase] || D.NPC_GREETINGS.day;
      const todayFestival = state.snapshot.todayFestivals && state.snapshot.todayFestivals[0];
      let line;
      if (todayFestival) {
        line = state.snapshot.isBirthday
          ? "今天是生日，也是" + todayFestival.name + "。" + todayFestival.note
          : "今天是" + todayFestival.name + "。" + todayFestival.note;
      } else {
        line = state.hadSaved
          ? pick(pool)
          : "你回来啦。桌上有给你的信和生日礼物，慢慢看。";
      }
      showBubble("him", line, 6500);
      if (!state.hadSaved) {
        window.setTimeout(function () {
          if (!isDoorLocked() && !state.modalOpen && !state.cutscene && state.speech) {
            showToast("轻点地板或按方向键走走。靠近东西后，点「互动」或按 E。", 4200);
          }
        }, 1500);
      }
    }, 1100);
  }

  function init() {
    applyIdentity();
    updateSnapshot(true);
    updateSoundUi();
    updateStatus();
    refreshNear();
    setPlaceUi();
    if (versionBadge && window.CABIN_CHANGELOG) versionBadge.textContent = "v" + window.CABIN_CHANGELOG.current;
    if (!isDoorLocked()) initialGreeting();
  }

  let lastFrame = performance.now();
  let lastWeatherClock = 0;
  function frame(now) {
    const dt = Math.min(0.06, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (window.CABIN_WEATHER) window.CABIN_WEATHER.state.clock = now / 1000;
    updateSnapshot(false);
    updateCharacters(dt);
    S.draw(ctx, state, now, dt);
    window.requestAnimationFrame(frame);
  }

  init();
  window.requestAnimationFrame(frame);

  window.addEventListener("cabin:unlock", function () {
    state.hasGreeted = false;
    updateSnapshot(true);
    updateStatus();
    refreshNear();
    initialGreeting();
    if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      try {
        canvas.focus({ preventScroll: true });
      } catch (err) {
        // ignore
      }
    }
  });

  window.addEventListener("cabin:lock", function () {
    clearInputs();
    hideBubble(true);
    state.pending = null;
    state.marker = null;
    state.hasGreeted = false;
    state.near = null;
    state.lastNearKey = null;
    interactHint.hidden = true;
    if (state.modalOpen) closeModal();
  });

  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  window.CABIN_GAME = {
    getState: function () { return state; },
    getSnapshot: function () { return state.snapshot; },
    debug: {
      findPath: findPath,
      walkable: isWalkable,
      nearestCell: nearestCell
    },
    actions: {
      switchControl: switchControl,
      interactNearest: interactNearest,
      openCalendar: openCalendar,
      openFestivals: openFestivals,
      openChangelog: openChangelog,
      openDecor: openDecor,
      openWindowView: openWindowView,
      openCropPicker: openCropPicker,
      openDiary: openDiary,
      openBookshelf: openBookshelf,
      openPostcard: openPostcard,
      openSpecimenCabinet: openSpecimenCabinet,
      openFishGuide: openFishGuide,
      openCollectionCorner: openCollectionCorner,
      interactFishing: interactFishing,
      landFishNow: function () { if (state.fishing) { state.fishing.phase = "landing"; state.fishing.timer = 0.05; } },
      collectForage: collectForage,
      toggleRadio: toggleRadio,
      ringWindChime: ringWindChime,
      feedBirds: feedBirds,
      collectSpecimen: collectSpecimen,
      waterFlowers: waterFlowers,
      addFirewood: addFirewood,
      goToPlace: goToPlace,
      openLetter: openLetter,
      openGift: openGift,
      openSleepPrompt: openSleepPrompt,
      talkToPartner: talkToPartner,
      requestApproach: requestApproach,
      moveToFloor: moveToFloor,
      sitDown: sitDown,
      standUp: standUp
    },
    setPreviewDate: function (value) {
      previewDate = value ? new Date(value) : null;
      updateSnapshot(true);
    }
  };
})();
