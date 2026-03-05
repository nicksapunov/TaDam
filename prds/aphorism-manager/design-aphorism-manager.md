# Technical Design Document: Aphorism Manager

**Версия:** 1  
**Дата:** 2025-03-05  
**Ссылка на PRD:** [prd-aphorism-manager.md](./prd-aphorism-manager.md)

---

## 1. Overview / Контекст

**Цель:** Реализовать веб-приложение для хранения, просмотра и управления коллекцией афоризмов согласно PRD «Менеджер афоризмов».

**Ограничения:**
- Публичный сайт без авторизации.
- Модель данных: только текст афоризма (макс. 1000 символов), без автора/категорий/тегов.
- Интерфейс: RU по умолчанию, переключатель RU/EN; язык в `localStorage`.
- Бэкенд: Node.js + Express; БД: MongoDB (Mongoose).
- Фронтенд: React, Next.js, Tailwind CSS.
- Обязательное использование паттерна **Dependency Injection** на бэкенде.
- **Репозиторий:** один (monorepo: `apps/web`, `apps/api`). Развёртывание — Docker, локально. Стартовый набор афоризмов хранится в репозитории (`apps/api/seed/`), без выгрузки вовне.

**Стек (фиксированные версии):** см. раздел «Версии библиотек» ниже.

---

## 2. Current Architecture & Codebase Summary

Проект **greenfield**: репозиторий не содержит готового приложения (нет `package.json` в корне, нет существующих API/БД). Релевантны только PRD и папка с правилами Vercel React best practices (`.agents/skills/vercel-react-best-practices/`). Исходный код писать не требуется — только дизайн.

**Итог:** текущей архитектуры нет; проектируется с нуля.

---

## 3. Proposed Architecture / High-Level Design

```mermaid
flowchart TB
  subgraph Client["Frontend (Next.js)"]
    UI[Pages / UI Components]
    API_Client[API Client / fetch]
    i18n[next-intl]
    UI --> API_Client
    UI --> i18n
  end

  subgraph Backend["Backend (Node.js + Express)"]
    Router[Express Router]
    Controllers[Controllers]
    Services[Services]
    Repo[AphorismRepository]
    Router --> Controllers
    Controllers --> Services
    Services --> Repo
  end

  subgraph DI["Dependency Injection (tsyringe)"]
    Container[DI Container]
    Container --> Controllers
    Container --> Services
    Container --> Repo
  end

  subgraph Data["Data"]
    MongoDB[(MongoDB)]
    Repo --> MongoDB
  end

  API_Client -->|REST| Router
```

**Разделение:**
- **Один репозиторий (monorepo):** приложение и API живут в одном репо; развёртывание — Docker, локально (на текущем этапе).
- **Frontend:** Next.js App Router, React 19, Tailwind CSS v4, next-intl. Обращения к API через `fetch` к backend-сервису (в Docker — по внутреннему имени сервиса/порту; CORS настроен на origin фронтенда).
- **Backend:** Node.js-приложение на Express 5 в том же репо; контроллеры → сервисы → репозиторий; все зависимости через **tsyringe**.
- **БД:** MongoDB в отдельном контейнере; доступ только через Mongoose и репозиторий.

---

## 4. Версии библиотек

Использовать **строго** указанные ниже версии (при необходимости зафиксировать в `package.json` без `^`/`~`).

### 4.1. Frontend (Next.js-приложение)

| Пакет | Версия | Назначение |
|-------|--------|------------|
| next | **16.0.10** (или 16.x ≥ 16.0.10) | Фреймворк, App Router, RSC |
| react | **19.2.4** | UI |
| react-dom | **19.2.4** | Рендер в DOM |
| tailwindcss | **4.2.0** | Стили, утилитарная вёрстка |
| @tailwindcss/postcss | **4.2.0** | Интеграция Tailwind с PostCSS (Next.js) |
| next-intl | **4.8.3** | i18n (RU/EN), словари, сохранение локали |

**Примечания:** Next.js 16.0.10+ — из-за патчей безопасности RSC (декабрь 2025). Tailwind v4 — CSS-first конфигурация, без `tailwind.config.js`; настройка через `@theme` в глобальном CSS.

### 4.2. Backend (Node.js + Express)

| Пакет | Версия | Назначение |
|-------|--------|------------|
| express | **5.2.1** | HTTP-сервер, маршрутизация |
| mongoose | **9.2.4** | ODM для MongoDB |
| tsyringe | **4.10.0** | Контейнер DI, внедрение зависимостей |
| reflect-metadata | **0.2.2** | Метаданные для tsyringe (обязательная зависимость) |
| zod | **3.24.1** | Валидация тел запросов (длина текста, пустота) |
| typescript | **5.7.2** | Типы и компиляция |

**Среда:** Node.js **22.x LTS** (или 20.x LTS); Express 5 требует Node.js ≥ 18.

### 4.3. Дополнительные (по усмотрению)

| Пакет | Версия | Назначение |
|-------|--------|------------|
| cors | **2.8.5** | CORS для запросов с фронтенда |
| dotenv | **16.4.7** | Переменные окружения (.env) |
| helmet | **8.0.0** | Заголовки безопасности HTTP |
| express-async-errors | **3.1.1** | Проброс async-ошибок в Express (избежание лишнего try/catch) |

**Тестирование (backend):**
- vitest: **3.0.5**
- supertest: **7.0.0** — HTTP-тесты API
- @types/supertest: **6.0.2** (dev)

**Тестирование (frontend):**
- vitest: **3.0.5**
- @testing-library/react: **16.0.1**
- @vitejs/plugin-react: **4.3.4** (для Vitest)
- playwright: **1.49.1** — E2E (опционально в первой версии)

Устаревшие/не использовать: Next.js 14 и ниже для нового кода, Express 4.x, Mongoose 7 и ниже, Tailwind v2/v3 (для нового проекта брать v4).

**Пример фиксации версий (без диапазонов):**

```json
// Frontend (package.json)
"dependencies": {
  "next": "16.0.10",
  "react": "19.2.4",
  "react-dom": "19.2.4",
  "tailwindcss": "4.2.0",
  "@tailwindcss/postcss": "4.2.0",
  "next-intl": "4.8.3"
}

// Backend (package.json)
"dependencies": {
  "express": "5.2.1",
  "mongoose": "9.2.4",
  "tsyringe": "4.10.0",
  "reflect-metadata": "0.2.2",
  "zod": "3.24.1",
  "cors": "2.8.5",
  "dotenv": "16.4.7",
  "helmet": "8.0.0",
  "express-async-errors": "3.1.1"
}
```

---

## 5. Components & Interfaces

### 5.1. Backend (с DI)

- **AphorismController**  
  Ответственность: приём HTTP-запросов, разбор параметров/тела, вызов сервиса, формирование ответа (JSON).  
  Интерфейс: методы `getList`, `getById`, `create`, `update`, `remove`; зависимости: `AphorismService` (через конструктор).

- **AphorismService**  
  Ответственность: бизнес-логика (валидация длины/пустоты через Zod), оркестрация вызовов репозитория.  
  Интерфейс: `getPaginated(offset, limit)`, `getById(id)`, `create(text)`, `update(id, text)`, `delete(id)`. Зависимость: `IAphorismRepository` (интерфейс, реализация — репозиторий).

- **IAphorismRepository** (интерфейс)  
  Методы: `findPaginated(offset, limit)`, `findById(id)`, `create(data)`, `update(id, data)`, `delete(id)`, `count()`.

- **AphorismRepository**  
  Реализация `IAphorismRepository`: работа с Mongoose-моделью `Aphorism`, маппинг в доменные DTO.

- **Aphorism** (Mongoose schema)  
  Поля: `_id`, `text` (String, maxlength 1000, required), `createdAt` (Date, default Date.now). Индекс по `createdAt` для порядка «новые в конце».

Регистрация в tsyringe: при старте приложения регистрировать реализации (Repository, Service, Controller) и разрешать контроллеры в роутере через `container.resolve(AphorismController)` (или аналогичный механизм), чтобы все зависимости шли через конструкторы.

### 5.2. Frontend

- **Страницы:** главная (таблица + пагинация), без отдельной страницы для одного афоризма (по PRD).
- **Компоненты:** таблица афоризмов, строка таблицы (текст + кнопки Копировать / Редактировать / Удалить), модальные окна (добавление, редактирование, подтверждение удаления), переключатель языка (RU | EN), toast-уведомления.
- **API-слой:** один модуль (например, `api/aphorisms.ts`) с функциями: `fetchAphorisms(page, limit)`, `createAphorism(text)`, `updateAphorism(id, text)`, `deleteAphorism(id)`. Внутри — `fetch` к backend API.
- **i18n:** next-intl; словари `messages/ru.json`, `messages/en.json`; ключи для кнопок, заголовков, сообщений валидации и toast; локаль из `localStorage` (или из next-intl provider), без изменения текста афоризмов.

---

## 6. Data Model & DB Changes

### 6.1. MongoDB: коллекция `aphorisms`

| Поле | Тип | Ограничения |
|------|-----|-------------|
| _id | ObjectId | по умолчанию |
| text | string | обязательный, max 1000 символов |
| createdAt | Date | по умолчанию Date.now |

### 6.2. Mongoose-схема (псевдокод)

```javascript
const aphorismSchema = new Schema({
  text: { type: String, required: true, maxlength: 1000, trim: true },
  createdAt: { type: Date, default: Date.now }
});
aphorismSchema.index({ createdAt: 1 });
```

Миграции: в первой версии миграций как отдельных скриптов не требуется; сид выполняется при старте приложения (см. раздел 12).

### 6.3. Сид

При первом развёртывании (или по флагу/env) выполнять сид: вставка стартового набора афоризмов в `aphorisms`, если коллекция пуста. **Стартовый набор афоризмов хранится в репозитории** — один файл в коде (например, `apps/api/seed/aphorisms.json` или `apps/api/seed/data.ts` с массивом строк). Никакой выгрузки во внешнее хранилище или подгрузки извне не предусмотрено.

---

## 7. API / Contracts

Базовый путь: `/api/aphorisms` (или префикс, например `/api/v1/aphorisms`).

| Метод | Путь | Описание | Тело (JSON) | Ответ |
|-------|------|----------|-------------|--------|
| GET | /api/aphorisms | Список с пагинацией | — | `{ items: Aphorism[], total: number }` |
| GET | /api/aphorisms/:id | Один афоризм | — | Aphorism или 404 |
| POST | /api/aphorisms | Создать | `{ text: string }` | 201 + Aphorism |
| PATCH | /api/aphorisms/:id | Обновить | `{ text: string }` | 200 + Aphorism |
| DELETE | /api/aphorisms/:id | Удалить | — | 204 |

**Query для GET /api/aphorisms:** `offset`, `limit` (например, `limit=20`, `offset=0` для первой страницы). По умолчанию `limit=20`, `offset=0`.

**Тип Aphorism (ответ):** `{ id: string, text: string, createdAt: string }` (ISO date).

**Валидация (Zod):** текст обязателен, не пустая строка после trim, длина ≤ 1000. При ошибке — 400 с телом `{ error: string, details?: object }`.

**Коды ошибок:** 400 — валидация; 404 — афоризм не найден; 500 — внутренняя ошибка (без раскрытия деталей в production).

---

## 8. Data & Control Flows

### 8.1. Просмотр списка (US-1)

1. Пользователь открывает главную страницу.
2. Next.js загружает данные: запрос к backend `GET /api/aphorisms?offset=0&limit=20`.
3. Backend: Controller → Service → Repository → MongoDB; возврат `{ items, total }`.
4. Фронт рендерит таблицу и пагинацию (расчёт страниц из `total` и `limit`).
5. При смене страницы: новый запрос с `offset=(page-1)*20`, обновление списка.

### 8.2. Копирование (US-2)

1. Клик по «Скопировать» в строке.
2. Вызов `navigator.clipboard.writeText(aphorismText)`; при неудаче — fallback `document.execCommand('copy')`.
3. Показать toast «Скопировано» (или смена иконки на короткое время).

### 8.3. Добавление (US-3)

1. Кнопка «Добавить афоризм» → открытие модалки с полем ввода.
2. Ввод текста, кнопка «Сохранить» → валидация на клиенте (пусто / длина > 1000); при ошибке — сообщение в форме.
3. POST `/api/aphorisms` с `{ text }`. При 400 — показать сообщение с сервера; при 201 — закрыть модалку, обновить список (дозапрос или добавление в state), toast «Сохранено».

### 8.4. Редактирование (US-4)

1. Кнопка «Редактировать» → модалка с полем, предзаполненным текущим текстом.
2. Изменение текста, «Сохранить» — валидация как при добавлении; PATCH `/api/aphorisms/:id`. При успехе — обновить строку в таблице, закрыть модалку, toast.
3. «Отмена» — закрыть модалку без запроса.

### 8.5. Удаление (US-5)

1. Кнопка «Удалить» → диалог подтверждения «Вы уверены?».
2. Подтверждение → DELETE `/api/aphorisms/:id`; при успехе (204) — убрать строку из списка / перезапросить страницу, toast.
3. Отмена — закрыть диалог без запроса.

### 8.6. Переключение языка (US-6)

1. Переключатель в шапке (RU | EN) меняет локаль next-intl и сохраняет её в `localStorage`.
2. При загрузке страницы читать локаль из `localStorage` и передавать в провайдер next-intl. Тексты афоризмов не трогать.

---

## 9. Error Handling & Edge Cases

- **Пустая БД:** GET возвращает `{ items: [], total: 0 }`; фронт показывает «Афоризмов пока нет» и кнопку добавления (FR-10).
- **Валидация:** пустой текст или > 1000 символов — 400, единый формат `{ error: "Validation failed", details: { text?: string } }`; фронт отображает сообщение рядом с полем или в toast.
- **404:** несуществующий id при GET/PATCH/DELETE — ответ 404, фронт — сообщение или обновление списка.
- **Сеть:** при ошибке запроса на фронте — toast «Ошибка сети» / «Не удалось выполнить действие».
- **Clipboard:** если `navigator.clipboard` недоступен — fallback на `document.execCommand('copy')`; при неудаче — toast «Не удалось скопировать».
- **Backend:** необработанные исключения — централизованный error-handler Express (через middleware), ответ 500 без деталей в production.

---

## 10. Performance & Scalability

- **Пагинация:** только серверная; размер страницы 20 (настраиваемо через query). Индекс MongoDB по `createdAt` для быстрого skip/limit.
- **Кеш:** в первой версии не требуется; при росте нагрузки можно добавить HTTP Cache-Control для GET-списка или кеш в памяти для счётчика `total` с коротким TTL.
- **Целевые метрики:** время ответа API < 200 ms для списка при типичном объёме (до тысяч записей).

---

## 11. Security & Compliance

- **Авторизация:** нет (публичный сайт по PRD).
- **Заголовки:** использовать Helmet для базовых заголовков безопасности.
- **CORS:** настроить `cors` только на origin фронтенда (или Next.js origin при раздельном деплое).
- **Ввод:** валидация и санитизация на бэкенде (Zod + maxlength в схеме); защита от слишком больших тел (limit в Express).
- **PII:** афоризмы не считаются персональными данными по PRD; отдельные меры GDPR не определены.

---

## 12. Testing Strategy

- **Backend unit:** Vitest; тестировать сервис (валидация, вызовы репозитория) и репозиторий (с in-memory MongoDB или mongoose memory server) с подменами через DI.
- **Backend API:** Vitest + Supertest; сценарии: GET list (пустой/с данными, пагинация), POST/PATCH валидация (пусто, >1000), 404 при PATCH/DELETE, успешные create/update/delete.
- **Frontend unit:** Vitest + React Testing Library; компоненты (кнопки, форма, отображение списка), моки для API.
- **E2E (опционально):** Playwright — сценарии из PRD (просмотр, копирование, добавление, редактирование, удаление, переключение языка). В первой версии можно отложить.
- **Покрытие:** целевой минимум 80% для сервисов и API-роутов; критичные пути (create/update/delete, валидация) — обязательно покрыты.

---

## 13. Deployment & Migration Plan

**Один репозиторий (monorepo), развёртывание в Docker (локально).**

### 13.1. Структура monorepo

```
/
├── apps/
│   ├── web/          # Next.js (frontend)
│   │   ├── package.json
│   │   ├── src/
│   │   └── ...
│   └── api/          # Express (backend)
│       ├── package.json
│       ├── src/
│       ├── seed/
│       │   └── aphorisms.json   # стартовый набор афоризмов (в репо)
│       └── ...
├── package.json       # корневой (workspaces: apps/*)
├── docker-compose.yml
└── ...
```

Корневой `package.json` — npm/yarn/pnpm workspaces с `apps/web` и `apps/api`. Общие зависимости (TypeScript, линтеры) при необходимости выносить в корень или дублировать в приложениях.

### 13.2. Docker (локальный запуск)

- **Сервисы:** `web` (Next.js), `api` (Express), `mongodb` (официальный образ MongoDB).
- **Сборка:** для `web` — `next build` в образе; для `api` — `tsc` и `node dist/index.js` (или один бандл).
- **Сеть:** общая сеть Docker; `web` обращается к API по имени сервиса `api` (например, `http://api:3001`). Для доступа с хоста к фронту — проброс порта (например, 3000); к API при необходимости тоже проброс порта (например, 3001).
- **Переменные окружения:** `api` получает `MONGODB_URI` (например, `mongodb://mongodb:27017/aphorismdb`), опционально `SEED_ON_STARTUP=true` или сид только при пустой коллекции; `web` получает `NEXT_PUBLIC_API_URL` для `fetch` (на хосте — `http://localhost:3001`, внутри браузера пользователя — тот же URL при обращении к localhost).
- **Порядок запуска:** `mongodb` → `api` (с зависимостью от mongodb) → `web`. Сид выполняется при старте API (если коллекция пуста или по флагу).

Пример целевой конфигурации (без полного кода):

```yaml
# docker-compose.yml (идея)
services:
  mongodb:
    image: mongo:8
    ports: ["27017:27017"]
    volumes: [mongodb_data:/data/db]
  api:
    build: ./apps/api
    environment:
      MONGODB_URI: mongodb://mongodb:27017/aphorismdb
      SEED_ON_STARTUP: "true"
    depends_on: [mongodb]
    ports: ["3001:3001"]
  web:
    build: ./apps/web
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3001
    depends_on: [api]
    ports: ["3000:3000"]
volumes:
  mongodb_data:
```

### 13.3. Остальное

- **Миграции БД:** не требуются в v1; сид — единственное изменение данных при деплое.
- **Rollback:** откат на предыдущую версию образов; схема БД не меняется.

---

## 14. Risks & Mitigations

| Риск | Митигация |
|------|-----------|
| Спам/злоупотребление добавлением афоризмов | В PRD модерация не в scope; при необходимости позже добавить rate limit (express-rate-limit) или капчу |
| Рост объёма данных | Индекс по createdAt; при необходимости — курсорная пагинация вместо offset |
| Разные порты frontend и backend в Docker | CORS настроить на origin фронта (http://localhost:3000); во фронте базовый URL API из `NEXT_PUBLIC_API_URL` (http://localhost:3001) |

---

## 15. Open Questions / TBD

- Нет открытых вопросов по принятым решениям: один репозиторий (monorepo), развёртывание в Docker локально, стартовый набор афоризмов хранится в репозитории (`apps/api/seed/`).

---

**Конец TDD.**
