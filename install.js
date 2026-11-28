/* Small "install app" helper: Android install button, iPhone how-to, in-app-browser tip. */
(function () {
  const bar = document.getElementById("installBar");
  if (!bar) return;
  const textEl = document.getElementById("installText");
  const btn = document.getElementById("installBtn");
  const closeBtn = document.getElementById("installClose");
  const KEY = "oqb_install_dismissed";

  const standalone =
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true;
  if (standalone) return;
  try {
    const t = Number(localStorage.getItem(KEY) || 0);
    if (t && Date.now() - t < 7 * 24 * 60 * 60 * 1000) return;
  } catch {}

  const ua = navigator.userAgent || "";
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const inApp = /FBAN|FBAV|Instagram|Snapchat|TikTok|Line\//i.test(ua);
  let deferred = null;
  let mode = ""; // "android" | "ios" | "inapp"

  const L = {
    en: {
      android: "Install our app for faster ordering",
      btn: "Install",
      ios: "To install: tap Share, then “Add to Home Screen”",
      inapp: "To install, open this link in Chrome or Safari"
    },
    ar: {
      android: "ثبّت التطبيق لطلب أسرع",
      btn: "تثبيت",
      ios: "للتثبيت: اضغط مشاركة ثم «إضافة إلى الشاشة الرئيسية»",
      inapp: "للتثبيت، افتح الرابط في Chrome أو Safari"
    }
  };

  function render() {
    if (!mode) return;
    const l = L[document.documentElement.lang === "ar" ? "ar" : "en"];
    textEl.textContent = l[mode];
    btn.textContent = l.btn;
    btn.classList.toggle("hidden", mode !== "android");
    bar.classList.remove("hidden");
  }

  function hide() {
    bar.classList.add("hidden");
  }

  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferred = e;
    mode = "android";
    render();
  });

  window.addEventListener("appinstalled", hide);

  btn.addEventListener("click", async () => {
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch {}
    deferred = null;
    hide();
  });

  closeBtn.addEventListener("click", () => {
    try { localStorage.setItem(KEY, String(Date.now())); } catch {}
    hide();
  });

  if (inApp) mode = "inapp";
  else if (isIOS) mode = "ios";
  render();

  // keep the text in the selected language
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
