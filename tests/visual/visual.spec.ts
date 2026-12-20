import { test, expect } from '@playwright/test';
import { ShoppingListPage } from '../pages/shopping-list.page';
import { sampleItems } from '../fixtures/test-data';

function skipVisualForNonDesktopChromium() {
  // Mantemos baselines apenas para o projeto desktop chromium.
  // mobile-chrome também usa Chromium, mas tem viewport diferente.
  test.skip(test.info().project.name !== 'chromium', 'Snapshots visuais estáveis apenas no projeto desktop chromium.');
}

test.describe('Regressão visual', () => {
  test('estado vazio', async ({ page }) => {
    skipVisualForNonDesktopChromium();
    const app = new ShoppingListPage(page);
    await app.goto();
    await expect(page.locator('main')).toHaveScreenshot('estado-vazio.png');
  });

  test('lista com itens', async ({ page }) => {
    skipVisualForNonDesktopChromium();
    const app = new ShoppingListPage(page);
    await app.goto({ items: sampleItems });
    await expect(page.locator('main')).toHaveScreenshot('lista-com-itens.png');
  });
});
