import { expect, test } from '@playwright/test';
import { designs } from '../src/config/designs';

for (const lang of ['en', 'ja']) {
  for (const width of [320, 768, 1440]) {
    test(`${lang} hybrid designs at ${width}px`, async ({ page }, testInfo) => {
      test.setTimeout(90_000);
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
      await page.goto(`/${lang}/?design=meadow`);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(async image => {
          image.loading = 'eager';
          await image.decode();
        }));
      });
      for (const design of designs) {
        await page.locator('#design-choice').selectOption(design.id);
        await page.evaluate(() => document.fonts.ready);
        const clipping = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('main *, .site-header *, .site-footer *, .design-bar *')]
          .filter(element => {
            if (element.closest('svg')) return false;
            const bounds = element.getBoundingClientRect();
            return bounds.width > 0 && (bounds.left < -1 || bounds.right > innerWidth + 1 || element.scrollWidth > element.clientWidth + 1);
          }).map(element => `${element.tagName}.${element.className}`));
        expect(clipping, design.id).toEqual([]);
        if (design.id !== 'postcard') await expect(page.locator('#hero-title')).toHaveCSS('font-family', ['rounded', 'fieldnotes'].includes(design.id) ? /Zen Maru Gothic/ : /Silkscreen/);
        if (design.id !== 'postcard') await expect(page.locator('#meet-title')).toHaveCSS('font-family', design.id === 'pixel' ? /Dela Gothic One/ : /Zen Maru Gothic/);
        if (design.id !== 'postcard') expect(await page.locator('.hero').evaluate(element => element.getBoundingClientRect().bottom)).toBeLessThan(width < 768 ? 844 : 1000);
        await page.screenshot({ path: testInfo.outputPath(`${design.id}.png`), fullPage: width === 1440 });
        await page.locator('.theme-toggle').click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.locator('.theme-toggle').click();
      }
      expect(errors).toEqual([]);
    });
  }
}

for (const lang of ['en', 'ja']) {
  for (const width of [320, 390, 768, 1440, 2560]) {
    test(`${lang} Home at ${width}px`, async ({ page }, testInfo) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
      await page.goto(`/${lang}/`);
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.hero-copy').evaluate(async (element) => {
        await Promise.all(element.getAnimations().map((animation) => animation.finished));
      });
      await expect(page.locator('.default-home h1')).toHaveText('Vanilla Degus');
      await expect(page.locator('.default-home h1')).toHaveCSS('font-family', /Silkscreen/);
      await expect(page.locator('.default-home h1')).toHaveCSS('font-weight', '700');
      const typography = await page.evaluate(() => ({
        pixelFontLoaded: [...document.fonts].some((font) => font.family.includes('Silkscreen') && font.weight === '700' && font.status === 'loaded'),
        clippedText: [...document.querySelectorAll<HTMLElement>('h1, h2, h3, .button, .brand')]
          .filter((element) => element.scrollWidth > element.clientWidth + 1)
          .map((element) => element.textContent),
      }));
      expect(typography.pixelFontLoaded).toBe(true);
      expect(typography.clippedText).toEqual([]);
      await expect(page.locator('link[rel="icon"][sizes="16x16"]')).toHaveAttribute('href', '/favicon-16.png');
      await expect(page.locator('link[rel="icon"][sizes="32x32"]')).toHaveAttribute('href', '/favicon-32.png');
      await expect(page.locator('.site-header .brand img')).toHaveCSS('image-rendering', 'pixelated');
      await expect(page.locator('.coat-list li')).toHaveCount(6);
      await expect(page.locator('.biome-list li')).toHaveCount(5);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      const images = await page.evaluate(async () => {
        return await Promise.all([...document.images].map(async (image) => {
          image.loading = 'eager';
          await image.decode().catch(() => undefined);
          return { src: image.getAttribute('src'), loaded: image.naturalWidth > 0 };
        }));
      });
      expect(images.filter((image) => !image.loaded)).toEqual([]);
      const overflow = await page.evaluate(() => {
        const boundary = document.documentElement.clientWidth;
        return [...document.querySelectorAll<HTMLElement>('main *, .site-header *, .site-footer *')]
          .filter((element) => {
            if (element.closest('svg')) return false;
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && (rect.right > boundary + 1 || rect.left < -1);
          }).map((element) => `${element.tagName}.${element.className}`);
      });
      expect(overflow).toEqual([]);
      const heroBottom = await page.locator('.hero').evaluate((element) => element.getBoundingClientRect().bottom);
      expect(heroBottom).toBeLessThan(width < 768 ? 844 : 1000);
      await page.screenshot({ path: testInfo.outputPath('home.png'), fullPage: true });
      await page.locator('.config-note summary').click();
      await expect(page.locator('.config-note code')).toBeVisible();
      await expect(page.locator('.config-note code')).toHaveText('config/vanilla_degus/spawn.json');
      await page.locator('.hero-actions a[href="#downloads"]').click();
      await expect(page.locator('#downloads')).toBeInViewport();
      await expect(page.locator('.download-links a')).toHaveCount(2);
      await expect(page.locator('.download-links a').first()).toHaveAttribute('href', 'https://www.curseforge.com/minecraft/mc-mods/vanilla-degus');
      expect(errors).toEqual([]);
    });
  }
}