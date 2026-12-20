import { test, expect } from '@playwright/test';
import { ShoppingListPage } from '../pages/shopping-list.page';
import { sampleItems } from '../fixtures/test-data';

test.describe('Reordenação por drag-and-drop', () => {
  test('reordena itens visualmente e persiste a nova ordem', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ items: sampleItems, seedOnce: true });

    await expect(await app.getCardNames()).toEqual(['Arroz', 'Feijão', 'Leite']);

    // Arrasta "Leite" para a posição de "Arroz"
    await app.dragCard('Leite', 'Arroz');

    const reordered = ['Leite', 'Arroz', 'Feijão'];
    await expect(await app.getCardNames()).toEqual(reordered);

    const stored = await app.getStoredItems();
    expect(stored.map((i) => i.name)).toEqual(reordered);

    await page.reload();
    await expect(await app.getCardNames()).toEqual(reordered);
  });

  test('mantém o total após reordenação', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto({ items: sampleItems });

    await app.dragCard('Feijão', 'Arroz');

    await app.expectTotal('R$\u00a039,40');
  });
});
