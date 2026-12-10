import type { ModalScreen } from '../../types';
import type { IEvents } from '../base/Events';

export class ShopState {
  private activeModal: ModalScreen | null = null;
  private orderTotal: number | null = null;
  private submitting = false;

  constructor(private readonly events: IEvents) {}

  getActiveModal(): ModalScreen | null {
    return this.activeModal;
  }

  setActiveModal(screen: ModalScreen | null): void {
    if (this.activeModal === screen) {
      return;
    }

    this.activeModal = screen;
    this.events.emit('shop:modal-changed');
  }

  getOrderTotal(): number | null {
    return this.orderTotal;
  }

  completeOrder(total: number): void {
    if (this.activeModal === 'success' && this.orderTotal === total) {
      return;
    }

    this.orderTotal = total;
    this.activeModal = 'success';
    this.events.emit('shop:modal-changed');
  }

  isSubmitting(): boolean {
    return this.submitting;
  }

  setSubmitting(value: boolean): void {
    if (this.submitting === value) {
      return;
    }

    this.submitting = value;
    this.events.emit('checkout:submission-changed');
  }
}
