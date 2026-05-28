# AutoTesting-JS — Playwright Demo QA

Автотесты для сайта [demoqa.com](https://demoqa.com) на базе фреймворка **Playwright**.

---

## Стек

| Инструмент | Версия | Зачем |
|---|---|---|
| [Playwright](https://playwright.dev) | ^1.59 | фреймворк для e2e тестов |
| [@faker-js/faker](https://fakerjs.dev) | ^10.4 | генерация случайных данных |
| Node.js | 18+ | среда выполнения |

---

## Установка

```bash
npm install
npx playwright install chromium firefox
```

---

## Запуск тестов

### Все тесты сразу

```bash
npx playwright test --ui
```

> Флаг `--ui` открывает графический интерфейс Playwright — можно видеть браузер, шаги и скриншоты каждого теста.

### Запуск конкретного сценария

```bash
# 2.1 Alerts
npx playwright test tests/alerts.spec.js --ui

# 2.2 Practice Form
npx playwright test tests/practice-form.spec.js --ui

# 2.3 Text Box
npx playwright test tests/text-box.spec.js --ui

# 2.4 Tool Tips
npx playwright test tests/tool-tips.spec.js --ui

# 2.5 Select Menu
npx playwright test tests/select-menu.spec.js --ui
```

Или через npm-скрипты (без UI, вывод в терминал):

```bash
npm test                # все тесты во всех браузерах (Chromium + Firefox)
npm run test:chromium   # только Chromium
npm run test:firefox    # только Firefox
npm run test:alerts
npm run test:form
npm run test:textbox
npm run test:tooltips
npm run test:select
npm run test:bookstore   # API + UI workflow (Swagger Demo API)
```

### Отчёты о прогоне

В [playwright.config.js](playwright.config.js) подключены три репортера:

| Репортер | Куда пишет | Зачем |
|---|---|---|
| `list` | stdout | живой прогресс в терминале |
| `html` | `playwright-report/index.html` | детальный HTML-отчёт со встроенными скриншотами, видео и трейсами упавших тестов |
| `junit` | `playwright-report/results.xml` | JUnit XML — для CI (GitHub Actions, Jenkins) |

Открыть HTML-отчёт после прогона:

```bash
npm run test:report
# или напрямую:
npx playwright show-report playwright-report
```

Папка `playwright-report/` лежит в `.gitignore` — в CI её удобно загружать как **artifact** в GitHub Actions.

### Обработка ошибок (артефакты при падении)

В [playwright.config.js](playwright.config.js) настроено автоматическое сохранение трёх типов артефактов **только для упавших тестов**:

| Опция | Значение | Что сохраняется |
|---|---|---|
| `screenshot` | `only-on-failure` | `test-failed-1.png` — скриншот в момент падения |
| `video` | `retain-on-failure` | `video.webm` — запись всего хода теста |
| `trace` | `retain-on-failure` | `trace.zip` — полный Playwright-трейс (DOM, сеть, консоль) |

Артефакты складываются в `test-results/<test-name>/` (папка добавлена в `.gitignore`). Открыть трейс:

```bash
npx playwright show-trace test-results/.../trace.zip
```

### Кросс-браузерное тестирование

В [playwright.config.js](playwright.config.js) настроены два проекта — `chromium` и `firefox`. По умолчанию `npm test` прогоняет все сценарии в обоих браузерах.

```bash
# конкретный браузер
npx playwright test --project=chromium
npx playwright test --project=firefox

# конкретный сценарий в одном браузере
npx playwright test tests/alerts.spec.js --project=firefox
```

### Флаги запуска (env vars + CLI)

| Флаг | Тип | Что делает | Дефолт |
|---|---|---|---|
| `VIEWPORT_WIDTH` | env | ширина viewport, px | `1280` |
| `VIEWPORT_HEIGHT` | env | высота viewport, px | `720` |
| `runThis` | env | подстрока/regex для фильтра тестов по имени (как `--grep`) | — |
| `WORKERS` | env | количество параллельных воркеров | `2` |
| `--workers=N` | CLI | то же самое, нативный флаг Playwright | `2` |
| `--grep "X"` | CLI | тот же фильтр, что `runThis` | — |
| `CI=true` | env | включает headless режим (выставляется GitHub Actions автоматически) | `false` |

**Примеры (PowerShell):**

```powershell
# Разрешение 1920x1080
$env:VIEWPORT_WIDTH=1920; $env:VIEWPORT_HEIGHT=1080; npx playwright test

# Разрешение 1366x768
$env:VIEWPORT_WIDTH=1366; $env:VIEWPORT_HEIGHT=768;  npx playwright test

# Запустить только тесты с "Button 1" в имени
$env:runThis="Button 1"; npx playwright test

# 4 параллельных воркера
npx playwright test --workers=4
# или
$env:WORKERS=4; npx playwright test
```

**Примеры (Bash / GitHub Actions):**

```bash
VIEWPORT_WIDTH=1920 VIEWPORT_HEIGHT=1080 npx playwright test
runThis="Button 1" npx playwright test
npx playwright test --workers=4
```

### CI/CD — GitHub Actions

Workflow [.github/workflows/playwright.yml](.github/workflows/playwright.yml) запускает тесты:

- **по push в `main`**
- **на каждый pull request**
- **каждый день в 06:00 UTC** (cron)
- **вручную** через UI вкладки Actions (`workflow_dispatch`)

В матрице — оба браузера (`chromium`, `firefox`) × оба разрешения (`1920x1080`, `1366x768`) = 4 параллельных джоба. Каждый загружает свой HTML-отчёт и (если упал) папку с артефактами в GitHub Artifacts с retention 14 дней.

---

## Структура проекта (Page Object Model)

Селекторы и методы взаимодействия со страницами вынесены в папку [pages/](pages/) — тесты содержат только данные и проверки.

| Класс | Страница | Ключевые методы |
|---|---|---|
| [BasePage.js](pages/BasePage.js) | — | `open(path)` |
| [AlertsPage.js](pages/AlertsPage.js) | `/alerts` | `clickAlertButton()`, `clickConfirmButton()`, `clickPromptButton()`, `onceDialog()`, `waitForDialog()` |
| [PracticeFormPage.js](pages/PracticeFormPage.js) | `/automation-practice-form` | `fillName()`, `selectGender()`, `setDateOfBirth()`, `addSubject()`, `selectHobby()`, `uploadPng()`, `selectState/City()`, `submit()`, `fillForm(data)` |
| [TextBoxPage.js](pages/TextBoxPage.js) | `/text-box` | `fillForm({...})`, `submit()` |
| [ToolTipsPage.js](pages/ToolTipsPage.js) | `/tool-tips` | `hoverAndGetTooltipText(trigger)`, `link(text)` |
| [SelectMenuPage.js](pages/SelectMenuPage.js) | `/select-menu` | `pickSelectValue()`, `pickSelectOne()`, `pickOldStyle()`, `pickMulti(options)` |
| [LoginPage.js](pages/LoginPage.js) | `/login` | `login(userName, password)` |
| [ProfilePage.js](pages/ProfilePage.js) | `/profile` | `waitForLoaded()`, `bookByTitle(title)`, `getBookTitles()`, `getSessionToken()` |

---

## Тестовые сценарии

### 2.1 — Alerts [`tests/alerts.spec.js`](tests/alerts.spec.js)
Страница: https://demoqa.com/alerts

Покрывает все 4 кнопки:
- **Button 1** — мгновенный alert, проверка текста сообщения
- **Button 2** — alert с задержкой 5 сек, ожидание через `waitForEvent`
- **Button 3 (accept)** — confirm-диалог, нажатие OK → проверка результата `"You selected Ok"`
- **Button 3 (dismiss)** — confirm-диалог, нажатие Cancel → `"You selected Cancel"`
- **Button 4** — prompt-диалог, ввод текста → проверка `"You entered Playwright test"`

---

### 2.2 — Practice Form [`tests/practice-form.spec.js`](tests/practice-form.spec.js)
Страница: https://demoqa.com/automation-practice-form

Заполняет все поля формы **полностью автогенерируемыми данными** (`@faker-js/faker`):
- Имя, фамилия, email, телефон, адрес — `faker.person.*`, `faker.location.streetAddress`
- Пол, хобби, предмет — `faker.helpers.arrayElement(...)` из валидных значений
- Дата рождения — случайные день/месяц/год через `faker.number.int` + `faker.helpers.arrayElement`
- State / City — случайный валидный тапл (`NCR/Delhi`, `NCR/Gurgaon`, `Uttar Pradesh/Agra`, `Haryana/Karnal`)
- Загрузка файла — PNG-буфер

После нажатия Submit проверяет, что модальное окно содержит ровно те же сгенерированные данные.

---

### 2.3 — Text Box [`tests/text-box.spec.js`](tests/text-box.spec.js)
Страница: https://demoqa.com/text-box

Генерирует случайные данные с помощью **faker**:
- полное имя, email, текущий и постоянный адрес

После Submit проверяет, что блок вывода содержит ровно те данные, что были введены.

---

### 2.4 — Tool Tips [`tests/tool-tips.spec.js`](tests/tool-tips.spec.js)
Страница: https://demoqa.com/tool-tips

Реализован как **параметризованный тест** — одно тело, 4 data-set'а через `for (const c of TOOLTIP_CASES)`:

| Элемент | Ожидаемый текст |
|---|---|
| Кнопка Button | `You hovered over the Button` |
| Поле Input | `You hovered over the text field` |
| Ссылка "Contrary" | `You hovered over the Contrary` |
| Ссылка "1.10.32" | `You hovered over the 1.10.32` |

---

### 2.5 — Select Menu [`tests/select-menu.spec.js`](tests/select-menu.spec.js)
Страница: https://demoqa.com/select-menu

| Дропдаун | Выбранное значение | Метод |
|---|---|---|
| Select Value | Group 2, option 1 | react-select (grouped) |
| Select One | Other | react-select |
| Old Style Select | Green | нативный `<select>` |
| Multiselect | Black + Blue | react-select multiselect |

---

## API + UI сценарий — Swagger Demo API (BookStore)

Файл [`tests/bookstore-workflow.spec.js`](tests/bookstore-workflow.spec.js) — комбинированный
**API + UI** тест, который проходит полный сквозной сценарий работы с книжным магазином
demoqa. Шесть шагов оформлены через `test.step()`, поэтому каждый отдельно виден в HTML-отчёте.

### Что покрывает

| Шаг | Действие | Endpoint / UI | Проверки |
|---|---|---|---|
| 1 | Создание пользователя | `POST /Account/v1/User` | `201`, в ответе `userID` и `username` |
| 2 | Аутентификация | `POST /Account/v1/GenerateToken` + `POST /Account/v1/Authorized` | `200`, `status: Success`, валидный `token`, `Authorized → true` |
| 3 | Добавление 2 книг | `GET /BookStore/v1/Books` → `POST /BookStore/v1/Books` | `201`; повторный `GET /Account/v1/User/{id}` содержит оба ISBN |
| 4 | Логин через UI | `/login` → `/profile` | имя пользователя и обе книги отображаются в коллекции |
| 5 | Удаление книги | `DELETE /BookStore/v1/Book` | `204`; удалённый ISBN пропал, второй остался |
| 6 | Проверка удаления в UI | reload `/profile` | удалённой книги нет, вторая на месте |

### Как запустить API-тесты

```bash
npm install
npx playwright install chromium firefox

# весь сценарий в обоих браузерах
npm run test:bookstore

# только Chromium / Firefox
npx playwright test tests/bookstore-workflow.spec.js --project=chromium
npx playwright test tests/bookstore-workflow.spec.js --project=firefox
```

> Все данные (имя пользователя, пароль) генерируются случайно через faker —
> см. [`helpers/data.js`](helpers/data.js). Пароль гарантированно проходит политику
> demoqa (заглавная + строчная буква, цифра, спецсимвол, 8+ символов).

### Структура

| Файл | Назначение |
|---|---|
| [`api/BookStoreApiClient.js`](api/BookStoreApiClient.js) | обёртка над `APIRequestContext`: методы для всех endpoint'ов Account / BookStore |
| [`helpers/data.js`](helpers/data.js) | генератор случайных валидных учётных данных |
| [`pages/LoginPage.js`](pages/LoginPage.js) | POM страницы `/login` |
| [`pages/ProfilePage.js`](pages/ProfilePage.js) | POM страницы `/profile` (коллекция книг, чтение токена сессии) |

> **Нюанс токена:** demoqa хранит только один активный токен на пользователя — логин
> через UI (шаг 4) выпускает новый токен и обесценивает полученный в шаге 2. Поэтому
> для удаления (шаг 5) тест берёт токен текущей UI-сессии из cookie `token`
> (`ProfilePage.getSessionToken()`), чтобы API и UI работали в одной сессии.

---

## Негативные сценарии и валидация полей

Каждый из 5 spec-файлов содержит **минимум один негативный сценарий**. Сценарии 2.2 и 2.3 дополнительно покрывают **валидацию обязательных полей**.

| Spec | Негативный / валидационный тест | Что проверяется |
|---|---|---|
| 2.1 Alerts | `Negative — Button 4: prompt dismissed → no result text shown` | при отмене prompt результат не отображается |
| 2.2 Practice Form | `Submit empty form → modal not shown, required fields marked :invalid` | пустая форма не отправляется, `firstName`/`lastName`/`mobile` помечены `:invalid`, форма получает класс `was-validated` |
| 2.2 Practice Form | `Mobile shorter than 10 digits → modal not shown, mobile :invalid` | поле телефона не принимает менее 10 цифр |
| 2.3 Text Box | `Submit empty form → output block stays empty` | без введённых данных блок результата не появляется |
| 2.3 Text Box | `Invalid email format → email field is :invalid and missing from output` | некорректный email помечен `:invalid` и не выводится в результат |
| 2.4 Tool Tips | `Negative — hovering over empty area shows no tooltip` | вне триггер-элементов тултип не появляется |
| 2.5 Select Menu | `Negative — before any selection dropdowns show placeholders` | до взаимодействия дропдауны показывают `Select Option / Select Title / Select...` |

---

## Стратегии локаторов

В пяти сценариях намеренно используются **разные стратегии локализации элементов**:

| Spec | Основная стратегия | Пример |
|---|---|---|
| 2.1 Alerts | по ID | `page.locator('#alertButton')` |
| 2.2 Practice Form | ID + ARIA role | `page.getByRole('option', { name: 'NCR' })` |
| 2.3 Text Box | по ID + CSS-цепочка | `output.locator('#name')` |
| 2.4 Tool Tips | фильтр по тексту | `page.locator('a').filter({ hasText: 'Contrary' })` |
| 2.5 Select Menu | XPath + нативный `<select>` | `.locator('xpath=ancestor::div[contains(@class,"-container")][1]')`, `selectOption({ label: 'Green' })` |
