/* ============================================================
   ASAD ROOT — Professional Recognition Framework (pc.js)
   Features: language toggle, scroll-spy TOC, calculator,
   copy button, back-to-top, mobile TOC, smooth scroll.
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
        node.setAttribute("data-ar", node.textContent);
      }
    });
  }

  function setTexts(lang) {
    i18nNodes.forEach(function (node) {
      var val = node.getAttribute("data-" + lang);
      if (val != null) node.textContent = val;
    });
  }

  function updateMeta(lang) {
    var titleAr = "دليل التقدير والتميّز والتوصية المهنية | أسد روت";
    var titleEn = "Professional Recognition & Recommendation Framework | Asad Root";
    document.title = lang === "ar" ? titleAr : titleEn;

    var descAr = "تعرّف على نظام أسد روت للتقدير والتميّز والتوصية المهنية، ومعايير تقييم الأداء، ومستويات الشهادات، وآلية إصدارها والتحقق من صحتها إلكترونيًا. الإصدار 1.0.";
    var descEn = "Learn about Asad Root's Professional Recognition & Recommendation Framework: performance evaluation criteria, certificate levels, issuance process, and electronic verification. Version 1.0.";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", lang === "ar" ? descAr : descEn);

    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", lang === "ar" ? titleAr : titleEn);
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
      var url = lang === DEFAULT_LANG ? "/pc" : "/pc?lang=" + lang;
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
     SCROLL SPY (active TOC link)
     ============================================================ */
  function setupScrollSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".toc-link"));
    var sections = links.map(function (l) {
      var href = l.getAttribute("href");
      return href ? document.querySelector(href) : null;
    }).filter(Boolean);

    if (!("IntersectionObserver" in window) || !sections.length) {
      links.forEach(function (l) { l.classList.add("active"); });
      return;
    }

    var activeLink = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var idx = sections.indexOf(entry.target);
          if (idx >= 0) {
            if (activeLink) activeLink.classList.remove("active");
            activeLink = links[idx];
            activeLink.classList.add("active");
          }
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });

    sections.forEach(function (s) { io.observe(s); });
  }

  /* ============================================================
     SMOOTH SCROLL for TOC links + close mobile TOC
     ============================================================ */
  function setupSmoothScroll() {
    var toc = document.getElementById("pcToc");
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var href = a.getAttribute("href");
        if (!href || href === "#") return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        var headerH = 64;
        var top = target.getBoundingClientRect().top + window.pageYOffset - headerH - 12;
        window.scrollTo({ top: top, behavior: "smooth" });
        if (toc && toc.classList.contains("mobile-open")) {
          toc.classList.remove("mobile-open");
          var toggle = document.getElementById("tocToggle");
          if (toggle) toggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* ============================================================
     MOBILE TOC TOGGLE
     ============================================================ */
  function setupMobileTOC() {
    var toggle = document.getElementById("tocToggle");
    var toc = document.getElementById("pcToc");
    if (!toggle || !toc) return;
    toggle.addEventListener("click", function () {
      var isOpen = toc.classList.toggle("mobile-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  /* ============================================================
     CALCULATOR
     Weights: Quality 25, Commitment 20, Competence 20,
     Initiative 15, Collaboration 10, Development 10
     Formula per criterion: (score / 5) * weight
     Sum = final percentage (0-100)
     ============================================================ */
  function setupCalculator() {
    var ranges = Array.prototype.slice.call(document.querySelectorAll(".calc-range"));
    var scoreEl = document.getElementById("calcScore");
    var levelEl = document.getElementById("calcLevel");
    if (!ranges.length || !scoreEl || !levelEl) return;

    var lang = function () { return document.documentElement.lang || "ar"; };
    var L = {
      ar: {
        none: "لا يحقق الحد الأدنى",
        noneRange: "أقل من 60%",
        l1: "المستوى الأول",
        l2: "المستوى الثاني",
        l3: "المستوى الثالث"
      },
      en: {
        none: "Below minimum threshold",
        noneRange: "Below 60%",
        l1: "Level 1",
        l2: "Level 2",
        l3: "Level 3"
      }
    };

    function calc() {
      var total = 0;
      ranges.forEach(function (r) {
        var score = parseFloat(r.value);
        var weight = parseFloat(r.getAttribute("data-weight"));
        total += (score / 5) * weight;
      });
      total = Math.round(total * 10) / 10;
      scoreEl.textContent = total + "%";

      var t = L[lang()] || L.ar;
      var tagEl = levelEl.querySelector(".calc-level-tag");
      var rangeEl = levelEl.querySelector(".calc-level-range");

      if (total < 60) {
        levelEl.classList.add("no-level");
        tagEl.textContent = t.none;
        rangeEl.textContent = t.noneRange;
      } else {
        levelEl.classList.remove("no-level");
        if (total >= 90) {
          tagEl.textContent = t.l3;
          rangeEl.textContent = "90–100%";
        } else if (total >= 75) {
          tagEl.textContent = t.l2;
          rangeEl.textContent = "75–89%";
        } else {
          tagEl.textContent = t.l1;
          rangeEl.textContent = "60–74%";
        }
      }
    }

    ranges.forEach(function (r) {
      var valEl = r.parentElement.querySelector(".calc-value");
      r.addEventListener("input", function () {
        if (valEl) valEl.textContent = r.value;
        calc();
      });
    });

    calc();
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
     BACK TO TOP
     ============================================================ */
  function setupBackToTop() {
    var btn = document.getElementById("backToTop");
    if (!btn) return;
    window.addEventListener("scroll", function () {
      if (window.pageYOffset > 400) {
        btn.classList.add("visible");
      } else {
        btn.classList.remove("visible");
      }
    }, { passive: true });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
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

    setupScrollSpy();
    setupSmoothScroll();
    setupMobileTOC();
    setupCalculator();
    setupCopy();
    setupBackToTop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
