import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const places = JSON.parse(readFileSync(new URL('../site/data/places.json', import.meta.url)));

test.beforeEach(async ({ page }) => {
  // Serve Leaflet locally so the tests don't depend on the CDN.
  await page.route('**/leaflet.min.js', (r) => r.fulfill({ path: 'node_modules/leaflet/dist/leaflet.js' }));
  await page.route('**/leaflet.min.css', (r) => r.fulfill({ path: 'node_modules/leaflet/dist/leaflet.css' }));
  await page.route('**/fonts.googleapis.com/**', (r) => r.abort());
  await page.goto('/');
  await expect(page.locator('#count')).toHaveText(`${places.length} places`);
});

test('draws a pin for every place', async ({ page }) => {
  await expect(page.locator('.pin')).toHaveCount(places.length);
});

test('checkbox filters narrow the list and clear again', async ({ page }) => {
  const boats = places.filter((p) => p.tags.includes('tubboat'));
  await page.click('#fopen');
  await page.getByLabel('Hot tub or sauna boat').check();
  await page.click('#pdone');
  await expect(page.locator('#ul li')).toHaveCount(boats.length);
  await page.click('#reset');
  await expect(page.locator('#ul li')).toHaveCount(places.length);
});

test('opens a place, saves it and keeps it after a reload', async ({ page }) => {
  await page.click('[data-id="rainier-beach-pool"]');
  await expect(page.locator('#card h2')).toHaveText('Rainier Beach Pool');
  await page.click('#save');
  await page.reload();
  await page.locator('#qk-fav').check();
  await expect(page.locator('#ul li')).toHaveCount(1);
});

test('fits a phone screen without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
