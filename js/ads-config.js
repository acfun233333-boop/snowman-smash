// Centralized Analytics & Ads Configuration
// Fill in your IDs after approval — applies automatically to EN, ES, PT, JA, and Guide pages.
window.SITE_CONFIG = {
  // 1. Google Analytics 4 Measurement ID (e.g. "G-XXXXXXXXXX")
  ga4Id: "",

  // 2. Google AdSense Publisher ID (e.g. "ca-pub-1234567890123456")
  adsenseClient: "",

  // 3. Quick-start Ad Network (Adsterra / Monetag) HTML/JS snippet for top/mid banner slots
  // Scripts inside these strings are executed cleanly via DOM script cloning.
  customBannerTopHtml: "",
  customBannerMidHtml: ""
};

(function initTrackingAndAds() {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  function injectHtmlWithScripts(container, html) {
    container.innerHTML = "";
    const tpl = document.createElement("template");
    tpl.innerHTML = html.trim();
    const nodes = Array.from(tpl.content.childNodes);
    nodes.forEach((node) => {
      if (node.tagName === "SCRIPT") {
        const s = document.createElement("script");
        Array.from(node.attributes).forEach((attr) => s.setAttribute(attr.name, attr.value));
        if (node.textContent) s.textContent = node.textContent;
        container.appendChild(s);
      } else {
        container.appendChild(node.cloneNode(true));
      }
    });
    container.classList.add("ad-live");
  }

  if (cfg.ga4Id) {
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
