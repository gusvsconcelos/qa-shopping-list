import { expect, type Locator, type Page } from '@playwright/test';
import { APP, type StoredItem } from '../fixtures/test-data';

type SeedOptions = {
  items?: StoredItem[];
  seedOnce?: boolean;
};

export class ShoppingListPage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly priceInput: Locator;
  readonly addButton: Locator;
  readonly cardContainer: Locator;
  readonly cards: Locator;
  readonly total: Locator;
  readonly placeholder: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.locator('#item');
    this.priceInput = page.locator('#price');
    this.addButton = page.locator('#add');
    this.cardContainer = page.locator('#card-container');
    this.cards = page.locator('.card');
    this.total = page.locator('#total');
    this.placeholder = page.locator('#placeholder');
  }

  /**
   * Navega para a aplicação e define o estado inicial do localStorage.
   *
   * Por padrão usa addInitScript para garantir que o estado seja aplicado
   * antes do script.js da aplicação. Quando seedOnce=true, o seed é aplicado
   * apenas na primeira navegação; isso é útil para testes que fazem reload
   * e precisam verificar persistência real.
   */
  async goto({ items, seedOnce = false }: SeedOptions = {}) {
    if (seedOnce) {
      await this.page.addInitScript((seed) => {
        const flag = '__qa_skip_seed';
        if (sessionStorage.getItem(flag)) {
          sessionStorage.removeItem(flag);
          return;
        }
        localStorage.clear();
        if (seed) localStorage.setItem('items', JSON.stringify(seed));
        sessionStorage.setItem(flag, '1');
      }, items ?? null);
    } else if (items) {
      await this.page.addInitScript((seed) => {
        localStorage.setItem('items', JSON.stringify(seed));
      }, items);
    } else {
      await this.page.addInitScript(() => {
        localStorage.clear();
      });
    }
    await this.page.goto('/');
  }

  async addItem(name: string, price: string) {
    await this.nameInput.fill(name);
    await this.priceInput.fill(price);
    await this.addButton.click();
  }

  cardByName(name: string) {
    return this.cards.filter({ has: this.page.locator('.itemName', { hasText: name }) });
  }

  async deleteItem(name: string) {
    await this.cardByName(name).locator('#delete-item').click();
  }

  async expectEmptyState() {
    await expect(this.placeholder).toBeVisible();
    await expect(this.placeholder).toHaveText(APP.emptyState);
    await expect(this.cards).toHaveCount(0);
  }

  async expectTotal(value: string) {
    await expect(this.total).toHaveText(`Total: ${value}`);
  }

  async getStoredItems(): Promise<StoredItem[]> {
    return this.page.evaluate(() => JSON.parse(localStorage.getItem('items') || '[]'));
  }

  async getCardNames(): Promise<string[]> {
    return this.page.locator('.itemName').allTextContents();
  }

  /**
   * Simula eventos HTML5 de drag-and-drop no navegador.
   * dragTo() do Playwright nem sempre dispara dragstart/dragover/dragend de forma
   * confiável em implementações customizadas como a deste app.
   */
  async dragCard(name: string, targetName: string) {
    await this.cardByName(name).evaluate((source, targetName) => {
      const target = Array.from(document.querySelectorAll('.card')).find(
        (card) => card.querySelector('.itemName')?.textContent === targetName,
      );
      if (!target) throw new Error(`Card destino não encontrado: ${targetName}`);

      const dt = new DataTransfer();
      source.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt }));

      const sourceRect = source.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const isMovingUp = sourceRect.top > targetRect.top;

      target.dispatchEvent(new DragEvent('dragover', { bubbles: true, dataTransfer: dt }));
      if (!isMovingUp) {
        // O app usa a posição relativa no dragover para decidir a inserção.
        // Este segundo disparo mantém o comportamento determinístico.
        target.dispatchEvent(new DragEvent('dragover', { bubbles: true, dataTransfer: dt }));
      }
      source.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt }));
    }, targetName);
  }
}
