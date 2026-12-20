import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ShoppingListPage } from '../pages/shopping-list.page';
import { sampleItems } from '../fixtures/test-data';

test.describe('Acessibilidade', () => {
  test('estado vazio sem violações críticas/serious no axe', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    const results = await new AxeBuilder({ page })
      .disableRules(['color-contrast']) // contraste é acompanhado como achado de UX/acessibilidade no relatório
      .analyze();

    const impactful = results.violations.filter((v) => ['critical', 'serious'].includes(v.impact || ''));
    expect(impactful, JSON.stringify(impactful, null, 2)).toEqual([]);
  });

  test('estado com itens sem violações críticas/serious no axe', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ items: sampleItems });

    const results = await new AxeBuilder({ page })
      .disableRules(['color-contrast'])
      .analyze();

    const impactful = results.violations.filter((v) => ['critical', 'serious'].includes(v.impact || ''));
    expect(impactful, JSON.stringify(impactful, null, 2)).toEqual([]);
  });

  test('controles principais possuem nomes acessíveis', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await expect(app.nameInput).toHaveAttribute('aria-label', 'Nome do item');
    await expect(app.priceInput).toHaveAttribute('aria-label', 'Preço do item');
    await expect(app.addButton).toBeVisible();
  });

  test('botões de exclusão são focáveis via teclado', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ items: sampleItems });

    const deleteButtons = page.locator('#delete-item');
    await deleteButtons.first().focus();
    await expect(deleteButtons.first()).toBeFocused();

    // Observação: todos os botões usam o mesmo id "delete-item" (problema de HTML/a11y).
    const countWithSameId = await page.evaluate(() => document.querySelectorAll('#delete-item').length);
    expect(countWithSameId).toBe(3);
  });
});
