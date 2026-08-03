const runtime = typeof browser !== "undefined" ? browser : chrome;

const DEFAULTS = { autoDetect: true, useFont: true, showButton: true, mode: "text" };

let settings = { ...DEFAULTS };
let tabId = null;

const $ = (id) => document.getElementById(id);

async function init() {
  try {
    const data = await runtime.storage.local.get("settings");
    settings = { ...DEFAULTS, ...(data.settings || {}) };
  } catch (e) {}

  try {
    const [tab] = await runtime.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id != null) {
      tabId = tab.id;
      if (tab.url) {
        try {
          $("site").textContent = new URL(tab.url).hostname;
        } catch (e) {}
      }
      try {
        const state = await runtime.tabs.sendMessage(tabId, { type: "get-state" });
        render(state);
        return;
      } catch (e) {}
    }
  } catch (e) {}

  render(null);
}

function render(state) {
  for (const key of ["autoDetect", "useFont", "showButton"]) {
    $(key).checked = !!settings[key];
  }
  $("mode").value = settings.mode;

  const btn = $("mainToggle");
  if (state && state.isRTL) {
    btn.classList.add("active");
    $("mainIcon").textContent = "⇔";
    $("mainLabel").textContent = "راست‌چین فعال است — غیرفعال کن";
    $("hint").textContent =
      state.sitePref === "auto" ? "به‌صورت خودکار تشخیص داده شد" : "تنظیم دستی برای این سایت";
  } else {
    btn.classList.remove("active");
    $("mainIcon").textContent = "ع";
    $("mainLabel").textContent = "راست‌چین کن";
    $("hint").textContent = state
      ? "برای این سایت"
      : "در این تب، افزونه روی این سایت اجرا نشده است";
  }
}

$("mainToggle").addEventListener("click", async () => {
  if (tabId == null) return;
  try {
    const resp = await runtime.tabs.sendMessage(tabId, { type: "toggle-rtl" });
    render(resp);
  } catch (e) {}
});

for (const el of document.querySelectorAll("[data-key]")) {
  el.addEventListener("change", async () => {
    const key = el.dataset.key;
    settings[key] = key === "mode" ? el.value : el.checked;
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
  });
}

init();
