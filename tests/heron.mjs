import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';

const browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('requestfailed', request => errors.push(request.url()));
const checks = [];
try {
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.locator('#architecture[data-ready="true"]').waitFor();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'artifacts/heron-desktop.png' });
  const canvas = page.locator('#architecture');
  const natural = await canvas.screenshot();
  await page.getByRole('button', { name: 'Drawing', exact: true }).focus();
  await page.keyboard.press('Space'); await page.waitForTimeout(300);
  assert.equal(await canvas.getAttribute('data-presentation'), 'drawing');
  assert(!natural.equals(await canvas.screenshot()));
  assert.equal(await page.locator('[data-material][aria-pressed="true"]').count(), 1);
  await page.screenshot({ path: 'artifacts/heron-drawing.png' });
  const beforeRotation = await canvas.screenshot();
  await page.getByRole('button', { name: 'Rotate model left', exact: true }).click(); await page.waitForTimeout(1100);
  assert(!beforeRotation.equals(await canvas.screenshot()));
  checks.push('Drawing view is keyboard operable, changes actual pixels, and rotates with the live model');
  for (const name of ['Clay', 'Material']) {
    await page.getByRole('button', { name, exact: true }).click();
    assert.equal(await page.locator('#model-wrap').evaluate(el => el.classList.contains('drawing-view')), false);
    assert.equal(await page.locator('[data-material][aria-pressed="true"]').count(), 1);
  }
  checks.push('Material and clay presentations restore correctly');
  for (const width of [360, 390, 768]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(350);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const control = await page.locator('.material-controls').boundingBox();
    assert(control.x >= 0 && control.x + control.width <= width);
    await page.getByRole('button', { name: 'Drawing', exact: true }).click();
    await page.waitForTimeout(400);
    if (width === 390) await page.screenshot({ path: 'artifacts/heron-mobile.png' });
    await page.getByRole('button', { name: 'Material', exact: true }).click();
    checks.push(`${width}px: all presentation controls fit and drawing mode works`);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Drawing', exact: true }).click();
  assert.equal(await canvas.getAttribute('data-presentation'), 'drawing');
  checks.push('Drawing view works with reduced motion');
  assert.deepEqual(errors, []);
  await writeFile('artifacts/heron-report.json', JSON.stringify({ passed: true, checks, errors }, null, 2));
  console.log(checks.join('\n'));
} finally { await browser.close(); }
