/* ============================================================
   ASAD ROOT — Certificate Verification (verify.js)
   Features: how-to accordion, language toggle, state switching,
   copy reference, image viewer.
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "asadroot-lang";
  var DEFAULT_LANG = "ar";
  var currentLang = DEFAULT_LANG;
  var i18nNodes = [];

  /* ============================================================
     LANGUAGE
     ============================================================ */
  function cacheI18n() {
    i18nNodes = Array.prototype.slice.call(
      document.querySelectorAll("[data-en]")
    );
    i18nNodes.forEach(function (node) {
      if (!node.getAttribute("data-ar")) {
        node.setAttribute("data-ar", node.innerHTML);
      }
    });
  }

  function setTexts(lang) {
    i18nNodes.forEach(function (node) {
      var val = node.getAttribute("data-" + lang);
      if (val != null) {
        // Use innerHTML to preserve nested elements (e.g., <code> inside <p>)
        node.innerHTML = val;
      }
    });
  }

  function updateMeta(lang) {
    var titleAr = "التحقق من الشهادة | أسد روت — AR-PC-2026-0000";
    var titleEn = "Certificate Verification | Asad Root — AR-PC-2026-0000";
    document.title = lang === "ar" ? titleAr : titleEn;

    var descAr = "صفحة التحقق الإلكتروني الرسمية من شهادات أسد روت المهنية. تحقق من صحة الشهادة ورقمها المرجعي وبياناتها عبر النطاق الرسمي asadroot.com.";
    var descEn = "Official electronic verification page for Asad Root professional certificates. Verify certificate validity, reference number, and data via the official domain asadroot.com.";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", lang === "ar" ? descAr : descEn);

    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", lang === "ar" ? "التحقق من الشهادة | أسد روت" : "Certificate Verification | Asad Root");
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", lang === "ar" ? descAr : descEn);
    var ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute("content", lang === "ar" ? "ar_SA" : "en_US");

    var html = document.documentElement;
    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

    var label = document.querySelector(".lang-label");
    if (label) label.textContent = lang === "ar" ? "EN" : "ع";
  }

  function updateURL(lang) {
    if (window.history && window.history.replaceState) {
      var url = lang === DEFAULT_LANG ? "/pc/ar-pc-2026-0000.html" : "/pc/ar-pc-2026-0000.html?lang=" + lang;
      try { window.history.replaceState(null, "", url); } catch (e) {}
    }
  }

  function applyLang(lang, withFade) {
    currentLang = lang;
    var doApply = function () {
      updateMeta(lang);
      setTexts(lang);
      updateURL(lang);
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    };
    if (!withFade) { doApply(); return; }
    document.body.classList.add("lang-switching");
    setTimeout(function () {
      doApply();
      requestAnimationFrame(function () {
        document.body.classList.remove("lang-switching");
      });
    }, 180);
  }

  function detectLang() {
    var params = new URLSearchParams(window.location.search);
    var urlLang = params.get("lang");
    if (urlLang === "ar" || urlLang === "en") return urlLang;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "ar" || saved === "en") return saved;
    } catch (e) {}
    return DEFAULT_LANG;
  }

  function toggleLang() {
    applyLang(currentLang === "ar" ? "en" : "ar", true);
  }

  /* ============================================================
     HOW-TO ACCORDION
     ============================================================ */
  function setupAccordion() {
    var card = document.getElementById("howtoCard");
    var trigger = document.getElementById("howtoTrigger");
    var content = document.getElementById("howtoContent");
    if (!card || !trigger || !content) return;

    // Open by default on first visit
    card.classList.add("open");
    trigger.setAttribute("aria-expanded", "true");

    trigger.addEventListener("click", function () {
      var isOpen = card.classList.toggle("open");
      trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Keyboard support already native to <button>
  }

  /* ============================================================
     STATE SWITCHER (demo: valid / revoked / superseded)
     ============================================================ */
  function setupStateSwitcher() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".ss-btn"));
    var certCard = document.getElementById("certCard");
    var statusBadge = document.getElementById("certStatusBadge");
    var statusNote = document.getElementById("certStatusNote");
    var revokedNotice = document.getElementById("revokedNotice");
    var supersededNotice = document.getElementById("supersededNotice");
    var statusIcon = statusBadge ? statusBadge.querySelector(".csb-icon i") : null;
    var statusAr = statusBadge ? statusBadge.querySelector(".csb-ar") : null;
    var statusEn = statusBadge ? statusBadge.querySelector(".csb-en") : null;

    if (!buttons.length || !certCard) return;

    var STATES = {
      valid: {
        icon: "fa-solid fa-circle-check",
        ar: "سارية",
        en: "VALID",
        noteAr: "تم التحقق من بيانات الشهادة في سجل الشركة.",
        noteEn: "Certificate data verified against the company's records."
      },
      revoked: {
        icon: "fa-solid fa-circle-xmark",
        ar: "ملغاة",
        en: "REVOKED",
        noteAr: "هذه الشهادة ملغاة وفق سجل الشركة ولم تعد صالحة للاستخدام.",
        noteEn: "This certificate is revoked per the company's records and is no longer valid for use."
      },
      superseded: {
        icon: "fa-solid fa-arrows-rotate",
        ar: "مستبدلة",
        en: "SUPERSEDED",
        noteAr: "هذه النسخة مستبدلة بنسخة أحدث معتمدة.",
        noteEn: "This version has been superseded by a newer approved version."
      }
    };

    function setState(state) {
      var s = STATES[state];
      if (!s) return;
      certCard.setAttribute("data-state", state);

      // Update buttons
      buttons.forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-state") === state);
      });

      // Update status badge
      if (statusIcon) {
        statusIcon.className = s.icon;
      }
      if (statusAr) {
        statusAr.textContent = s.ar;
        statusAr.setAttribute("data-ar", s.ar);
        statusAr.setAttribute("data-en", s.en);
      }
      if (statusEn) {
        statusEn.textContent = s.en;
      }
      if (statusNote) {
        var lang = document.documentElement.lang || "ar";
        statusNote.textContent = lang === "ar" ? s.noteAr : s.noteEn;
        statusNote.setAttribute("data-ar", s.noteAr);
        statusNote.setAttribute("data-en", s.noteEn);
      }

      // Show/hide notices
      if (revokedNotice) revokedNotice.hidden = (state !== "revoked");
      if (supersededNotice) supersededNotice.hidden = (state !== "superseded");
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setState(btn.getAttribute("data-state"));
      });
    });
  }

  /* ============================================================
     COPY BUTTON
     ============================================================ */
  function setupCopy() {
    var btn = document.getElementById("copyRef");
    var refEl = document.getElementById("certRef");
    var toast = document.getElementById("copyToast");
    if (!btn || !refEl) return;

    btn.addEventListener("click", function () {
      var text = refEl.textContent.trim();
      var done = function () { showToast(toast); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text); done(); });
      } else {
        fallbackCopy(text); done();
      }
    });
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  function showToast(toast) {
    if (!toast) return;
    toast.classList.add("visible");
    setTimeout(function () { toast.classList.remove("visible"); }, 2200);
  }

  /* ============================================================
     IMAGE VIEWER (for when cert image becomes available)
     ============================================================ */
  function setupImageViewer() {
    var viewer = document.getElementById("imgViewer");
    var ivImg = document.getElementById("ivImg");
    var ivClose = document.getElementById("ivClose");
    var viewBtn = document.getElementById("viewCertBtn");
    var openFullBtn = document.getElementById("openFullBtn");
    var preview = document.getElementById("certCopyPreview");
    var certImg = document.getElementById("certCopyImg");

    function openViewer() {
      if (!viewer || !ivImg || !certImg) return;
      var src = certImg.getAttribute("src");
      if (!src) return;
      ivImg.setAttribute("src", src);
      viewer.hidden = false;
      requestAnimationFrame(function () { viewer.classList.add("open"); });
      document.body.style.overflow = "hidden";
    }

    function closeViewer() {
      if (!viewer) return;
      viewer.classList.remove("open");
      setTimeout(function () {
        viewer.hidden = true;
        document.body.style.overflow = "";
      }, 300);
    }

    if (viewBtn) viewBtn.addEventListener("click", openViewer);
    if (preview) {
      preview.addEventListener("click", openViewer);
      preview.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openViewer(); }
      });
    }
    if (openFullBtn) {
      openFullBtn.addEventListener("click", function () {
        var src = certImg ? certImg.getAttribute("src") : "";
        if (src) window.open(src, "_blank");
      });
    }
    if (ivClose) ivClose.addEventListener("click", closeViewer);
    if (viewer) {
      viewer.addEventListener("click", function (e) {
        if (e.target === viewer) closeViewer();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && viewer && viewer.classList.contains("open")) closeViewer();
    });
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    document.documentElement.classList.add("js");
    cacheI18n();
    applyLang(detectLang(), false);

    var toggle = document.getElementById("langToggle");
    if (toggle) toggle.addEventListener("click", toggleLang);

    setupAccordion();
    setupStateSwitcher();
    setupCopy();
    setupImageViewer();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
