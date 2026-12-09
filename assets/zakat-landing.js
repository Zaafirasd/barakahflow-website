/* BarakahFlow — Zakat landing pages
 *
 * Shared behaviour for /zakat-calculator/*.html. Three jobs:
 *   1. Carry the homepage's theme toggle, navbar and reveal animations over
 *      to these pages so they feel like the same site.
 *   2. Drive the quick-estimate widget. See estimateZakat() below: it is a
 *      flat 2.5% and nothing else. No debt, no jewellery, no madhhab or
 *      regional branching. The real engine lives in the app and stays there.
 *   3. Replace the statically rendered nisab currency figures with live ones
 *      when the price feed answers. The static figures are already in the
 *      HTML, so this only ever upgrades the page — it never blanks it.
 */
(function () {
  "use strict";

  // ---------------------------------------------------------------
  // 1. Theme, navbar, reveal — carried over from the homepage
  // ---------------------------------------------------------------
  var root = document.documentElement;
  var themeToggle = document.querySelector("[data-theme-toggle]");
  var themeIcon = themeToggle ? themeToggle.querySelector(".theme-icon") : null;

  function syncThemeUI() {
    if (!themeToggle || !themeIcon) return;
    var isLight = root.dataset.theme === "light";
    themeIcon.textContent = isLight ? "☾" : "☀";
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    themeToggle.setAttribute("title", isLight ? "Switch to dark theme" : "Switch to light theme");
  }

  syncThemeUI();

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
      try { localStorage.setItem("barakahflow-theme", root.dataset.theme); } catch (e) {}
      syncThemeUI();
    });
  }

  var navbar = document.getElementById("navbar");
  var lastScrollY = window.scrollY;

  window.addEventListener("scroll", function () {
    var currentScrollY = window.scrollY;
    if (!navbar) return;
    if (currentScrollY > lastScrollY + 8 && currentScrollY > 90) {
      navbar.classList.add("nav-hidden");
    } else if (currentScrollY < lastScrollY - 6 || currentScrollY <= 20) {
      navbar.classList.remove("nav-hidden");
    }
    lastScrollY = currentScrollY;
  }, { passive: true });

  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.prototype.slice.call(group.children).forEach(function (child, index) {
      child.classList.add("reveal");
      child.style.transitionDelay = (index * 90) + "ms";
    });
  });

  var revealElements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    revealElements.forEach(function (el) { observer.observe(el); });
  }

  // ---------------------------------------------------------------
  // 2. Quick-estimate widget
  // ---------------------------------------------------------------

  // Round up only the final estimate. At 2.5%, one cent is due for every
  // forty cents of net qualifying wealth (or fraction thereof).
  function estimateZakat(wealth) {
    return Math.ceil(Math.round(wealth * 100) / 40) / 100;
  }
  function formatMoney(value, currency, decimals) {
    var dp = typeof decimals === "number" ? decimals : 2;
    try {
      return new Intl.NumberFormat("en", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: dp,
        maximumFractionDigits: dp,
      }).format(value);
    } catch (e) {
      return currency + " " + value.toFixed(dp).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
  }

  var estForm = document.querySelector("[data-estimator]");

  if (estForm) {
    var amountInput = estForm.querySelector("[data-est-amount]");
    var currencySelect = estForm.querySelector("[data-est-currency]");
    var resultEl = estForm.querySelector("[data-est-result]");

    resultEl.setAttribute("role", "status");
    var assumptions = document.createElement("p");
    assumptions.textContent = "Assumes a completed lunar year, nisab already met, and net qualifying wealth after deductions. Educational estimate at 2.5%.";
    estForm.appendChild(assumptions);

    var renderEstimate = function () {
      var raw = amountInput.value.trim();
      var currency = currencySelect ? currencySelect.value : "USD";
      var wealth = Number(raw.replace(/,/g, ""));
      if (raw && (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(raw) ||
          !Number.isSafeInteger(Math.round(wealth * 100)))) {
        amountInput.setAttribute("aria-invalid", "true");
        resultEl.textContent = "Enter a nonnegative amount with up to two decimal places.";
        return;
      }
      amountInput.removeAttribute("aria-invalid");

      resultEl.textContent = formatMoney(estimateZakat(wealth), currency);
    };

    amountInput.addEventListener("input", renderEstimate);
    if (currencySelect) currencySelect.addEventListener("change", renderEstimate);
    estForm.addEventListener("submit", function (e) { e.preventDefault(); renderEstimate(); });
    renderEstimate();
  }

  // ---------------------------------------------------------------
  // 3. Live nisab currency figures (progressive upgrade only)
  // ---------------------------------------------------------------

  var PRICE_ENDPOINT = "https://app.barakahflowapp.com/api/gold-price";
  var nisabEls = document.querySelectorAll("[data-nisab]");
  var asOfEls = document.querySelectorAll("[data-nisab-asof]");
  var quoteRequest = 0;

  async function updateThresholds() {
    var request = ++quoteRequest;
    var selected = currencySelect ? currencySelect.value : document.body.dataset.pageCurrency || "USD";
    nisabEls.forEach(function (el) { el.textContent = "—"; });
    asOfEls.forEach(function (el) { el.textContent = "Loading prices in " + selected; });
    try {
      var response = await fetch(PRICE_ENDPOINT + "?currency=" + encodeURIComponent(selected));
      if (!response.ok) throw new Error("Unavailable");
      var data = await response.json();
      if (request !== quoteRequest) return;
      if (data.currency !== selected || data.isStale || data.isFallback || data.fxFallback ||
          !Number.isFinite(Date.parse(data.asOf)) ||
          !(data.price_per_gram_gold > 0 && data.price_per_gram_silver > 0)) throw new Error("Unavailable");
      nisabEls.forEach(function (el) {
        var price = el.dataset.nisab === "gold" ? data.price_per_gram_gold : data.price_per_gram_silver;
        el.textContent = "≈ " + formatMoney(price * Number(el.dataset.grams), selected, 2);
      });
      asOfEls.forEach(function (el) { el.textContent = "Market observation " + data.asOf.slice(0, 10); });
    } catch {
      if (request !== quoteRequest) return;
      asOfEls.forEach(function (el) { el.textContent = "Verified prices unavailable in " + selected; });
    }
  }

  if (nisabEls.length) {
    updateThresholds();
    if (currencySelect) currencySelect.addEventListener("change", updateThresholds);
  }

  // ---------------------------------------------------------------
  // 4. Icons + analytics, matching the homepage
  // ---------------------------------------------------------------
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }

  var ANALYTICS_URL = "https://app.barakahflowapp.com/api/analytics/website";

  function trackWebsite(metric) {
    fetch(ANALYTICS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ metric: metric }),
      keepalive: true,
    }).catch(function () {});
  }

  try {
    if (!sessionStorage.getItem("bf_visited")) {
      sessionStorage.setItem("bf_visited", "1");
      trackWebsite("website_visit");
    }
  } catch (e) {}

  var isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);
  var isAndroidDevice = /Android/.test(navigator.userAgent);

  document.querySelectorAll("[data-track-open]").forEach(function (el) {
    el.addEventListener("click", function () {
      if (isIOSDevice) trackWebsite("website_ios_launch");
      else if (isAndroidDevice) trackWebsite("website_android_launch");
    }, { once: true });
  });
})();
