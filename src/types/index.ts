export type ApiPostMethods = 'POST' | 'PUT' | 'DELETE';

export interface IApi {
    get<T extends object>(uri: string): Promise<T>;
    post<T extends object>(uri: string, data: object, method?: ApiPostMethods): Promise<T>;
}

export interface IProduct {
  id: string;
  description: string;
  image: string;
  title: string;
  category: string;
  price: number | null;
}

export type TPayment = 'card' | 'cash';

export interface IBuyer {
  payment: TPayment | null;
  email: string;
  phone: string;
  address: string;
}

export type BuyerErrors = Partial<Record<keyof IBuyer, string>>;

export interface IProductsResponse {
  total: number;
  items: IProduct[];
}

export interface IOrderRequest extends IBuyer {
  payment: TPayment;
  items: IProduct['id'][];
  total: number;
}

export interface IOrderResponse {
  id: string;
  total: number;
}

export type ModalScreen = 'preview' | 'basket' | 'order' | 'contacts' | 'success';

export type ProductEvent = Pick<IProduct, 'id'>;

export type OrderChange =
  | { field: 'payment'; value: TPayment }
  | { field: 'address'; value: string };

export type ContactsChange = { field: 'email' | 'phone'; value: string };

export type CardData = Pick<IProduct, 'title' | 'price'>;

export type CatalogCardData = CardData & Pick<IProduct, 'image' | 'category'>;

export type PreviewCardData = CatalogCardData & Pick<IProduct, 'description'> & {
  buttonState: {
    label: string;
    disabled: boolean;
  };
};

export type BasketCardData = CardData & {
  index: number;
  removeDisabled: boolean;
};

export type FormState = {
  valid: boolean;
  errors: string;
};

export type BasketViewData = {
  items: HTMLElement[];
  total: number;
  checkoutDisabled: boolean;
};

export interface HeaderData {
  counter: number;
}

export interface GalleryData {
  items: HTMLElement[];
}

export interface ModalData {
  content: HTMLElement;
}
