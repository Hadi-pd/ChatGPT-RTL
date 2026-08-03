/* ============================================================
   ChatGPT-RTL v4.1
   - تشخیص خودکار متن فارسی/عربی
   - ذخیره تنظیمات هر سایت
   - دو حالت: فقط متن  یا  کل صفحه
   - دکمه شناور + میان‌بر صفحه‌کلید + پنل تنظیمات
   - رابط دوزبانه (فارسی / عربی)
   ============================================================ */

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
let detectTimer = null;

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

/* ---------- اعمال جهت ---------- */

function applyDirection(active) {
  isRTL = active;
  const root = document.documentElement;

  root.classList.toggle("rtl-gpt-text", active && settings.mode === "text");
  root.classList.toggle("rtl-gpt-full", active && settings.mode === "full");

  root.setAttribute("dir", active && settings.mode === "full" ? "rtl" : originalDir);

  root.classList.toggle("rtl-gpt-on", active);
  updateButton();
}

function applyFont(enabled) {
  document.documentElement.classList.toggle("gpt-fonts", enabled);
}

function reapply() {
  applyDirection(isRTL);
}

/* ---------- تشخیص خودکار ---------- */

function hasRTLText() {
  try {
    const text = (document.body.innerText || "").slice(0, 80000);
    return RTL_CHARS.test(text);
  } catch (e) {
    return false;
  }
}

function maybeAutoEnable() {
  if (sitePref !== "auto" || isRTL || !settings.autoDetect) return;
  if (hasRTLText()) {
    applyDirection(true);
  }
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

/* ---------- مشاهده تغییرات DOM برای تشخیص خودکار ---------- */

function observe() {
  if (!document.body) return;
  const mo = new MutationObserver(() => {
    if (sitePref !== "auto" || isRTL || !settings.autoDetect) return;
    clearTimeout(detectTimer);
    detectTimer = setTimeout(maybeAutoEnable, 1200);
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });
}

/* ---------- راه‌اندازی ---------- */

(async function init() {
  await loadAll();
  applyFont(settings.useFont);

  if (sitePref === "on") {
    applyDirection(true);
  } else if (sitePref === "auto" && settings.autoDetect) {
    maybeAutoEnable();
  }

  buildButton();
  observe();
})();
