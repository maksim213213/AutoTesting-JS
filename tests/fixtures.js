import { test as base, expect } from '@playwright/test';

// Domains whose requests are aborted before they reach the page
const AD_PATTERNS = [
  '**/googlesyndication.com/**',
  '**/googleadservices.com/**',
  '**/doubleclick.net/**',
  '**/google-analytics.com/**',
  '**/adservice.google.**',
  '**/amazon-adsystem.com/**',
  '**/ads.pubmatic.com/**',
  '**/pagead2.googlesyndication.com/**',
];

export const test = base.extend({
  page: async ({ page }, use) => {
    // Block ad network requests
    for (const pattern of AD_PATTERNS) {
      await page.route(pattern, (route) => route.abort());
    }

    // Inject CSS before page scripts run to hide every floating ad / footer
    // (Firefox is stricter about "element stable" checks, so overlays that move
    // or load late will fail clicks unless removed entirely.)
    await page.addInitScript(() => {
      const style = document.createElement('style');
      style.textContent = `
        #fixedban,
        .footer-parent,
        .adplus-anchor,
        #adplus-anchor,
        iframe[id^="google_ads"],
        iframe[src*="googlesyndication"],
        div[id^="google_ads"] {
          display: none !important;
          visibility: hidden !important;
          height: 0 !important;
        }
      `;
      (document.head ?? document.documentElement).appendChild(style);
    });

    await use(page);
  },
});

export { expect };
