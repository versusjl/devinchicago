import { chromium } from 'playwright-core';
import fs from 'node:fs';

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:4321';
const executablePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const pages = ['/', '/about/', '/speak/', '/partners/', '/events/', '/events/pro-user-group/', '/contact/', '/join/', '/code-of-conduct/'];
const viewports = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'mobile', width: 390, height: 844 },
];

fs.mkdirSync('verification', { recursive: true });
const browser = await chromium.launch({ executablePath, headless: true });
const failures = [];

for (const viewport of viewports) {
  for (const path of pages) {
    const page = await browser.newPage({ viewport });
    const consoleErrors = [];
    const pageErrors = [];
    const requestFailures = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('requestfailed', (request) => requestFailures.push(`${request.url()} ${request.failure()?.errorText || ''}`));
    const slug = path === '/' ? 'home' : path.replaceAll('/', '_').replace(/^_+|_+$/g, '');
    await page.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `verification/${slug}-${viewport.name}.png`, fullPage: true });
    const result = await page.evaluate(() => {
      const brokenImages = Array.from(document.images).filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.getAttribute('src'));
      const inputs = Array.from(document.querySelectorAll('input, textarea, select')).filter((element) => element.type !== 'hidden');
      const unlabeledControls = inputs.filter((element) => {
        if (element.getAttribute('aria-label') || element.getAttribute('aria-labelledby')) return false;
        if (element.id && document.querySelector(`label[for="${element.id}"]`)) return false;
        return !element.closest('label');
      }).map((element) => element.id || element.name || element.tagName);
      const emptyAlts = Array.from(document.images).filter((img) => !img.hasAttribute('alt')).map((img) => img.getAttribute('src'));
      return {
        title: document.title,
        h1Count: document.querySelectorAll('h1').length,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        brokenImages,
        unlabeledControls,
        emptyAlts,
      };
    });
    const problems = [];
    if (result.horizontalOverflow) problems.push(`horizontal overflow ${result.scrollWidth}>${result.clientWidth}`);
    if (result.h1Count !== 1) problems.push(`h1 count ${result.h1Count}`);
    if (result.brokenImages.length) problems.push(`broken images ${result.brokenImages.join(', ')}`);
    if (result.unlabeledControls.length) problems.push(`unlabeled controls ${result.unlabeledControls.join(', ')}`);
    if (result.emptyAlts.length) problems.push(`images missing alt attribute ${result.emptyAlts.join(', ')}`);
    if (consoleErrors.length) problems.push(`console errors ${consoleErrors.join(' | ')}`);
    if (pageErrors.length) problems.push(`page errors ${pageErrors.join(' | ')}`);
    if (requestFailures.length) problems.push(`failed requests ${requestFailures.join(' | ')}`);
    if (problems.length) failures.push(`${viewport.name} ${path}: ${problems.join('; ')}`);
    console.log(`${viewport.name} ${path}: ${problems.length ? 'FAIL' : 'PASS'}${problems.length ? ' - ' + problems.join('; ') : ''}`);
    await page.close();
  }
}
await browser.close();
if (failures.length) {
  console.error('\nFailures:\n' + failures.join('\n'));
  process.exitCode = 1;
}
