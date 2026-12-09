import { Card, renderCategory } from './Card';
import type { CatalogCardData, IProduct } from '../../types';
import { ensureElement } from '../../utils/utils';

export class CatalogCard extends Card<CatalogCardData> {
  private readonly imageElement: HTMLImageElement;
  private readonly categoryElement: HTMLElement;

  constructor(container: HTMLElement, onSelect: () => void) {
    super(container);
    this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
    this.categoryElement = ensureElement('.card__category', container);
    container.addEventListener('click', onSelect);
  }

  set image(value: IProduct['image']) {
    this.setImage(this.imageElement, value);
  }

  set category(value: IProduct['category']) {
    renderCategory(this.categoryElement, value);
  }
}
