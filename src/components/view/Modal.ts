import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';
import type { ModalData } from '../../types';

export class Modal extends Component<ModalData> {
  private readonly contentElement: HTMLElement;
  private readonly closeButton: HTMLButtonElement;

  constructor(container: HTMLElement, protected readonly events: IEvents) {
    super(container);
    this.contentElement = ensureElement('.modal__content', container);
    this.closeButton = ensureElement<HTMLButtonElement>('.modal__close', container);

    this.closeButton.addEventListener('click', () => this.events.emit('modal:close'));
    let pressedOnBackdrop = false;

    container.addEventListener('pointerdown', (event) => {
      pressedOnBackdrop = event.button === 0 && event.target === container;
    });

    container.addEventListener('pointercancel', () => {
      pressedOnBackdrop = false;
    });

    container.addEventListener('click', (event) => {
      const startedOnBackdrop = pressedOnBackdrop;
      pressedOnBackdrop = false;

      if (
        startedOnBackdrop &&
        event.target === container &&
        container.ownerDocument.elementFromPoint(event.clientX, event.clientY) === container
      ) {
        this.events.emit('modal:close');
      }
    });

  }

  set content(value: HTMLElement) {
    this.contentElement.replaceChildren(value);
  }

  open(content: HTMLElement): void {
    this.render({ content });
    this.container.classList.add('modal_active');
  }

  close(): void {
    this.container.classList.remove('modal_active');
    this.contentElement.replaceChildren();
  }
}
