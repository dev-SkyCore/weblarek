import './scss/styles.scss';

import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { Basket } from './components/models/Basket';
import { Buyer } from './components/models/Buyer';
import { Catalog } from './components/models/Catalog';
import { ShopState } from './components/models/ShopState';
import { BasketCard } from './components/view/BasketCard';
import { BasketView } from './components/view/BasketView';
import { CatalogCard } from './components/view/CatalogCard';
import { ContactsForm } from './components/view/ContactsForm';
import { Gallery } from './components/view/Gallery';
import { Header } from './components/view/Header';
import { Modal } from './components/view/Modal';
import { OrderForm } from './components/view/OrderForm';
import { OrderSuccess } from './components/view/OrderSuccess';
import { PreviewCard } from './components/view/PreviewCard';
import { WebLarekApi } from './components/WebLarekApi';
import type {
  ContactsChange,
  IOrderRequest,
  IProduct,
  ModalScreen,
  OrderChange,
  ProductEvent,
} from './types';
import { API_URL, CDN_URL } from './utils/constants';
import { cloneTemplate, ensureElement } from './utils/utils';

const events = new EventEmitter();
const catalog = new Catalog(events);
const basket = new Basket(events);
const buyer = new Buyer(events);
const state = new ShopState(events);
const api = new Api(API_URL);
const shopApi = new WebLarekApi(api);

const header = new Header(ensureElement('.header'), events);
const gallery = new Gallery(ensureElement('main.gallery'));
const modal = new Modal(ensureElement('#modal-container'), events);
const previewCard = new PreviewCard(cloneTemplate('#card-preview'), events);
const basketView = new BasketView(cloneTemplate('#basket'), events);
const basketCards: BasketCard[] = [];
const orderForm = new OrderForm(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsForm(cloneTemplate<HTMLFormElement>('#contacts'), events);
const success = new OrderSuccess(cloneTemplate('#success'), events);

function openModal(screen: ModalScreen, content: HTMLElement): void {
  state.setActiveModal(screen);
  modal.open(content);
}

function closeModal(): void {
  state.setActiveModal(null);
  modal.close();
}

function getCardData(product: IProduct) {
  return {
    title: product.title,
    price: product.price,
    category: product.category,
    image: `${CDN_URL}${product.image}`,
  };
}

function renderSelectedProduct(): HTMLElement | null {
  const product = catalog.getSelectedProduct();
  if (!product) {
    return null;
  }

  const unavailable = product.price === null;
  const inBasket = basket.hasItem(product.id);
  const label = inBasket ? 'Удалить из корзины' : 'Купить';

  return previewCard.render({
    ...getCardData(product),
    description: product.description,
    buttonState: {
      label: unavailable ? 'Недоступно' : label,
      disabled: unavailable || state.isSubmitting(),
    },
  });
}

function openSelectedProduct(): void {
  const content = renderSelectedProduct();
  if (content) {
    openModal('preview', content);
  }
}

function updateBasketButtons(): void {
  const submitting = state.isSubmitting();
  basketView.checkoutDisabled = submitting || basket.getCount() === 0;

  for (const card of basketCards) {
    card.removeDisabled = submitting;
  }
}

function renderBasket(): HTMLElement {
  basketCards.length = 0;

  const items = basket.getItems().map((product, index) => {
    const card = new BasketCard(cloneTemplate('#card-basket'), events, product.id);
    basketCards.push(card);

    return card.render({
      title: product.title,
      price: product.price,
      index: index + 1,
    });
  });

  const content = basketView.render({ items, total: basket.getTotal() });
  updateBasketButtons();
  return content;
}

const basketContent = renderBasket();

function renderOrderForm(): HTMLElement {
  const { payment, address } = buyer.getData();
  const errors = buyer.validate();

  return orderForm.render({
    payment,
    address,
    valid: !state.isSubmitting() && !errors.payment && !errors.address,
    errors: state.isFormEdited('order') ? (errors.payment ?? errors.address ?? '') : '',
  });
}

function canSubmitContacts(errors = buyer.validate()): boolean {
  return !state.isSubmitting() && basket.getCount() > 0 && Object.keys(errors).length === 0;
}

function renderContactsForm(): HTMLElement {
  const { email, phone } = buyer.getData();
  const errors = buyer.validate();

  return contactsForm.render({
    email,
    phone,
    valid: canSubmitContacts(errors),
    errors: state.isFormEdited('contacts') ? (errors.email ?? errors.phone ?? '') : '',
  });
}

events.on('catalog:changed', () => {
  const items = catalog.getProducts().map((product) => {
    const selectProduct = events.trigger<ProductEvent>('product:select', { id: product.id });
    const card = new CatalogCard(cloneTemplate('#card-catalog'), () => selectProduct());
    return card.render(getCardData(product));
  });

  gallery.render({ items });
});

events.on<ProductEvent>('product:select', ({ id }) => {
  const product = catalog.getProductById(id);
  if (!product) {
    return;
  }

  if (catalog.getSelectedProduct() === product) {
    openSelectedProduct();
    return;
  }

  catalog.setSelectedProduct(product);
});

events.on('catalog:selection-changed', openSelectedProduct);

events.on('preview:action-click', () => {
  const product = catalog.getSelectedProduct();

  if (state.isSubmitting() || !product || product.price === null) {
    return;
  }

  if (basket.hasItem(product.id)) {
    basket.removeItem(product.id);
    return;
  }

  basket.addItem(product);
});

events.on<ProductEvent>('basket-card:remove-click', ({ id }) => {
  if (!state.isSubmitting()) {
    basket.removeItem(id);
  }
});

events.on('basket:open', () => {
  openModal('basket', basketContent);
});

events.on('basket:changed', () => {
  header.render({ counter: basket.getCount() });
  renderBasket();

  if (state.getActiveModal() === 'preview') {
    closeModal();
  }
});

events.on('basket:checkout-click', () => {
  if (!state.isSubmitting() && basket.getCount() > 0) {
    openModal('order', renderOrderForm());
  }
});

events.on<OrderChange>('order:change', (change) => {
  if (change.field === 'payment') {
    buyer.setData({ payment: change.value });
  } else {
    buyer.setData({ address: change.value });
  }

  state.markFormEdited('order');
});

events.on<ContactsChange>('contacts:change', ({ field, value }) => {
  buyer.setData({ [field]: value });
  state.markFormEdited('contacts');
});

events.on<{ value: string }>('contacts:phone-blur', ({ value }) => {
  const digits = value.replace(/\D/g, '');

  if (value.trimStart().startsWith('+') && !/^7\d{10}$/.test(digits)) {
    return;
  }

  const match = digits.match(/^(?:[78])?(\d{3})(\d{3})(\d{2})(\d{2})$/);

  if (!match) {
    return;
  }

  const [, areaCode, prefix, firstPair, lastPair] = match;

  buyer.setData({
    phone: `+7 (${areaCode}) ${prefix}-${firstPair}-${lastPair}`,
  });
});

function renderActiveForm(): void {
  if (state.getActiveModal() === 'order') {
    renderOrderForm();
  }

  if (state.getActiveModal() === 'contacts') {
    renderContactsForm();
  }
}

events.on('buyer:changed', renderActiveForm);
events.on('checkout:forms-changed', renderActiveForm);

events.on('checkout:submission-changed', () => {
  updateBasketButtons();

  switch (state.getActiveModal()) {
    case 'preview':
      openSelectedProduct();
      break;
    case 'order':
      renderOrderForm();
      break;
    case 'contacts':
      contactsForm.render({ valid: canSubmitContacts() });
      break;
  }
});

events.on('order:submit', () => {
  const errors = buyer.validate();

  if (
    state.getActiveModal() === 'order' &&
    !state.isSubmitting() &&
    !errors.payment &&
    !errors.address
  ) {
    openModal('contacts', renderContactsForm());
  }
});

events.on('contacts:submit', async () => {
  if (state.getActiveModal() !== 'contacts' || !canSubmitContacts()) {
    return;
  }

  const data = buyer.getData();
  if (data.payment === null) {
    return;
  }

  const order: IOrderRequest = {
    ...data,
    payment: data.payment,
    items: basket.getItems().map(({ id }) => id),
    total: basket.getTotal(),
  };

  state.setSubmitting(true);

  try {
    const { total } = await shopApi.createOrder(order);
    openModal('success', success.render({ total }));
    state.resetEditedForms();
    basket.clear();
    buyer.clear();
  } catch (error: unknown) {
    console.error('Не удалось оформить заказ:', error);

    if (state.getActiveModal() === 'contacts') {
      contactsForm.render({ errors: 'Не удалось оформить заказ. Попробуйте ещё раз.' });
    }
  } finally {
    state.setSubmitting(false);
  }
});

events.on('modal:close', closeModal);
events.on('success:close', closeModal);
events.on('header:home', closeModal);

shopApi
  .getProducts()
  .then(({ items }) => {
    catalog.setProducts(items);
  })
  .catch((error: unknown) => {
    console.error('Не удалось загрузить каталог:', error);
  });
