// Centralized Analytics & Ads Configuration
// Applies automatically to EN, ES, PT, JA, and Guide pages.
window.SITE_CONFIG = {
  // 1. Google Analytics 4 Measurement ID
  ga4Id: "G-F8TZXJ3XPX",

  // 2. Google AdSense Publisher ID (optional, for future AdSense upgrade)
  adsenseClient: "",

  // 3. Active Adsterra Native Banner (deployed below game canvas on EN / ES / PT / JA / Guide)
  customBannerTopHtml: "",
  customBannerMidHtml: '<div id="container-1bdbbdad6a2acc6546c24332c0c0223d"></div><script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/1bdbbdad6a2acc6546c24332c0c0223d"><\/script>'
};

(function initTrackingAndAds() {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  function injectHtmlWithScripts(container, html) {
    container.innerHTML = "";
    const tpl = document.createElement("template");
    tpl.innerHTML = html.trim();
    const nodes = Array.from(tpl.content.childNodes);
    const scripts = [];
    // Insert containers/markup first so async ad scripts always find their target div
    nodes.forEach((node) => {
      if (node.tagName === "SCRIPT") {
        scripts.push(node);
      } else {
        container.appendChild(node.cloneNode(true));
      }
    });
    scripts.forEach((node) => {
      const s = document.createElement("script");
      Array.from(node.attributes).forEach((attr) => s.setAttribute(attr.name, attr.value));
      if (node.textContent) s.textContent = node.textContent;
      container.appendChild(s);
    });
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
    if (midSlot && cfg.customBannerMidHtml) injectHtmlWithScripts(midSlot, cfg.customBannerMidHtml);
  });
})();
