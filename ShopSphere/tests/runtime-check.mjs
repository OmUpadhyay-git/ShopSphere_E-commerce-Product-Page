/* Runtime verification for ShopSphere redesign (Stage 7).
 * Usage: node tests/runtime-check.mjs
 * Uses puppeteer-core with the system Chrome. Not part of the app bundle.
 */
import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:5199';
const results = [];
let failures = 0;

function record(name, status, detail = '') {
  results.push({ name, status, detail });
  if (status === 'FAIL') failures++;
  console.log(`${status.padEnd(4)} | ${name}${detail ? ' — ' + detail : ''}`);
}

const CHROME =
  process.env.BROWSER_PATH ??
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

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
  page.on('console', (msg) => {
    if (msg.type() === 'error') page.consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => page.pageErrors.push(String(err)));
  return page;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForProducts(page) {
  // Scoped to the catalog: the hero collage also renders before categories.
  await page.waitForSelector('#catalog article', { timeout: 15000 });
}

try {
  // ---------- 1. Homepage loads, hero + catalog render ----------
  {
    const page = await newPage(1440, 900);
    await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
    const hasHero = await page.$('#hero-heading');
    record('Homepage hero renders', hasHero ? 'PASS' : 'FAIL');
    await waitForProducts(page);
    const cardCount = (await page.$$('article')).length;
    record(
      'Product cards render',
      cardCount >= 8 ? 'PASS' : 'FAIL',
      `${cardCount} cards`,
    );
    await page
      .waitForSelector('#categories-heading', { timeout: 15000 })
      .catch(() => null);
    const hasCategories = await page.$('#categories-heading');
    record('Category section renders', hasCategories ? 'PASS' : 'FAIL');
    const hasFeatured = await page.$('#featured-heading');
    record('Featured section renders', hasFeatured ? 'PASS' : 'FAIL');
    const hasCatalog = await page.$('#catalog-heading');
    record('Catalog section renders', hasCatalog ? 'PASS' : 'FAIL');

    // Font actually applied?
    const fontFamily = await page.evaluate(
      () => getComputedStyle(document.body).fontFamily,
    );
    record(
      'Inter font applied',
      fontFamily.includes('Inter Variable') ? 'PASS' : 'FAIL',
      fontFamily.slice(0, 60),
    );

    // No horizontal overflow at 1440
    const overflow1440 = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    record(
      'No horizontal overflow @1440',
      overflow1440 <= 1 ? 'PASS' : 'FAIL',
      `${overflow1440}px`,
    );

    // Console errors
    record(
      'No console errors (home)',
      page.consoleErrors.length === 0 && page.pageErrors.length === 0
        ? 'PASS'
        : 'FAIL',
      [...page.pageErrors, ...page.consoleErrors].join(' | ').slice(0, 200),
    );
    await page.close();
  }

  // ---------- 2. Search + filtering + sorting ----------
  {
    const page = await newPage(1440, 900);
    await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
    await waitForProducts(page);
    const before = (await page.$$('article')).length;

    await page.type('#navbar-search', 'jacket');
    await page.waitForFunction(
      (expected) => document.querySelectorAll('article').length !== expected,
      { timeout: 5000 },
      before,
    );
    const after = (await page.$$('article')).length;
    record(
      'Search filters products',
      after > 0 && after < before ? 'PASS' : 'FAIL',
      `${before} -> ${after}`,
    );

    const urlHasQ = page.url().includes('q=jacket');
    record('Search synced to URL', urlHasQ ? 'PASS' : 'FAIL', page.url());

    // Clear search via clear button
    await page.click('[aria-label="Clear search"]');
    await page.waitForFunction(
      (expected) => document.querySelectorAll('article').length === expected,
      { timeout: 5000 },
      before,
    );
    record('Clear search restores list', 'PASS');

    // Sorting
    await page.select('#sort-products', 'price-asc');
    await sleep(400);
    const prices = await page.evaluate(() =>
      [...document.querySelectorAll('#catalog article')]
        .map((el) => Number(el.querySelector('span.text-lg')?.textContent.replace(/[^0-9.]/g, ''))),
    );
    const sorted = prices.every((v, i) => i === 0 || prices[i - 1] <= v);
    record(
      'Sort price ascending works',
      sorted && prices.length > 1 ? 'PASS' : 'FAIL',
      prices.slice(0, 5).join(','),
    );

    // Category filter
    await page.select('#sort-products', 'default');
    const catBtn = await page.$('button[aria-pressed]');
    const catButtons = await page.$$('button[aria-pressed]');
    // Click "electronics" chip (2nd button in filter group)
    const labels = await page.$$eval('button[aria-pressed]', (btns) =>
      btns.map((b) => b.textContent?.trim()),
    );
    const elecIndex = labels.findIndex((l) => l?.toLowerCase().includes('electronics'));
    if (elecIndex >= 0) {
      const btns = await page.$$('button[aria-pressed]');
      await btns[elecIndex].click();
      // Wait for the filtered grid (skeletons have no articles).
      await page
        .waitForFunction(
          () => {
            const n = document.querySelectorAll('#catalog article').length;
            return n > 0 && n < 20;
          },
          { timeout: 8000 },
        )
        .catch(() => null);
      const catCards = (await page.$$('#catalog article')).length;
      record(
        'Category filter works',
        catCards > 0 && catCards < before ? 'PASS' : 'FAIL',
        `${catCards} cards`,
      );
    } else {
      record('Category filter works', 'FAIL', 'electronics chip not found');
    }
    void catBtn;

    record(
      'No console errors (search/sort/filter)',
      page.consoleErrors.length === 0 && page.pageErrors.length === 0
        ? 'PASS'
        : 'FAIL',
      [...page.pageErrors, ...page.consoleErrors].join(' | ').slice(0, 200),
    );
    await page.close();
  }

  // ---------- 3. Cart flow + localStorage persistence ----------
  {
    const page = await newPage(1440, 900);
    await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
    await waitForProducts(page);

    // Add first product to cart
    await page.click('article button[aria-label^="Add"]');
    await sleep(300);
    // Toast visible?
    const toastVisible = await page.evaluate(() =>
      [...document.querySelectorAll('[role="status"], div')].some(
        (el) => el.textContent?.includes('added to cart') && el.offsetHeight > 0,
      ),
    );
    record('Add-to-cart toast appears', toastVisible ? 'PASS' : 'FAIL');

    const badge = await page.evaluate(() => {
      const el = document.querySelector('a[aria-label^="Shopping cart"]');
      return el?.getAttribute('aria-label') ?? '';
    });
    record(
      'Cart badge updates',
      badge.includes('1 item') ? 'PASS' : 'FAIL',
      badge,
    );

    // Reload -> persistence
    await page.reload({ waitUntil: 'networkidle2' });
    await sleep(500);
    const badgeAfter = await page.evaluate(() =>
      document.querySelector('a[aria-label^="Shopping cart"]')?.getAttribute('aria-label') ?? '',
    );
    record(
      'Cart persists after reload (localStorage)',
      badgeAfter.includes('1 item') ? 'PASS' : 'FAIL',
      badgeAfter,
    );

    // Cart page
    await page.goto(BASE + '/cart', { waitUntil: 'networkidle2' });
    await sleep(600);
    const hasSummary = await page.evaluate(() =>
      document.body.textContent?.includes('Order Summary'),
    );
    record('Cart page renders summary', hasSummary ? 'PASS' : 'FAIL');

    // Quantity increase
    const totalBefore = await page.evaluate(() =>
      document.body.textContent?.match(/Total\s*\$([\d,.]+)/)?.[1],
    );
    await page.click('[aria-label^="Increase"]');
    await sleep(300);
    const totalAfter = await page.evaluate(() =>
      document.body.textContent?.match(/Total\s*\$([\d,.]+)/)?.[1],
    );
    record(
      'Quantity increase updates total',
      totalBefore !== totalAfter ? 'PASS' : 'FAIL',
      `${totalBefore} -> ${totalAfter}`,
    );

    // Verify tax math: subtotal * 0.1
    const subtotalTxt = await page.evaluate(() =>
      document.body.textContent?.match(/Items \(\d+\)\s*\$([\d,.]+)/)?.[1],
    );
    const taxTxt = await page.evaluate(() =>
      document.body.textContent?.match(/Tax \(10%\)\s*\$([\d,.]+)/)?.[1],
    );
    if (subtotalTxt && taxTxt) {
      const sub = Number(subtotalTxt.replace(/,/g, ''));
      const tax = Number(taxTxt.replace(/,/g, ''));
      const expected = Math.round(sub * 0.1 * 100) / 100;
      record(
        'Tax = 10% of subtotal',
        Math.abs(expected - tax) < 0.011 ? 'PASS' : 'FAIL',
        `sub=${sub} tax=${tax} expected=${expected}`,
      );
    } else {
      record('Tax = 10% of subtotal', 'FAIL', 'totals not found');
    }

    // Checkout
    await page.goto(BASE + '/checkout', { waitUntil: 'networkidle2' });
    await sleep(600);
    const hasForm = await page.$('#checkout-fullName');
    record('Checkout form renders', hasForm ? 'PASS' : 'FAIL');

    // Submit empty -> validation errors
    await page.click('button[type="submit"]');
    await sleep(400);
    const errCount = await page.evaluate(
      () => document.querySelectorAll('[role="alert"]').length,
    );
    record(
      'Checkout validation blocks empty form',
      errCount > 0 ? 'PASS' : 'FAIL',
      `${errCount} alerts`,
    );

    // Fill form + place order
    await page.type('#checkout-fullName', 'Jane Doe');
    await page.type('#checkout-email', 'jane@example.com');
    await page.type('#checkout-address', '123 Main Street');
    await page.type('#checkout-city', 'Springfield');
    await page.type('#checkout-postalCode', '12345');
    await page.type('#checkout-country', 'United States');
    await page.click('button[type="submit"]');
    await page.waitForFunction(
      () => document.body.textContent?.includes('Order confirmed'),
      { timeout: 8000 },
    );
    record('Checkout success screen shows', 'PASS');

    // Cart cleared after order
    await page.goto(BASE + '/cart', { waitUntil: 'networkidle2' });
    await sleep(500);
    const emptyCart = await page.evaluate(() =>
      document.body.textContent?.includes('Your cart is empty'),
    );
    record('Cart cleared after order', emptyCart ? 'PASS' : 'FAIL');

    // localStorage cleared
    const stored = await page.evaluate(() => localStorage.getItem('shopsphere_cart'));
    const storedEmpty = !stored || JSON.parse(stored).items.length === 0;
    record('localStorage cleared after order', storedEmpty ? 'PASS' : 'FAIL');

    record(
      'No console errors (cart/checkout)',
      page.consoleErrors.length === 0 && page.pageErrors.length === 0
        ? 'PASS'
        : 'FAIL',
      [...page.pageErrors, ...page.consoleErrors].join(' | ').slice(0, 200),
    );
    await page.close();
  }

  // ---------- 4. Product details + invalid ID + 404 ----------
  {
    const page = await newPage(1440, 900);
    await page.goto(BASE + '/product/1', { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('h1', { timeout: 15000 });
    const title = await page.$eval('h1', (el) => el.textContent ?? '');
    record('Product details renders', title.length > 5 ? 'PASS' : 'FAIL', title.slice(0, 50));
    const hasQty = await page.$('[aria-label="Quantity"]');
    record('Quantity selector present', hasQty ? 'PASS' : 'FAIL');

    await page.goto(BASE + '/product/999999', { waitUntil: 'networkidle2' });
    await sleep(1500);
    const invalid = await page.evaluate(() =>
      document.body.textContent?.includes('Something went wrong') ||
      document.body.textContent?.includes('not found'),
    );
    record('Invalid product ID handled', invalid ? 'PASS' : 'FAIL');

    await page.goto(BASE + '/definitely-not-a-route', { waitUntil: 'networkidle2' });
    await sleep(600);
    const nf = await page.evaluate(() => document.body.textContent?.includes('Page not found'));
    record('404 page renders', nf ? 'PASS' : 'FAIL');

    record(
      'No console errors (details/404)',
      page.consoleErrors.length === 0 && page.pageErrors.length === 0
        ? 'PASS'
        : 'FAIL',
      [...page.pageErrors, ...page.consoleErrors].join(' | ').slice(0, 200),
    );
    await page.close();
  }

  // ---------- 5. Responsive: 375 / 768 / 1024 ----------
  {
    for (const width of [375, 768, 1024]) {
      const page = await newPage(width, 812);
      await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
      await waitForProducts(page);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      record(
        `No horizontal overflow @${width}`,
        overflow <= 1 ? 'PASS' : 'FAIL',
        `${overflow}px`,
      );

      // Touch target: cart button min 40px on mobile
      if (width === 375) {
        const hamburger = await page.$('button[aria-controls="mobile-menu"]');
        record('Mobile hamburger present', hamburger ? 'PASS' : 'FAIL');
        // Open mobile menu
        if (hamburger) {
          await hamburger.click();
          await sleep(400);
          const menuVisible = await page.$('#mobile-menu');
          const menuLinks = await page.evaluate(
            () => document.querySelectorAll('#mobile-menu a').length,
          );
          record(
            'Mobile menu opens with links',
            menuVisible && menuLinks >= 2 ? 'PASS' : 'FAIL',
            `${menuLinks} links`,
          );
        }
        // Mobile search present
        const mSearch = await page.$('#mobile-search');
        record('Mobile search present', mSearch ? 'PASS' : 'FAIL');
      }
      record(
        `No console errors @${width}`,
        page.consoleErrors.length === 0 && page.pageErrors.length === 0
          ? 'PASS'
          : 'FAIL',
        [...page.pageErrors, ...page.consoleErrors].join(' | ').slice(0, 150),
      );
      await page.close();
    }
  }

  // ---------- 6. Reduced motion ----------
  {
    const page = await newPage(1440, 900);
    await page.emulateMediaFeatures([
      { name: 'prefers-reduced-motion', value: 'reduce' },
    ]);
    await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
    await sleep(800);
    const dur = await page.evaluate(() => {
      const el = document.querySelector('a[href="/cart"]');
      return getComputedStyle(el).transitionDuration;
    });
    record(
      'Reduced motion collapses transitions',
      dur === '0.01ms' || parseFloat(dur) <= 0.02 ? 'PASS' : 'FAIL',
      dur,
    );
    await page.close();
  }

  // ---------- 7. Accessibility spot checks ----------
  {
    const page = await newPage(1440, 900);
    // Seed the cart so the checkout form actually renders.
    await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 30000 });
    await waitForProducts(page);
    await page.click('article button[aria-label^="Add"]');
    await sleep(300);
    await page.goto(BASE + '/checkout', { waitUntil: 'networkidle2' });
    await sleep(500);
    const labelsOk = await page.evaluate(() => {
      const inputs = [...document.querySelectorAll('input')];
      return inputs.every(
        (i) =>
          i.id &&
          document.querySelector(`label[for="${i.id}"]`),
      );
    });
    record('All checkout inputs have labels', labelsOk ? 'PASS' : 'FAIL');

    // Keyboard focus visible on first tab
    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const style = getComputedStyle(el);
      return { tag: el.tagName, outline: style.outlineStyle };
    });
    record(
      'Keyboard focus reaches interactive element',
      focused && focused.tag !== 'BODY' ? 'PASS' : 'FAIL',
      JSON.stringify(focused),
    );

    // Images have alt text
    await waitForProducts(page);
    const altOk = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('img')];
      return imgs.every((i) => i.hasAttribute('alt'));
    });
    record('All images have alt attributes', altOk ? 'PASS' : 'FAIL');
    await page.close();
  }
} catch (err) {
  record('Test suite completed without crash', 'FAIL', String(err).slice(0, 300));
} finally {
  await browser.close();
}

console.log('\n--- SUMMARY ---');
console.log(`${results.filter((r) => r.status === 'PASS').length} PASS, ${failures} FAIL, ${results.length} total`);
process.exit(failures > 0 ? 1 : 0);
