import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { FormState, IBuyer } from '../../types';
import { ensureElement } from '../../utils/utils';

abstract class Form<T extends object> extends Component<T & FormState> {
  private readonly submitButton: HTMLButtonElement;
  private readonly errorsElement: HTMLElement;

  protected constructor(container: HTMLFormElement, events: IEvents) {
    super(container);
    this.submitButton = ensureElement<HTMLButtonElement>(
      'button[type="submit"]',
      container,
    );
    this.errorsElement = ensureElement('.form__errors', container);

    container.addEventListener('input', (event) => {
      if (event.target instanceof HTMLInputElement) {
        events.emit(`${container.name}:change`, {
          field: event.target.name,
          value: event.target.value,
        });
      }
    });

    container.addEventListener('submit', (event) => {
      event.preventDefault();
      events.emit(`${container.name}:submit`);
    });
  }

  set valid(value: boolean) {
    this.submitButton.disabled = !value;
  }

  set errors(value: string) {
    this.errorsElement.textContent = value;
  }
}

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
      events.emit('order:change', { field: 'payment', value: 'card' });
    });
    this.cashButton.addEventListener('click', () => {
      events.emit('order:change', { field: 'payment', value: 'cash' });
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

export class ContactsForm extends Form<Pick<IBuyer, 'email' | 'phone'>> {
  private readonly emailInput: HTMLInputElement;
  private readonly phoneInput: HTMLInputElement;

  constructor(container: HTMLFormElement, events: IEvents) {
    super(container, events);
    this.emailInput = ensureElement<HTMLInputElement>(
      'input[name="email"]',
      container,
    );
    this.phoneInput = ensureElement<HTMLInputElement>(
      'input[name="phone"]',
      container,
    );
    this.phoneInput.addEventListener('blur', () => {
      events.emit('contacts:phone-blur', {
        value: this.phoneInput.value,
      });
    });
  }

  set email(value: IBuyer['email']) {
    this.emailInput.value = value;
  }

  set phone(value: IBuyer['phone']) {
    this.phoneInput.value = value;
  }
}
