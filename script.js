/* ============================================================
   ASAD ROOT — Language switching (AR/EN) + scroll reveal
   Features: fade transition on language change, URL param support,
   browser language detection, progressive scroll reveal.
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "asadroot-lang";
  var DEFAULT_LANG = "ar";
  var currentLang = DEFAULT_LANG;
  var i18nNodes = [];

  function cacheOriginalArabic() {
    i18nNodes = Array.prototype.slice.call(
      document.querySelectorAll("[data-en]")
    );
    i18nNodes.forEach(function (node) {
      if (!node.getAttribute("data-ar")) {
        node.setAttribute("data-ar", node.textContent);
      }
    });
  }

  function setTexts(lang) {
    i18nNodes.forEach(function (node) {
      var val = node.getAttribute("data-" + lang);
      if (val != null) {
        node.textContent = val;
      }
    });
  }

  function updateMeta(lang) {
    var titleAr = "أسد روت | حلول نمو الأنشطة التجارية — الموقع قيد التجهيز";
    var titleEn = "Asad Root | Business Growth Solutions — Website Coming Soon";
    document.title = lang === "ar" ? titleAr : titleEn;

    var descAr = "أسد روت شركة متخصصة في حلول نمو الأنشاط التجارية، تقدم مسارًا مترابطًا يبدأ بتحليل النشاط التجاري، ثم خريطة النمو، ثم منظومة النمو لتنظيم الحلول وربطها. الموقع الرسمي قيد التجهيز.";
    var descEn = "Asad Root is a business growth solutions company offering a connected path: Business Analysis, Growth Map, and Growth Ecosystem. Official website coming soon.";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", lang === "ar" ? descAr : descEn);

    var ogTitle = document.querySelector('meta[property="og:title"]');
    var ogTitleAr = "أسد روت | نحو نمو تجاري أكثر وضوحًا وترابطًا";
    var ogTitleEn = "Asad Root | Toward clearer, more connected business growth";
    if (ogTitle) ogTitle.setAttribute("content", lang === "ar" ? ogTitleAr : ogTitleEn);

    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", lang === "ar" ? descAr : descEn);

    var ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute("content", lang === "ar" ? "ar_SA" : "en_US");

    var html = document.documentElement;
    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

    var toggleLabel = document.querySelector(".lang-label");
    if (toggleLabel) {
      toggleLabel.textContent = lang === "ar" ? "EN" : "ع";
    }
  }

  function updateURL(lang) {
    if (window.history && window.history.replaceState) {
      var url = lang === DEFAULT_LANG ? "/" : "/?lang=" + lang;
      try {
        window.history.replaceState(null, "", url);
      } catch (e) {}
    }
  }

  function applyLang(lang, withFade) {
    currentLang = lang;
    if (!withFade) {
      updateMeta(lang);
      setTexts(lang);
      updateURL(lang);
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
      return;
    }
    // Fade transition
    document.body.classList.add("lang-switching");
    setTimeout(function () {
      updateMeta(lang);
      setTexts(lang);
      updateURL(lang);
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
      requestAnimationFrame(function () {
        document.body.classList.remove("lang-switching");
      });
    }, 180);
  }

  function detectInitialLang() {
    // 1. URL param ?lang= (explicit shareable link)
    var params = new URLSearchParams(window.location.search);
    var urlLang = params.get("lang");
    if (urlLang === "ar" || urlLang === "en") return urlLang;
    // 2. Saved user preference
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "ar" || saved === "en") return saved;
    } catch (e) {}
    // 3. Default to Arabic (brand's primary language)
    return DEFAULT_LANG;
  }

  function toggleLang() {
    applyLang(currentLang === "ar" ? "en" : "ar", true);
  }

  // ---------- Scroll reveal ----------
  function setupReveal() {
    var revealTargets = [
      ".section-head",
      ".about-lead",
      ".about-body",
      ".problems-grid .problem-item",
      ".why-message",
      ".journey-labels",
      ".product-card",
      ".products-note",
      ".value-card",
      ".contact-inner .reveal",
      ".footer-inner",
    ];

    var els = [];
    revealTargets.forEach(function (sel) {
      els = els.concat(Array.prototype.slice.call(document.querySelectorAll(sel)));
    });

    try {
      if (!("IntersectionObserver" in window)) {
        els.forEach(function (el) { el.classList.add("is-visible"); });
        return;
      }

      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: "0px 0px 12% 0px" }
      );

      els.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i % 3, 2) * 0.08 + "s";
        io.observe(el);
      });

      // Safety net
      setTimeout(function () {
        els.forEach(function (el) { el.classList.add("is-visible"); });
      }, 4000);
    } catch (e) {
      els.forEach(function (el) {
        el.classList.remove("reveal");
        el.classList.add("is-visible");
      });
    }
  }

  // ---------- Init ----------
  function init() {
    document.documentElement.classList.add("js");
    cacheOriginalArabic();

    var initialLang = detectInitialLang();
    applyLang(initialLang, false);

    var toggle = document.getElementById("langToggle");
    if (toggle) {
      toggle.addEventListener("click", toggleLang);
    }

    setupReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();