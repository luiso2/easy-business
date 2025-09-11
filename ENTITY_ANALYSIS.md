# Entity Analysis - Easy Business Subscription

## Database Entities vs Frontend vs API Status

### ✅ Complete Entities (Database + Frontend + API)

| Entity | Database Table | Frontend Page | API Endpoints | Status |
|--------|---------------|---------------|---------------|--------|
| **Benefits** | `benefits_catalog` | `/admin/benefits` | `/api/benefits` (CRUD) | ✅ Complete |
| **Customers** | `customers` | `/admin/customers` | `/api/customers` (GET, POST)<br>`/api/customers/[id]` (GET, PUT, DELETE) | ✅ Complete |
| **Employees** | `users` (role=employee) | `/admin/employees` | `/api/employees` (GET, POST)<br>`/api/employees/[id]` (GET, PUT, DELETE) | ✅ Complete |
| **Templates** | In-memory | `/admin/templates` | `/api/templates` (GET, POST)<br>`/api/templates/[id]/benefits` | ✅ Complete |
| **Auth** | `users` | `/admin/auth` | `/api/auth/login`<br>`/api/auth/register`<br>`/api/auth/logout`<br>`/api/auth/me` | ✅ Complete |

### ⚠️ Partial Implementation (Missing API)

| Entity | Database Table | Frontend Page | Missing API | Priority |
|--------|---------------|---------------|-------------|----------|
| **Coupons** | `coupons` | `/admin/coupons` | `/api/coupons` (CRUD) | HIGH |
| **Subscriptions** | `subscriptions` | `/admin/subscriptions` | `/api/subscriptions` (CRUD) | HIGH |
| **Plans** | `subscription_plans` | `/admin/plans` | `/api/plans` (CRUD) | HIGH |
| **Reports** | Multiple tables | `/admin/reports` | `/api/reports` endpoints | MEDIUM |
| **Email** | - | `/admin/email` | `/api/email` endpoints | MEDIUM |
| **Settings** | `businesses` | `/admin/settings` | `/api/settings` (partial) | MEDIUM |
| **Integrations** | `businesses` (fields) | `/admin/integrations` | `/api/integrations` | LOW |

### 📊 Database Entities Summary

1. **benefits_catalog** ✅ - API Complete
2. **businesses** ⚠️ - Partial API (only settings)
3. **coupons** ❌ - No API
4. **credit_transactions** ⚠️ - Partial (redeem, balance only)
5. **customer_benefits** ❌ - No direct API
6. **customers** ✅ - API Complete
7. **employee_locations** ❌ - No API
8. **migrations** - (System table)
9. **redemptions** ❌ - No API
10. **subscription_plans** ❌ - No API
11. **subscriptions** ❌ - No API
12. **users** ✅ - API Complete (via employees/auth)

## Required API Implementations

### 1. Coupons API (`/api/coupons`)
```typescript
// Required endpoints:
GET    /api/coupons           - List all coupons
POST   /api/coupons           - Create coupon
GET    /api/coupons/[id]      - Get specific coupon
PUT    /api/coupons/[id]      - Update coupon
DELETE /api/coupons/[id]      - Delete coupon
POST   /api/coupons/validate  - Validate coupon code
```

### 2. Subscriptions API (`/api/subscriptions`)
```typescript
// Required endpoints:
GET    /api/subscriptions           - List all subscriptions
POST   /api/subscriptions           - Create subscription
GET    /api/subscriptions/[id]      - Get specific subscription
PUT    /api/subscriptions/[id]      - Update subscription
DELETE /api/subscriptions/[id]      - Cancel subscription
POST   /api/subscriptions/[id]/pause   - Pause subscription
POST   /api/subscriptions/[id]/resume  - Resume subscription
```

### 3. Subscription Plans API (`/api/plans`)
```typescript
// Required endpoints:
GET    /api/plans           - List all plans
POST   /api/plans           - Create plan
GET    /api/plans/[id]      - Get specific plan
PUT    /api/plans/[id]      - Update plan
DELETE /api/plans/[id]      - Delete plan
```

### 4. Redemptions API (`/api/redemptions`)
```typescript
// Required endpoints:
GET    /api/redemptions           - List all redemptions
POST   /api/redemptions           - Create redemption
GET    /api/redemptions/[code]    - Get by code
PUT    /api/redemptions/[id]      - Update redemption status
```

### 5. Reports API (`/api/reports`)
```typescript
// Required endpoints:
GET    /api/reports/dashboard      - Dashboard metrics
GET    /api/reports/revenue        - Revenue reports
GET    /api/reports/customers      - Customer analytics
GET    /api/reports/benefits       - Benefits usage
GET    /api/reports/subscriptions  - Subscription metrics
```

### 6. Email API (`/api/email`)
```typescript
// Required endpoints:
POST   /api/email/send          - Send email
GET    /api/email/templates     - List email templates
POST   /api/email/templates     - Create template
PUT    /api/email/templates/[id] - Update template
DELETE /api/email/templates/[id] - Delete template
```

### 7. Business Settings API (`/api/business`)
```typescript
// Required endpoints:
GET    /api/business           - Get business info
PUT    /api/business           - Update business info
POST   /api/business/logo      - Upload logo
```

### 8. Locations API (`/api/locations`)
```typescript
// Required endpoints:
GET    /api/locations           - List all locations
POST   /api/locations           - Create location
GET    /api/locations/[id]      - Get specific location
PUT    /api/locations/[id]      - Update location
DELETE /api/locations/[id]      - Delete location
```

## Implementation Priority

### HIGH Priority (Core Functionality)
1. **Coupons API** - Essential for promotions
2. **Subscriptions API** - Core business model
3. **Plans API** - Required for subscriptions

### MEDIUM Priority (Important Features)
4. **Redemptions API** - Track benefit usage
5. **Reports API** - Business insights
6. **Email API** - Customer communication
7. **Business Settings API** - Complete business management

### LOW Priority (Nice to Have)
8. **Locations API** - Multi-location support
9. **Integrations API** - Third-party connections

## Notes

- All APIs should use Prisma ORM with PostgreSQL
- Authentication should be JWT-based using existing auth system
- Each API should filter by business_id for multi-tenancy
- Follow existing patterns from benefits and customers APIs