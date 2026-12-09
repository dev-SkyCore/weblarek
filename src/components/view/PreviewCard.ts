import { Card, renderCategory } from './Card';
import type { IEvents } from '../base/Events';
import type { IProduct, PreviewCardData } from '../../types';
import { ensureElement } from '../../utils/utils';

export class PreviewCard extends Card<PreviewCardData> {
  private readonly imageElement: HTMLImageElement;
  private readonly categoryElement: HTMLElement;
  private readonly descriptionElement: HTMLElement;
  private readonly actionButton: HTMLButtonElement;

  constructor(container: HTMLElement, protected readonly events: IEvents) {
    super(container);
    this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
    this.categoryElement = ensureElement('.card__category', container);
    this.descriptionElement = ensureElement('.card__text', container);
    this.actionButton = ensureElement<HTMLButtonElement>('.card__button', container);
    this.actionButton.addEventListener('click', () => this.events.emit('preview:action-click'));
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
