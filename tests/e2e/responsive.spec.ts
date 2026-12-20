import { test, expect } from '@playwright/test';
import { ShoppingListPage } from '../pages/shopping-list.page';

test.describe('Responsividade e layout básico', () => {
  test('renderiza corretamente em viewport mobile', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await expect(app.nameInput).toBeVisible();
    await expect(app.priceInput).toBeVisible();
    await expect(app.addButton).toBeVisible();

    await app.addItem('Item mobile', '12.34');
    await expect(app.cardByName('Item mobile')).toBeVisible();
    await app.expectTotal('R$\u00a012,34');
  });

  test('inputs e botão permanecem utilizáveis com itens longos', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    const longName = 'Produto com nome bem grande para validar comportamento de layout';
    await app.addItem(longName, '99.99');

    await expect(app.cardByName(longName)).toBeVisible();
    await expect(app.cardByName(longName).locator('#delete-item')).toBeVisible();
  });
});
