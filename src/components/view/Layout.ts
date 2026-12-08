import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { BasketViewData, IOrderResponse } from '../../types';
import { createElement, ensureElement } from '../../utils/utils';

export class Header extends Component<{ counter: number }> {
  private readonly counterElement: HTMLElement;
  private readonly basketButton: HTMLButtonElement;
  private readonly logoLink: HTMLAnchorElement;

  constructor(container: HTMLElement, events: IEvents) {
    super(container);
    this.counterElement = ensureElement('.header__basket-counter', container);
    this.basketButton = ensureElement<HTMLButtonElement>('.header__basket', container);
    this.logoLink = ensureElement<HTMLAnchorElement>('.header__logo', container);

    this.basketButton.addEventListener('click', () => events.emit('basket:open'));
    this.logoLink.addEventListener('click', () => events.emit('header:home'));
  }

  set counter(value: number) {
    this.counterElement.textContent = String(value);
  }
}

export class Gallery extends Component<{ items: HTMLElement[] }> {
  constructor(container: HTMLElement) {
    super(container);
  }

  set items(value: HTMLElement[]) {
    this.container.replaceChildren(...value);
  }
}

export class Modal extends Component<{ content: HTMLElement }> {
  private readonly contentElement: HTMLElement;
  private readonly closeButton: HTMLButtonElement;

  constructor(container: HTMLElement, events: IEvents) {
    super(container);
    this.contentElement = ensureElement('.modal__content', container);
    this.closeButton = ensureElement<HTMLButtonElement>('.modal__close', container);

    this.closeButton.addEventListener('click', () => events.emit('modal:close'));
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
        events.emit('modal:close');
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

export class BasketView extends Component<BasketViewData> {
  private readonly listElement: HTMLUListElement;
  private readonly totalElement: HTMLElement;
  private readonly checkoutButton: HTMLButtonElement;
  private readonly emptyItem: HTMLLIElement;

  constructor(container: HTMLElement, events: IEvents) {
    super(container);
    this.listElement = ensureElement<HTMLUListElement>('.basket__list', container);
    this.totalElement = ensureElement('.basket__price', container);
    this.checkoutButton = ensureElement<HTMLButtonElement>('.basket__button', container);
    this.emptyItem = createElement<HTMLLIElement>('li', {
      textContent: 'Корзина пуста',
    });

    this.checkoutButton.addEventListener('click', () => events.emit('checkout:start'));
  }

  set items(value: HTMLElement[]) {
    const isEmpty = value.length === 0;
    this.listElement.replaceChildren(...(isEmpty ? [this.emptyItem] : value));
    this.checkoutButton.disabled = isEmpty;
  }

  set total(value: number) {
    this.totalElement.textContent = `${value} синапсов`;
  }
}

export class OrderSuccess extends Component<Pick<IOrderResponse, 'total'>> {
  private readonly descriptionElement: HTMLElement;
  private readonly closeButton: HTMLButtonElement;

  constructor(container: HTMLElement, events: IEvents) {
    super(container);
    this.descriptionElement = ensureElement('.order-success__description', container);
    this.closeButton = ensureElement<HTMLButtonElement>('.order-success__close', container);
    this.closeButton.addEventListener('click', () => events.emit('success:close'));
  }

  set total(value: IOrderResponse['total']) {
    this.descriptionElement.textContent = `Списано ${value} синапсов`;
  }
}
