import './scss/styles.scss';

import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { Basket } from './components/models/Basket';
import { Buyer } from './components/models/Buyer';
import { Catalog } from './components/models/Catalog';
import { BasketCard, CatalogCard, PreviewCard } from './components/view/Cards';
import { ContactsForm, OrderForm } from './components/view/Forms';
import {
  BasketView,
  Gallery,
  Header,
  Modal,
  OrderSuccess,
} from './components/view/Layout';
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
const shopApi = new WebLarekApi(new Api(API_URL));

const header = new Header(ensureElement('.header'), events);
const gallery = new Gallery(ensureElement('main.gallery'));
const modal = new Modal(ensureElement('#modal-container'), events);
const basketView = new BasketView(cloneTemplate('#basket'), events);
const orderForm = new OrderForm(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsForm(cloneTemplate<HTMLFormElement>('#contacts'), events);
const success = new OrderSuccess(cloneTemplate('#success'), events);

let activeModal: ModalScreen | null = null;
let isSubmitting = false;
let orderEdited = false;
let contactsEdited = false;

function openModal(screen: ModalScreen, content: HTMLElement): void {
  activeModal = screen;
  modal.open(content);
}

function closeModal(): void {
  activeModal = null;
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

  const disabled = product.price === null;
  const inBasket = basket.hasItem(product.id);
  const action = inBasket ? 'basket:remove' : 'basket:add';
  const label = inBasket ? 'Удалить из корзины' : 'Купить';
  const runAction = events.trigger<ProductEvent>(action, { id: product.id });
  const card = new PreviewCard(cloneTemplate('#card-preview'), () => runAction());

  return card.render({
    ...getCardData(product),
    description: product.description,
    buttonState: { label: disabled ? 'Недоступно' : label, disabled },
  });
}

function openSelectedProduct(): void {
  const content = renderSelectedProduct();
  if (content) {
    openModal('preview', content);
  }
}

function renderBasket(): HTMLElement {
  const items = basket.getItems().map((product, index) => {
    const removeItem = events.trigger<ProductEvent>('basket:remove', { id: product.id });
    const row = new BasketCard(cloneTemplate('#card-basket'), () => removeItem());

    return row.render({
      title: product.title,
      price: product.price,
      index: index + 1,
    });
  });

  return basketView.render({ items, total: basket.getTotal() });
}

function renderOrderForm(): HTMLElement {
  const { payment, address } = buyer.getData();
  const errors = buyer.validate();

  return orderForm.render({
    payment,
    address,
    valid: !errors.payment && !errors.address,
    errors: orderEdited ? (errors.payment ?? errors.address ?? '') : '',
  });
}

function renderContactsForm(requestError = ''): HTMLElement {
  const { email, phone } = buyer.getData();
  const errors = buyer.validate();

  return contactsForm.render({
    email,
    phone,
    valid: !errors.email && !errors.phone,
    errors: requestError || (contactsEdited ? (errors.email ?? errors.phone ?? '') : ''),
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

events.on<ProductEvent>('basket:add', ({ id }) => {
  const product = catalog.getProductById(id);
  if (!isSubmitting && product && product.price !== null) {
    basket.addItem(product);
  }
});

events.on<ProductEvent>('basket:remove', ({ id }) => {
  if (!isSubmitting) {
    basket.removeItem(id);
  }
});

events.on('basket:open', () => {
  openModal('basket', renderBasket());
});

events.on('basket:changed', () => {
  header.render({ counter: basket.getCount() });

  if (activeModal === 'basket') {
    renderBasket();
  }

  if (activeModal === 'preview') {
    closeModal();
  }
});

events.on('checkout:start', () => {
  if (!isSubmitting && basket.getCount() > 0) {
    openModal('order', renderOrderForm());
  }
});

events.on<OrderChange>('order:change', (change) => {
  orderEdited = true;

  if (change.field === 'payment') {
    buyer.setData({ payment: change.value });
  } else {
    buyer.setData({ address: change.value });
  }
});

events.on<ContactsChange>('contacts:change', ({ field, value }) => {
  contactsEdited = true;

  buyer.setData({ [field]: value });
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

events.on('buyer:changed', () => {
  if (activeModal === 'order') {
    renderOrderForm();
  }

  if (activeModal === 'contacts') {
    renderContactsForm();
  }
});

events.on('order:submit', () => {
  const errors = buyer.validate();
  if (activeModal === 'order' && !errors.payment && !errors.address) {
    openModal('contacts', renderContactsForm());
  }
});

events.on('contacts:submit', async () => {
  if (activeModal !== 'contacts' || isSubmitting || basket.getCount() === 0) {
    return;
  }

  const data = buyer.getData();
  if (data.payment === null || Object.keys(buyer.validate()).length > 0) {
    return;
  }

  const order: IOrderRequest = {
    ...data,
    payment: data.payment,
    items: basket.getItems().map(({ id }) => id),
    total: basket.getTotal(),
  };

  isSubmitting = true;

  try {
    const { total } = await shopApi.createOrder(order);
    openModal('success', success.render({ total }));
    orderEdited = false;
    contactsEdited = false;
    basket.clear();
    buyer.clear();
  } catch (error: unknown) {
    console.error('Не удалось оформить заказ:', error);

    if (activeModal === 'contacts') {
      openModal(
        'contacts',
        renderContactsForm('Не удалось оформить заказ. Попробуйте ещё раз.'),
      );
    }
  } finally {
    isSubmitting = false;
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
