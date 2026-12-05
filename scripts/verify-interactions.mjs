import { chromium } from 'playwright-core';
const executablePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const baseUrl = 'http://127.0.0.1:4322';
const browser = await chromium.launch({ executablePath, headless: true });
const failures = [];
function check(condition, message) { if (!condition) failures.push(message); console.log(`${condition ? 'PASS' : 'FAIL'} ${message}`); }

{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(baseUrl + '/', { waitUntil: 'networkidle' });
  const button = page.locator('[data-mobile-nav] summary');
  await button.click();
  await page.waitForTimeout(200);
  check(await page.locator('[data-mobile-nav]').getByRole('link', { name: 'About' }).isVisible(), 'mobile menu opens and shows navigation');
  await button.click();
  await page.waitForTimeout(200);
  check(!(await page.locator('[data-mobile-nav]').getByRole('link', { name: 'About' }).isVisible()), 'mobile menu closes');
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(baseUrl + '/events/pro-user-group/', { waitUntil: 'networkidle' });
  check(!(await page.getByLabel('Your name').evaluate((element) => element.checkValidity())), 'RSVP required fields use native validation');
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByRole('button', { name: "RSVP, it's free" }).click();
  check((await page.getByRole('alert').textContent())?.includes('not connected yet'), 'RSVP degrades clearly before Convex is configured');
  await page.close();
}


{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(baseUrl + '/join/', { waitUntil: 'networkidle' });
  check(!(await page.getByLabel('Your name').evaluate((element) => element.checkValidity())), 'join required fields use native validation');
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByRole('button', { name: 'Join Devin Chicago' }).click();
  check((await page.getByRole('alert').textContent())?.includes('not connected yet'), 'join degrades clearly before Convex is configured');
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(baseUrl + '/speak/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Volunteer' }).click();
  check(await page.getByRole('heading', { name: 'Volunteer with us' }).isVisible(), 'speaker form switches to volunteer mode');
  check(await page.getByText('How would you like to help?').isVisible(), 'volunteer description label is shown');
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(baseUrl + '/contact/?topic=partnership', { waitUntil: 'networkidle' });
  check((await page.getByLabel('Topic').inputValue()) === 'partnership', 'contact form reads topic query parameter');
  check(!(await page.getByLabel('Your name').evaluate((element) => element.checkValidity())), 'contact required fields use native validation');
  await page.close();
}

await browser.close();
if (failures.length) {
  console.error('Failures:\n' + failures.join('\n'));
  process.exit(1);
}
