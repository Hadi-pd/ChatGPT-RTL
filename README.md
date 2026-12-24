# Chat GPT - RTL
## _FireFox Addons_

[![N|Solid](https://www.mozilla.org/media/protocol/img/logos/firefox/browser/logo-word-hor.7ff44b5b4194.svg)](https://www.mozilla.org)

افزونه‌ای سبک و ساده برای نمایش صحیح متن‌های فارسی و عربی در سایت‌های هوش مصنوعی مانند ChatGPT و ده‌ها سایت مشابه دیگر.

إضافة خفيفة وبسيطة لعرض النصوص العربية والفارسية بشكل صحيح من اليمين إلى اليسار في مواقع الذكاء الاصطناعي مثل ChatGPT والعديد من المواقع الأخرى.

A lightweight extension that fixes right-to-left rendering of Persian and Arabic text on AI websites like ChatGPT and many more.

---

## ✨ امکانات / Features

- **تشخیص خودکار برای هر بخش** — فقط متن فارسی/عربی راست‌چین می‌شود و انگلیسی دست‌نخورده می‌ماند (تیتر، جدول و فهرست هم).
  / Per-block detection: only Persian/Arabic text becomes RTL.
- **سایت دلخواه** — از پنل، افزونه را روی سایت‌های دیگر فعال کنید.
  / Add your own sites from the popup.
- **دو حالت اعمال**:
  - `فقط متن` — فقط جهت متن‌ها اصلاح می‌شود و چیدمان سایت دست‌نخورده می‌ماند.
  - `کل صفحه` — کل رابط کاربری برعکس می‌شود.
  / Both modes are available: text-only or full-page flip.
- **دکمه شناور** — یک دکمه زیبا و شناور برای تغییر جهت در هر لحظه.
  / A stylish floating toggle button.
- **میان‌بر صفحه‌کلید** — `Alt + Shift + R` برای تغییر سریع جهت.
  / Keyboard shortcut to toggle.
- **ذخیره تنظیمات هر سایت** — جهت هر سایت جداگانه به‌خاطر سپرده می‌شود.
  / Per-site settings are remembered.
- **فونت وزیرمتن داخلی** (مجوز OFL) — فقط روی حروف فارسی/عربی.
  / Bundled Vazirmatn font (OFL) for Persian/Arabic glyphs only.
- **پنل تنظیمات** — با کلیک روی آیکن افزونه می‌توانید همه چیز را مدیریت کنید.
  / A settings popup from the toolbar icon.
- **رابط دوزبانه** — زبان رابط (فارسی یا عربی) را میتوانید به‌صورت دستی از پنل تنظیمات انتخاب کنید.
  / واجهة ثنائية اللغة — يمكن اختيار لغة الواجهة (الفارسية أو العربية) يدويًا من لوحة الإعدادات.
- **کدها دست‌نخورده‌اند** — بلوک‌های کد همیشه چپ‌چین می‌مانند.
  / Code blocks always stay LTR.

## 🚀 نصب / Installation

1. این مخزن را دانلود کنید (`Code → Download ZIP`).
2. در فایرفاکس آدرس `about:debugging#/runtime/this-firefox` را باز کنید.
3. روی **Load Temporary Add-on** کلیک کنید و فایل `manifest.json` را انتخاب کنید.

فایل `ChatGPT-rtl.xpi` داخل مخزن هنوز نسخه‌ی ۴٫۱ است.

## 🛠 پشتیبانی از سایت‌ها / Supported sites

ChatGPT (chatgpt.com, chat.openai.com), Claude, Gemini, Poe, DeepSeek, Qwen, Groq, Perplexity, You.com, Meta AI, Grok, Mistral Le Chat, GitHub Copilot, DuckDuckGo AI, Notion AI و بسیاری دیگر.

## 📁 ساختار پروژه / Structure

```
ChatGPT-rtl.js   → اسکریپت اصلی (تشخیص، اعمال جهت، دکمه شناور)
i18n.js          → دیکشنری دوزبانه فارسی/عربی
background.js    → مدیریت میان‌بر صفحه‌کلید
popup.html/js/css → پنل تنظیمات
css/style.css    → موتور RTL، فونت فارسی و استایل دکمه
manifest.json    → تنظیمات افزونه (MV2)
```

## 🔄 ساخت مجدد XPI / Rebuild

```bash
# فایل‌های افزونه را zip کنید و نام آن را به .xpi تغییر دهید
zip -r ChatGPT-rtl.xpi manifest.json background.js popup.html popup.js popup.css i18n.js ChatGPT-rtl.js css icons fonts
```
