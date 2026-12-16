// Centralized Analytics & Ads Configuration
// Fill in your IDs after approval — applies automatically to EN, ES, PT, JA, and Guide pages.
window.SITE_CONFIG = {
  // 1. Google Analytics 4 Measurement ID (e.g. "G-XXXXXXXXXX")
  ga4Id: "",

  // 2. Google AdSense Publisher ID (e.g. "ca-pub-1234567890123456")
  adsenseClient: "",

  // 3. Quick-start Ad Network (Adsterra / Monetag) HTML snippet for top/mid banner slots
  // Leave empty until you paste your verified banner snippet
  customBannerTopHtml: "",
  customBannerMidHtml: ""
};

(function initTrackingAndAds() {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  // Load GA4 if configured
  if (cfg.ga4Id) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4Id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', cfg.ga4Id);
  }

  // Load AdSense auto-ads script if configured
  if (cfg.adsenseClient) {
    const a = document.createElement('script');
    a.async = true;
    a.crossOrigin = 'anonymous';
    a.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(cfg.adsenseClient);
    document.head.appendChild(a);
  }

  // Inject custom banner snippets if configured
  document.addEventListener('DOMContentLoaded', () => {
    const topSlot = document.querySelector('[data-ad-slot="top"]');
    const midSlot = document.querySelector('[data-ad-slot="mid"]');
    if (topSlot && cfg.customBannerTopHtml) {
      topSlot.innerHTML = cfg.customBannerTopHtml;
      topSlot.classList.add('ad-live');
    }
    if (midSlot && cfg.customBannerMidHtml) {
      midSlot.innerHTML = cfg.customBannerMidHtml;
      midSlot.classList.add('ad-live');
    }
  });
})();
