import { Form } from './Form';
import type { IEvents } from '../base/Events';
import type { IBuyer } from '../../types';
import { ensureElement } from '../../utils/utils';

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
      this.events.emit('contacts:phone-blur', {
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
