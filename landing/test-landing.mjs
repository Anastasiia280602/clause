import { chromium } from 'playwright';

const BASE = 'http://localhost:4321';
const SCREENSHOT_DIR = '/Users/yaroslav/Desktop/Code/clause/.claude/design-code';
const results = [];

function report(name, pass, notes = '') {
  results.push({ name, pass, notes });
  const icon = pass ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${name}${notes ? ' — ' + notes : ''}`);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

// 1. Page load
try {
  const res = await page.goto(BASE, { waitUntil: 'networkidle' });
  report('Page load (200)', res.status() === 200, `status=${res.status()}`);
} catch (e) {
  report('Page load (200)', false, e.message);
}

// 2. All sections exist
const sections = [
  ['Header', 'header'],
  ['Hero ("Не пропустите")', 'text="Не пропустите"'],
  ['TrustBar', '.trust-bar, [class*="trust"], [class*="marquee"], .marquee'],
  ['Features ("Как это работает")', 'text="Как это работает"'],
  ['Reviews ("Что говорят")', 'text="Что говорят"'],
  ['Pricing ("Тарифы")', 'text="Тарифы"'],
  ['FAQ ("Частые вопросы")', 'text="Частые вопросы"'],
  ['CTA ("Попробуйте бесплатно")', 'text="Попробуйте бесплатно"'],
  ['Footer', 'footer'],
];

for (const [name, sel] of sections) {
  try {
    let el;
    if (sel.startsWith('text=')) {
      el = page.getByText(sel.slice(5).replace(/"/g, ''), { exact: false }).first();
    } else {
      el = page.locator(sel).first();
    }
    const visible = await el.isVisible({ timeout: 3000 });
    report(`Section: ${name}`, visible, visible ? 'found' : 'not visible');
  } catch (e) {
    report(`Section: ${name}`, false, e.message.slice(0, 80));
  }
}

// 3. Navigation — click nav links and check scroll changes
const navLinks = ['Возможности', 'Цены', 'Подробнее'];
for (const label of navLinks) {
  try {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const before = await page.evaluate(() => window.scrollY);
    const link = page.locator(`nav a, header a`).filter({ hasText: label }).first();
    await link.click({ timeout: 3000 });
    await page.waitForTimeout(600);
    const after = await page.evaluate(() => window.scrollY);
    report(`Nav: "${label}"`, after > before, `scroll ${before}->${after}`);
  } catch (e) {
    report(`Nav: "${label}"`, false, e.message.slice(0, 80));
  }
}

// 4. Theme toggle
try {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  const themeBefore = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  const toggle = page.locator('[data-theme-toggle], .theme-toggle, button:has(svg.sun), button:has(svg.moon), #theme-toggle, button[aria-label*="тем"], button[aria-label*="theme"]').first();
  await toggle.click({ timeout: 3000 });
  await page.waitForTimeout(300);
  const themeAfter = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  const changed = themeBefore !== themeAfter;
  report('Theme toggle (click 1)', changed, `${themeBefore} -> ${themeAfter}`);

  await toggle.click();
  await page.waitForTimeout(300);
  const themeReverted = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  report('Theme toggle (revert)', themeReverted === themeBefore, `${themeAfter} -> ${themeReverted}`);
} catch (e) {
  report('Theme toggle', false, e.message.slice(0, 120));
}

// 5. Logo swap in dark mode
try {
  // Set dark mode
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await page.waitForTimeout(300);
  const darkVisible = await page.locator('.logo-dark, img[src*="dark"], [class*="logo-dark"]').first().isVisible({ timeout: 2000 }).catch(() => false);
  const lightHidden = await page.locator('.logo-light, img[src*="light"]:not([src*="light-"]),[class*="logo-light"]').first().isHidden({ timeout: 2000 }).catch(() => true);
  report('Logo swap (dark mode)', darkVisible || lightHidden, `dark-visible=${darkVisible}, light-hidden=${lightHidden}`);
  // Reset
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  await page.waitForTimeout(200);
} catch (e) {
  report('Logo swap', false, e.message.slice(0, 80));
}

// 6. FAQ — click first question
try {
  const faqItem = page.locator('details summary, .faq-question, [class*="faq"] button, .accordion button, [class*="accordion"] summary').first();
  await faqItem.scrollIntoViewIfNeeded();
  await faqItem.click({ timeout: 3000 });
  await page.waitForTimeout(400);
  // Check parent details is open or answer is visible
  const answerVisible = await page.evaluate(() => {
    const details = document.querySelector('details[open]');
    if (details) return true;
    const answers = document.querySelectorAll('.faq-answer, [class*="faq"] p, .accordion-content');
    for (const a of answers) {
      if (a.offsetHeight > 0) return true;
    }
    return false;
  });
  report('FAQ: click first question', answerVisible, answerVisible ? 'answer visible' : 'answer not found');
} catch (e) {
  report('FAQ: click first question', false, e.message.slice(0, 80));
}

// 7. Sub-pages
for (const [path, name] of [['/oferta', 'Oferta'], ['/privacy', 'Privacy']]) {
  try {
    const res = await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
    const hasContent = await page.evaluate(() => document.body.innerText.length > 100);
    const homeLink = await page.getByText('На главную', { exact: false }).first().isVisible({ timeout: 2000 });
    report(`Sub-page: ${name}`, res.status() === 200 && hasContent && homeLink, `status=${res.status()}, content=${hasContent}, homeLink=${homeLink}`);
  } catch (e) {
    report(`Sub-page: ${name}`, false, e.message.slice(0, 80));
  }
}

// Go back to main
await page.goto(BASE, { waitUntil: 'networkidle' });

// 8. Mobile 375px — no horizontal overflow
try {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(500);
  const overflow = await page.evaluate(() => document.body.scrollWidth <= window.innerWidth);
  report('Mobile 375px: no h-overflow', overflow, `scrollWidth=${await page.evaluate(() => document.body.scrollWidth)}, innerWidth=${await page.evaluate(() => window.innerWidth)}`);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
} catch (e) {
  report('Mobile 375px', false, e.message.slice(0, 80));
}

// 9. Dark mode full-page screenshot
try {
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/audit-final-dark.png`, fullPage: true });
  report('Screenshot: dark mode', true, `${SCREENSHOT_DIR}/audit-final-dark.png`);
} catch (e) {
  report('Screenshot: dark mode', false, e.message.slice(0, 80));
}

// 10. Light mode full-page screenshot
try {
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SCREENSHOT_DIR}/audit-final-light.png`, fullPage: true });
  report('Screenshot: light mode', true, `${SCREENSHOT_DIR}/audit-final-light.png`);
} catch (e) {
  report('Screenshot: light mode', false, e.message.slice(0, 80));
}

// 11. Buttons visible — btn-cta not transparent
try {
  const btnCheck = await page.evaluate(() => {
    const btns = document.querySelectorAll('.btn-cta, [class*="btn-cta"]');
    if (btns.length === 0) return { count: 0, allVisible: false };
    let allOk = true;
    for (const btn of btns) {
      const style = getComputedStyle(btn);
      const bg = style.backgroundColor;
      if (bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') allOk = false;
    }
    return { count: btns.length, allVisible: allOk };
  });
  report('Buttons: btn-cta visible bg', btnCheck.allVisible, `${btnCheck.count} buttons found`);
} catch (e) {
  report('Buttons: btn-cta visible bg', false, e.message.slice(0, 80));
}

// 12. Pricing structure: 4 tier cards + 1 enterprise row
try {
  const pricing = await page.evaluate(() => {
    const cards = document.querySelectorAll('.pricing-card, [class*="pricing-card"], [class*="tier-card"], .price-card');
    const enterprise = document.querySelectorAll('.enterprise, [class*="enterprise"]');
    return { cards: cards.length, enterprise: enterprise.length };
  });
  report('Pricing: 4 cards + 1 enterprise', pricing.cards >= 4 && pricing.enterprise >= 1, `cards=${pricing.cards}, enterprise=${pricing.enterprise}`);
} catch (e) {
  report('Pricing: structure', false, e.message.slice(0, 80));
}

// 13. External links: mailto + telegram
try {
  const links = await page.evaluate(() => {
    const allLinks = [...document.querySelectorAll('a[href]')];
    const mailto = allLinks.some(a => a.href.startsWith('mailto:'));
    const telegram = allLinks.some(a => a.href.includes('t.me') || a.href.includes('telegram'));
    return { mailto, telegram };
  });
  report('External: mailto link', links.mailto, '');
  report('External: Telegram link', links.telegram, '');
} catch (e) {
  report('External links', false, e.message.slice(0, 80));
}

await browser.close();

// Summary table
console.log('\n' + '='.repeat(80));
console.log('TEST RESULTS SUMMARY');
console.log('='.repeat(80));
console.log(`${'Test'.padEnd(45)} | ${'Result'.padEnd(6)} | Notes`);
console.log('-'.repeat(80));
let passed = 0, failed = 0;
for (const r of results) {
  const status = r.pass ? 'PASS' : 'FAIL';
  if (r.pass) passed++; else failed++;
  console.log(`${r.name.padEnd(45)} | ${status.padEnd(6)} | ${r.notes}`);
}
console.log('-'.repeat(80));
console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed}`);
