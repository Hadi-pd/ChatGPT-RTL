/* ============================================================
   ChatGPT-RTL v4.1 — دیکشنری دوزبانه (فارسی / عربی)
   Bilingual dictionary (Persian / Arabic)
   ============================================================ */

const I18N = {
  fa: {
    appName: "ChatGPT-RTL",
    autoDetect: "تشخیص خودکار متن فارسی/عربی",
    useFont: "فونت فارسی",
    showButton: "نمایش دکمه شناور",
    modeTitle: "حالت اعمال",
    modeText: "فقط متن",
    modeFull: "کل صفحه",
    langTitle: "زبان رابط کاربری",
    langAuto: "خودکار (پیش‌فرض)",
    langFa: "فارسی",
    langAr: "العربیة",
    shortcut: "میان‌بر صفحه‌کلید",
    mainToggleOn: "راست‌چین فعال است — غیرفعال کن",
    mainToggleOff: "راست‌چین کن",
    hintAuto: "به‌صورت خودکار تشخیص داده شد",
    hintManual: "تنظیم دستی برای این سایت",
    hintNone: "در این تب، افزونه روی این سایت اجرا نشده است",
    toggleTitle: "تغییر جهت متن (میان‌بر: Alt+Shift+R)",
    toggleLabelRtl: "بازگشت به حالت قبل",
    toggleLabelLtr: "راست‌چین",
    addSite: "➕ فعال‌سازی روی این سایت",
    support: "♥ حمایت از سازنده",
    supportText: "این افزونه رایگان است. اگر به کارتان آمد، می‌توانید لایت‌کوین (LTC) هدیه دهید.",
    copyAddress: "کپی آدرس لایت‌کوین",
    copied: "کپی شد!",
    otherAddon: "افزونه‌ی دیگر من: Daily Tabs، تب‌های هر روزت با یک کلیک",
  },
  ar: {
    appName: "ChatGPT-RTL",
    autoDetect: "الكشف التلقائي عن النص العربي/الفارسي",
    useFont: "الخط الفارسي",
    showButton: "إظهار الزر العائم",
    modeTitle: "وضعية التطبيق",
    modeText: "النص فقط",
    modeFull: "الصفحة كاملة",
    langTitle: "لغة الواجهة",
    langAuto: "تلقائي (افتراضي)",
    langFa: "الفارسية",
    langAr: "العربية",
    shortcut: "اختصار لوحة المفاتيح",
    mainToggleOn: "الوضع من اليمين لليسار نشط — إلغاء التنشيط",
    mainToggleOff: "فعّل من اليمين لليسار",
    hintAuto: "تم اكتشافه تلقائيًا",
    hintManual: "إعداد يدوي لهذا الموقع",
    hintNone: "الإضافة لا تعمل على هذا الموقع في هذه التبويبة",
    toggleTitle: "تغيير اتجاه النص (الاختصار: Alt+Shift+R)",
    toggleLabelRtl: "العودة إلى الوضع السابق",
    toggleLabelLtr: "من اليمين لليسار",
    addSite: "➕ تفعيل على هذا الموقع",
    support: "♥ ادعم المطوّر",
    supportText: "هذه الإضافة مجانية. إن أفادتك يمكنك التبرع بعملة لايتكوين (LTC).",
    copyAddress: "نسخ عنوان لايتكوين",
    copied: "تم النسخ!",
    otherAddon: "إضافتي الأخرى: Daily Tabs، ألسنتك اليومية بنقرة واحدة",
  },
};

function resolveLang(lang) {
  if (lang === "fa" || lang === "ar") return lang;
  let nav = "";
  try {
    nav = (navigator.language || "").toLowerCase();
  } catch (e) {}
  return nav.startsWith("ar") ? "ar" : "fa";
}
