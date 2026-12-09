import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { FormState } from '../../types';
import { ensureElement } from '../../utils/utils';

export abstract class Form<T extends object> extends Component<T & FormState> {
  private readonly submitButton: HTMLButtonElement;
  private readonly errorsElement: HTMLElement;

  protected constructor(container: HTMLFormElement, protected readonly events: IEvents) {
    super(container);
    this.submitButton = ensureElement<HTMLButtonElement>(
      'button[type="submit"]',
      container,
    );
    this.errorsElement = ensureElement('.form__errors', container);

    container.addEventListener('input', (event) => {
      if (event.target instanceof HTMLInputElement) {
        this.events.emit(`${container.name}:change`, {
          field: event.target.name,
          value: event.target.value,
        });
      }
    });

    container.addEventListener('submit', (event) => {
      event.preventDefault();
      this.events.emit(`${container.name}:submit`);
    });
  }

  set valid(value: boolean) {
    this.submitButton.disabled = !value;
  }

  set errors(value: string) {
    this.errorsElement.textContent = value;
  }
}
