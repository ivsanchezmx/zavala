import { test, expect } from '@playwright/test';

test.describe('Formulario de contacto', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#contact');
    await page.locator('#contact-form').scrollIntoViewIfNeeded();
  });

  test('botón submit comienza deshabilitado', async ({ page }) => {
    await expect(page.locator('#submit-btn')).toBeDisabled();
  });

  test('rellenar campos válidos habilita submit', async ({ page }) => {
    await page.fill('#name', 'Edgar');
    await page.fill('#email', 'edgar@uatx.mx');
    await page.fill('#message', 'Hola, quisiera colaborar.');
    await expect(page.locator('#submit-btn')).toBeEnabled();
  });

  test('email inválido marca como invalid y mantiene submit deshabilitado', async ({ page }) => {
    await page.fill('#name', 'Edgar');
    await page.fill('#email', 'no-es-email');
    await page.fill('#message', 'Mensaje');

    await expect(page.locator('#email')).toHaveClass(/invalid/);
    await expect(page.locator('#submit-btn')).toBeDisabled();
  });

  test('submit muestra mensaje de éxito', async ({ page }) => {
    await page.fill('#name', 'Edgar Hernández');
    await page.fill('#email', 'edgar@uatx.mx');
    await page.fill('#subject', 'Colaboración');
    await page.fill('#message', 'Me interesa participar en su próxima investigación.');
    await page.click('#submit-btn');

    await expect(page.locator('#form-success')).toBeVisible();
    await expect(page.locator('#contact-form')).toBeHidden();
  });

  test('mensaje vacío no permite enviar', async ({ page }) => {
    await page.fill('#name', 'Edgar');
    await page.fill('#email', 'edgar@uatx.mx');
    await page.fill('#message', '');
    await expect(page.locator('#submit-btn')).toBeDisabled();
  });

  test('inputs tienen autocomplete configurado', async ({ page }) => {
    await expect(page.locator('#name')).toHaveAttribute('autocomplete', 'name');
    await expect(page.locator('#email')).toHaveAttribute('autocomplete', 'email');
  });
});
