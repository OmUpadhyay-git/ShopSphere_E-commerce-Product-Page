/* Verifies the hero collage shows 4 products and re-rolls on each visit.
 * Usage: node tests/hero-random-check.mjs   (dev server on :5199)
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

async function heroSignature(page) {
  await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForFunction(
    () => document.querySelectorAll('#hero-heading') !== null &&
      [...document.querySelectorAll('section[aria-labelledby="hero-heading"] img')]
        .length === 4,
    { timeout: 15000 },
  );
  return page.evaluate(() =>
    [...document.querySelectorAll('section[aria-labelledby="hero-heading"] img')]
      .map((img) => img.getAttribute('src'))
      .join('|'),
  );
}

let failures = 0;
function record(name, status, detail = '') {
  if (status === 'FAIL') failures++;
  console.log(`${status.padEnd(4)} | ${name}${detail ? ' — ' + detail : ''}`);
}

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.pageErrors = [];
  page.on('pageerror', (e) => page.pageErrors.push(String(e)));

  const sigs = [];
  for (let i = 0; i < 4; i++) sigs.push(await heroSignature(page));

  const allFour = sigs.every((s) => s.split('|').filter(Boolean).length === 4);
  record('Hero shows 4 product images', allFour ? 'PASS' : 'FAIL');

  const unique = new Set(sigs);
  record(
    'Collage re-rolls across reloads',
    unique.size > 1 ? 'PASS' : 'FAIL',
    `${unique.size}/4 distinct selections`,
  );

  const noErrors = page.pageErrors.length === 0;
  record('No page errors', noErrors ? 'PASS' : 'FAIL',
    page.pageErrors.join(' | ').slice(0, 200));
} catch (err) {
  record('Suite completed without crash', 'FAIL', String(err).slice(0, 300));
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAIL`);
process.exit(failures > 0 ? 1 : 0);
