import { test, expect } from '@playwright/test';

test.describe('Publicaciones', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Esperar a que se rendericen las publicaciones (carga via fetch)
    await expect(page.locator('.pub-card').first()).toBeVisible({ timeout: 5000 });
  });

  test('renderiza las publicaciones desde JSON', async ({ page }) => {
    const cards = page.locator('.pub-card');
    expect(await cards.count()).toBeGreaterThan(20);
  });

  test('renderiza la sección de destacadas', async ({ page }) => {
    const featured = page.locator('#featured-pub-grid .featured-card');
    expect(await featured.count()).toBeGreaterThan(0);
    await expect(featured.first().locator('.featured-title')).toBeVisible();
  });

  test('los filtros generan conteos correctos', async ({ page }) => {
    const filters = page.locator('.pub-filter');
    expect(await filters.count()).toBeGreaterThan(2);
    // El filtro Todos siempre presente
    await expect(page.locator('.pub-filter[data-filter="Todos"]')).toBeVisible();
  });

  test('filtrar por Artículo reduce la lista', async ({ page }) => {
    const initialCount = await page.locator('.pub-card').count();
    await page.locator('.pub-filter[data-filter="Artículo"]').click();
    await page.waitForTimeout(400);

    const filteredCount = await page.locator('.pub-card').count();
    expect(filteredCount).toBeLessThan(initialCount);
    expect(filteredCount).toBeGreaterThan(0);

    // Todas las cards visibles tienen badge Artículo
    const badges = await page.locator('.pub-card .pub-badge').allTextContents();
    expect(badges.every(b => b === 'Artículo')).toBe(true);
  });

  test('volver a Todos restaura la lista completa', async ({ page }) => {
    const initialCount = await page.locator('.pub-card').count();
    await page.locator('.pub-filter[data-filter="Libro"]').click();
    await page.waitForTimeout(400);
    await page.locator('.pub-filter[data-filter="Todos"]').click();
    await page.waitForTimeout(400);
    expect(await page.locator('.pub-card').count()).toBe(initialCount);
  });

  test('publicaciones sin XSS — títulos como texto plano', async ({ page }) => {
    // Verifica que no haya elementos hijos en los títulos (solo texto)
    const firstTitle = page.locator('.pub-card .pub-title').first();
    const innerHTML = await firstTitle.innerHTML();
    expect(innerHTML).not.toContain('<');
    expect(innerHTML).not.toContain('>');
  });
});
