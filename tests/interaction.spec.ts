import { expect, test } from '@playwright/test';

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