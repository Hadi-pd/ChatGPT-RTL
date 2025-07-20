const runtime = typeof browser !== "undefined" ? browser : chrome;

if (!document.getElementById("rtl-style")) {
  const link = document.createElement("link");
  link.id = "rtl-style";
  link.href = runtime.runtime.getURL("css/style.css");
  link.rel = "stylesheet";
  document.head.appendChild(link);
}

const button = document.createElement("button");
button.setAttribute("aria-label", "تغییر جهت متن");

// استایل اولیه دکمه فشرده
Object.assign(button.style, {
  position: "fixed",
  top: "15px",
  zIndex: "10000",
  padding: "10px 8px",
  border: "none",
  borderRadius: "8px",
  backgroundColor: "#0078d4",
  color: "#fff",
  cursor: "pointer",
  fontFamily: "'Vazir', Tahoma, Arial, sans-serif",
  fontSize: "16px",
  boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
  userSelect: "none",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  overflow: "hidden",
  width: "40px",           // عرض کوچک اولیه
  whiteSpace: "nowrap",
  transition: "width 0.3s ease, padding 0.3s ease",
});

// موقعیت دکمه بر اساس جهت صفحه
const pageDir = document.documentElement.getAttribute("dir") || "ltr";
button.style[pageDir === "rtl" ? "left" : "right"] = "15px";

// افزودن افکت هاور برای بزرگ شدن و نمایش متن
button.addEventListener("mouseenter", () => {
  button.style.width = "160px";   // پهن‌تر شدن
  button.style.padding = "10px 16px";
});
button.addEventListener("mouseleave", () => {
  button.style.width = "40px";    // بازگشت به حالت فشرده
  button.style.padding = "10px 8px";
});

// ایموجی‌ها
const emojiRTL = "➡️";
const emojiLTR = "⬅️";
const emojiUndo = "↩️";

// متن و ایموجی دکمه بر اساس وضعیت
function updateButton(isRTLActive) {
  if (isRTLActive) {
    button.textContent = `${emojiUndo} بازگشت به حالت قبل`;
  } else {
    if (pageDir === "rtl") {
      button.textContent = `${emojiRTL} راست‌چین کن`;
    } else {
      button.textContent = `${emojiLTR} راست چین کن`;
    }
  }
}

function applyDirection(isRTL) {
  document.documentElement.setAttribute("dir", isRTL ? "rtl" : "ltr");
  document.body.style.textAlign = isRTL ? "right" : "left";

  [...document.getElementsByTagName("p"),
   ...document.getElementsByTagName("textarea"),
   ...document.querySelectorAll("ol p")].forEach(el => {
    el.style.direction = isRTL ? "rtl" : "ltr";
  });
}

let isRTLActive = (pageDir === "rtl");
updateButton(isRTLActive);
document.body.appendChild(button);

button.addEventListener("click", () => {
  isRTLActive = !isRTLActive;
  applyDirection(isRTLActive);
  updateButton(isRTLActive);
});
