import { Form } from './Form';
import type { IEvents } from '../base/Events';
import type { IBuyer } from '../../types';
import { ensureElement } from '../../utils/utils';

export class OrderForm extends Form<Pick<IBuyer, 'payment' | 'address'>> {
  private readonly addressInput: HTMLInputElement;
  private readonly cardButton: HTMLButtonElement;
  private readonly cashButton: HTMLButtonElement;

  constructor(container: HTMLFormElement, events: IEvents) {
    super(container, events);
    this.addressInput = ensureElement<HTMLInputElement>(
      'input[name="address"]',
      container,
    );
    this.cardButton = ensureElement<HTMLButtonElement>(
      'button[name="card"]',
      container,
    );
    this.cashButton = ensureElement<HTMLButtonElement>(
      'button[name="cash"]',
      container,
    );

    this.cardButton.addEventListener('click', () => {
      this.events.emit('order:change', { field: 'payment', value: 'card' });
    });
    this.cashButton.addEventListener('click', () => {
      this.events.emit('order:change', { field: 'payment', value: 'cash' });
    });
  }

  set payment(value: IBuyer['payment']) {
    this.cardButton.classList.toggle('button_alt-active', value === 'card');
    this.cashButton.classList.toggle('button_alt-active', value === 'cash');
  }

  set address(value: IBuyer['address']) {
    this.addressInput.value = value;
  }
}
