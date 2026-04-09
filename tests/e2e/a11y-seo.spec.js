import { test, expect } from '@playwright/test';

test.describe('Accesibilidad y SEO', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('tiene title y meta description', async ({ page }) => {
    await expect(page).toHaveTitle(/Edgar Hernández Zavala/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();
    expect(description.length).toBeGreaterThan(50);
  });

  test('tiene meta tags Open Graph', async ({ page }) => {
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:type"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  });

  test('tiene JSON-LD Person schema', async ({ page }) => {
    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(jsonLd);
    expect(data['@type']).toBe('Person');
    expect(data.name).toContain('Hernández');
    expect(data.affiliation).toBeTruthy();
  });

  test('html tiene atributo lang', async ({ page }) => {
    expect(await page.locator('html').getAttribute('lang')).toBe('es');
  });

  test('todas las imágenes tienen alt', async ({ page }) => {
    const images = await page.locator('img').all();
    for (const img of images) {
      const alt = await img.getAttribute('alt');
      expect(alt, `Imagen sin alt: ${await img.getAttribute('src')}`).not.toBeNull();
    }
  });

  test('botones interactivos tienen aria-label cuando no tienen texto', async ({ page }) => {
    const iconButtons = await page.locator('button:not(:has-text(/.+/))').all();
    for (const btn of iconButtons) {
      const label = await btn.getAttribute('aria-label');
      expect(label).toBeTruthy();
    }
  });

  test('h1 único en la página', async ({ page }) => {
    expect(await page.locator('h1').count()).toBe(1);
  });

  test('jerarquía de headings sin saltos', async ({ page }) => {
    const headings = await page.locator('h1, h2, h3, h4').all();
    let lastLevel = 0;
    for (const h of headings) {
      const tag = await h.evaluate(el => el.tagName);
      const level = parseInt(tag.substring(1), 10);
      if (lastLevel > 0) {
        expect(level - lastLevel, `Salto de heading de h${lastLevel} a h${level}`).toBeLessThanOrEqual(1);
      }
      lastLevel = level;
    }
  });

  test('tag <picture> sirve foto del hero con AVIF/WebP/JPG', async ({ page }) => {
    const picture = page.locator('.hero-photo picture');
    await expect(picture).toHaveCount(1);
    await expect(picture.locator('source[type="image/avif"]')).toHaveCount(1);
    await expect(picture.locator('source[type="image/webp"]')).toHaveCount(1);
    await expect(picture.locator('img')).toHaveCount(1);
  });
});
