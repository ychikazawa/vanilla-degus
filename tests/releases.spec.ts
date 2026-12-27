import { expect, test } from '@playwright/test';

for (const lang of ['en', 'ja']) {
  test(`${lang} release journey and feeds`, async ({ page, request }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${lang}/`);
    await page.locator('.latest-section .release-title a').click();
    await expect(page).toHaveURL(`/${lang}/releases/2-0-1/`);
    await expect(page.locator('.page-heading time')).toHaveAttribute('datetime', '2026-12-14T00:00:00.000Z');
    await expect(page.locator('.release-details')).toContainText('26.4–26.4.1');
    await expect(page.locator('.release-details')).toContainText('Fabric / Forge / NeoForge');
    await expect(page.locator('.release-details')).toContainText(lang === 'ja' ? '破壊的変更なし' : 'No breaking changes');
    await expect(page.locator('.prose')).toContainText(lang === 'ja' ? '埋蔵アイテム' : 'unreachable food');
    for (const image of await page.locator('article img').all()) {
      expect(await image.evaluate(async (element: HTMLImageElement) => { await element.decode(); return element.naturalWidth > 0; })).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath('release-mobile.png'), fullPage: true });
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/vanilla-degus\.png$/);
    const other = lang === 'ja' ? 'en' : 'ja';
    await page.locator(`.language-switch a[lang="${other}"]`).click();
    await expect(page).toHaveURL(`/${other}/releases/2-0-1/`);
    await page.locator('.back-link').click();
    await expect(page).toHaveURL(`/${other}/releases/`);
    await expect(page.locator('.release-card')).toHaveCount(23);
    const rss = await request.get(`/${lang}/rss.xml`);
    expect(rss.ok()).toBe(true);
    expect(await rss.text()).toContain(`/${lang}/releases/1-7-0/`);
    const sitemap = await request.get('/sitemap.xml');
    expect(await sitemap.text()).toContain(`/${lang}/releases/1-7-0/`);
  });
}