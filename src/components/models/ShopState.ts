import type { ModalScreen } from '../../types';
import type { IEvents } from '../base/Events';

type CheckoutForm = 'order' | 'contacts';

export class ShopState {
  private activeModal: ModalScreen | null = null;
  private orderTotal: number | null = null;
  private submitting = false;
  private readonly editedForms = new Set<CheckoutForm>();

  constructor(private readonly events: IEvents) {}

  getActiveModal(): ModalScreen | null {
    return this.activeModal;
  }

  setActiveModal(screen: ModalScreen | null): void {
    if (this.activeModal === screen) {
      return;
    }

    this.activeModal = screen;
    this.events.emit('shop:active-modal-changed');
  }

  getOrderTotal(): number | null {
    return this.orderTotal;
  }

  setOrderTotal(total: number): void {
    this.orderTotal = total;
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

  isFormEdited(form: CheckoutForm): boolean {
    return this.editedForms.has(form);
  }

  markFormEdited(form: CheckoutForm): void {
    if (this.isFormEdited(form)) {
      return;
    }
    this.editedForms.add(form);
    this.events.emit('checkout:forms-changed');
  }

  resetEditedForms(): void {
    this.editedForms.clear();
    this.events.emit('checkout:forms-changed');
  }
}
