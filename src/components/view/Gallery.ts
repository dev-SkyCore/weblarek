import { Component } from '../base/Component';
import type { GalleryData } from '../../types';

export class Gallery extends Component<GalleryData> {
  constructor(container: HTMLElement) {
    super(container);
  }

  set items(value: HTMLElement[]) {
    this.container.replaceChildren(...value);
  }
}
