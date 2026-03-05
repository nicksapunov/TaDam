# Implementation Plan: Aphorism Manager

- **1. Инициализация monorepo и структуры проекта**
  - Создать корневой `package.json` с workspaces (`apps/web`, `apps/api`).
  - Создать папки `apps/web`, `apps/api` и базовые конфиги (TypeScript, .gitignore).
  - *Requirements: —, Design: §13.1 (Структура monorepo)*
- **2. Backend: базовая настройка Express и окружение**
  - Инициализировать `apps/api` с `package.json`, зафиксировать версии: express 5.2.1, mongoose 9.2.4, tsyringe 4.10.0, reflect-metadata 0.2.2, zod 3.24.1, cors 2.8.5, dotenv 16.4.7, helmet 8.0.0, express-async-errors 3.1.1.
  - Настроить TypeScript 5.7.2, точку входа (например `src/index.ts`), подключение dotenv, базовый Express-сервер с helmet и CORS.
  - *Requirements: —, Design: §4.2, §11 (Security), §7 (API base path)*
- **3. Backend: модель данных и Mongoose-схема**
  - Создать Mongoose-схему `Aphorism`: поля `text` (String, required, maxlength 1000, trim), `createdAt` (Date, default Date.now).
  - Добавить индекс по `createdAt` для порядка «новые в конце».
  - *Requirements: FR-11, Design: §6.1, §6.2*
- **4. Backend: DI-контейнер и интерфейс репозитория**
  - Подключить `reflect-metadata` при старте приложения.
  - Определить интерфейс `IAphorismRepository`: `findPaginated(offset, limit)`, `findById(id)`, `create(data)`, `update(id, data)`, `delete(id)`, `count()`.
  - Настроить tsyringe: регистрация контейнера, при необходимости — декораторы `@injectable`.
  - *Requirements: —, Design: §5.1 (IAphorismRepository, DI)*
- **5. Backend: AphorismRepository**
  - Реализовать `AphorismRepository` (implements `IAphorismRepository`): работа с Mongoose-моделью, маппинг в DTO `{ id, text, createdAt }`.
  - Зарегистрировать репозиторий в tsyringe.
  - *Requirements: —, Design: §5.1 (AphorismRepository)*
- **6. Backend: AphorismService**
  - Реализовать `AphorismService`: методы `getPaginated(offset, limit)`, `getById(id)`, `create(text)`, `update(id, text)`, `delete(id)`.
  - Внедрить валидацию через Zod: текст обязателен, не пустая строка после trim, длина ≤ 1000; при ошибке — выбрасывать ошибку валидации с деталями.
  - Зависимость: `IAphorismRepository` через конструктор; зарегистрировать сервис в tsyringe.
  - *Requirements: FR-4, FR-5, FR-11, Design: §5.1 (AphorismService), §7 (Валидация)*
- **7. Backend: AphorismController и маршруты**
  - Реализовать `AphorismController`: `getList`, `getById`, `create`, `update`, `remove`; разбор query (offset, limit), тела запроса; вызов сервиса; ответы JSON и коды (200, 201, 204, 400, 404, 500).
  - Подключить контроллер через tsyringe (resolve в роутере).
  - Зарегистрировать маршруты: GET `/api/aphorisms`, GET `/api/aphorisms/:id`, POST `/api/aphorisms`, PATCH `/api/aphorisms/:id`, DELETE `/api/aphorisms/:id`.
  - Добавить централизованный error-handler middleware (400, 404, 500 без деталей в production).
  - *Requirements: FR-1, Design: §5.1 (AphorismController), §7 (API Contracts), §9 (Error Handling)*
- **8. Backend: подключение MongoDB и переменные окружения**
  - Подключить Mongoose к БД по `MONGODB_URI` при старте приложения.
  - Документировать в README или .env.example переменные: `MONGODB_URI`, опционально `PORT`, `SEED_ON_STARTUP`.
  - *Requirements: —, Design: §13.2 (Переменные окружения)*
- **9. Backend: сид-данные**
  - Создать файл с стартовым набором афоризмов в репозитории: `apps/api/seed/aphorisms.json` (или `data.ts`) — массив строк.
  - Реализовать логику сида: при старте API (или по флагу/env) проверять, пуста ли коллекция; если пуста — вставлять записи из сид-файла.
  - *Requirements: FR-12, Design: §6.3, §13.1 (seed/)*
- **10. Frontend: инициализация Next.js и зависимости**
  - Инициализировать `apps/web` с Next.js 16.0.10+, React 19.2.4, Tailwind 4.2.0, @tailwindcss/postcss 4.2.0, next-intl 4.8.3.
  - Настроить App Router, PostCSS для Tailwind v4 (CSS-first, @theme в глобальном CSS при необходимости).
  - *Requirements: —, Design: §4.1*
- **11. Frontend: i18n (next-intl) и переключатель языка**
  - Создать словари `messages/ru.json`, `messages/en.json` с ключами для кнопок, заголовков, сообщений валидации, toast, пустого состояния.
  - Настроить next-intl: провайдер, получение локали из `localStorage` (и сохранение при переключении).
  - Реализовать переключатель языка в шапке (RU | EN); при выборе — обновить локаль и сохранить в localStorage.
  - *Requirements: FR-7, FR-8, FR-9, US-6, Design: §5.2 (i18n), §8.6*
- **12. Frontend: API-клиент**
  - Создать модуль `api/aphorisms.ts`: функции `fetchAphorisms(page, limit)`, `createAphorism(text)`, `updateAphorism(id, text)`, `deleteAphorism(id)`.
  - Базовый URL API из `NEXT_PUBLIC_API_URL`; использование `fetch`, обработка ошибок (сеть, 400, 404).
  - *Requirements: —, Design: §5.2 (API-слой), §13.2 (NEXT_PUBLIC_API_URL)*
- **13. Frontend: главная страница и загрузка списка**
  - Реализовать главную страницу: запрос `GET /api/aphorisms?offset=0&limit=20` при загрузке.
  - Отобразить таблицу с колонками: текст афоризма, действия (места под кнопки).
  - Реализовать пагинацию: кнопки/ссылки «следующая / предыдущая страница», расчёт страниц из `total` и `limit=20`.
  - При пустом списке показывать сообщение «Афоризмов пока нет» (из i18n) и кнопку добавления.
  - *Requirements: US-1, FR-1, FR-10, Design: §5.2 (Страницы), §8.1*
- **14. Frontend: строка таблицы и кнопка «Скопировать»**
  - Компонент строки таблицы: текст афоризма, кнопка «Скопировать», кнопки «Редактировать» и «Удалить» (пока без логики или заглушки).
  - По клику «Скопировать»: `navigator.clipboard.writeText(text)` с fallback на `document.execCommand('copy')`; показ визуального подтверждения (toast «Скопировано» или смена иконки на короткое время).
  - *Requirements: US-2, FR-2, FR-3, Design: §5.2 (Компоненты), §8.2, §9 (Clipboard fallback)*
- **15. Frontend: модальное окно добавления афоризма**
  - Кнопка «Добавить афоризм» открывает модалку с полем ввода текста и кнопками «Сохранить» / «Отмена».
  - Валидация на клиенте: пустое поле и длина > 1000 — сообщение об ошибке из i18n; при успехе — POST `/api/aphorisms`, закрытие модалки, обновление списка (перезапрос или добавление в state), toast «Сохранено».
  - Обработка 400 от API — отображение сообщения с сервера в форме.
  - *Requirements: US-3, FR-4, Design: §5.2 (модальные окна), §8.3*
- **16. Frontend: модальное окно редактирования афоризма**
  - Кнопка «Редактировать» открывает модалку с полем, предзаполненным текущим текстом афоризма.
  - Валидация как при добавлении; «Сохранить» — PATCH `/api/aphorisms/:id`; при успехе — обновить строку в таблице, закрыть модалку, toast. «Отмена» — закрыть без запроса.
  - *Requirements: US-4, FR-5, Design: §8.4*
- **17. Frontend: диалог подтверждения удаления**
  - Кнопка «Удалить» открывает диалог с текстом «Вы уверены, что хотите удалить этот афоризм?» (из i18n) и кнопками «Подтвердить» / «Отмена».
  - Подтверждение — DELETE `/api/aphorisms/:id`; при 204 — убрать строку из списка или перезапросить страницу, toast. Отмена — закрыть диалог.
  - *Requirements: US-5, FR-6, Design: §5.2 (диалоги), §8.5*
- **18. Frontend: тосты и оформление**
  - Реализовать или подключить компонент toast-уведомлений (успех копирования, сохранения, удаления; ошибка сети/валидации).
  - Привести UI к минималистичному стилю: типографика для текста афоризмов, адаптивная таблица (десктоп, планшет, мобильные).
  - *Requirements: Design Considerations (стиль, типографика, адаптивность), §9 (сеть, clipboard)*
- **19. Docker: сборка и запуск**
  - Добавить `Dockerfile` для `apps/api` (Node 22, сборка TypeScript, запуск); `Dockerfile` для `apps/web` (Next.js build, run).
  - Составить `docker-compose.yml`: сервисы `mongodb` (mongo:8, volume), `api` (build apps/api, MONGODB_URI, SEED_ON_STARTUP, depends_on mongodb, порт 3001), `web` (build apps/web, NEXT_PUBLIC_API_URL=[http://localhost:3001](http://localhost:3001), depends_on api, порт 3000).
  - Проверить порядок запуска и доступность API с фронта.
  - *Requirements: —, Design: §13.2*
- **20. Backend: unit-тесты (Service, Repository)**
  - Unit-тесты для `AphorismService`: валидация (пустой текст, >1000 символов), вызовы репозитория (мок IAphorismRepository).
  - Unit-тесты для `AphorismRepository`: с in-memory MongoDB или mongoose memory server — findPaginated, create, update, delete, count.
  - Использовать Vitest 3.0.5; зависимости через DI с подменами.
  - *Requirements: —, Design: §12 (Backend unit)*
- **21. Backend: API-тесты (Supertest)**
  - Тесты через Vitest + Supertest: GET list (пустой, с данными, пагинация), POST/PATCH валидация (пусто, >1000), 404 при PATCH/DELETE по несуществующему id, успешные create/update/delete.
  - *Requirements: —, Design: §12 (Backend API)*
- **22. Frontend: unit-тесты компонентов**
  - Тесты (Vitest + React Testing Library): таблица (отображение списка, пустое состояние), форма добавления/редактирования (валидация), кнопки копирования; моки для API.
  - *Requirements: —, Design: §12 (Frontend unit)*
- **23. Финализация: README, линтеры, проверка критериев**
  - README в корне и/или в apps: как запускать локально (npm/pnpm в apps), как запускать через Docker; описание переменных окружения.
  - При необходимости: ESLint/Prettier, проверка соответствия PRD (User Stories, FR) и TDD (версии, контракты API).
  - *Requirements: все FR, US; Design: §4 (версии), §7 (API)*

---

## Зависимости между задачами


| Задача | Зависит от                                 |
| ------ | ------------------------------------------ |
| 2      | 1                                          |
| 3      | 1                                          |
| 4      | 1                                          |
| 5      | 3, 4                                       |
| 6      | 4, 5                                       |
| 7      | 6, 2                                       |
| 8      | 2, 3                                       |
| 9      | 5, 8                                       |
| 10     | 1                                          |
| 11     | 10                                         |
| 12     | 10                                         |
| 13     | 10, 11, 12                                 |
| 14     | 13, 11                                     |
| 15     | 13, 12, 11, 18 (toast)                     |
| 16     | 14, 12, 11, 18                             |
| 17     | 14, 12, 11, 18                             |
| 18     | 11                                         |
| 19     | 7, 9, 13 (минимально работающие app и api) |
| 20     | 6, 5                                       |
| 21     | 7, 8                                       |
| 22     | 13–18                                      |
| 23     | 19, 21, 22 (по возможности)                |


---

## Сводка по PRD


| ID    | Описание                          | Задачи       |
| ----- | --------------------------------- | ------------ |
| US-1  | Просмотр списка с пагинацией      | 13           |
| US-2  | Копирование в буфер               | 14           |
| US-3  | Добавление афоризма               | 15           |
| US-4  | Редактирование                    | 16           |
| US-5  | Удаление с подтверждением         | 17           |
| US-6  | Переключение языка                | 11           |
| FR-1  | Таблица, пагинация 20             | 7, 13        |
| FR-2  | Строка: текст + кнопки            | 14, 16, 17   |
| FR-3  | Копирование + подтверждение       | 14           |
| FR-4  | Форма добавления, валидация       | 6, 15        |
| FR-5  | Форма редактирования              | 6, 16        |
| FR-6  | Диалог подтверждения удаления     | 17           |
| FR-7  | Язык по умолчанию RU              | 11           |
| FR-8  | Переключатель RU/EN, localStorage | 11           |
| FR-9  | Локализация только UI             | 11           |
| FR-10 | Пустая база: сообщение + кнопка   | 13           |
| FR-11 | Лимит 1000 символов               | 3, 6, 15, 16 |
| FR-12 | Сид при развёртывании             | 9            |


