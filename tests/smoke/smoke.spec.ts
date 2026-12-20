import { test, expect } from '@playwright/test';
import { ShoppingListPage } from '../pages/shopping-list.page';
import { APP } from '../fixtures/test-data';

test.describe('Smoke - Shopping List', () => {
  test('carrega a aplicação com elementos principais', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await expect(page).toHaveTitle(APP.title);
    await expect(app.nameInput).toBeVisible();
    await expect(app.priceInput).toBeVisible();
    await expect(app.addButton).toBeVisible();
    await expect(app.addButton).toHaveText(APP.addButton);
    await app.expectEmptyState();
    await app.expectTotal('R$\u00a00,00');
  });

  test('permite adicionar um item e atualizar o total', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await app.addItem('Arroz', '25.90');

    await expect(app.cards).toHaveCount(1);
    await expect(app.cardByName('Arroz')).toContainText('R$\u00a025,90');
    await app.expectTotal('R$\u00a025,90');
  });
});
