# Wakel Platform — وّكل

> A production-grade legal services marketplace platform connecting clients with verified lawyers.

## Overview

Wakel is a full-stack legal services marketplace featuring:

- **Lawyer Directory & Search** — Advanced filtering by specialization, location, rating, and price
- **Legal Service Requests** — Multi-step request creation (consultations & attendance)
- **Lawyer Verification** — Admin-controlled onboarding and document verification
- **Proposal Marketplace** — Lawyers browse and apply to open legal requests
- **Internal Messaging** — Real-time-ready REST messaging between clients and lawyers
- **Ratings & Reviews** — Client reviews with admin moderation
- **Subscription Plans** — Monthly/yearly plans for lawyers
- **Super Admin Dashboard** — Full CRUD management of all platform entities

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js, Prisma ORM, MySQL |
| Admin Dashboard | React 18, Vite, Tailwind CSS, React Router |
| Auth | JWT (access + refresh tokens), Role-based access |
| API Docs | Swagger / OpenAPI 3.0 |
| File Uploads | Multer (local, S3-ready abstraction) |

## Project Structure

```
Waqel/
├── backend/                  # Express.js REST API
│   ├── prisma/               # Prisma schema & seed
│   ├── src/
│   │   ├── config/           # App config, DB, logger
│   │   ├── common/           # Shared helpers, errors, responses, validators
│   │   ├── middlewares/       # Auth, upload, rate-limit, error handler
│   │   ├── modules/          # Feature modules (MVC + service layer)
│   │   ├── docs/             # Swagger config
│   │   ├── app.js            # Express app setup
│   │   └── server.js         # Server entry point
│   └── package.json
├── admin-dashboard/          # React + Vite admin UI
│   ├── src/
│   │   ├── app/              # AuthContext, App router
│   │   ├── components/       # Reusable UI components
│   │   ├── layouts/          # Admin layout
│   │   ├── pages/            # All admin pages
│   │   ├── services/api/     # Axios-based API services
│   │   ├── hooks/            # Custom hooks
│   │   ├── utils/            # Constants, helpers
│   │   └── styles/           # Tailwind + Almarai font
│   └── package.json
└── README.md                 # This file
```

## Quick Start

### Prerequisites

- Node.js >= 18.x
- MySQL 8.x
- npm or yarn

### 1. Clone & Install

```bash
git clone <repo-url> && cd Waqel

# Backend
cd backend
cp .env.example .env          # Edit with your MySQL credentials
npm install

# Admin Dashboard
cd ../admin-dashboard
cp .env.example .env
npm install
```

### 2. Database Setup

```bash
cd backend

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed demo data
npm run seed
```

### 3. Run

```bash
# Terminal 1 — Backend
cd backend
npm run dev                   # http://localhost:5000

# Terminal 2 — Admin Dashboard
cd admin-dashboard
npm run dev                   # http://localhost:5173
```

### 4. Access

| Service | URL |
|---------|-----|
| Backend API | http://localhost:5000/api/v1 |
| Swagger Docs | http://localhost:5000/api-docs |
| Admin Dashboard | http://localhost:5173 |
| Health Check | http://localhost:5000/health |

### Demo Admin Login

```
Email: admin@wakel.com
Password: Admin@123456
```

## Actors & Roles

| Role | Description |
|------|-------------|
| `CLIENT` | End users seeking legal services |
| `LAWYER` | Verified legal professionals |
| `SUPER_ADMIN` | Platform administrators |

## API Versioning

All endpoints are prefixed with `/api/v1/`. See the full [API Reference](backend/docs/API_REFERENCE.md).

## Language & RTL

- **Default language**: Arabic (RTL)
- **Secondary language**: English (LTR)
- **Arabic font**: Almarai (loaded globally)
- All code, comments, routes, and docs are in English

## Documentation

- [Backend README](backend/README.md)
- [Admin Dashboard README](admin-dashboard/README.md)
- [API Reference](backend/docs/API_REFERENCE.md)
- [Swagger UI](http://localhost:5000/api-docs) (when running)

## License

Private — All rights reserved.

