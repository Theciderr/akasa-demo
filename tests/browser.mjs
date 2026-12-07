import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('artifacts', { recursive: true });
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:5173';
const browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const report = { browser: 'Chromium / Microsoft Edge', checks: [], viewports: [], errors: [], failedRequests: [] };
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
page.on('pageerror', error => report.errors.push(error.message));
page.on('requestfailed', request => report.failedRequests.push({ url: request.url(), failure: request.failure()?.errorText }));
page.on('response', response => { if (response.status() >= 400) report.errors.push(`${response.status()}: ${response.url()}`); });
async function check(name, run) { await run(); report.checks.push({ name, passed: true }); console.log(`PASS ${name}`); }
async function settle() { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1100); }
async function revealAll() {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 650) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 60)); }
    scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(1000);
}
try {
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'artifacts/desktop-early.png' });
  await settle();
  await check('Live WebGL model renders', async () => { await page.waitForSelector('#architecture[data-ready="true"]'); assert.equal(await page.locator('.model-wrap').evaluate(el => el.classList.contains('ready')), true); });
  await check('All local fonts load', async () => {
    const fonts = await page.evaluate(() => ['14px Manrope', '40px Editorial'].map(font => document.fonts.check(font)));
    assert(fonts.every(Boolean));
  });
  const canvas = page.locator('#architecture');
  await check('Guided study changes presentation and returns control to the visitor', async () => {
    await page.getByRole('button', { name: 'Play model tour' }).click();
    await page.waitForFunction(() => document.querySelector('#architecture').dataset.presentation === 'drawing');
    await page.waitForFunction(() => document.querySelector('#architecture').dataset.presentation === 'clay');
    await page.getByRole('button', { name: 'Material', exact: true }).click();
    assert(await page.getByRole('button', { name: 'Play model tour' }).isVisible());
    assert.equal(await canvas.getAttribute('data-presentation'), 'natural');
  });
  await check('Material and clay views update the actual model', async () => {
    const original = await canvas.screenshot();
    await page.getByRole('button', { name: 'Clay', exact: true }).click(); await page.waitForTimeout(400);
    assert.equal(await page.getByRole('button', { name: 'Clay', exact: true }).getAttribute('aria-pressed'), 'true');
    const clay = await canvas.screenshot(); assert(!original.equals(clay));
    await page.getByRole('button', { name: 'Material', exact: true }).click();
  });
  await check('Button, keyboard and drag rotate the model', async () => {
    await page.waitForTimeout(400); const initial = await canvas.screenshot();
    await page.getByRole('button', { name: 'Rotate model left', exact: true }).click(); await page.waitForTimeout(900);
    assert(!initial.equals(await canvas.screenshot()));
    const beforeKeyboard = await canvas.screenshot(); await canvas.focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(900);
    assert(!beforeKeyboard.equals(await canvas.screenshot()));
    const beforeDrag = await canvas.screenshot(); const bounds = await canvas.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2); await page.mouse.down(); await page.mouse.move(bounds.x + bounds.width / 2 + 80, bounds.y + bounds.height / 2, { steps: 10 }); await page.mouse.up(); await page.waitForTimeout(900);
    assert(!beforeDrag.equals(await canvas.screenshot()));
  });
  await check('Architecture and interior filters show correct studies', async () => {
    await page.locator('[data-filter="architecture"]').click(); assert.equal(await page.locator('[data-project]:visible').count(), 1);
    await page.locator('[data-filter="interiors"]').click(); assert.equal(await page.locator('[data-project]:visible').count(), 2);
    await page.locator('[data-filter="all"]').click(); assert.equal(await page.locator('[data-project]:visible').count(), 3);
  });
  await check('Project dialog opens, traps focus, closes with Escape and restores focus', async () => {
    const card = page.locator('[data-project="courtyard"]'); await card.click();
    assert(await page.locator('#project-dialog').isVisible());
    for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
    assert(await page.evaluate(() => document.querySelector('#project-dialog').contains(document.activeElement)));
    await page.screenshot({ path: 'artifacts/project-detail.png' });
    await page.keyboard.press('Escape'); assert(!(await page.locator('#project-dialog').isVisible())); assert(await card.evaluate(el => el === document.activeElement));
  });
  await check('Process panels remain exclusive and update drawing', async () => {
    await page.locator('details[data-drawing="structural"] summary').click();
    assert.equal(await page.locator('.process-list details[open]').count(), 1);
    for (const key of ['structural', 'working', 'interior', 'exterior', 'timeline', 'architectural']) {
      const panel = page.locator(`details[data-drawing="${key}"]`);
      if (await panel.getAttribute('open') === null) await panel.locator('summary').click();
      const expected = { architectural: 'architecture', exterior: 'visualisation' }[key] || key;
      await page.waitForFunction(name => document.querySelector('#process-image').currentSrc.endsWith(`/${name}-sheet.webp`) && document.querySelector('#process-image').naturalWidth > 0, expected);
      assert.equal(await page.locator('.process-list details[open]').count(), 1);
      assert.equal(await page.locator('#drawing-open').getAttribute('href'), `/assets/${expected}-sheet.webp`);
    }
    await page.locator('details').first().locator('summary').click();
  });
  await check('Enquiry validates and downloads a truthful local brief', async () => {
    await page.locator('#hero-brief').click();
    const dialogBox = await page.locator('#enquiry-dialog').boundingBox();
    assert(dialogBox.y >= 0 && dialogBox.y + dialogBox.height <= 1001, 'Enquiry must fit the viewport');
    await page.locator('.solid-button').click(); assert.equal(await page.locator('#enquiry-form').evaluate(form => form.checkValidity()), false);
    assert(await page.locator('#brief-email-error').isVisible());
    assert(await page.getByRole('textbox', { name: 'Email address', exact: true }).isVisible());
    await page.locator('[name="name"]').fill('Website review'); await page.locator('[name="email"]').fill('review@example.com');
    await page.locator('[name="type"]').selectOption('A new home'); await page.locator('[name="message"]').fill('A courtyard home with generous natural light.');
    await page.screenshot({ path: 'artifacts/enquiry.png' });
    const downloadPromise = page.waitForEvent('download'); await page.locator('.solid-button').click(); const download = await downloadPromise;
    assert.equal(download.suggestedFilename(), 'studio-akasa-project-brief.txt');
    await download.saveAs('artifacts/test-project-brief.txt'); assert((await page.locator('#form-status').textContent()).includes('no information has been sent'));
    await page.keyboard.press('Escape');
  });
  await check('Shared project links open the right study and carry its type into a blank brief', async () => {
    const studyPage = await browser.newPage();
    try {
      const studyURL = new URL(baseURL);
      studyURL.searchParams.set('study', 'living');
      await studyPage.goto(studyURL.href);
      await studyPage.getByRole('heading', { name: 'The Quiet Living Room', exact: true }).waitFor();
      await studyPage.getByRole('button', { name: 'Start a similar project' }).click();
      assert.equal(await studyPage.locator('[name="type"]').inputValue(), 'Interior design');
    } finally { await studyPage.close(); }
  });
  await check('Privacy information opens and closes', async () => { await page.locator('#open-privacy').click(); assert(await page.locator('#privacy-dialog').isVisible()); await page.getByRole('button', { name: 'Close privacy information' }).click(); });
  await revealAll();
  await page.screenshot({ path: 'artifacts/desktop.png' });
  await page.screenshot({ path: 'artifacts/desktop-full.png', fullPage: true });
  await page.locator('#approach').screenshot({ path: 'artifacts/approach-desktop.png' });
  for (const width of [320, 360, 390, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 }); await page.goto(baseURL, { waitUntil: 'networkidle' }); await settle();
    const metrics = await page.evaluate(() => ({ width: innerWidth, documentWidth: document.documentElement.scrollWidth, brokenImages: [...document.images].filter(img => !img.complete || img.naturalWidth === 0).map(img => img.src) }));
    // Native lazy images below the viewport have not loaded yet; inspect after scrolling.
    assert(metrics.documentWidth <= width, `Horizontal overflow at ${width}px`);
    await revealAll();
    const brokenImages = await page.evaluate(() => [...document.images].filter(img => !img.complete || !img.naturalWidth).map(img => img.src));
    assert.deepEqual(brokenImages, []);
    report.viewports.push({ width, horizontalOverflow: false, brokenImages: 0 });
    await page.screenshot({ path: `artifacts/viewport-${width}.png` });
    if (width === 390) {
      await page.screenshot({ path: 'artifacts/mobile-full.png', fullPage: true });
      await page.locator('#approach').screenshot({ path: 'artifacts/approach-mobile.png' });
      await check('Mobile menu supports keyboard, section navigation and dismissal', async () => {
        await page.getByRole('button', { name: 'Open navigation' }).click(); assert(await page.locator('#mobile-nav').isVisible());
        await page.locator('#mobile-nav a[href="#work"]').click(); assert(!(await page.locator('#mobile-nav').isVisible())); assert.equal(new URL(page.url()).hash, '#work');
        await page.getByRole('button', { name: 'Open navigation' }).click(); await page.keyboard.press('Escape'); assert(!(await page.locator('#mobile-nav').isVisible()));
      });
    }
  }
  await check('Short phone controls fit and Escape restores menu focus', async () => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(baseURL, { waitUntil: 'networkidle' });
    await page.waitForSelector('#architecture[data-ready="true"]');
    await page.screenshot({ path: 'artifacts/taste-phone.png', animations: 'disabled' });
    for (const selector of ['.model-tour', '.material-controls', '#rotate-left']) {
      const box = await page.locator(selector).boundingBox();
      assert(box && box.y >= 0 && box.y + box.height <= 640, selector);
    }
    await page.locator('.menu-button').click();
    await page.keyboard.press('Tab');
    assert(await page.locator('#mobile-nav a:focus').count());
    await page.keyboard.press('Escape');
    assert(await page.locator('.menu-button:focus').count());
    await page.keyboard.press('Tab');
    assert(await page.locator('#hero-brief:focus').count());
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.locator('#contact').screenshot({ path: 'artifacts/taste-contact.png', animations: 'disabled' });
  });
  await check('Mobile links remain available without JavaScript', async () => {
    const plain = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });
    await plain.goto(baseURL);
    assert(await plain.locator('.desktop-nav a[href="#work"]').isVisible());
    assert(await plain.locator('.menu-button').isHidden());
    await plain.close();
  });
  await check('Reduced motion disables decorative animation', async () => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 390, height: 844 }); await page.goto(baseURL, { waitUntil: 'networkidle' });
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
    assert.equal(await page.locator('.hero-copy').evaluate(el => getComputedStyle(el).animationName), 'none');
    assert.equal(await page.locator('.reveal').first().evaluate(el => getComputedStyle(el).opacity), '1');
    await page.screenshot({ path: 'artifacts/reduced-motion.png' });
  });
  await check('WebGL failure leaves readable image fallback and page content', async () => {
    const context = await browser.newContext();
    await context.addInitScript(() => { const original = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(type, ...args) { if (type.includes('webgl')) return null; return original.call(this, type, ...args); }; });
    const fallback = await context.newPage(); await fallback.goto(baseURL, { waitUntil: 'networkidle' });
    assert(!(await fallback.locator('#model-wrap').evaluate(el => el.classList.contains('ready'))));
    assert(await fallback.locator('.model-fallback').isVisible()); assert(await fallback.locator('#rotate-left').isDisabled());
    await context.close();
  });
  assert.deepEqual(report.errors, []); assert.deepEqual(report.failedRequests, []);
  report.passed = true;
} catch (error) { report.passed = false; report.failure = error.stack; throw error; }
finally { await writeFile('artifacts/browser-report.json', JSON.stringify(report, null, 2)); await browser.close(); }
