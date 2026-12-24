/* ============================================================
   ChatGPT-RTL v5 — Background
   مدیریت میان‌بر صفحه‌کلید برای تغییر جهت در تب فعال
   ============================================================ */

const runtime = typeof browser !== "undefined" ? browser : chrome;

runtime.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-rtl") return;
  try {
    const [tab] = await runtime.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.id != null) {
      await runtime.tabs.sendMessage(tab.id, { type: "toggle-rtl" });
    }
  } catch (e) {}
});

/* ---------- سایت‌های دلخواه کاربر ---------- */

const registered = new Map();
const FILES = { js: ["i18n.js", "ChatGPT-rtl.js"], css: ["css/style.css"] };

async function register(origin) {
  if (registered.has(origin)) return;
  if (!(await runtime.permissions.contains({ origins: [origin] }))) return;
  registered.set(origin, await runtime.contentScripts.register({
    matches: [origin],
    js: FILES.js.map((file) => ({ file })),
    css: FILES.css.map((file) => ({ file })),
    runAt: "document_idle",
  }));
}

async function customSites() {
  return (await runtime.storage.local.get("customSites")).customSites || [];
}

runtime.runtime.onMessage.addListener((msg) => {
  if (!msg || msg.type !== "add-site") return;
  return (async () => {
    const list = await customSites();
    if (!list.includes(msg.origin)) await runtime.storage.local.set({ customSites: [...list, msg.origin] });
    await register(msg.origin);
    for (const file of FILES.css) await runtime.tabs.insertCSS(msg.tabId, { file });
    for (const file of FILES.js) await runtime.tabs.executeScript(msg.tabId, { file });
  })();
});

customSites().then((list) => list.forEach(register));
