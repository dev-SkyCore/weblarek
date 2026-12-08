import type { BuyerErrors, IBuyer, TPayment } from '../../types';
import type { IEvents } from '../base/Events';

export class Buyer {
  private payment: TPayment | null = null;
  private address = '';
  private phone = '';
  private email = '';

  constructor(private readonly events: IEvents) {}

  setData(data: Partial<IBuyer>): void {
    const previous = this.getData();

    if (data.payment !== undefined) {
      this.payment = data.payment;
    }
    this.address = data.address ?? this.address;
    this.phone = data.phone ?? this.phone;
    this.email = data.email ?? this.email;

    if (
      previous.payment !== this.payment ||
      previous.address !== this.address ||
      previous.phone !== this.phone ||
      previous.email !== this.email
    ) {
      this.events.emit('buyer:changed');
    }
  }

  getData(): IBuyer {
    return {
      payment: this.payment,
      address: this.address,
      phone: this.phone,
      email: this.email,
    };
  }

  clear(): void {
    this.setData({ payment: null, address: '', phone: '', email: '' });
  }

  validate(): BuyerErrors {
    const errors: BuyerErrors = {};

    if (this.payment === null) {
      errors.payment = 'Выберите способ оплаты';
    }
    if (this.address.trim() === '') {
      errors.address = 'Необходимо указать адрес';
    }
    if (this.phone.trim() === '') {
      errors.phone = 'Необходимо указать телефон';
    }
    if (this.email.trim() === '') {
      errors.email = 'Необходимо указать электронную почту';
    }

    return errors;
  }
}
