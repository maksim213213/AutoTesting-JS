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
npx playwright install chromium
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
npm test                # все тесты
npm run test:alerts
npm run test:form
npm run test:textbox
npm run test:tooltips
npm run test:select
```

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

Заполняет все поля формы:
- Имя, фамилия, email, пол, телефон
- Дата рождения через datepicker (июль 1999)
- Subjects (autocomplete) — Maths
- Hobbies — Sports, Reading
- Загрузка файла (буфер PNG)
- Текущий адрес
- State / City через react-select — NCR / Delhi

После нажатия Submit проверяет модальное окно с итоговыми данными.

---

### 2.3 — Text Box [`tests/text-box.spec.js`](tests/text-box.spec.js)
Страница: https://demoqa.com/text-box

Генерирует случайные данные с помощью **faker**:
- полное имя, email, текущий и постоянный адрес

После Submit проверяет, что блок вывода содержит ровно те данные, что были введены.

---

### 2.4 — Tool Tips [`tests/tool-tips.spec.js`](tests/tool-tips.spec.js)
Страница: https://demoqa.com/tool-tips

Наводит курсор на каждый из 4 элементов и проверяет текст тултипа:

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
