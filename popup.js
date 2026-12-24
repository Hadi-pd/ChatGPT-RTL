const runtime = typeof browser !== "undefined" ? browser : chrome;

const DEFAULTS = { autoDetect: true, useFont: true, showButton: true, mode: "text", lang: "auto" };

let settings = { ...DEFAULTS };
let tabId = null;
let tabState = null;
let origin = null;
let currentLang = "fa";

const $ = (id) => document.getElementById(id);

const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.fa[key] || key;

function applyLang() {
  currentLang = resolveLang(settings.lang);
  document.documentElement.lang = currentLang;
  document.documentElement.dir = "rtl";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  render();
}

function render() {
  for (const key of ["autoDetect", "useFont", "showButton"]) {
    $(key).checked = !!settings[key];
  }
  $("mode").value = settings.mode;
  $("lang").value = settings.lang;

  const btn = $("mainToggle");
  if (tabState && tabState.isRTL) {
    btn.classList.add("active");
    $("mainIcon").textContent = "⇔";
    $("mainLabel").textContent = t("mainToggleOn");
    $("hint").textContent = tabState.sitePref === "auto" ? t("hintAuto") : t("hintManual");
  } else {
    btn.classList.remove("active");
    $("mainIcon").textContent = "ع";
    $("mainLabel").textContent = t("mainToggleOff");
    $("hint").textContent = tabState ? t("hintManual") : t("hintNone");
  }
}

async function init() {
  try {
    const data = await runtime.storage.local.get("settings");
    settings = { ...DEFAULTS, ...(data.settings || {}) };
  } catch (e) {}

  applyLang();

  try {
    const [tab] = await runtime.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id != null) {
      tabId = tab.id;
      if (tab.url) {
        try {
          const url = new URL(tab.url);
          $("site").textContent = url.hostname;
          if (url.protocol === "https:" || url.protocol === "http:") origin = `*://${url.hostname}/*`;
        } catch (e) {}
      }
      try {
        tabState = await runtime.tabs.sendMessage(tabId, { type: "get-state" });
      } catch (e) {}
    }
  } catch (e) {}

  // the page does not answer: offer to add this site
  $("addSite").hidden = !!tabState || !origin;
  render();
}

$("addSite").addEventListener("click", async () => {
  // must be called directly from the click
  if (!(await runtime.permissions.request({ origins: [origin] }))) return;
  await runtime.runtime.sendMessage({ type: "add-site", origin, tabId });
  window.close();
});

$("mainToggle").addEventListener("click", async () => {
  if (tabId == null) return;
  try {
    tabState = await runtime.tabs.sendMessage(tabId, { type: "toggle-rtl" });
    render();
  } catch (e) {}
});

$("copyLtc").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("ltc").textContent);
    $("copyLtc").textContent = t("copied");
  } catch (e) {}
});

for (const el of document.querySelectorAll("[data-key]")) {
  el.addEventListener("change", async () => {
    const key = el.dataset.key;
    settings[key] = key === "mode" || key === "lang" ? el.value : el.checked;
    try {
      await runtime.storage.local.set({ settings });
    } catch (e) {}
    if (tabId != null) {
      try {
        await runtime.tabs.sendMessage(tabId, {
          type: "set-setting",
          key,
          value: settings[key],
        });
      } catch (e) {}
    }
    if (key === "lang") applyLang();
  });
}

init();
