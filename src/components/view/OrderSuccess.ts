import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { IOrderResponse } from '../../types';
import { ensureElement } from '../../utils/utils';

export class OrderSuccess extends Component<Pick<IOrderResponse, 'total'>> {
  private readonly descriptionElement: HTMLElement;
  private readonly closeButton: HTMLButtonElement;

  constructor(container: HTMLElement, protected readonly events: IEvents) {
    super(container);
    this.descriptionElement = ensureElement('.order-success__description', container);
    this.closeButton = ensureElement<HTMLButtonElement>('.order-success__close', container);
    this.closeButton.addEventListener('click', () => this.events.emit('success:close'));
  }

  set total(value: IOrderResponse['total']) {
    this.descriptionElement.textContent = `Списано ${value} синапсов`;
  }
}
