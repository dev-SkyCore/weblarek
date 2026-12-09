import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';
import type { HeaderData } from '../../types';

export class Header extends Component<HeaderData> {
  private readonly counterElement: HTMLElement;
  private readonly basketButton: HTMLButtonElement;
  private readonly logoLink: HTMLAnchorElement;

  constructor(container: HTMLElement, protected readonly events: IEvents) {
    super(container);
    this.counterElement = ensureElement('.header__basket-counter', container);
    this.basketButton = ensureElement<HTMLButtonElement>('.header__basket', container);
    this.logoLink = ensureElement<HTMLAnchorElement>('.header__logo', container);

    this.basketButton.addEventListener('click', () => this.events.emit('basket:open'));
    this.logoLink.addEventListener('click', () => this.events.emit('header:home'));
  }

  set counter(value: number) {
    this.counterElement.textContent = String(value);
  }
}
