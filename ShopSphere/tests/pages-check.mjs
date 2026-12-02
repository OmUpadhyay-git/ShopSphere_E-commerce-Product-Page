/* Smoke test for the About / Contact / Career pages.
 * Usage: node tests/pages-check.mjs   (dev server on :5199)
 */
import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:5199';
const CHROME =
  process.env.BROWSER_PATH ??
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const results = [];
let failures = 0;

function record(name, status, detail = '') {
  results.push({ name, status, detail });
  if (status === 'FAIL') failures++;
  console.log(`${status.padEnd(4)} | ${name}${detail ? ' — ' + detail : ''}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
});

async function newPage(width, height) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  page.consoleErrors = [];
  page.pageErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') page.consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => page.pageErrors.push(String(e)));
  return page;
}

function noErrors(page) {
  return page.consoleErrors.length === 0 && page.pageErrors.length === 0;
}

try {
  const page = await newPage(1440, 900);

  // ---------- Desktop nav links ----------
  await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
  const navLinks = await page.$$eval('nav[aria-label="Main navigation"] a', (a) =>
    a.map((el) => ({ text: el.textContent?.trim(), href: el.getAttribute('href') })),
  );
  const expected = ['/about', '/contact', '/career'];
  const missing = expected.filter(
    (href) => !navLinks.some((l) => l.href === href),
  );
  record(
    'Desktop nav has About/Contact/Career',
    missing.length === 0 ? 'PASS' : 'FAIL',
    missing.length ? `missing: ${missing.join(', ')}` : navLinks.map((l) => l.text).join(', '),
  );

  // ---------- /about ----------
  await page.goto(BASE + '/about', { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(400);
  const aboutH1 = await page.$eval('h1', (el) => el.textContent ?? '');
  record(
    '/about renders',
    aboutH1.toLowerCase().includes('real products') ? 'PASS' : 'FAIL',
    aboutH1.slice(0, 60),
  );
  const hasStack = await page.evaluate(() =>
    document.body.textContent?.includes('Built with'),
  );
  record('/about tech stack section removed', !hasStack ? 'PASS' : 'FAIL');
  const overflowAbout = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  record('/about no overflow', overflowAbout <= 1 ? 'PASS' : 'FAIL', `${overflowAbout}px`);
  record('/about no console errors', noErrors(page) ? 'PASS' : 'FAIL',
    [...page.pageErrors, ...page.consoleErrors].join(' | ').slice(0, 200));

  // ---------- /contact: validation + simulated submit ----------
  await page.goto(BASE + '/contact', { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(400);
  const contactH1 = await page.$eval('h1', (el) => el.textContent ?? '');
  record('/contact renders', contactH1.includes('touch') ? 'PASS' : 'FAIL', contactH1);

  const labelsOk = await page.evaluate(() => {
    // Scope to the contact form fields (excludes the navbar search input).
    const inputs = [...document.querySelectorAll('input[id^="contact-"], textarea[id^="contact-"]')];
    return (
      inputs.length === 3 &&
      inputs.every((i) => i.id && document.querySelector(`label[for="${i.id}"]`))
    );
  });
  record('/contact fields have labels (3)', labelsOk ? 'PASS' : 'FAIL');

  await page.click('button[type="submit"]');
  await sleep(400);
  const errCount = await page.evaluate(
    () => document.querySelectorAll('[role="alert"]').length,
  );
  record('/contact empty submit blocked', errCount >= 2 ? 'PASS' : 'FAIL', `${errCount} alerts`);

  await page.type('#contact-name', 'Jane Doe');
  await page.type('#contact-email', 'jane@example.com');
  await page.type('#contact-message', 'Hello, this is a test message.');
  await page.click('button[type="submit"]');
  await page.waitForFunction(
    () => document.body.textContent?.includes('Message sent'),
    { timeout: 8000 },
  );
  record('/contact simulated submit success', 'PASS');
  record('/contact no console errors', noErrors(page) ? 'PASS' : 'FAIL',
    [...page.pageErrors, ...page.consoleErrors].join(' | ').slice(0, 200));

  // ---------- /career: apply toast + CTA ----------
  await page.goto(BASE + '/career', { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(400);
  const careerH1 = await page.$eval('h1', (el) => el.textContent ?? '');
  record('/career renders', careerH1.toLowerCase().includes('build') ? 'PASS' : 'FAIL', careerH1.slice(0, 50));

  const positions = await page.evaluate(
    () => document.querySelectorAll('#positions-heading ~ ul li, ul li').length,
  );
  const applyBtns = await page.$$('button');
  let applyText = '';
  for (const btn of applyBtns) {
    applyText = await btn.evaluate((b) => b.textContent ?? '');
    if (applyText.includes('Apply')) break;
  }
  record('/career has positions + Apply', applyText.includes('Apply') && positions >= 3 ? 'PASS' : 'FAIL',
    `${positions} list items`);

  // Click first Apply -> toast appears
  const clicked = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Apply'),
    );
    if (btn) {
      btn.click();
      return true;
    }
    return false;
  });
  await sleep(500);
  const toastShown = await page.evaluate(() =>
    [...document.querySelectorAll('div')].some(
      (el) =>
        el.textContent?.includes('demo listing') && el.offsetHeight > 0,
    ),
  );
  record('/career Apply shows demo toast', clicked && toastShown ? 'PASS' : 'FAIL');

  // CTA -> contact
  const ctaHref = await page.evaluate(() =>
    document.querySelector('a[href="/contact"]')?.getAttribute('href'),
  );
  record('/career CTA links to contact', ctaHref === '/contact' ? 'PASS' : 'FAIL');
  record('/career no console errors', noErrors(page) ? 'PASS' : 'FAIL',
    [...page.pageErrors, ...page.consoleErrors].join(' | ').slice(0, 200));

  // ---------- Active link state ----------
  await page.goto(BASE + '/about', { waitUntil: 'networkidle2' });
  await sleep(300);
  const activeColor = await page.evaluate(() => {
    const link = document.querySelector('nav[aria-label="Main navigation"] a[href="/about"]');
    return link ? getComputedStyle(link).color : '';
  });
  record(
    'Active nav link highlighted',
    activeColor === 'rgb(37, 99, 235)' ? 'PASS' : 'FAIL',
    activeColor,
  );

  await page.close();

  // ---------- Mobile menu (375) ----------
  {
    const m = await newPage(375, 812);
    await m.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
    await m.click('button[aria-controls="mobile-menu"]');
    await sleep(400);
    const hrefs = await m.$$eval('#mobile-menu a', (a) =>
      a.map((el) => el.getAttribute('href')),
    );
    const missingMobile = expected.filter((h) => !hrefs.includes(h));
    record(
      'Mobile menu has About/Contact/Career',
      missingMobile.length === 0 ? 'PASS' : 'FAIL',
      missingMobile.length ? `missing: ${missingMobile.join(', ')}` : `${hrefs.length} links`,
    );

    // Navigate via mobile link
    await m.click('#mobile-menu a[href="/career"]');
    await sleep(600);
    const onCareer = m.url().includes('/career');
    const menuClosed = (await m.$('#mobile-menu')) === null;
    record('Mobile link navigates + menu closes', onCareer && menuClosed ? 'PASS' : 'FAIL', m.url());

    const overflow = await m.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    record('/career no overflow @375', overflow <= 1 ? 'PASS' : 'FAIL', `${overflow}px`);
    record('Mobile no console errors', noErrors(m) ? 'PASS' : 'FAIL',
      [...m.pageErrors, ...m.consoleErrors].join(' | ').slice(0, 200));
    await m.close();
  }

  // ---------- Footer links + 404 intact ----------
  {
    const f = await newPage(1440, 900);
    await f.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
    const footerHrefs = await f.$$eval('footer a', (a) =>
      a.map((el) => el.getAttribute('href')),
    );
    const missingFooter = expected.filter((h) => !footerHrefs.includes(h));
    record(
      'Footer has About/Contact/Career',
      missingFooter.length === 0 ? 'PASS' : 'FAIL',
      footerHrefs.join(', '),
    );

    await f.goto(BASE + '/no-such-page', { waitUntil: 'networkidle2' });
    await sleep(400);
    const nf = await f.evaluate(() =>
      document.body.textContent?.includes('Page not found'),
    );
    record('404 still works', nf ? 'PASS' : 'FAIL');
    await f.close();
  }
} catch (err) {
  record('Suite completed without crash', 'FAIL', String(err).slice(0, 300));
} finally {
  await browser.close();
}

console.log('\n--- SUMMARY ---');
console.log(
  `${results.filter((r) => r.status === 'PASS').length} PASS, ${failures} FAIL, ${results.length} total`,
);
process.exit(failures > 0 ? 1 : 0);
