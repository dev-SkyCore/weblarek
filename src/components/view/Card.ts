import { Component } from '../base/Component';
import type { CardData, IProduct } from '../../types';
import { categoryMap } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';

export abstract class Card<T extends CardData> extends Component<T> {
  private readonly titleElement: HTMLElement;
  private readonly priceElement: HTMLElement;

  protected constructor(container: HTMLElement) {
    super(container);
    this.titleElement = ensureElement('.card__title', container);
    this.priceElement = ensureElement('.card__price', container);
  }

  set title(value: IProduct['title']) {
    this.titleElement.textContent = value;
  }

  set price(value: IProduct['price']) {
    this.priceElement.textContent = value === null
      ? 'Бесценно'
      : `${value} синапсов`;
  }
}

export function renderCategory(element: HTMLElement, value: IProduct['category']): void {
  element.textContent = value;
  element.classList.remove(...Object.values(categoryMap));

  const modifier = Object.entries(categoryMap)
    .find(([category]) => category === value)?.[1];

  if (modifier) {
    element.classList.add(modifier);
  }
}
