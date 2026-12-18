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
    if (!container || !html || !String(html).trim()) return;
    container.innerHTML = "";
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox");
    frame.setAttribute("referrerpolicy", "no-referrer");
    frame.setAttribute("loading", "lazy");
    frame.setAttribute("scrolling", "no");
    frame.setAttribute("title", "Sponsored Content");
    frame.style.width = "100%";
    frame.style.minHeight = "110px";
    frame.style.border = "0";
    frame.style.overflow = "hidden";
    frame.style.background = "transparent";
    frame.srcdoc = [
      "<!DOCTYPE html><html><head><meta charset=\"utf-8\">",
      "<meta name=\"referrer\" content=\"no-referrer\">",
      "<base target=\"_blank\">",
      "<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden;display:flex;justify-content:center;align-items:center;font-family:sans-serif;}</style>",
      "</head><body>",
      String(html).trim(),
      "<script>",
      "(function(){function sync(){var h=document.documentElement.scrollHeight||document.body.scrollHeight||0;if(h>0){parent.postMessage({type:'snowman-ad-resize',height:h},'*');}}",
      "window.addEventListener('load',sync);if(window.ResizeObserver){new ResizeObserver(sync).observe(document.body);}else{setInterval(sync,800);}})();",
      "<\/script></body></html>"
    ].join("");
    window.addEventListener("message", (ev) => {
      if (ev.source !== frame.contentWindow || !ev.data || ev.data.type !== "snowman-ad-resize") return;
      const h = Number(ev.data.height);
      if (Number.isFinite(h) && h >= 60) {
        frame.style.height = Math.min(420, Math.ceil(h)) + "px";
      }
    });
    container.appendChild(frame);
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
