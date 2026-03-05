# Aphorism Manager

A web application for storing, browsing and managing a collection of aphorisms. Built as a monorepo with a REST API backend and Next.js frontend.

## Features

- **View aphorisms** — Paginated table (20 per page)
- **CRUD operations** — Add, edit, delete aphorisms with validation (max 1000 chars)
- **Copy to clipboard** — One-click copy of aphorism text
- **Bilingual UI** — Russian (default) / English, preference saved in localStorage
- **Seed data** — Sample aphorisms on first deployment
- **Docker Compose** — Easy local deployment

## Tech Stack

| Layer    | Technology        | Version |
|----------|-------------------|---------|
| Frontend | Next.js           | 16.0.10 |
| Frontend | React             | 19.1.0  |
| Frontend | Tailwind CSS      | 4.1.4   |
| Frontend | next-intl         | 4.1.0   |
| Backend  | Node.js           | 22      |
| Backend  | Express           | 5.2.1   |
| Backend  | Mongoose          | 9.2.4   |
| Backend  | tsyringe (DI)     | 4.10.0  |
| Backend  | Zod               | 3.24.1  |
| Database | MongoDB           | 8       |
| Testing  | Vitest            | 3.0.5   |
| Testing  | React Testing Library | 16.3.2 |
| Testing  | Supertest         | 7.0.0   |

## Project Structure

```
/
├── apps/
│   ├── api/              # Express backend (REST API)
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── repositories/
│   │   │   ├── models/
│   │   │   ├── interfaces/
│   │   │   ├── middleware/
│   │   │   ├── routes/
│   │   │   └── __tests__/
│   │   └── seed/
│   └── web/              # Next.js frontend
│       └── src/
│           ├── app/
│           ├── api/
│           ├── components/
│           ├── i18n/
│           ├── messages/
│           └── __tests__/
├── docker-compose.yml
└── package.json
```

## Getting Started

### Docker (recommended)

```bash
docker compose up --build
```

This starts:

- MongoDB on port 27017
- API on http://localhost:3001
- Frontend on http://localhost:3000

The database is seeded with sample aphorisms on first start.

### Local Development

**Prerequisites:** Node.js 22+, MongoDB running on localhost:27017

```bash
# Install dependencies
npm install

# Start API (in one terminal)
cd apps/api
cp .env.example .env
npm run dev

# Start frontend (in another terminal)
cd apps/web
npm run dev
```

- API: http://localhost:3001  
- Frontend: http://localhost:3000

## Environment Variables

### Backend (`apps/api/.env`)

| Variable        | Default                                | Description                              |
|----------------|----------------------------------------|------------------------------------------|
| `MONGODB_URI`  | `mongodb://localhost:27017/aphorismdb` | MongoDB connection string                |
| `PORT`         | `3001`                                 | API server port                          |
| `SEED_ON_STARTUP` | `false`                             | Seed DB with sample aphorisms if empty   |
| `CORS_ORIGIN`  | `http://localhost:3000`               | Allowed CORS origin                      |

### Frontend (`apps/web`)

| Variable            | Default                 | Description        |
|---------------------|-------------------------|--------------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | Backend API URL    |

## API Endpoints

| Method  | Path                         | Description                      |
|---------|------------------------------|----------------------------------|
| `GET`   | `/api/aphorisms?offset=0&limit=20` | List aphorisms with pagination |
| `GET`   | `/api/aphorisms/:id`         | Get single aphorism              |
| `POST`  | `/api/aphorisms`             | Create aphorism (`{ text: string }`) |
| `PATCH` | `/api/aphorisms/:id`         | Update aphorism (`{ text: string }`) |
| `DELETE`| `/api/aphorisms/:id`         | Delete aphorism                  |

## Testing

```bash
# Backend tests (31 tests: unit + API integration)
cd apps/api && npm test

# Frontend tests (19 tests: component unit tests)
cd apps/web && npm test

# Type checking
cd apps/api && npm run typecheck
cd apps/web && npm run typecheck
```
