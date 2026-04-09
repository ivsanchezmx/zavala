import { test, expect } from '@playwright/test';

test.describe('Navegación', () => {
  test('carga la página principal sin errores de consola críticos', async ({ page }) => {
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page).toHaveTitle(/Edgar Hernández Zavala/);
    expect(errors).toEqual([]);
  });

  test('todas las secciones principales están presentes', async ({ page }) => {
    await page.goto('/');
    for (const id of ['home', 'about', 'research', 'publications', 'consulting', 'contact']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
  });

  test('los links del nav saltan a sus secciones', async ({ page }) => {
    await page.goto('/');
    await page.locator('.nav-links a[href="#publications"]').first().click();
    await expect(page).toHaveURL(/#publications$/);
    await expect(page.locator('#publications')).toBeInViewport({ ratio: 0.1 });
  });

  test('el skip link es accesible al teclado', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skipLink = page.locator('.skip-link');
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();
  });

  test('el botón back-to-top aparece tras scroll y funciona', async ({ page }) => {
    await page.goto('/');
    const backBtn = page.locator('#back-to-top');
    await expect(backBtn).not.toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect(backBtn).toBeVisible();

    await backBtn.click();
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(100);
  });
});
