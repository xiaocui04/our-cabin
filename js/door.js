/* =========================================================
   我们的小屋 · 小屋暗号门
   ---------------------------------------------------------
   这是一个纯前端的“轻轻地挡一下”，不是真正的账号安全。
   暗号在 js/data.js 的 DOOR.passphrase 里修改。
   ========================================================= */

(function () {
  "use strict";

  const D = window.CABIN_DATA || {};
  const config = D.DOOR || {};
  const KEY = config.memoryKey || "our-cabin-door-v1";
  const screen = document.getElementById("doorScreen");
  const form = document.getElementById("doorForm");
  const input = document.getElementById("doorInput");
  const submit = document.getElementById("doorSubmit");
  const errorEl = document.getElementById("doorError");
  const hintEl = document.getElementById("doorHint");
  const titleEl = document.getElementById("doorTitle");
  const lockBtn = document.getElementById("lockBtn");
  const app = document.querySelector(".app");

  if (!screen || !form || !input || !submit) return;

  let unlocked = false;
  let opening = false;
  let attempts = 0;
  let shakeTimer = null;

  function normalize(value) {
    return String(value || "")
      .replace(/[\s。，,.!！?？~～、；;：:]/g, "")
      .toLowerCase();
  }

  const accepted = [];
  [config.passphrase || "想你了"].concat(config.aliases || []).forEach(function (item) {
    const value = normalize(item);
    if (value && accepted.indexOf(value) === -1) accepted.push(value);
  });

  if (hintEl) hintEl.textContent = config.hint || "提示：只有我们知道的三个字。";

  function readStorage() {
    try {
      return window.localStorage.getItem(KEY) === "open";
    } catch (err) {
      return false;
    }
  }

  function writeStorage() {
    try {
      window.localStorage.setItem(KEY, "open");
    } catch (err) {
      // 如果浏览器禁用了本地存储，只让这次会话有效。
    }
  }

  function removeStorage() {
    try {
      window.localStorage.removeItem(KEY);
    } catch (err) {
      // ignore
    }
  }

  function setAppInert(locked) {
    if (app) {
      app.inert = Boolean(locked);
      app.setAttribute("aria-hidden", locked ? "true" : "false");
    }
    document.documentElement.classList.toggle("door-locked", Boolean(locked));
  }

  function savedCabinName() {
    try {
      const raw = window.localStorage.getItem("our-cabin-memory-v1");
      if (!raw) return "";
      const data = JSON.parse(raw);
      return (data && typeof data.cabinName === "string" && data.cabinName.trim()) || "";
    } catch (err) {
      return "";
    }
  }

  function updateTitle() {
    if (!titleEl) return;
    const saved = savedCabinName();
    titleEl.textContent = saved || "我们的小屋";
  }

  function clearError() {
    if (!errorEl) return;
    errorEl.textContent = "";
    errorEl.classList.remove("is-visible");
    input.removeAttribute("aria-invalid");
    input.classList.remove("is-wrong");
  }

  function showError(message) {
    if (!errorEl) return;
    errorEl.textContent = message;
    errorEl.classList.add("is-visible");
    input.setAttribute("aria-invalid", "true");
    input.classList.add("is-wrong");
    form.classList.remove("is-shaking");
    void form.offsetWidth;
    form.classList.add("is-shaking");
    window.clearTimeout(shakeTimer);
    shakeTimer = window.setTimeout(function () {
      form.classList.remove("is-shaking");
    }, 520);
  }

  function focusInput(force) {
    if (!input || screen.hidden) return;
    if (!force && window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
    window.setTimeout(function () {
      if (!screen.hidden) {
        try {
          input.focus({ preventScroll: true });
        } catch (err) {
          input.focus();
        }
      }
    }, 80);
  }

  function showGate(focus) {
    unlocked = false;
    opening = false;
    screen.hidden = false;
    screen.classList.remove("is-opening");
    screen.classList.remove("is-hidden");
    screen.setAttribute("aria-hidden", "false");
    document.documentElement.setAttribute("data-door", "locked");
    setAppInert(true);
    input.disabled = false;
    submit.disabled = false;
    input.value = "";
    attempts = 0;
    clearError();
    updateTitle();
    if (focus) focusInput();
  }

  function hideGate() {
    unlocked = true;
    opening = false;
    screen.hidden = true;
    screen.classList.remove("is-opening");
    screen.classList.add("is-hidden");
    screen.setAttribute("aria-hidden", "true");
    document.documentElement.setAttribute("data-door", "open");
    setAppInert(false);
    input.disabled = false;
    submit.disabled = false;
    input.value = "";
  }

  function openGateAnimation() {
    if (opening) return;
    opening = true;
    clearError();
    writeStorage();
    screen.classList.add("is-opening");
    submit.disabled = true;
    input.disabled = true;
    window.setTimeout(function () {
      hideGate();
      window.dispatchEvent(new CustomEvent("cabin:unlock"));
    }, 680);
  }

  function attempt() {
    if (opening) return;
    const value = normalize(input.value);
    if (!value) {
      showError("暗号还没说呢。");
      focusInput(true);
      return;
    }
    if (accepted.indexOf(value) !== -1) {
      openGateAnimation();
      return;
    }

    attempts += 1;
    showError(attempts >= 4 ? "门还在等你们。再想想那句常说的话。" : "暗号不对，再想想。");
    input.value = "";
    focusInput(true);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    attempt();
  });

  input.addEventListener("input", function () {
    if (errorEl && errorEl.textContent) {
      errorEl.textContent = "";
      errorEl.classList.remove("is-visible");
      input.removeAttribute("aria-invalid");
      input.classList.remove("is-wrong");
    }
  });

  if (lockBtn) {
    lockBtn.addEventListener("click", function () {
      removeStorage();
      showGate(true);
      window.dispatchEvent(new CustomEvent("cabin:lock"));
    });
  }

  const initiallyOpen = readStorage();
  if (initiallyOpen) {
    unlocked = true;
    screen.hidden = true;
    screen.classList.add("is-hidden");
    screen.setAttribute("aria-hidden", "true");
    document.documentElement.setAttribute("data-door", "open");
    setAppInert(false);
  } else {
    showGate(false);
    focusInput();
  }

  window.CABIN_DOOR = {
    isLocked: function () { return !unlocked; },
    isUnlocked: function () { return unlocked; },
    unlock: function () {
      if (!unlocked) openGateAnimation();
    },
    lock: function () {
      removeStorage();
      showGate(true);
      window.dispatchEvent(new CustomEvent("cabin:lock"));
    }
  };
})();
