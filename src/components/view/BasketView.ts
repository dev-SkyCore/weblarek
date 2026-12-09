import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { BasketViewData } from '../../types';
import { ensureElement } from '../../utils/utils';

export class BasketView extends Component<BasketViewData> {
  private readonly listElement: HTMLUListElement;
  private readonly totalElement: HTMLElement;
  private readonly checkoutButton: HTMLButtonElement;

  constructor(container: HTMLElement, protected readonly events: IEvents) {
    super(container);
    this.listElement = ensureElement<HTMLUListElement>('.basket__list', container);
    this.totalElement = ensureElement('.basket__price', container);
    this.checkoutButton = ensureElement<HTMLButtonElement>('.basket__button', container);

    this.checkoutButton.addEventListener('click', () => this.events.emit('basket:checkout-click'));
  }

  set items(value: HTMLElement[]) {
    this.listElement.replaceChildren(...value);
  }

  set checkoutDisabled(value: boolean) {
    this.checkoutButton.disabled = value;
  }

  set total(value: number) {
    this.totalElement.textContent = `${value} синапсов`;
  }
}
