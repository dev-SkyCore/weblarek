import { Card } from './Card';
import type { IEvents } from '../base/Events';
import type { BasketCardData, IProduct, ProductEvent } from '../../types';
import { ensureElement } from '../../utils/utils';

export class BasketCard extends Card<BasketCardData> {
  private readonly indexElement: HTMLElement;
  private readonly removeButton: HTMLButtonElement;

  constructor(container: HTMLElement, protected readonly events: IEvents, productId: IProduct['id']) {
    super(container);
    this.indexElement = ensureElement('.basket__item-index', container);
    this.removeButton = ensureElement<HTMLButtonElement>(
      '.basket__item-delete',
      container,
    );
    this.removeButton.addEventListener('click', () => {
      this.events.emit<ProductEvent>('basket-card:remove-click', { id: productId });
    });
  }

  set removeDisabled(value: boolean) {
    this.removeButton.disabled = value;
  }

  set index(value: number) {
    this.indexElement.textContent = String(value);
  }
}
