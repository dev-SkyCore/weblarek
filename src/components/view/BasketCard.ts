import { Card } from './Card';
import type { BasketCardData } from '../../types';
import { ensureElement } from '../../utils/utils';

export class BasketCard extends Card<BasketCardData> {
  private readonly indexElement: HTMLElement;
  private readonly removeButton: HTMLButtonElement;

  constructor(container: HTMLElement, onRemove: () => void) {
    super(container);
    this.indexElement = ensureElement('.basket__item-index', container);
    this.removeButton = ensureElement<HTMLButtonElement>(
      '.basket__item-delete',
      container,
    );
    this.removeButton.addEventListener('click', onRemove);
  }

  set removeDisabled(value: boolean) {
    this.removeButton.disabled = value;
  }

  set index(value: number) {
    this.indexElement.textContent = String(value);
  }
}
