https://github.com/dev-SkyCore/weblarek

# Проектная работа "Веб-ларек"

Стек: HTML, SCSS, TS, Vite

Структура проекта:
- src/ — исходные файлы проекта
- src/components/ — папка с TypeScript-компонентами приложения
- src/components/base/ — папка с базовым кодом
- src/components/models/ — модели каталога, корзины, покупателя и состояния магазина
- src/components/WebLarekApi.ts — клиент для получения каталога и отправки заказов
- src/components/view/ — компоненты представления магазина

Важные файлы:
- index.html — HTML-файл главной страницы
- src/types/index.ts — файл с типами
- src/main.ts — точка входа приложения
- src/scss/styles.scss — корневой файл стилей
- src/utils/constants.ts — файл с константами
- src/utils/utils.ts — файл с утилитами

## Установка и запуск

Перед запуском создайте файл .env в корне проекта и добавьте VITE_API_ORIGIN=https://larek.ffapi.ru.

Для установки и запуска проекта необходимо выполнить команды

```
npm install
npm run dev
```

или

```
yarn
yarn dev
```
## Сборка

```
npm run build
```

или

```
yarn build
```
# Интернет-магазин «Web-Larёk»
«Web-Larёk» — это интернет-магазин с товарами для веб-разработчиков, где пользователи могут просматривать товары, добавлять их в корзину и оформлять заказы. Сайт предоставляет удобный интерфейс с модальными окнами для просмотра деталей товаров, управления корзиной и выбора способа оплаты, обеспечивая полный цикл покупки с отправкой заказов на сервер.

## Архитектура приложения

Код приложения разделен на слои согласно парадигме MVP (Model-View-Presenter), которая обеспечивает четкое разделение ответственности между классами слоев Model и View. Каждый слой несет свой смысл и ответственность:

Model - слой данных, отвечает за хранение и изменение данных.
View - слой представления, отвечает за отображение данных на странице.
Presenter - презентер содержит основную логику приложения и  отвечает за связь представления и данных.

Взаимодействие между классами обеспечивается использованием событийно-ориентированного подхода. Модели и Представления генерируют события при изменении данных или взаимодействии пользователя с приложением, а Презентер обрабатывает эти события используя методы как Моделей, так и Представлений.

### Базовый код

#### Класс Component
Является базовым классом для всех компонентов интерфейса.
Класс является дженериком и принимает в переменной `T` тип данных, которые могут быть переданы в метод `render` для отображения.

Конструктор:
`protected constructor(container: HTMLElement)` — принимает корневой DOM-элемент компонента.

Поля класса:
`protected readonly container: HTMLElement` — корневой DOM-элемент компонента.

Методы класса:
`render(data?: Partial<T>): HTMLElement` - Главный метод класса. Он принимает данные, которые необходимо отобразить в интерфейсе, записывает эти данные в поля класса и возвращает ссылку на DOM-элемент. Предполагается, что в классах, которые будут наследоваться от `Component` будут реализованы сеттеры для полей с данными, которые будут вызываться в момент вызова `render` и записывать данные в необходимые DOM элементы.
`setImage(element: HTMLImageElement, src: string, alt?: string): void` - утилитарный метод для модификации DOM-элементов `<img>`


#### Класс Api
Содержит в себе базовую логику отправки запросов.

Конструктор:
`constructor(baseUrl: string, options: RequestInit = {})` - В конструктор передается базовый адрес сервера и опциональный объект с заголовками запросов.

Поля класса:
`baseUrl: string` - базовый адрес сервера
`options: RequestInit` - объект с заголовками, которые будут использованы для запросов.

Методы:
`get<T extends object>(uri: string): Promise<T>` — выполняет GET-запрос по указанному пути и возвращает данные ответа.
`post<T extends object>(uri: string, data: object, method?: ApiPostMethods): Promise<T>` — отправляет данные в формате JSON и возвращает ответ. Метод по умолчанию — `POST`.
`protected handleResponse<T>(response: Response): Promise<T>` — возвращает данные успешного ответа или отклоняет промис при ошибке сервера.

#### Класс EventEmitter
Брокер событий реализует паттерн "Наблюдатель", позволяющий отправлять события и подписываться на события, происходящие в системе. Класс используется для связи слоя данных и представления.

Конструктор класса не принимает параметров.

Поля класса:
`_events: Map<string | RegExp, Set<Function>>` -  хранит коллекцию подписок на события. Ключи коллекции - названия событий или регулярное выражение, значения - коллекция функций обработчиков, которые будут вызваны при срабатывании события.

Методы класса:
`on<T extends object>(event: EventName, callback: (data: T) => void): void` - подписка на событие, принимает название события и функцию обработчик.
`emit<T extends object>(event: string, data?: T): void` - инициализация события. При вызове события в метод передается название события и объект с данными, который будет использован как аргумент для вызова обработчика.
`trigger<T extends object>(event: string, context?: Partial<T>): (data: T) => void` - возвращает функцию, при вызове которой инициализируется требуемое в параметрах событие с передачей в него данных из второго параметра.
`off(eventName: EventName, callback: Subscriber): void` — снимает указанную подписку.
`onAll(callback: (event: EmitterEvent) => void): void` — подписывает обработчик на все события.
`offAll(): void` — снимает все подписки.

## Данные

### Товар

Интерфейс `IProduct` описывает товар в каталоге, подробной карточке и корзине.

```typescript
export interface IProduct {
  id: string;
  description: string;
  image: string;
  title: string;
  category: string;
  price: number | null;
}
```

- `id` — уникальный идентификатор товара.
- `description` — подробное описание товара.
- `image` — путь к изображению товара.
- `title` — название товара.
- `category` — категория товара.
- `price` — цена в синапсах. Значение `null` означает, что товар недоступен для покупки.

### Покупатель

Интерфейс `IBuyer` описывает данные покупателя для оформления заказа.

```typescript
export type TPayment = 'card' | 'cash';

export interface IBuyer {
  payment: TPayment | null;
  email: string;
  phone: string;
  address: string;
}

export type BuyerErrors = Partial<Record<keyof IBuyer, string>>;
```

- `payment` — способ оплаты. `'card'` означает оплату онлайн, `'cash'` — оплату при получении. Значение `null` означает, что способ оплаты ещё не выбран.
- `email` — адрес электронной почты.
- `phone` — номер телефона.
- `address` — адрес доставки.
- `BuyerErrors` — результат проверки данных. Ключи совпадают с именами полей `IBuyer`, значения содержат сообщения об ошибках. Свойства для заполненных полей отсутствуют.

## Модели данных

Модели хранят данные приложения и предоставляют методы для работы с ними. Все модели получают общий брокер IEvents в конструкторе.

### Класс `Catalog`

Хранит список товаров каталога и товар, выбранный для подробного просмотра.

Конструктор:

`new Catalog(events)` — создаёт пустой каталог.

Поля класса:

- `private products: IProduct[]` — массив товаров. Начальное значение — `[]`.
- `private selectedProduct: IProduct | null` — выбранный товар. Начальное значение — `null`.
- `private readonly events: IEvents` — общий брокер для уведомлений об изменениях модели.

Методы класса:

- `setProducts(products: IProduct[]): void` — заменяет список товаров копией переданного массива.
- `getProducts(): IProduct[]` — возвращает новый массив с товарами каталога.
- `getProductById(id: string): IProduct | undefined` — возвращает товар с указанным идентификатором или `undefined`, если товар не найден.
- `setSelectedProduct(product: IProduct): void` — сохраняет переданный товар для подробного просмотра.
- `getSelectedProduct(): IProduct | null` — возвращает выбранный товар или `null`, если товар ещё не выбран.

### Класс `Basket`

Хранит товары, выбранные для покупки, определяет их количество и рассчитывает общую стоимость.

Конструктор:

`new Basket(events)` — создаёт пустую корзину.

Поля класса:

- `private items: IProduct[]` — массив товаров в корзине. Начальное значение — `[]`.
- `private readonly events: IEvents` — общий брокер для уведомлений об изменениях модели.

Методы класса:

- `getItems(): IProduct[]` — возвращает новый массив с товарами корзины.
- `addItem(product: IProduct): void` — добавляет товар, если в корзине ещё нет товара с таким `id`.
- `removeItem(id: string): void` — удаляет товар из корзины по идентификатору.
- `clear(): void` — удаляет все товары из корзины.
- `getTotal(): number` — возвращает сумму цен товаров в корзине. Для пустой корзины возвращает `0`.
- `getCount(): number` — возвращает количество товаров в корзине.
- `hasItem(id: string): boolean` — возвращает `true`, если в корзине есть товар с указанным `id`, и `false` в остальных случаях.

### Класс `Buyer`

Хранит данные покупателя, позволяет обновлять отдельные поля и проверяет их заполненность.

Конструктор:

`new Buyer(events)` — создаёт модель со значением `null` для способа оплаты и пустыми строками для адреса, телефона и почты.

Поля класса:

- `private payment: TPayment | null` — хранит выбранный способ оплаты. Начальное значение — `null`.
- `private address: string` — адрес доставки.
- `private phone: string` — номер телефона.
- `private email: string` — адрес электронной почты.
- `private readonly events: IEvents` — общий брокер для уведомлений об изменениях модели.

Методы класса:

- `setData(data: Partial<IBuyer>): void` — обновляет переданные поля. Пропущенные поля сохраняют прежние значения. Вызов `setData({ payment: null })` сбрасывает выбранный способ оплаты.
- `getData(): IBuyer` — возвращает новый объект со всеми четырьмя полями покупателя.
- `clear(): void` — сбрасывает способ оплаты до `null`, а адрес, телефон и почту — до пустых строк.
- `validate(): BuyerErrors` — проверяет заполненность всех полей. Для адреса, телефона и почты строка из одних пробелов считается пустой. Для каждого незаполненного поля метод возвращает текст ошибки. Если все поля заполнены, возвращает `{}`.

Например, если адрес и телефон заполнены, а способ оплаты и почта ещё не указаны, результат будет таким.

```typescript
const errors: BuyerErrors = {
  payment: 'Выберите способ оплаты',
  email: 'Необходимо указать электронную почту',
};
```

### Класс `ShopState`

Хранит текущий экран модального окна, сумму из ответа сервера, статус отправки
заказа и признаки редактирования форм доставки и контактов. Создаётся через
`new ShopState(events)`.

- `getActiveModal()` возвращает текущий экран или `null`, если окно закрыто.
- `setActiveModal(screen)` сохраняет экран и отправляет `shop:active-modal-changed`, если экран изменился.
- `setOrderTotal(total)` сохраняет сумму из ответа сервера. `getOrderTotal()` возвращает сохранённую сумму или `null` до первого успешного оформления.
- `isSubmitting()` возвращает статус отправки заказа. `setSubmitting(value)` меняет статус и при его изменении отправляет `checkout:submission-changed`.
- `isFormEdited(form)` проверяет, редактировали ли форму `order` или `contacts`.
- `markFormEdited(form)` отмечает первое редактирование формы, а `resetEditedForms()` сбрасывает признаки обеих форм. Оба метода уведомляют презентер через `checkout:forms-changed`.

## Слой коммуникации

### Типы запросов и ответов

```typescript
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
```

- `IProductsResponse` — ответ сервера со списком товаров `items` и их общим количеством `total`.
- `IOrderRequest` — данные для отправки заказа. Включает поля покупателя, выбранный способ оплаты (`'card'` или `'cash'`), массив идентификаторов товаров `items` и сумму заказа `total`.
- `IOrderResponse` — подтверждение заказа с его идентификатором `id` и итоговой суммой `total`.

### Класс `WebLarekApi`

Отвечает за получение каталога и отправку заказа на сервер. Использует композицию. Базовый клиент `Api` передаётся в конструктор, а `WebLarekApi` вызывает его методы через интерфейс `IApi`.

Конструктор:

`constructor(api: IApi)` — принимает клиент для выполнения HTTP-запросов.

Поля класса:

- `private readonly api: IApi` — хранит переданный клиент.

Методы класса:

- `getProducts(): Promise<IProductsResponse>` — выполняет `GET /product/` и возвращает объект ответа с массивом товаров.
- `createOrder(order: IOrderRequest): Promise<IOrderResponse>` — отправляет данные заказа через `POST /order/` и возвращает подтверждение от сервера.

При запуске приложения main.ts вызывает getProducts() и передаёт полученный массив items в Catalog.setProducts().

## Слой представления (View)

Компоненты представления наследуются от `Component<T>` напрямую или через
общий класс карточек либо форм. Каждый компонент получает корневой DOM-элемент
своего блока. Для компонентов из `<template>` используется копия корневого
элемента шаблона. Метод `render(data?: Partial<T>): HTMLElement` применяет
переданные данные через сеттеры и возвращает корневой элемент.

Презентер получает данные из моделей и подготавливает их для отображения.
Типы данных представления можно выводить из `IProduct`, `IBuyer` и
`IOrderResponse` через `Pick` и дополнять полями интерфейса, например номером
позиции или состоянием кнопки. Существующие типы и модели сохраняются.

Каждый класс представления находится в одноимённом файле в `src/components/view/`.
`Header`, `Gallery` и `Modal` используют интерфейсы `HeaderData`, `GalleryData`
и `ModalData` из `src/types/index.ts`.

Представления, которые самостоятельно отправляют события, хранят брокер
в поле `protected readonly events` и вызывают `this.events.emit(...)`.
`OrderForm` и `ContactsForm` наследуют это поле от `Form`.
`CatalogCard` вызывает переданный обработчик выбора товара.

### Шапка, галерея и модальное окно

| Класс | Блок разметки | Ответственность | События |
| --- | --- | --- | --- |
| `Header` | `.header` | Обновляет счётчик товаров в `.header__basket-counter` через `counter: number`. | `basket:open` по нажатию на корзину, `header:home` при переходе по логотипу. |
| `Gallery` | `main.gallery` | Принимает `items: HTMLElement[]` и заменяет содержимое галереи готовыми карточками. | События выбора товара исходят от карточек. |
| `Modal` | `#modal-container` | Метод `open(content: HTMLElement)` вставляет содержимое в `.modal__content` и добавляет `modal_active`. Метод `close()` скрывает окно и очищает содержимое. | `modal:close` по нажатию на крестик или фон. |

`Modal` — самостоятельный компонент без подклассов. Карточка товара, корзина,
формы и подтверждение заказа возвращают собственные DOM-элементы через
`render()`. Презентер может передать любой из них в `Modal.open()` или
разместить в другом подходящем контейнере.

### Карточки товаров

Абстрактный класс `Card` наследуется от `Component` и служит общим родителем
для `CatalogCard`, `PreviewCard` и `BasketCard`. Он обновляет `.card__title`
и `.card__price` и отвечает за единый формат цены. Числовая цена отображается
в синапсах, `null` — как «Бесценно».

| Класс | Шаблон | Дополнительные данные и поведение | События |
| --- | --- | --- | --- |
| `CatalogCard` | `#card-catalog` | Отображает изображение и категорию. Цвет категории определяется через `categoryMap`. | `product:select` с `{ id }` по нажатию на карточку. |
| `PreviewCard` | `#card-preview` | Один экземпляр отображает выбранный товар. Через `buttonState` получает подпись «Купить», «Удалить из корзины» или «Недоступно» и доступность кнопки. | `preview:action-click` по нажатию на кнопку. |
| `BasketCard` | `#card-basket` | Отображает номер позиции. Сеттер `removeDisabled` управляет доступностью кнопки удаления. При нажатии кнопки карточка вызывает `onRemove`. | Колбэк презентера отправляет `basket-card:remove-click` с `{ id }` товара. |

### Корзина

`BasketView` работает с шаблоном `#basket`. Через `items: HTMLElement[]`
он получает готовые строки товаров, а через `total: number` — итоговую
сумму. При пустом списке стили показывают сообщение «Корзина пуста».

В `renderBasket()` презентер передаёт `checkoutDisabled` в `BasketView.render()`
и `removeDisabled` в `BasketCard.render()` каждой строки. Кнопка «Оформить»
заблокирована, когда корзина пуста или идёт отправка заказа. Кнопки удаления
заблокированы во время отправки. Нажатие «Оформить» создаёт событие
`basket:checkout-click`.

### Формы оформления заказа

Абстрактный класс `Form` наследуется от `Component` и служит общим родителем
для `OrderForm` и `ContactsForm`. Он хранит ссылки на форму, кнопку отправки
и `.form__errors`, показывает переданное сообщение `errors: string` и
управляет кнопкой через `valid: boolean`. Общий обработчик `input` передаёт
имя и значение изменённого поля, а обработчик `submit` отменяет стандартную
отправку формы и создаёт событие соответствующего шага. Презентер сохраняет
значения в модели покупателя и передаёт форме ошибки и доступность кнопки
для текущего шага.

Ошибки проверки полей показываются после первого редактирования соответствующей формы.


| Класс | Шаблон | Данные и поведение | События |
| --- | --- | --- | --- |
| `OrderForm` | `#order` | Использует поля `payment` и `address` из `IBuyer`. Показывает выбранный способ оплаты и значение адреса. Кнопка «Далее» активна, когда выбран способ оплаты и заполнен адрес. Если способ оплаты выбран, а адрес пуст, форма показывает сообщение об ошибке рядом с кнопкой. | `order:change` с `{ field, value }` при изменении адреса или выборе `card` либо `cash`. `order:submit` по отправке формы «Далее». |
| `ContactsForm` | `#contacts` | Использует поля `email` и `phone` из `IBuyer`. Кнопка «Оплатить» доступна при заполненных данных покупателя и наличии товаров. На время отправки заказа она блокируется. | `contacts:change` с `{ field, value }` при изменении почты или телефона. `contacts:phone-blur` с `{ value }` при потере фокуса полем телефона. `contacts:submit` по отправке формы «Оплатить». |

### Подтверждение заказа

`OrderSuccess` работает с шаблоном `#success`. При открытии подтверждения
презентер передаёт компоненту сумму из ответа сервера, сохранённую в `ShopState`.
Компонент выводит в `.order-success__description` сообщение «Списано … синапсов».

При нажатии кнопки «За новыми покупками!» компонент отправляет событие
`success:close`. Презентер вызывает `state.setActiveModal(null)`, и окно закрывается.

### Программный интерфейс классов View

Компоненты наследуют `render(data?: Partial<T>): HTMLElement` от
`Component<T>`. Собственные поля DOM в таблице объявлены как `private readonly`.

| Класс | Конструктор | Собственные поля | Сеттеры и методы |
| --- | --- | --- | --- |
| `Header` | `constructor(container: HTMLElement, protected readonly events: IEvents)` | `counterElement: HTMLElement`, `basketButton: HTMLButtonElement`, `logoLink: HTMLAnchorElement` | `set counter(value: number)` |
| `Gallery` | `constructor(container: HTMLElement)` | — | `set items(value: HTMLElement[])` |
| `Modal` | `constructor(container: HTMLElement, protected readonly events: IEvents)` | `contentElement: HTMLElement`, `closeButton: HTMLButtonElement` | `set content(value: HTMLElement)`, `open(content: HTMLElement): void`, `close(): void` |
| `Card<T extends CardData>` | `protected constructor(container: HTMLElement)` | `titleElement: HTMLElement`, `priceElement: HTMLElement` | `set title(value: IProduct['title'])`, `set price(value: IProduct['price'])` |
| `CatalogCard` | `constructor(container: HTMLElement, onSelect: () => void)` | `imageElement: HTMLImageElement`, `categoryElement: HTMLElement` | `set image(value: IProduct['image'])`, `set category(value: IProduct['category'])` |
| `PreviewCard` | `constructor(container: HTMLElement, protected readonly events: IEvents)` | `imageElement: HTMLImageElement`, `categoryElement: HTMLElement`, `descriptionElement: HTMLElement`, `actionButton: HTMLButtonElement` | `set image(value: IProduct['image'])`, `set category(value: IProduct['category'])`, `set description(value: IProduct['description'])`, `set buttonState(value: PreviewCardData['buttonState'])` |
| `BasketCard` | `constructor(container: HTMLElement, onRemove: () => void)` | `indexElement: HTMLElement`, `removeButton: HTMLButtonElement` | `set index(value: number)`, `set removeDisabled(value: boolean)` |
| `BasketView` | `constructor(container: HTMLElement, protected readonly events: IEvents)` | `listElement: HTMLUListElement`, `totalElement: HTMLElement`, `checkoutButton: HTMLButtonElement` | `set items(value: HTMLElement[])`, `set total(value: number)`, `set checkoutDisabled(value: boolean)` |
| `Form<T extends object>` | `protected constructor(container: HTMLFormElement, protected readonly events: IEvents)` | `submitButton: HTMLButtonElement`, `errorsElement: HTMLElement` | `set valid(value: boolean)`, `set errors(value: string)` |
| `OrderForm` | `constructor(container: HTMLFormElement, events: IEvents)` | `addressInput: HTMLInputElement`, `cardButton: HTMLButtonElement`, `cashButton: HTMLButtonElement` | `set payment(value: IBuyer['payment'])`, `set address(value: IBuyer['address'])` |
| `ContactsForm` | `constructor(container: HTMLFormElement, events: IEvents)` | `emailInput: HTMLInputElement`, `phoneInput: HTMLInputElement` | `set email(value: IBuyer['email'])`, `set phone(value: IBuyer['phone'])` |
| `OrderSuccess` | `constructor(container: HTMLElement, protected readonly events: IEvents)` | `descriptionElement: HTMLElement`, `closeButton: HTMLButtonElement` | `set total(value: IOrderResponse['total'])` |

## Презентер

Презентер одностраничного магазина реализован в `src/main.ts` как набор
обработчиков событий. Он связывает модели, компоненты представления и
клиент `WebLarekApi`. Экземпляр `Api` создаётся отдельно и передаётся
в конструктор `WebLarekApi`. Все подписки устанавливаются до загрузки каталога.

При запуске презентер загружает товары и сохраняет их в `Catalog`. По событию
`catalog:changed` он создаёт карточки товаров и передаёт их в `Gallery`.

Для подробного просмотра используется один экземпляр `PreviewCard`.
По событию `preview:action-click` презентер получает выбранный товар
из `Catalog` и по состоянию `Basket` добавляет этот товар или удаляет его.

Презентер вызывает `renderBasket()` при запуске, по событию `basket:changed`
и при изменении статуса отправки заказа (`checkout:submission-changed`).
Обработчик `basket:changed` также обновляет счётчик товаров. При открытии
корзины в модальное окно передаётся готовый `basketContent`.

По событию `shop:active-modal-changed` презентер читает `getActiveModal()`
и показывает содержимое выбранного экрана. При значении `null` окно закрывается.

При успешном оформлении презентер сохраняет сумму из ответа сервера
в `ShopState` и переключает экран на `success`. Затем он очищает корзину
и данные покупателя и сбрасывает признаки редактирования форм. При ошибке
открытая форма контактов показывает сообщение и позволяет повторить отправку.

Презентер читает из `ShopState` статус отправки заказа и признаки
редактирования форм. На время отправки он блокирует оформление заказа
и удаление товаров из корзины.

## События приложения

| Событие | Данные | Когда возникает |
| --- | --- | --- |
| `basket:open` | — | Пользователь нажал на корзину в шапке. |
| `header:home` | — | Пользователь нажал на логотип. |
| `modal:close` | — | Пользователь нажал на крестик или фон модального окна. |
| `product:select` | `{ id }` | Обработчик `CatalogCard` сообщает о выборе товара. |
| `preview:action-click` | — | Пользователь нажал кнопку в подробной карточке товара. |
| `basket-card:remove-click` | `{ id }` | При нажатии кнопки удаления колбэк презентера отправляет событие с идентификатором товара из этой строки. |
| `basket:checkout-click` | — | Пользователь нажал «Оформить» в корзине. |
| `order:change` | `{ field, value }` | Пользователь ввёл адрес или выбрал способ оплаты. |
| `order:submit` | — | Пользователь отправил форму оплаты и доставки кнопкой «Далее». |
| `contacts:change` | `{ field, value }` | Пользователь изменил email или телефон. |
| `contacts:phone-blur` | `{ value }` | Поле телефона потеряло фокус. |
| `contacts:submit` | — | Пользователь отправил форму контактов кнопкой «Оплатить». |
| `success:close` | — | Пользователь нажал «За новыми покупками!». |
| `catalog:changed` | — | Модель каталога заменила список товаров. |
| `catalog:selection-changed` | — | Модель каталога сохранила другой выбранный товар. |
| `basket:changed` | — | Модель корзины добавила или удалила товар либо очистила непустую корзину. |
| `buyer:changed` | — | Модель покупателя изменила хотя бы одно поле, в том числе при сбросе данных. |
| `shop:active-modal-changed` | — | В `ShopState` изменился активный экран, в том числе при закрытии окна. |
| `checkout:forms-changed` | — | `ShopState` отметил первое редактирование формы или сбросил признаки редактирования. |
| `checkout:submission-changed` | — | В `ShopState` изменился статус отправки заказа. |
