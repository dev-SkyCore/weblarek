import { Component } from '../base/Component';
import { categoryMap } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';
import type {
  BasketCardData,
  CardData,
  CatalogCardData,
  IProduct,
  PreviewCardData,
} from '../../types';

function renderCategory(element: HTMLElement, value: IProduct['category']): void {
  element.textContent = value;
  element.classList.remove(...Object.values(categoryMap));

  const modifier = Object.entries(categoryMap)
    .find(([category]) => category === value)?.[1];

  if (modifier) {
    element.classList.add(modifier);
  }
}

abstract class Card<T extends CardData> extends Component<T> {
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

export class PreviewCard extends Card<PreviewCardData> {
  private readonly imageElement: HTMLImageElement;
  private readonly categoryElement: HTMLElement;
  private readonly descriptionElement: HTMLElement;
  private readonly actionButton: HTMLButtonElement;

  constructor(container: HTMLElement, onAction: () => void) {
    super(container);
    this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
    this.categoryElement = ensureElement('.card__category', container);
    this.descriptionElement = ensureElement('.card__text', container);
    this.actionButton = ensureElement<HTMLButtonElement>('.card__button', container);
    this.actionButton.addEventListener('click', onAction);
  }

  set image(value: IProduct['image']) {
    this.setImage(this.imageElement, value);
  }

  set category(value: IProduct['category']) {
    renderCategory(this.categoryElement, value);
  }

  set description(value: IProduct['description']) {
    this.descriptionElement.textContent = value;
  }

  set buttonState(value: PreviewCardData['buttonState']) {
    this.actionButton.textContent = value.label;
    this.actionButton.disabled = value.disabled;
  }
}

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

  set index(value: number) {
    this.indexElement.textContent = String(value);
  }
}
