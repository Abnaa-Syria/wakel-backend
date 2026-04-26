# Wakel Platform — Backend

> Node.js + Express.js REST API with Prisma ORM and MySQL.

## Architecture

The backend follows a **modular MVC + Service Layer** architecture:

```
backend/
├── prisma/
│   ├── schema.prisma         # Database schema (30+ models, enums, relations)
│   └── seed.js               # Demo data seeding
├── src/
│   ├── config/
│   │   ├── index.js          # Centralized env config with validation
│   │   ├── database.js       # Prisma client singleton
│   │   └── logger.js         # Winston logger
│   ├── common/
│   │   ├── constants/        # Enums and shared constants
│   │   ├── errors/           # Custom error classes (AppError, NotFoundError, etc.)
│   │   ├── helpers/          # Pagination, sorting, filtering, slug, asyncHandler
│   │   ├── responses/        # Standardized ApiResponse class
│   │   └── validators/       # Shared validation schemas & middleware
│   ├── middlewares/
│   │   ├── auth.js           # JWT authentication + role authorization
│   │   ├── errorHandler.js   # Global error handler + 404 handler
│   │   ├── rateLimiter.js    # Rate limiting (general + auth + OTP)
│   │   ├── upload.js         # Multer file upload (images, docs, videos)
│   │   └── adminLogger.js    # Admin action logging middleware
│   ├── docs/
│   │   └── swagger.js        # OpenAPI 3.0 config (auto-discovers from routes)
│   ├── modules/              # Feature modules (see below)
│   ├── app.js                # Express app with all middleware & routes
│   └── server.js             # Server entry + graceful shutdown
└── package.json
```

### Module Structure

Each module follows a consistent pattern:

```
modules/<module-name>/
├── <module>.routes.js        # Express routes + Swagger JSDoc annotations
├── <module>.controller.js    # Thin controllers (delegates to service)
├── <module>.service.js       # Business logic
└── <module>.validator.js     # Request validation schemas (where needed)
```

## Modules (32 total)

| Module | Description |
|--------|-------------|
| `auth` | Register, login, logout, refresh token, OTP, password reset |
| `users` | Admin user management |
| `clients` | Client profile management |
| `lawyers` | Lawyer listing/management (admin) |
| `lawyer-onboarding` | Multi-step lawyer onboarding flow |
| `lawyer-profiles` | Public/private lawyer profiles |
| `lawyer-documents` | Lawyer document uploads |
| `lawyer-education` | Lawyer education records |
| `lawyer-experience` | Lawyer work experience |
| `lawyer-certificates` | Lawyer certifications |
| `lawyer-media` | Profile images, office photos, intro videos |
| `countries` | Country taxonomy CRUD |
| `languages` | Language taxonomy CRUD |
| `governorates` | Governorate taxonomy CRUD |
| `areas` | Area taxonomy CRUD |
| `specializations` | Legal specialization taxonomy CRUD |
| `search` | Advanced lawyer search with filters |
| `requests` | Legal request CRUD (client + lawyer + admin views) |
| `request-attachments` | Request file attachments |
| `request-applications` | Lawyer proposals/applications to requests |
| `conversations` | Messaging conversations |
| `messages` | Chat messages within conversations |
| `notifications` | User notifications + admin broadcasts |
| `reviews` | Lawyer reviews with admin moderation |
| `plans` | Subscription plans CRUD |
| `subscriptions` | Lawyer subscription management |
| `payments` | Payment records (gateway-ready) |
| `faqs` | FAQ management |
| `dashboard-stats` | Admin dashboard statistics |
| `admin-action-logs` | Admin audit trail |
| `admin` | Admin hub endpoint |
| `settings` | System settings key-value store |
| `uploads` | General file upload endpoints |

## Setup

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env
# Edit .env with your MySQL connection string

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed demo data
npm run seed

# Start development server
npm run dev
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start with nodemon (hot reload) |
| `npm start` | Start production server |
| `npm run seed` | Run database seed |
| `npm run prisma:migrate` | Run Prisma migrations |
| `npm run prisma:generate` | Generate Prisma client |

## Environment Variables

See [`.env.example`](.env.example) for all required variables.

Key variables:
- `DATABASE_URL` — MySQL connection string
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — JWT signing secrets
- `PORT` — Server port (default: 5000)

## API Response Format

### Success
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

### Paginated
```json
{
  "success": true,
  "message": "...",
  "data": [ ... ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "totalItems": 100,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

### Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}
```

## Authentication

- **JWT Access Token** — Short-lived, sent in `Authorization: Bearer <token>`
- **JWT Refresh Token** — Long-lived, used to obtain new access tokens
- **Role-Based Access Control** — `SUPER_ADMIN`, `ADMIN`, `CLIENT`, `LAWYER`
- **OTP Verification** — Abstracted OTP service for email/phone verification
- **Rate Limiting** — Separate rate limits for auth and general endpoints

## Swagger / OpenAPI

Full API documentation available at:
- **Swagger UI**: `http://localhost:5000/api-docs`
- **JSON Spec**: `http://localhost:5000/api-docs.json`

All 113 endpoints are documented with request/response schemas, auth requirements, and parameter details.

## Database

- **MySQL 8.x** via Prisma ORM
- **30+ models** with proper foreign keys, indexes, and enums
- **Soft delete** on key entities
- **UUID primary keys**
- **Automatic timestamps** (`createdAt`, `updatedAt`)

## File Uploads

Upload abstraction supports:
- Profile images, office photos, intro videos
- Legal documents (ID, bar card, certificates)
- Request attachments, message attachments
- Configurable size limits and allowed MIME types
- Local storage (S3/cloud-ready via abstraction layer)

