import { expect, test } from '@playwright/test';
import { designs } from '../src/config/designs';

test('design variants retain rounded text and the pixel title', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/ja/?design=meadow');
  await expect(page.locator('.design-bar a[data-design-exit]').first()).toContainText('8案を比較');
  for (const design of designs) {
    await page.locator('#design-choice').selectOption(design.id);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('html')).toHaveAttribute('data-design', design.id);
    await expect(page.locator('#hero-title')).toHaveCSS('font-family', design.id === 'rounded' ? /Zen Maru Gothic/ : /Silkscreen/);
    await expect(page.locator('#meet-title')).toHaveCSS('font-family', design.id === 'pixel' ? /Dela Gothic One/ : /Zen Maru Gothic/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('design gallery compares eight live pages and synchronized sections', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  await page.goto('/ja/designs/');
  await expect(page.locator('.design-candidate')).toHaveCount(8);
  for (const design of designs) {
    const preview = page.frameLocator(`[data-candidate="${design.id}"] iframe`);
    await expect(preview.locator('html')).toHaveAttribute('data-design', design.id);
    await expect(preview.locator('#hero-title')).toHaveCSS('font-family', design.id === 'rounded' ? /Zen Maru Gothic/ : /Silkscreen/);
    await expect(preview.locator('#meet-title')).toHaveCSS('font-family', design.id === 'pixel' ? /Dela Gothic One/ : /Zen Maru Gothic/);
    await expect(preview.locator('html')).toHaveAttribute('data-preview-ready', 'true');
    await expect(preview.locator('.design-bar')).toBeHidden();
  }
  await page.screenshot({ path: testInfo.outputPath('gallery-desktop.png'), fullPage: true });
  await page.locator('#preview-scene').selectOption('meet');
  for (const design of designs) {
    const candidate = page.locator(`[data-candidate="${design.id}"]`);
    await candidate.scrollIntoViewIfNeeded();
    const preview = page.frameLocator(`[data-candidate="${design.id}"] iframe`);
    await expect(preview.locator('html')).toHaveAttribute('data-preview-scene', 'meet');
    expect(await preview.locator('#meet .wide-photo img').evaluate(image => (image as HTMLImageElement).naturalWidth > 0)).toBe(true);
    await candidate.screenshot({ path: testInfo.outputPath(`photo-${design.id}.png`) });
  }
  await page.locator('.gallery-heading').scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('gallery-photos.png'), fullPage: true });
  await page.getByRole('button', { name: 'スマホ', exact: true }).click();
  await expect(page.locator('.design-gallery')).toHaveAttribute('data-view', 'mobile');
  await page.locator('#preview-scene').selectOption('coats');
  await page.locator('.theme-toggle').click();
  for (const design of designs) {
    const preview = page.frameLocator(`[data-candidate="${design.id}"] iframe`);
    await expect(preview.locator('html')).toHaveAttribute('data-preview-scene', 'coats');
    await expect(preview.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await preview.locator('#coats-title').evaluate(element => {
      const bounds = element.getBoundingClientRect();
      return bounds.top >= 0 && bounds.bottom <= innerHeight;
    })).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('gallery-mobile-dark.png'), fullPage: true });
  await page.setViewportSize({ width: 320, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.reload();
  await expect(page.locator('.design-gallery')).toHaveAttribute('data-view', 'mobile');
  await expect(page.locator('#preview-scene')).toHaveValue('coats');
  await page.locator('#preview-scene').selectOption('downloads');
  for (const design of designs) {
    await expect(page.frameLocator(`[data-candidate="${design.id}"] iframe`).locator('html')).toHaveAttribute('data-preview-scene', 'downloads');
  }
  await page.locator('#preview-scene').selectOption('coats');
  await page.locator('[data-candidate="pocket"] .candidate-link').click();
  await expect(page).toHaveURL(/\/ja\/\?design=pocket#coats$/);
  await expect(page.locator('html')).toHaveAttribute('data-design', 'pocket');
  await page.locator('.main-nav a[href*="/ja/releases/"]').click();
  await expect(page).toHaveURL(/\/ja\/releases\/\?design=pocket$/);
  await page.locator('.language-switch a[lang="en"]').click();
  await expect(page).toHaveURL(/\/en\/releases\/\?design=pocket$/);
  await page.locator('.release-title a').click();
  await expect(page).toHaveURL(/\/en\/releases\/1-7-0\/\?design=pocket$/);
  await page.locator('.design-bar a[data-design-exit]').last().click();
  await expect(page.locator('html')).not.toHaveAttribute('data-design');
});

test('theme choice persists across reload and language navigation', async ({ page }, testInfo) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.theme-toggle')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('.language-switch a[lang="ja"]').click();
  await expect(page).toHaveURL('/ja/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('main img').evaluateAll(async (images) => {
    await Promise.all(images.map(async (element) => {
      const image = element as HTMLImageElement;
      image.loading = 'eager';
      await image.decode();
    }));
  });
  await page.screenshot({ path: testInfo.outputPath('dark-ja.png'), fullPage: true });
  await page.locator('.theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.language-switch a[lang="ja"]')).toHaveAttribute('aria-current', 'true');
});

test('animations load only on request and can be stopped', async ({ page }) => {
  const gifs: string[] = [];
  page.on('request', (request) => { if (request.url().endsWith('.gif')) gifs.push(request.url()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  await page.locator('[data-motion]').first().scrollIntoViewIfNeeded();
  expect(gifs).toEqual([]);
  for (const figure of await page.locator('[data-motion]').all()) {
    const button = figure.locator('button');
    const image = figure.locator('img');
    const poster = await image.getAttribute('src');
    const initialHeight = await image.evaluate((element) => element.getBoundingClientRect().height);
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(image).toHaveAttribute('src', /\.gif$/);
    await image.evaluate(async (element: HTMLImageElement) => { await element.decode(); });
    expect(await image.evaluate((element) => element.getBoundingClientRect().height)).toBe(initialHeight);
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await expect(image).toHaveAttribute('src', poster!);
  }
  expect(gifs).toHaveLength(2);
});

test('navigation works without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/ja/');
  await expect(page.locator('.theme-toggle')).toBeHidden();
  await page.locator('.main-nav a[href="/ja/releases/"]').click();
  await page.locator('.release-title a').click();
  await expect(page).toHaveURL('/ja/releases/1-7-0/');
  await expect(page.locator('.prose')).toContainText('金のタンポポ');
  await context.close();
});