/* ============================================================
   ChatGPT-RTL v4 — Background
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
