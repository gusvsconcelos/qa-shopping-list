export const APP = {
  title: 'Lista de Compras',
  placeholders: {
    name: 'Nome do item',
    price: 'R$ 299,99',
  },
  emptyState: 'Nenhum item cadastrado',
  addButton: '+',
  deleteButton: 'Excluir',
};

export type StoredItem = {
  name: string;
  price: string;
  numericPrice: number;
  id: string;
};

export const sampleItems: StoredItem[] = [
  { name: 'Arroz', price: 'R$\u00a025,90', numericPrice: 2590, id: 'item-arroz' },
  { name: 'Feijão', price: 'R$\u00a07,50', numericPrice: 750, id: 'item-feijao' },
  { name: 'Leite', price: 'R$\u00a06,00', numericPrice: 600, id: 'item-leite' },
];

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}
