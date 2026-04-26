# Wakel Platform — API Reference

> Base URL: `http://localhost:5000/api/v1`
> Swagger UI: `http://localhost:5000/api-docs`
> Total Endpoints: **113**

---

## Authentication

All protected endpoints require:
```
Authorization: Bearer <access_token>
```

### Roles
| Role | Code |
|------|------|
| Super Admin | `SUPER_ADMIN` |
| Admin | `ADMIN` |
| Client | `CLIENT` |
| Lawyer | `LAWYER` |

---

## Standard Response Format

### Success
```json
{
  "success": true,
  "message": "Operation completed",
  "data": { ... }
}
```

### Paginated
```json
{
  "success": true,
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
  "message": "Error description",
  "errors": [{ "field": "email", "message": "Required" }]
}
```

---

## Common Query Parameters

| Param | Type | Description |
|-------|------|-------------|
| `page` | integer | Page number (default: 1) |
| `pageSize` | integer | Items per page (default: 20, max: 100) |
| `sortBy` | string | Field to sort by |
| `sortOrder` | string | `asc` or `desc` (default: desc) |
| `search` | string | Search keyword |

---

## 1. Auth Module

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| POST | `/auth/register/client` | No | — | Register a new client |
| POST | `/auth/register/lawyer` | No | — | Register a new lawyer |
| POST | `/auth/login` | No | — | Login with email/password |
| POST | `/auth/logout` | Yes | Any | Logout (invalidate refresh token) |
| GET | `/auth/me` | Yes | Any | Get current user profile |
| POST | `/auth/refresh-token` | No | — | Refresh access token |
| POST | `/auth/otp/send` | No | — | Send OTP code |
| POST | `/auth/otp/verify` | No | — | Verify OTP code |
| POST | `/auth/forgot-password` | No | — | Request password reset |
| POST | `/auth/reset-password` | No | — | Reset password with OTP |
| POST | `/auth/change-password` | Yes | Any | Change password |

### POST `/auth/register/client`
**Body:**
```json
{
  "email": "user@example.com",
  "password": "Password@123",
  "firstName": "Ahmed",
  "lastName": "Ali",
  "phone": "+966501234567",
  "countryId": "uuid"
}
```

### POST `/auth/login`
**Body:**
```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "...", "role": "CLIENT" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

---

## 2. Users Module (Admin)

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/users` | Yes | SUPER_ADMIN | List all users |
| GET | `/users/:id` | Yes | SUPER_ADMIN | Get user by ID |
| POST | `/users` | Yes | SUPER_ADMIN | Create a user |
| PUT | `/users/:id` | Yes | SUPER_ADMIN | Update a user |
| DELETE | `/users/:id` | Yes | SUPER_ADMIN | Delete a user |

**Query params:** `page`, `pageSize`, `search`, `role`, `isActive`

---

## 3. Clients Module

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/clients` | Yes | SUPER_ADMIN | List client profiles |
| GET | `/clients/:id` | Yes | SUPER_ADMIN | Get client profile |
| PUT | `/clients/:id` | Yes | SUPER_ADMIN | Update client profile |
| DELETE | `/clients/:id` | Yes | SUPER_ADMIN | Delete client profile |

---

## 4. Lawyers Module (Admin)

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/lawyers` | Yes | SUPER_ADMIN | List lawyer profiles |
| GET | `/lawyers/:id` | Yes | SUPER_ADMIN | Get lawyer details (includes docs, education, etc.) |
| PUT | `/lawyers/:id` | Yes | SUPER_ADMIN | Update lawyer |
| PATCH | `/lawyers/:id/verify` | Yes | SUPER_ADMIN | Approve/reject verification |
| PATCH | `/lawyers/:id/suspend` | Yes | SUPER_ADMIN | Suspend/activate lawyer |
| DELETE | `/lawyers/:id` | Yes | SUPER_ADMIN | Delete lawyer |

---

## 5. Lawyer Onboarding

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/lawyer-onboarding/status` | Yes | LAWYER | Get own onboarding status |
| PUT | `/lawyer-onboarding/step/:step` | Yes | LAWYER | Update onboarding step (1-5) |
| POST | `/lawyer-onboarding/submit` | Yes | LAWYER | Submit for review |
| PATCH | `/lawyer-onboarding/:id/approve` | Yes | SUPER_ADMIN | Approve onboarding |
| PATCH | `/lawyer-onboarding/:id/reject` | Yes | SUPER_ADMIN | Reject onboarding |

**Onboarding Steps:**
1. Personal/contact details
2. Professional details
3. Required documents
4. Education / experience / certificates
5. Media (profile image, office photos, intro video)

**Statuses:** `DRAFT` → `INCOMPLETE` → `SUBMITTED` → `UNDER_REVIEW` → `APPROVED` / `REJECTED`

---

## 6. Lawyer Profiles

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/lawyer-profiles/public` | No | — | List public lawyer profiles |
| GET | `/lawyer-profiles/public/:idOrSlug` | No | — | Get public profile by ID or slug |
| GET | `/lawyer-profiles/me` | Yes | LAWYER | Get own profile |
| PUT | `/lawyer-profiles/me` | Yes | LAWYER | Update own profile |
| PUT | `/lawyer-profiles/me/visibility` | Yes | LAWYER | Update visibility settings |

---

## 7. Lawyer Sub-Modules

### Documents
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/lawyer-documents` | Yes | LAWYER | List own documents |
| POST | `/lawyer-documents` | Yes | LAWYER | Upload document (multipart) |
| DELETE | `/lawyer-documents/:id` | Yes | LAWYER | Delete document |

### Education
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/lawyer-education` | Yes | LAWYER | List education records |
| POST | `/lawyer-education` | Yes | LAWYER | Add education |
| PUT | `/lawyer-education/:id` | Yes | LAWYER | Update education |
| DELETE | `/lawyer-education/:id` | Yes | LAWYER | Delete education |

### Experience
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/lawyer-experience` | Yes | LAWYER | List experience records |
| POST | `/lawyer-experience` | Yes | LAWYER | Add experience |
| PUT | `/lawyer-experience/:id` | Yes | LAWYER | Update experience |
| DELETE | `/lawyer-experience/:id` | Yes | LAWYER | Delete experience |

### Certificates
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/lawyer-certificates` | Yes | LAWYER | List certificates |
| POST | `/lawyer-certificates` | Yes | LAWYER | Add certificate |
| PUT | `/lawyer-certificates/:id` | Yes | LAWYER | Update certificate |
| DELETE | `/lawyer-certificates/:id` | Yes | LAWYER | Delete certificate |

### Media
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/lawyer-media` | Yes | LAWYER | List media files |
| POST | `/lawyer-media` | Yes | LAWYER | Upload media (image) |
| POST | `/lawyer-media/profile-image` | Yes | LAWYER | Upload/replace profile image |
| PUT | `/lawyer-media/:id` | Yes | LAWYER | Update media metadata |
| DELETE | `/lawyer-media/:id` | Yes | LAWYER | Delete media |

---

## 8. Search

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/search/lawyers` | No | — | Search lawyers |

**Query params:** `search`, `specializationId`, `governorateId`, `areaId`, `minRating`, `maxPrice`, `minPrice`, `minExperience`, `verifiedOnly`, `sortBy`, `page`, `pageSize`

---

## 9. Legal Requests

### Client Endpoints
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| POST | `/requests` | Yes | CLIENT | Create draft request |
| PUT | `/requests/:id/step/:step` | Yes | CLIENT | Update by step (1-3) |
| POST | `/requests/:id/publish` | Yes | CLIENT | Publish request |
| GET | `/requests/my` | Yes | CLIENT | List own requests |
| GET | `/requests/my/:id` | Yes | CLIENT | Get own request details |
| POST | `/requests/:id/cancel` | Yes | CLIENT | Cancel request |

### Lawyer Endpoints
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/requests/open` | Yes | LAWYER | Browse open requests |
| GET | `/requests/open/:id` | Yes | LAWYER | Get open request details |

### Admin Endpoints
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/requests/admin/all` | Yes | SUPER_ADMIN | List all requests |
| PATCH | `/requests/admin/:id/status` | Yes | SUPER_ADMIN | Update request status |

**Request Types:** `CONSULTATION`, `ATTENDANCE`
**Statuses:** `DRAFT`, `PUBLISHED`, `OPEN`, `UNDER_REVIEW`, `ASSIGNED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `REJECTED`, `EXPIRED`

---

## 10. Request Attachments

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| POST | `/request-attachments/:requestId` | Yes | CLIENT | Upload attachments (max 5) |
| GET | `/request-attachments/:requestId` | Yes | Any | List attachments |
| DELETE | `/request-attachments/:id` | Yes | CLIENT | Delete attachment |

---

## 11. Request Applications

### Lawyer Endpoints
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| POST | `/request-applications` | Yes | LAWYER | Submit proposal |
| POST | `/request-applications/:id/withdraw` | Yes | LAWYER | Withdraw application |
| GET | `/request-applications/my` | Yes | LAWYER | List own applications |
| POST | `/request-applications/:id/hide` | Yes | LAWYER | Hide request from feed |

### Client Endpoints
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| POST | `/request-applications/:id/accept` | Yes | CLIENT | Accept application |
| POST | `/request-applications/:id/reject` | Yes | CLIENT | Reject application |

### Admin Endpoints
| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/request-applications/admin/all` | Yes | SUPER_ADMIN | List all applications |

**Statuses:** `SUBMITTED`, `SHORTLISTED`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`

---

## 12. Conversations

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/conversations` | Yes | Any | List own conversations |
| GET | `/conversations/unread-count` | Yes | Any | Get unread message count |
| GET | `/conversations/:id` | Yes | Any | Get conversation details |
| POST | `/conversations` | Yes | Any | Create conversation |

---

## 13. Messages

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/messages/:conversationId` | Yes | Any | List messages |
| POST | `/messages/:conversationId` | Yes | Any | Send message |
| POST | `/messages/:conversationId/read` | Yes | Any | Mark messages as read |

---

## 14. Reviews

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| POST | `/reviews` | Yes | CLIENT | Create review |
| GET | `/reviews/my` | Yes | CLIENT | List own reviews |
| GET | `/reviews/lawyer/:lawyerProfileId` | No | — | Get lawyer reviews (public) |
| GET | `/reviews/admin/all` | Yes | SUPER_ADMIN | List all reviews (admin) |
| PATCH | `/reviews/admin/:id/moderate` | Yes | SUPER_ADMIN | Moderate review |
| DELETE | `/reviews/admin/:id` | Yes | SUPER_ADMIN | Delete review |

**Moderation Statuses:** `PENDING`, `APPROVED`, `REJECTED`, `HIDDEN`

---

## 15. Notifications

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/notifications` | Yes | Any | List own notifications |
| POST | `/notifications/:id/read` | Yes | Any | Mark as read |
| POST | `/notifications/read-all` | Yes | Any | Mark all as read |
| POST | `/notifications/broadcast` | Yes | SUPER_ADMIN | Send broadcast |

---

## 16. Plans

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/plans/public` | No | — | List active plans (public) |
| GET | `/plans` | Yes | SUPER_ADMIN | List all plans |
| GET | `/plans/:id` | Yes | SUPER_ADMIN | Get plan details |
| POST | `/plans` | Yes | SUPER_ADMIN | Create plan |
| PUT | `/plans/:id` | Yes | SUPER_ADMIN | Update plan |
| DELETE | `/plans/:id` | Yes | SUPER_ADMIN | Delete plan |

---

## 17. Subscriptions

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/subscriptions/current` | Yes | LAWYER | Get current subscription |
| POST | `/subscriptions/subscribe` | Yes | LAWYER | Subscribe to plan |
| POST | `/subscriptions/cancel` | Yes | LAWYER | Cancel subscription |
| GET | `/subscriptions/history` | Yes | LAWYER | Subscription history |
| GET | `/subscriptions/admin/all` | Yes | SUPER_ADMIN | List all subscriptions |

---

## 18. Payments

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/payments` | Yes | SUPER_ADMIN | List payments |
| GET | `/payments/revenue-summary` | Yes | SUPER_ADMIN | Revenue summary |
| GET | `/payments/:id` | Yes | SUPER_ADMIN | Payment details |
| POST | `/payments` | Yes | SUPER_ADMIN | Create payment |
| PATCH | `/payments/:id/complete` | Yes | SUPER_ADMIN | Mark completed |
| PATCH | `/payments/:id/fail` | Yes | SUPER_ADMIN | Mark failed |
| PATCH | `/payments/:id/refund` | Yes | SUPER_ADMIN | Refund payment |

---

## 19. FAQs

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/faqs/public` | No | — | List published FAQs |
| GET | `/faqs` | Yes | SUPER_ADMIN | List all FAQs |
| GET | `/faqs/:id` | Yes | SUPER_ADMIN | Get FAQ |
| POST | `/faqs` | Yes | SUPER_ADMIN | Create FAQ |
| PUT | `/faqs/:id` | Yes | SUPER_ADMIN | Update FAQ |
| DELETE | `/faqs/:id` | Yes | SUPER_ADMIN | Delete FAQ |

---

## 20. Taxonomy Modules

### Countries
| Method | URL | Auth | Role |
|--------|-----|------|------|
| GET | `/countries` | No | — |
| GET | `/countries/:id` | No | — |
| POST | `/countries` | Yes | SUPER_ADMIN |
| PUT | `/countries/:id` | Yes | SUPER_ADMIN |
| DELETE | `/countries/:id` | Yes | SUPER_ADMIN |

### Languages
| Method | URL | Auth | Role |
|--------|-----|------|------|
| GET | `/languages` | No | — |
| GET | `/languages/:id` | No | — |
| POST | `/languages` | Yes | SUPER_ADMIN |
| PUT | `/languages/:id` | Yes | SUPER_ADMIN |
| DELETE | `/languages/:id` | Yes | SUPER_ADMIN |

### Governorates
| Method | URL | Auth | Role |
|--------|-----|------|------|
| GET | `/governorates` | No | — |
| GET | `/governorates/:id` | No | — |
| POST | `/governorates` | Yes | SUPER_ADMIN |
| PUT | `/governorates/:id` | Yes | SUPER_ADMIN |
| DELETE | `/governorates/:id` | Yes | SUPER_ADMIN |

### Areas
| Method | URL | Auth | Role |
|--------|-----|------|------|
| GET | `/areas` | No | — |
| GET | `/areas/:id` | No | — |
| POST | `/areas` | Yes | SUPER_ADMIN |
| PUT | `/areas/:id` | Yes | SUPER_ADMIN |
| DELETE | `/areas/:id` | Yes | SUPER_ADMIN |

### Specializations
| Method | URL | Auth | Role |
|--------|-----|------|------|
| GET | `/specializations` | No | — |
| GET | `/specializations/:id` | No | — |
| POST | `/specializations` | Yes | SUPER_ADMIN |
| PUT | `/specializations/:id` | Yes | SUPER_ADMIN |
| DELETE | `/specializations/:id` | Yes | SUPER_ADMIN |

---

## 21. Dashboard Stats (Admin)

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/dashboard-stats/overview` | Yes | SUPER_ADMIN | Overview metrics |
| GET | `/dashboard-stats/monthly` | Yes | SUPER_ADMIN | Monthly stats |

---

## 22. Admin Action Logs

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/admin-logs` | Yes | SUPER_ADMIN | List audit logs |
| GET | `/admin-logs/entities` | Yes | SUPER_ADMIN | List entity types |
| GET | `/admin-logs/actions` | Yes | SUPER_ADMIN | List action types |

---

## 23. Settings

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/settings` | Yes | SUPER_ADMIN | Get all settings |
| GET | `/settings/group/:group` | Yes | SUPER_ADMIN | Get settings by group |
| GET | `/settings/:key` | Yes | SUPER_ADMIN | Get setting by key |
| PUT | `/settings/bulk` | Yes | SUPER_ADMIN | Bulk upsert settings |
| PUT | `/settings/:key` | Yes | SUPER_ADMIN | Upsert single setting |
| DELETE | `/settings/:key` | Yes | SUPER_ADMIN | Delete setting |

---

## 24. File Uploads

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| POST | `/uploads/image` | Yes | Any | Upload single image |
| POST | `/uploads/document` | Yes | Any | Upload single document |
| POST | `/uploads/video` | Yes | Any | Upload single video |
| POST | `/uploads/multiple` | Yes | Any | Upload multiple files |

---

## 25. Admin Hub

| Method | URL | Auth | Role | Description |
|--------|-----|------|------|-------------|
| GET | `/admin` | Yes | SUPER_ADMIN | Admin hub with endpoint links |

---

## Notes for Frontend Team

1. **Pagination**: All list endpoints accept `page` and `pageSize` query params
2. **Search**: Use `search` query param for keyword search
3. **Sorting**: Use `sortBy` and `sortOrder` query params
4. **Auth Header**: Always send `Authorization: Bearer <token>` for protected endpoints
5. **File Uploads**: Use `multipart/form-data` content type
6. **Error Handling**: Check `success` field in response; `errors` array has field-level details
7. **Rate Limiting**: Auth endpoints have stricter rate limits (5 req/15min for OTP)
8. **Refresh Token**: Call `/auth/refresh-token` when access token expires (401 response)

