import { chromium } from 'playwright-core';
import fs from 'node:fs';

const baseURL = 'http://127.0.0.1:3000';
const viewports = [
  { width: 375, height: 667, name: '375x667' },
  { width: 360, height: 800, name: '360x800' },
  { width: 390, height: 844, name: '390x844' },
  { width: 430, height: 932, name: '430x932' },
  { width: 768, height: 1024, name: '768x1024' },
];
fs.mkdirSync('artifacts', { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({ serviceWorkers: 'allow' });
const page = await context.newPage();
const results = [];

await page.goto(baseURL, { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(300);

const manifestStatus = await page.evaluate(async () => (await fetch('/manifest.json')).status);
const swRegistered = await page.evaluate(() => 'serviceWorker' in navigator);

for (const viewport of viewports) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  await page.waitForTimeout(100);
  const layout = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    bodyWidth: document.body.scrollWidth,
    documentWidth: document.documentElement.scrollWidth,
    overflowX: getComputedStyle(document.documentElement).overflowX,
  }));
  await page.screenshot({ path: `artifacts/viewport-${viewport.name}.png`, fullPage: true });
  results.push({ viewport: viewport.name, layout, noHorizontalOverflow: layout.bodyWidth <= layout.viewportWidth + 1 && layout.documentWidth <= layout.viewportWidth + 1 });
}

// Natural-language text ingestion.
await page.getByRole('button', { name: 'Add workout' }).click();
await page.getByPlaceholder('What did you do?').fill('4 sets of 8 squats at 60 kg');
await page.getByRole('button', { name: 'Parse workout' }).click();
await page.getByRole('button', { name: 'Save to this device' }).click();
await page.waitForTimeout(150);
const textSaved = await page.getByText('Squat session', { exact: true }).count();

// Voice transcript fallback and editable draft.
await page.getByRole('button', { name: 'Voice', exact: true }).click();
await page.getByPlaceholder('Speak or type your workout here').fill('Played basketball for 75 minutes, 680 calories');
await page.getByRole('button', { name: 'Turn into a draft' }).click();
const voiceDraft = await page.getByText('Editable before saving', { exact: true }).count();
await page.getByRole('button', { name: 'Save to this device' }).click();
await page.waitForTimeout(150);
const voiceSaved = await page.getByText('Pickup basketball', { exact: true }).count();

// Screenshot/sample OCR-style ingestion.
await page.getByRole('button', { name: 'Import screenshot' }).click();
await page.getByRole('button', { name: 'Use sample screenshot' }).click();
await page.getByText('raw OCR text', { exact: true }).waitFor({ state: 'visible', timeout: 30000 });
const screenshotDraft = await page.getByText('raw OCR text', { exact: true }).count();
await page.getByRole('button', { name: 'Save to this device' }).click();
await page.waitForTimeout(150);
const runSaved = await page.getByText('Morning run', { exact: true }).count();

// Edit an existing entry.
await page.getByRole('button', { name: /Morning run/ }).first().click();
await page.getByLabel('Title').fill('Morning run edited');
await page.getByRole('button', { name: 'Save to this device' }).click();
await page.waitForTimeout(150);
const editSaved = await page.getByText('Morning run edited', { exact: true }).count();

// Bulk select and delete with browser confirmation.
page.once('dialog', dialog => dialog.accept());
await page.getByRole('button', { name: 'Select' }).click();
await page.getByRole('button', { name: /Select Lower body strength/ }).click();
await page.getByRole('button', { name: /Delete 1/ }).click();
await page.waitForTimeout(150);
const deleted = await page.getByText('Lower body strength', { exact: true }).count() === 0;

console.log(JSON.stringify({ manifestStatus, swRegistered, textSaved, voiceDraft, voiceSaved, screenshotDraft, runSaved, editSaved, deleted, viewports: results }, null, 2));
await browser.close();
