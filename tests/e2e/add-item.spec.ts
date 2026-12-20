import { test, expect } from '@playwright/test';
import { ShoppingListPage } from '../pages/shopping-list.page';

test.describe('Adicionar item', () => {
  test('adiciona item com nome e preço formatado em BRL', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await app.addItem('Café', '18.5');

    await expect(app.cards).toHaveCount(1);
    await expect(app.cardByName('Café').locator('.itemName')).toHaveText('Café');
    await expect(app.cardByName('Café').locator('.itemPrice')).toHaveText('R$\u00a018,50');
    await expect(app.placeholder).toHaveCount(0);
  });

  test('adiciona múltiplos itens e soma o total corretamente', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await app.addItem('Arroz', '10');
    await app.addItem('Feijão', '5.5');
    await app.addItem('Leite', '4.25');

    await expect(app.cards).toHaveCount(3);
    await expect(app.cardByName('Arroz')).toBeVisible();
    await expect(app.cardByName('Feijão')).toBeVisible();
    await expect(app.cardByName('Leite')).toBeVisible();
    await app.expectTotal('R$\u00a019,75');
  });

  test('mantém os inputs preenchidos após adicionar (comportamento atual)', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await app.addItem('Banana', '3');

    // Comportamento atual: o app não limpa os campos após adicionar.
    await expect(app.nameInput).toHaveValue('Banana');
    await expect(app.priceInput).toHaveValue('3');
  });
});

test.describe('Validação e defeitos conhecidos (caracterização)', () => {
  test('permite adicionar item sem nome (defeito conhecido)', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await app.priceInput.fill('10');
    await app.addButton.click();

    // Comportamento atual (indesejado): item é criado com nome vazio.
    const items = await app.getStoredItems();
    expect(items).toHaveLength(1);
    expect(items[0].name).toBe('');
    await expect(app.cards).toHaveCount(1);
  });

  test('permite adicionar item sem preço e exibe R$ 0,00 (defeito de validação)', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await app.nameInput.fill('Produto sem preço');
    await app.addButton.click();

    // Comportamento atual (indesejado): valor vazio é convertido em zero.
    // Não existe validação de campo obrigatório.
    const items = await app.getStoredItems();
    expect(items).toHaveLength(1);
    expect(items[0].price).toBe('R$\u00a00,00');
    expect(items[0].numericPrice).toBe(0);
    await app.expectTotal('R$\u00a00,00');
  });

  test('permite preço negativo (defeito conhecido)', async ({ page }) => {
    const app = new ShoppingListPage(page);
    await app.goto();

    await app.addItem('Desconto indevido', '-5');

    const items = await app.getStoredItems();
    expect(items).toHaveLength(1);
    expect(items[0].numericPrice).toBe(-500);
    await app.expectTotal('-R$\u00a05,00');
  });
});
