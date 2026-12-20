import { test, expect } from '@playwright/test';
import { ShoppingListPage } from '../pages/shopping-list.page';
import { sampleItems } from '../fixtures/test-data';

test.describe('Exclusão e total', () => {
  test('remove um item e recalcula o total', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ items: sampleItems });

    await expect(app.cards).toHaveCount(3);
    await app.expectTotal('R$\u00a039,40');

    await app.deleteItem('Feijão');

    await expect(app.cards).toHaveCount(2);
    await expect(app.cardByName('Feijão')).toHaveCount(0);
    await app.expectTotal('R$\u00a031,90');

    const items = await app.getStoredItems();
    expect(items.map((i) => i.name)).toEqual(['Arroz', 'Leite']);
  });

  test('ao remover o último item exibe estado vazio e total zerado', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ items: [sampleItems[0]] });

    await app.deleteItem('Arroz');

    await app.expectEmptyState();
    await app.expectTotal('R$\u00a00,00');
    expect(await app.getStoredItems()).toEqual([]);
  });

  test('exclui itens em sequência mantendo consistência', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ items: sampleItems });

    await app.deleteItem('Arroz');
    await app.deleteItem('Leite');
    await app.deleteItem('Feijão');

    await app.expectEmptyState();
    await app.expectTotal('R$\u00a00,00');
  });
});
