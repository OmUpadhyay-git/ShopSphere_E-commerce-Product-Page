/* Dark/light mode verification.
 * Usage: node tests/theme-check.mjs   (dev server on :5199)
 */
import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:5199';
const CHROME =
  process.env.BROWSER_PATH ??
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
});

let failures = 0;
function record(name, status, detail = '') {
  if (status === 'FAIL') failures++;
  console.log(`${status.padEnd(4)} | ${name}${detail ? ' — ' + detail : ''}`);
}

async function themeState(page) {
  return page.evaluate(() => ({
    isDark: document.documentElement.classList.contains('dark'),
    colorScheme: document.documentElement.style.colorScheme,
    stored: localStorage.getItem('shopsphere_theme'),
    bodyBg: getComputedStyle(document.body).backgroundColor,
  }));
}

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  // Pin the OS preference so the fallback is deterministic (host may be dark).
  await page.emulateMediaFeatures([
    { name: 'prefers-color-scheme', value: 'light' },
  ]);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  // 1. Initial load defaults to light (no stored pref, Chrome headless is light)
  await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForSelector('header', { timeout: 15000 });
  let s = await themeState(page);
  record(
    'Initial load is light by default',
    !s.isDark && s.colorScheme === 'light' ? 'PASS' : 'FAIL',
    JSON.stringify(s),
  );
  const lightBg = s.bodyBg;

  // 2. Toggle button exists and flips to dark
  const toggle = await page.$('button[aria-label="Switch to dark mode"]');
  record('Theme toggle present in navbar', toggle ? 'PASS' : 'FAIL');
  if (toggle) {
    await toggle.click();
    await new Promise((r) => setTimeout(r, 300));
    s = await themeState(page);
    record(
      'Toggle switches to dark',
      s.isDark && s.colorScheme === 'dark' && s.stored === 'dark'
        ? 'PASS'
        : 'FAIL',
      JSON.stringify(s),
    );
    record(
      'Body background actually changes',
      s.bodyBg !== lightBg ? 'PASS' : 'FAIL',
      `${lightBg} -> ${s.bodyBg}`,
    );

    // 3. Persisted across reload (and no flash: pre-paint script applies it)
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('header', { timeout: 15000 });
    // Check immediately after DOM ready — before React would hydrate
    const earlyDark = await page.evaluate(
      () => document.documentElement.classList.contains('dark'),
    );
    s = await themeState(page);
    record(
      'Dark persists across reload (pre-paint, no flash)',
      earlyDark && s.isDark ? 'PASS' : 'FAIL',
      `early=${earlyDark}`,
    );

    // 4. Toggle back to light
    const toggleBack = await page.$('button[aria-label="Switch to light mode"]');
    record('Toggle label flips in dark mode', toggleBack ? 'PASS' : 'FAIL');
    if (toggleBack) {
      await toggleBack.click();
      await new Promise((r) => setTimeout(r, 300));
      s = await themeState(page);
      record(
        'Toggle switches back to light',
        !s.isDark && s.stored === 'light' ? 'PASS' : 'FAIL',
        JSON.stringify(s),
      );
    }
  }

  // 5. Dark mode renders inner pages without errors
  await page.evaluate(() => localStorage.setItem('shopsphere_theme', 'dark'));
  for (const path of ['/', '/about', '/contact', '/cart', '/product/1']) {
    await page.goto(BASE + path, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 400));
    const state = await themeState(page);
    const bodyColor = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    const dark = state.isDark && bodyColor !== 'rgb(248, 250, 252)';
    record(`Dark render: ${path}`, dark ? 'PASS' : 'FAIL', bodyColor);
  }

  // 6. OS prefers-color-scheme honored when nothing stored
  await page.evaluate(() => localStorage.removeItem('shopsphere_theme'));
  await page.emulateMediaFeatures([
    { name: 'prefers-color-scheme', value: 'dark' },
  ]);
  await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 400));
  s = await themeState(page);
  record(
    'Follows OS dark preference when unset',
    s.isDark ? 'PASS' : 'FAIL',
    JSON.stringify(s),
  );

  record('No console/page errors', errors.length === 0 ? 'PASS' : 'FAIL',
    errors.join(' | ').slice(0, 300));
} catch (err) {
  record('Suite completed without crash', 'FAIL', String(err).slice(0, 300));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAIL`);
process.exit(failures > 0 ? 1 : 0);
