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

    // Inject CSS before page scripts run to hide the sticky ad banner
    await page.addInitScript(() => {
      const style = document.createElement('style');
      style.textContent = '#fixedban, .footer-parent { display: none !important; }';
      (document.head ?? document.documentElement).appendChild(style);
    });

    await use(page);
  },
});

export { expect };
