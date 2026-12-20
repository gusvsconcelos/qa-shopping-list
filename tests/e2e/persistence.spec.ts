import { test, expect } from '@playwright/test';
import { ShoppingListPage } from '../pages/shopping-list.page';
import { sampleItems } from '../fixtures/test-data';

test.describe('Persistência (localStorage)', () => {
  test('carrega itens salvos no localStorage ao abrir a página', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ items: sampleItems });

    await expect(app.cards).toHaveCount(3);
    await expect(app.cardByName('Arroz')).toBeVisible();
    await expect(app.cardByName('Feijão')).toBeVisible();
    await expect(app.cardByName('Leite')).toBeVisible();
    await app.expectTotal('R$\u00a039,40');
  });

  test('persiste itens adicionados após reload', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ seedOnce: true });

    await app.addItem('Macarrão', '8.99');
    await app.addItem('Molho', '3.5');
    await app.expectTotal('R$\u00a012,49');

    await page.reload();

    await expect(app.cards).toHaveCount(2);
    await expect(app.cardByName('Macarrão')).toBeVisible();
    await expect(app.cardByName('Molho')).toBeVisible();
    await app.expectTotal('R$\u00a012,49');
  });

  test('persiste exclusão após reload', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ items: sampleItems, seedOnce: true });

    await app.deleteItem('Leite');
    await page.reload();

    await expect(app.cards).toHaveCount(2);
    await expect(app.cardByName('Leite')).toHaveCount(0);
    await app.expectTotal('R$\u00a033,40');
  });

  test('mantém estado vazio após reload quando não há itens', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await app.expectEmptyState();
    await page.reload();
    await app.expectEmptyState();
    await app.expectTotal('R$\u00a00,00');
  });
});
