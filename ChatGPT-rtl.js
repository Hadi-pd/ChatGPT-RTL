/* ============================================================
   ChatGPT-RTL v5.0
   - تشخیص خودکار متن فارسی/عربی
   - ذخیره تنظیمات هر سایت
   - دو حالت: فقط متن  یا  کل صفحه
   - دکمه شناور + میان‌بر صفحه‌کلید + پنل تنظیمات
   - رابط دوزبانه (فارسی / عربی)
   ============================================================ */

if (window.__chatgptRtl) throw new Error("ChatGPT-RTL already running");
window.__chatgptRtl = true;

const runtime = typeof browser !== "undefined" ? browser : chrome;

const SITE = (() => {
  try {
    return new URL(location.href).hostname;
  } catch (e) {
    return location.host || "unknown";
  }
})();

const DEFAULTS = {
  autoDetect: true,
  useFont: true,
  showButton: true,
  mode: "text",
  lang: "auto",
};

const RTL_CHARS = /[\u0591-\u07FF\u200F\uFB1D-\uFDFD\uFE70-\uFEFC]/;

const els = { toggle: null };
let settings = { ...DEFAULTS };
let sitePref = "auto";   // "auto" | "on" | "off"
let isRTL = false;
let currentLang = "fa";
let originalDir = document.documentElement.getAttribute("dir") || "ltr";
let pending = new Set();
let scheduled = false;
let foundRTL = false;

const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.fa[key] || key;

/* ---------- ذخیره‌سازی ---------- */

async function persist() {
  try {
    const data = await runtime.storage.local.get("sites");
    const sites = data.sites || {};
    sites[SITE] = sitePref;
    await runtime.storage.local.set({ settings, sites });
  } catch (e) {}
}

async function loadAll() {
  try {
    const data = await runtime.storage.local.get(["settings", "sites"]);
    settings = { ...DEFAULTS, ...(data.settings || {}) };
    const sites = data.sites || {};
    sitePref = sites[SITE] || "auto";
  } catch (e) {
    settings = { ...DEFAULTS };
    sitePref = "auto";
  }
  currentLang = resolveLang(settings.lang);
}

/* ---------- جهت هر بلوک جداگانه ---------- */

const MARK = "data-crtl";
const SKIP = "pre, code, kbd, samp, .katex, .math, math, svg, script, style, noscript, textarea, [contenteditable]:not([contenteditable='false']), #gpt-rtl-toggle";
const BLOCK = "p, li, h1, h2, h3, h4, h5, h6, blockquote, td, th, dt, dd, summary, figcaption, div, section, article";

// راست‌به‌چپ است اگر با حرف فارسی/عربی شروع شود یا دست‌کم ۳۰٪ حروفش فارسی/عربی باشد
function isRtlText(text) {
  const letters = text.match(/\p{L}/gu);
  if (!letters) return false;
  const rtl = letters.filter((c) => RTL_CHARS.test(c)).length;
  if (!rtl) return false;
  return RTL_CHARS.test(letters[0]) || rtl / letters.length >= 0.3;
}

function ownText(block) {
  let text = "";
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.parentElement.closest(SKIP)) text += walker.currentNode.data + " ";
  }
  return text;
}

function setMark(el, on) {
  if (on) {
    if (!el.hasAttribute(MARK)) el.setAttribute(MARK, "rtl");
  } else {
    el.removeAttribute(MARK);
  }
}

// فهرست و جدول وقتی راست‌چین می‌شوند که بیشترشان فارسی/عربی باشد
function updateContainer(el) {
  const box = el.closest("ul, ol, table");
  if (box) setMark(box, isRtlText(ownText(box)));
}

function markBlocks(root) {
  if (!root.isConnected) return;
  const blocks = new Set();
  const add = (node) => {
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) return;
    const block = parent.closest(BLOCK);
    if (block) blocks.add(block);
  };
  if (root.nodeType === Node.TEXT_NODE) {
    add(root);
  } else {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) add(walker.currentNode);
  }
  for (const block of blocks) {
    const rtl = isRtlText(ownText(block));
    if (rtl) foundRTL = true;
    setMark(block, rtl);
    updateContainer(block);
  }
}

// throttle (نه debounce) تا هنگام تایپ تدریجی پاسخ هم اعمال شود
function schedule(node) {
  pending.add(node);
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    const nodes = pending;
    pending = new Set();
    if (!isRTL) return;
    nodes.forEach(markBlocks);
    applyPageDirection();
  }, 150);
}

/* ---------- اعمال جهت ---------- */

function applyPageDirection() {
  const full = isRTL && settings.mode === "full" && (foundRTL || sitePref === "on");
  const root = document.documentElement;
  root.classList.toggle("rtl-gpt-full", full);
  if (full) root.setAttribute("dir", "rtl");
  else if (root.classList.contains("rtl-gpt-dir")) root.setAttribute("dir", originalDir);
  root.classList.toggle("rtl-gpt-dir", full);
}

function applyDirection(active) {
  isRTL = active;
  document.documentElement.classList.toggle("rtl-gpt-on", active);
  if (active) {
    markBlocks(document.body);
  } else {
    document.querySelectorAll(`[${MARK}]`).forEach((el) => el.removeAttribute(MARK));
  }
  applyPageDirection();
  updateButton();
}

function applyFont(enabled) {
  document.documentElement.classList.toggle("gpt-fonts", enabled);
}

function reapply() {
  applyDirection(isRTL);
}

function wantedState() {
  return sitePref === "on" || (sitePref === "auto" && settings.autoDetect);
}

/* ---------- دکمه شناور ---------- */

function buildButton() {
  if (!settings.showButton || els.toggle) return;

  const btn = document.createElement("button");
  btn.id = "gpt-rtl-toggle";
  btn.title = t("toggleTitle");
  btn.setAttribute("aria-label", t("toggleTitle"));

  const icon = document.createElement("span");
  icon.className = "gpt-rtl-icon";
  icon.textContent = "ع";

  const label = document.createElement("span");
  label.className = "gpt-rtl-label";

  btn.append(icon, label);
  btn.addEventListener("click", toggleRTL);

  document.body.appendChild(btn);
  els.toggle = btn;
  updateButton();
}

function removeButton() {
  if (els.toggle) {
    els.toggle.remove();
    els.toggle = null;
  }
}

function updateButton() {
  const btn = els.toggle;
  if (!btn) return;

  const icon = btn.querySelector(".gpt-rtl-icon");
  const label = btn.querySelector(".gpt-rtl-label");

  btn.title = t("toggleTitle");
  btn.setAttribute("aria-label", t("toggleTitle"));

  icon.textContent = isRTL ? "⇔" : "ع";
  label.textContent = isRTL ? t("toggleLabelRtl") : t("toggleLabelLtr");

  btn.style.right = isRTL ? "auto" : "20px";
  btn.style.left = isRTL ? "20px" : "auto";
}

/* ---------- عملیات اصلی ---------- */

function toggleRTL() {
  isRTL = !isRTL;
  sitePref = isRTL ? "on" : "off";
  applyDirection(isRTL);
  persist();
}

/* ---------- پیام‌ها (پاپ‌آپ / میان‌بر) ---------- */

runtime.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg) return;
  switch (msg.type) {
    case "toggle-rtl":
      toggleRTL();
      sendResponse({ isRTL, sitePref, site: SITE, settings });
      break;
    case "get-state":
      sendResponse({ isRTL, sitePref, site: SITE, settings });
      break;
    case "set-setting":
      if (msg.key in settings) {
        settings[msg.key] = msg.value;
        persist();
        if (msg.key === "useFont") applyFont(settings.useFont);
        if (msg.key === "showButton") {
          settings.showButton ? buildButton() : removeButton();
        }
        if (msg.key === "mode") reapply();
        if (msg.key === "autoDetect") applyDirection(wantedState());
        if (msg.key === "lang") {
          currentLang = resolveLang(settings.lang);
          updateButton();
        }
      }
      sendResponse({ ok: true, isRTL, sitePref, settings });
      break;
    default:
      return;
  }
  return true;
});

/* ---------- مشاهده تغییرات DOM ---------- */

function observe() {
  new MutationObserver((changes) => {
    if (!isRTL) return;
    for (const change of changes) {
      if (change.type === "characterData") schedule(change.target);
      else change.addedNodes.forEach(schedule);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}

/* ---------- راه‌اندازی ---------- */

(async function init() {
  await loadAll();
  applyFont(settings.useFont);

  applyDirection(wantedState());

  buildButton();
  observe();
})();
