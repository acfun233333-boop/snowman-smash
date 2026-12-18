// Centralized Analytics & Ads Configuration
// Applies automatically to EN, ES, PT, JA, and Guide pages.
window.SITE_CONFIG = {
  // 1. Google Analytics 4 Measurement ID
  ga4Id: "G-F8TZXJ3XPX",

  // 2. Google AdSense Publisher ID (optional, for future AdSense upgrade)
  adsenseClient: "",

  // 3. Active Adsterra Ads:
  //    - 728x90 Leaderboard Banner (58e7ec0127e7b1b1457c7a83a70e2176) is inline-rendered in HTML for synchronous atOptions support.
  //    - Native Banner (1bdbbdad6a2acc6546c24332c0c0223d) is deployed below game canvas on EN / ES / PT / JA / ZH / Guide.
  customBannerTopHtml: "",
  customBannerMidHtml: '<div id="container-1bdbbdad6a2acc6546c24332c0c0223d"></div><script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/1bdbbdad6a2acc6546c24332c0c0223d"><\/script>'
};

(function initTrackingAndAds() {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  function injectHtmlWithScripts(container, html) {
    if (!container || !html || !String(html).trim()) return;
    container.innerHTML = "";
    const tpl = document.createElement("template");
    tpl.innerHTML = String(html).trim();
    const scripts = [];
    tpl.content.querySelectorAll("script").forEach((old) => {
      const s = document.createElement("script");
      for (const attr of old.attributes) s.setAttribute(attr.name, attr.value);
      s.textContent = old.textContent;
      scripts.push(s);
      old.remove();
    });
    container.appendChild(tpl.content);
    scripts.forEach((s) => container.appendChild(s));
    container.classList.add("ad-live");
  }

  if (cfg.ga4Id && !window.__GA4_INIT__) {
    window.__GA4_INIT__ = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.ga4Id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", cfg.ga4Id);
  }

  if (cfg.adsenseClient) {
    const a = document.createElement("script");
    a.async = true;
    a.crossOrigin = "anonymous";
    a.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(cfg.adsenseClient);
    document.head.appendChild(a);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const topSlot = document.querySelector('[data-ad-slot="top"]');
    const midSlot = document.querySelector('[data-ad-slot="mid"]');
    if (topSlot && cfg.customBannerTopHtml) injectHtmlWithScripts(topSlot, cfg.customBannerTopHtml);
    if (midSlot && cfg.customBannerMidHtml && !midSlot.querySelector('#container-1bdbbdad6a2acc6546c24332c0c0223d')) {
      injectHtmlWithScripts(midSlot, cfg.customBannerMidHtml);
    }
  });
})();
