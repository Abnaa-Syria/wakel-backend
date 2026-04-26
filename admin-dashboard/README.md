# Wakel Platform — Admin Dashboard

> React + Vite Super Admin Dashboard with RTL/Arabic-first design.

## Architecture

```
admin-dashboard/
├── public/
├── src/
│   ├── app/
│   │   ├── App.jsx           # Main router with protected routes
│   │   └── AuthContext.jsx   # Auth state management (Context API)
│   ├── components/
│   │   ├── common/           # Reusable UI components
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorState.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── PageHeader.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── StatsCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── filters/
│   │   │   └── SearchFilter.jsx
│   │   ├── layout/
│   │   │   ├── Header.jsx
│   │   │   └── Sidebar.jsx
│   │   └── tables/
│   │       └── DataTable.jsx
│   ├── hooks/
│   │   └── useDataFetcher.js # Generic data fetching hook
│   ├── layouts/
│   │   └── AdminLayout.jsx   # Main layout (sidebar + header + content)
│   ├── pages/
│   │   ├── admin-logs/       # Admin action logs
│   │   ├── auth/             # Login page
│   │   ├── clients/          # Client management
│   │   ├── dashboard/        # Overview dashboard
│   │   ├── faqs/             # FAQ management
│   │   ├── lawyers/          # Lawyer management + details
│   │   ├── notifications/    # Notifications & broadcasts
│   │   ├── plans/            # Plan management
│   │   ├── request-applications/ # Request applications
│   │   ├── requests/         # Legal request management
│   │   ├── reviews/          # Review moderation
│   │   ├── settings/         # System settings
│   │   ├── subscriptions/    # Subscription management
│   │   └── taxonomies/       # Countries, governorates, areas, specializations, languages
│   ├── routes/
│   │   └── ProtectedRoute.jsx
│   ├── services/api/
│   │   ├── client.js         # Axios instance with interceptors
│   │   ├── auth.js           # Auth API calls
│   │   ├── dashboard.js      # Dashboard stats
│   │   ├── clients.js        # Client management
│   │   ├── lawyers.js        # Lawyer management
│   │   ├── requests.js       # Request management
│   │   ├── requestApplications.js
│   │   ├── reviews.js        # Review management
│   │   ├── plans.js          # Plan management
│   │   ├── subscriptions.js  # Subscription management
│   │   ├── faqs.js           # FAQ management
│   │   ├── taxonomies.js     # Taxonomy CRUD
│   │   ├── notifications.js  # Notifications
│   │   ├── adminLogs.js      # Admin logs
│   │   ├── settings.js       # Settings
│   │   └── payments.js       # Payments
│   ├── utils/
│   │   └── constants.js      # Frontend constants
│   ├── styles/
│   │   └── index.css         # Tailwind + Almarai font
│   └── main.jsx              # App entry point
├── index.html                # HTML entry (dir="rtl" lang="ar")
├── vite.config.js
├── tailwind.config.js
└── package.json
```

## Features

### Admin Pages (15 modules)

| Page | Description |
|------|-------------|
| Dashboard | Overview stats (clients, lawyers, requests, reviews, revenue) |
| Clients | List, search, filter, view, activate/deactivate clients |
| Lawyers | List, search, filter, view details, approve/reject/suspend |
| Requests | List all legal requests, filter by status/type, admin status updates |
| Request Applications | View lawyer proposals/applications |
| Reviews | List reviews, approve/reject/hide moderation |
| Plans | Full CRUD for subscription plans with features |
| Subscriptions | View all subscriptions, filter by status |
| FAQs | Full CRUD for FAQ entries |
| Taxonomies | Tabbed CRUD for countries, languages, governorates, areas, specializations |
| Notifications | View notifications, send broadcast messages |
| Admin Logs | View admin action audit trail |
| Settings | System settings key-value management |

### Reusable Components

- **DataTable** — Sortable table with dynamic columns and actions
- **Pagination** — Page navigation with meta info
- **SearchFilter** — Debounced search input with filter support
- **Modal** — Overlay modal with close handling
- **ConfirmDialog** — Confirmation dialog for destructive actions
- **StatusBadge** — Color-coded status badges
- **StatsCard** — Dashboard metric cards
- **PageHeader** — Page title with action buttons
- **LoadingSpinner** / **EmptyState** / **ErrorState** — Loading states

## Setup

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env
# Edit VITE_API_BASE_URL if needed (default: http://localhost:5000/api/v1)

# Start development server
npm run dev
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server (http://localhost:5173) |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:5000/api/v1` | Backend API base URL |

## Language & RTL

- **Default**: Arabic (RTL) — `<html dir="rtl" lang="ar">`
- **Font**: Almarai (Google Fonts) for Arabic UI
- **Architecture**: Ready for multilingual support
- All code, routes, and variable names are in English

## Auth Flow

1. User navigates to `/login`
2. Submits email + password
3. Backend returns JWT access token + refresh token
4. Token stored in cookies via `js-cookie`
5. `AuthContext` provides user state globally
6. `ProtectedRoute` guards admin pages by role
7. Axios interceptor auto-attaches `Authorization` header

## Styling

- **Tailwind CSS** for utility-first styling
- **Almarai font** loaded via CSS `@font-face`
- Custom color palette via Tailwind config
- Responsive sidebar layout

## API Integration

All API calls go through `services/api/client.js` which provides:
- Base URL from env
- Auto JWT token attachment
- Error interceptor with toast notifications
- Response/request logging in development

