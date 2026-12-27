import { expect, test } from '@playwright/test';
import { designs, studyDesignIds } from '../src/config/designs';

for (const policy of [
  { id: 'signature', controlRadius: '6px', photoRadius: '0px', swatchRadius: '50%', raised: false },
  { id: 'tactile', controlRadius: '2px', photoRadius: '8px', swatchRadius: '50%', raised: true },
  { id: 'fieldnotes', controlRadius: '6px', photoRadius: '0px', swatchRadius: '0px', raised: false },
]) {
  test(`design policy ${policy.id} keeps roles and readable colors`, async ({ page }, testInfo) => {
    test.setTimeout(90_000);
    await page.goto(`/ja/?design=${policy.id}`);
    await page.evaluate(() => document.fonts.ready);
    for (const selector of ['.button-sun', '.theme-toggle', '.download-links > a']) {
      const control = page.locator(selector).first();
      await expect(control).toHaveCSS('border-radius', policy.controlRadius);
      const shadow = await control.evaluate(element => getComputedStyle(element).boxShadow);
      expect(shadow !== 'none').toBe(policy.raised);
    }
    await expect(page.locator('#meet .wide-photo > img')).toHaveCSS('border-radius', policy.photoRadius);
    await expect(page.locator('.coat-swatch').first()).toHaveCSS('border-radius', policy.swatchRadius);
    await expect(page.locator('.step-number').first()).toHaveCSS('box-shadow', 'none');
    await expect(page.locator('.step-number').first()).toHaveCSS('font-family', policy.id === 'fieldnotes' ? /Silkscreen/ : /Zen Maru Gothic/);
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await page.locator('.theme-toggle').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const contrasts = await page.evaluate(() => {
        const pairs = [
          ['--text', '--background'], ['--muted', '--background'], ['--accent', '--background'],
          ['--text', '--surface'], ['--muted', '--surface'], ['--text', '--sky'],
          ['--muted', '--sky'], ['--sky-ink', '--sky'], ['--text', '--rose'],
          ['--muted', '--rose'], ['--button-text', '--button'], ['--button-text', '--button-hover'],
          ['--sun-ink', '--sun'],
        ];
        const probe = document.createElement('span');
        probe.style.cssText = 'position:fixed;visibility:hidden';
        document.body.append(probe);
        const luminance = (color: string) => {
          const channels = color.match(/[\d.]+/g)!.slice(0, 3).map(value => {
            const channel = Number(value) / 255;
            return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
          });
          return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
        };
        const results = pairs.map(([foreground, background]) => {
          probe.style.color = `var(${foreground})`;
          probe.style.backgroundColor = `var(${background})`;
          const computed = getComputedStyle(probe);
          const foregroundLight = luminance(computed.color);
          const backgroundLight = luminance(computed.backgroundColor);
          return { foreground, background, ratio: (Math.max(foregroundLight, backgroundLight) + 0.05) / (Math.min(foregroundLight, backgroundLight) + 0.05) };
        });
        probe.remove();
        return results;
      });
      expect(contrasts.filter(pair => pair.ratio < 4.5), `${policy.id} ${theme}`).toEqual([]);
      await testInfo.attach(`${theme}-contrast`, { body: JSON.stringify(contrasts, null, 2), contentType: 'application/json' });
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
        await page.locator('.hero').screenshot({ path: testInfo.outputPath(`${theme}-${width}-hero.png`), animations: 'disabled' });
        const clipping = await page.locator('h1, h2, h3, .button, .download-links a, .brand').evaluateAll(elements => elements.filter(element => element.scrollWidth > element.clientWidth + 1).map(element => element.textContent));
        expect(clipping).toEqual([]);
        await page.locator('#meet .wide-photo img').evaluate(async element => {
          const image = element as HTMLImageElement;
          image.loading = 'eager';
          await image.decode();
        });
        await page.locator('#meet').screenshot({ path: testInfo.outputPath(`${theme}-${width}-meet.png`), animations: 'disabled' });
      }
    }
    await page.locator('.main-nav a[href*="/ja/releases/"]').click();
    await expect(page).toHaveURL(new RegExp(`/ja/releases/\\?design=${policy.id}$`));
    await page.locator('.release-title a').first().click();
    await expect(page).toHaveURL(new RegExp(`/ja/releases/2-0-1/\\?design=${policy.id}$`));
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('.release-version')).toHaveCSS('font-family', policy.id === 'fieldnotes' ? /Silkscreen/ : /DM Sans/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath('article-mobile-dark.png') });
  });
}

test('design study filters previews and preserves comparison state', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/ja/designs/?collection=study&view=mobile&scene=meet');
  await expect(page.locator('.design-candidate:visible')).toHaveCount(4);
  await expect(page.locator('.gallery-count')).toHaveText('04');
  await expect(page.locator('[data-candidate="meadow"] iframe')).not.toHaveAttribute('src');
  for (const id of studyDesignIds) {
    const candidate = page.locator(`[data-candidate="${id}"]`);
    await candidate.scrollIntoViewIfNeeded();
    const preview = page.frameLocator(`[data-candidate="${id}"] iframe`);
    await expect(preview.locator('html')).toHaveAttribute('data-preview-ready', 'true');
    await expect(preview.locator('html')).toHaveAttribute('data-preview-scene', 'meet');
    await candidate.screenshot({ path: testInfo.outputPath(`${id}-mobile.png`) });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('.language-switch a[lang="en"]').click();
  await expect(page).toHaveURL(/\/en\/designs\/\?collection=study&view=mobile&scene=meet/);
  await expect(page.locator('.design-candidate:visible')).toHaveCount(4);
  await page.locator('button[data-collection="all"]').click();
  await expect(page.locator('.design-candidate:visible')).toHaveCount(designs.length);
  await page.locator('button[data-collection="study"]').click();
  await page.reload();
  await expect(page.locator('button[data-collection="study"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.design-candidate:visible')).toHaveCount(4);
  await page.locator('[data-candidate="tactile"] .candidate-link').click();
  await expect(page).toHaveURL(/\/en\/\?design=tactile#meet$/);
  await expect(page.locator('html')).toHaveAttribute('data-design', 'tactile');
});

test('design variants retain their typography roles', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/ja/?design=meadow');
  await expect(page.locator('.design-bar a[data-design-exit]').first()).toContainText(`${designs.length}案を比較`);
  for (const design of designs) {
    await page.locator('#design-choice').selectOption(design.id);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('html')).toHaveAttribute('data-design', design.id);
    if (design.id !== 'postcard') {
      await expect(page.locator('#hero-title')).toHaveCSS('font-family', ['rounded', 'fieldnotes'].includes(design.id) ? /Zen Maru Gothic/ : /Silkscreen/);
      await expect(page.locator('#meet-title')).toHaveCSS('font-family', design.id === 'pixel' ? /Dela Gothic One/ : /Zen Maru Gothic/);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('design gallery compares all live pages and synchronized sections', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  await page.goto('/ja/designs/');
  await expect(page.locator('.design-candidate')).toHaveCount(designs.length);
  for (const design of designs) {
    const preview = page.frameLocator(`[data-candidate="${design.id}"] iframe`);
    await expect(preview.locator('html')).toHaveAttribute('data-design', design.id);
    if (design.id !== 'postcard') await expect(preview.locator('#hero-title')).toHaveCSS('font-family', ['rounded', 'fieldnotes'].includes(design.id) ? /Zen Maru Gothic/ : /Silkscreen/);
    if (design.id !== 'postcard') await expect(preview.locator('#meet-title')).toHaveCSS('font-family', design.id === 'pixel' ? /Dela Gothic One/ : /Zen Maru Gothic/);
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
    expect(await preview.locator(design.id === 'postcard' ? '#pc-meet img' : '#meet .wide-photo img').first().evaluate(image => (image as HTMLImageElement).naturalWidth > 0)).toBe(true);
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
    expect(await preview.locator(design.id === 'postcard' ? '#pc-coats h2' : '#coats-title').evaluate(element => {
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
  await page.locator('.release-title a').first().click();
  await expect(page).toHaveURL(/\/en\/releases\/2-0-1\/\?design=pocket$/);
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
  await page.locator('.default-home [data-motion]').first().scrollIntoViewIfNeeded();
  expect(gifs).toEqual([]);
  for (const figure of await page.locator('.default-home [data-motion]').all()) {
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
  await page.locator('.release-title a').first().click();
  await expect(page).toHaveURL('/ja/releases/2-0-1/');
  await expect(page.locator('.download-table')).toBeVisible();
  await context.close();
});