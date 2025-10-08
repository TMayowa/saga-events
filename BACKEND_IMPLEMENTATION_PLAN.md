# Backend Implementation Plan - Backoffice Master Setup

## Overview
This document structures the backend improvements into clear, sequential phases with detailed tasks.

---

## PHASE 1: Prerequisites & Environment Setup

### Task 1.1: Verify Prerequisites
**Priority**: Critical | **Estimated Time**: 15 mins

- [ ] Check Node.js version (`node -v`)
- [ ] Check pnpm installation (`pnpm -v`)
- [ ] Install pnpm if missing: `npm install -g pnpm`
- [ ] Verify current package manager usage (npm vs pnpm)

**Dependencies**: None  
**Deliverable**: Confirmed runtime environment

---

### Task 1.2: Environment Variables Configuration
**Priority**: Critical | **Estimated Time**: 30 mins

**File**: `.env.local`

Add/update the following variables:

```env
# Database (PostgreSQL for production)
DATABASE_URL="postgresql://user:password@host:5432/saga_events"

# NextAuth (existing, verify)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="[long-random-string]"

# Email Server (new)
EMAIL_SERVER_HOST=smtp.sendgrid.net
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=apikey
EMAIL_SERVER_PASSWORD=[sendgrid-api-key]
EMAIL_FROM="Saga <no-reply@saga.app>"

# Admin Bootstrap (new)
DEFAULT_ADMIN_EMAIL="admin@yourdomain.com"

# Upstash Redis (Rate Limiting) - Phase 3
UPSTASH_REDIS_REST_URL=https://[region]-[id].upstash.io
UPSTASH_REDIS_REST_TOKEN=[token]

# AWS S3 (Uploads) - Phase 3
AWS_ACCESS_KEY_ID=[key]
AWS_SECRET_ACCESS_KEY=[secret]
AWS_REGION=eu-north-1
S3_BUCKET=saga-uploads
S3_PUBLIC_URL_BASE=https://saga-uploads.s3.eu-north-1.amazonaws.com

# Cloudinary (Alternative Uploads) - Phase 3
CLOUDINARY_CLOUD_NAME=[cloud-name]
CLOUDINARY_API_KEY=[api-key]
CLOUDINARY_API_SECRET=[secret]
CLOUDINARY_UPLOAD_FOLDER=saga
CLOUDINARY_UPLOAD_TAG=saga
```

**Dependencies**: None  
**Deliverable**: Complete `.env.local` file

---

### Task 1.3: Install Core Dependencies
**Priority**: Critical | **Estimated Time**: 10 mins

```bash
# Core (if not already installed)
pnpm add @prisma/client zod next-auth

# Dev dependencies
pnpm add -D prisma

# Rate limiting (Phase 3)
pnpm add @upstash/ratelimit @upstash/redis

# Storage (Phase 3)
pnpm add @aws-sdk/client-s3 @aws-sdk/s3-presigned-post cloudinary
```

**Dependencies**: Task 1.1  
**Deliverable**: Updated `package.json` with all dependencies

---

## PHASE 2: Database Schema Upgrades

### Task 2.1: Add Organization Memberships
**Priority**: Critical | **Estimated Time**: 45 mins

**File**: `prisma/schema.prisma`

**Actions**:
1. Add new enum for organization roles
2. Create Membership model
3. Update User model to include memberships relation

```prisma
enum OrgRole {
  owner
  admin
  editor
  viewer
  support
}

model Membership {
  id           String    @id @default(cuid())
  userId       String
  organizerId  String
  role         OrgRole   @default(editor)

  user         User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  organizer    Organizer @relation(fields: [organizerId], references: [id], onDelete: Cascade)

  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  @@unique([userId, organizerId])
}

// Add to User model:
// memberships  Membership[]

// Add to Organizer model:
// memberships  Membership[]
```

**Dependencies**: Task 1.3  
**Deliverable**: Updated schema with Membership model

---

### Task 2.2: Add Audit Logging
**Priority**: High | **Estimated Time**: 30 mins

**File**: `prisma/schema.prisma`

**Actions**:
1. Create AuditLog model with comprehensive tracking

```prisma
model AuditLog {
  id          String   @id @default(cuid())
  actorId     String?
  actorEmail  String?
  action      String
  entityType  String
  entityId    String
  metadata    Json?
  ip          String?
  userAgent   String?
  createdAt   DateTime @default(now())

  actor       User?    @relation(fields: [actorId], references: [id])

  @@index([entityType, entityId])
  @@index([createdAt])
}

// Add to User model:
// auditLogs   AuditLog[] @relation("AuditByUser")
```

**Dependencies**: Task 2.1  
**Deliverable**: AuditLog model in schema

---

### Task 2.3: Add Moderation & Soft Delete
**Priority**: High | **Estimated Time**: 45 mins

**File**: `prisma/schema.prisma`

**Actions**:
1. Update EventStatus enum (verify it exists)
2. Add moderation fields to Event
3. Add soft delete to Event, Organizer, Venue
4. Add user suspension field

```prisma
// Verify/update EventStatus enum
enum EventStatus {
  draft
  published
  rejected
}

// Update Event model
model Event {
  // ... existing fields
  status           EventStatus @default(draft)
  rejectionReason  String?
  deletedAt        DateTime?
  
  @@index([status])
  @@index([deletedAt])
}

// Update Organizer model
model Organizer {
  // ... existing fields
  deletedAt DateTime?
  memberships Membership[]
  
  @@index([deletedAt])
}

// Update Venue model
model Venue {
  // ... existing fields
  deletedAt DateTime?
  
  @@index([deletedAt])
}

// Update User model
model User {
  // ... existing fields
  emailVerified DateTime?
  suspendedAt   DateTime?
  memberships   Membership[]
  auditLogs     AuditLog[]
}
```

**Dependencies**: Task 2.2  
**Deliverable**: Complete schema with moderation & soft delete

---

### Task 2.4: Generate Migration
**Priority**: Critical | **Estimated Time**: 15 mins

```bash
pnpm prisma generate
pnpm prisma migrate dev --name "backoffice_master_memberships_audit_softdelete_moderation"
```

**Actions**:
1. Review migration file before applying
2. Backup database if in production
3. Apply migration
4. Verify schema changes

**Dependencies**: Task 2.3  
**Deliverable**: Applied database migration

---

## PHASE 3: RBAC & Audit Utilities

### Task 3.1: Create Enhanced RBAC System
**Priority**: Critical | **Estimated Time**: 1 hour

**File**: `src/lib/rbac.ts` (overwrite existing)

**Features**:
- `requireAuth()` - Basic authentication check
- `requireRole()` - Platform-level role check (admin/organizer/attendee)
- `requireOrgRole()` - Organization-scoped role check (owner/admin/editor/viewer/support)
- Email verification enforcement for write operations

**Key Functions**:
```typescript
- requireAuth(req?: NextRequest): Promise<Session>
- requireRole(role: Role): Promise<Session>
- requireOrgRole(organizerId: string, allowed: OrgRole[]): Promise<{session, membership}>
```

**Dependencies**: Task 2.4  
**Deliverable**: `src/lib/rbac.ts` with comprehensive RBAC

---

### Task 3.2: Create Audit Logging System
**Priority**: High | **Estimated Time**: 45 mins

**File**: `src/lib/audit.ts`

**Features**:
- Automatic IP and user-agent capture
- Flexible metadata storage (JSON)
- Actor tracking (user ID + email)
- Action categorization

**Key Functions**:
```typescript
- logAudit(input: AuditInput): Promise<void>
```

**Dependencies**: Task 3.1  
**Deliverable**: `src/lib/audit.ts` with audit utilities

---

## PHASE 4: Admin User Management APIs

### Task 4.1: User List & Search API
**Priority**: High | **Estimated Time**: 1 hour

**File**: `src/app/api/admin/users/route.ts`

**Endpoint**: `GET /api/admin/users`

**Features**:
- Pagination with cursor
- Search by email/name
- Filter by role
- Limit max 100 per request

**Query Params**:
- `take` (default: 20, max: 100)
- `cursor` (for pagination)
- `query` (search term)
- `role` (filter by role)

**Dependencies**: Task 3.1  
**Deliverable**: User listing API endpoint

---

### Task 4.2: User Role Management API
**Priority**: High | **Estimated Time**: 45 mins

**File**: `src/app/api/admin/users/[id]/route.ts`

**Endpoint**: `PUT /api/admin/users/[id]`

**Features**:
- Change user role (attendee/organizer/admin)
- Audit log creation
- Admin-only access

**Dependencies**: Task 4.1, Task 3.2  
**Deliverable**: Role management API endpoint

---

### Task 4.3: User Suspension APIs
**Priority**: High | **Estimated Time**: 1 hour

**Files**:
- `src/app/api/admin/users/[id]/suspend/route.ts`
- `src/app/api/admin/users/[id]/unsuspend/route.ts`

**Endpoints**:
- `POST /api/admin/users/[id]/suspend`
- `POST /api/admin/users/[id]/unsuspend`

**Features**:
- Set/clear suspendedAt timestamp
- Audit logging for both actions
- Admin-only access

**Dependencies**: Task 4.2  
**Deliverable**: Suspension management endpoints

---

### Task 4.4: Audit Logs Query API
**Priority**: High | **Estimated Time**: 1 hour

**File**: `src/app/api/admin/audit/route.ts`

**Endpoint**: `GET /api/admin/audit`

**Features**:
- Paginated audit log retrieval
- Filter by action, actor, entity type
- Cursor-based pagination

**Query Params**:
- `take` (default: 50, max: 200)
- `cursor`
- `action`
- `actorEmail`
- `entityType`

**Dependencies**: Task 3.2  
**Deliverable**: Audit logs query endpoint

---

## PHASE 5: Event Moderation & Management

### Task 5.1: Event Soft Delete & Restore
**Priority**: High | **Estimated Time**: 45 mins

**File**: `src/app/api/admin/events/[id]/restore/route.ts`

**Endpoint**: `POST /api/admin/events/[id]/restore`

**Features**:
- Clear deletedAt timestamp
- Audit logging
- Admin-only access

**Dependencies**: Task 3.1, Task 3.2  
**Deliverable**: Event restore endpoint

---

### Task 5.2: Bulk Event Approval
**Priority**: High | **Estimated Time**: 1 hour

**File**: `src/app/api/admin/events/bulk-approve/route.ts`

**Endpoint**: `POST /api/admin/events/bulk-approve`

**Features**:
- Approve multiple events at once
- Transaction-based (all or nothing)
- Audit log for each event
- Clear rejection reason

**Request Body**:
```json
{
  "ids": ["event-id-1", "event-id-2", ...]
}
```

**Dependencies**: Task 5.1  
**Deliverable**: Bulk approval endpoint

---

### Task 5.3: Update Existing Event Endpoints
**Priority**: Medium | **Estimated Time**: 1 hour

**Files**:
- `src/app/api/admin/events/[id]/approve/route.ts` (existing)
- `src/app/api/admin/events/[id]/reject/route.ts` (existing)

**Actions**:
1. Add audit logging to existing approve/reject endpoints
2. Update to use new RBAC system
3. Handle rejectionReason field

**Dependencies**: Task 5.2  
**Deliverable**: Updated moderation endpoints

---

## PHASE 6: Organization Team Management

### Task 6.1: Organization Members List & Add
**Priority**: High | **Estimated Time**: 1.5 hours

**File**: `src/app/api/organizers/[slug]/members/route.ts`

**Endpoints**:
- `GET /api/organizers/[slug]/members` - List members
- `POST /api/organizers/[slug]/members` - Add member

**Features**:
- GET: Requires viewer+ role
- POST: Requires admin/owner role
- Include user details in response

**Request Body (POST)**:
```json
{
  "userId": "user-id",
  "role": "editor" | "admin" | "owner" | "viewer" | "support"
}
```

**Dependencies**: Task 3.1  
**Deliverable**: Member management endpoints

---

### Task 6.2: Organization Member Update & Remove
**Priority**: High | **Estimated Time**: 1 hour

**File**: `src/app/api/organizers/[slug]/members/[userId]/route.ts`

**Endpoints**:
- `PUT /api/organizers/[slug]/members/[userId]` - Update role
- `DELETE /api/organizers/[slug]/members/[userId]` - Remove member

**Features**:
- Both require admin/owner role
- Cannot remove last owner (validation)
- Audit logging

**Request Body (PUT)**:
```json
{
  "role": "editor" | "admin" | "owner" | "viewer" | "support"
}
```

**Dependencies**: Task 6.1  
**Deliverable**: Member update/remove endpoints

---

## PHASE 7: Admin Seed & Bootstrap

### Task 7.1: Create Admin Seeder
**Priority**: Critical | **Estimated Time**: 30 mins

**File**: `prisma/seed_admin.ts`

**Features**:
- Upsert admin user from DEFAULT_ADMIN_EMAIL
- Set role to 'admin'
- Mark email as verified
- Idempotent (can run multiple times)

**Dependencies**: Task 2.4  
**Deliverable**: Admin seeder script

---

### Task 7.2: Add Seed Script to Package.json
**Priority**: Medium | **Estimated Time**: 15 mins

**File**: `package.json`

Add script:
```json
{
  "scripts": {
    "seed:admin": "ts-node prisma/seed_admin.ts"
  }
}
```

**Dependencies**: Task 7.1  
**Deliverable**: Executable seed command

---

## PHASE 8: Rate Limiting Infrastructure

### Task 8.1: Redis Client Setup
**Priority**: High | **Estimated Time**: 30 mins

**File**: `src/lib/redis.ts`

**Features**:
- Upstash Redis REST client
- Edge-compatible
- Environment variable configuration

**Dependencies**: Task 1.3  
**Deliverable**: Redis client utility

---

### Task 8.2: Rate Limit Configuration
**Priority**: High | **Estimated Time**: 45 mins

**File**: `src/lib/ratelimit.ts`

**Features**:
- Three buckets: api, auth, password
- Sliding window algorithm
- Analytics enabled
- Path-based bucket selection

**Limits**:
- API: 120 req/min
- Auth: 10 req/min
- Password: 5 req/10min

**Dependencies**: Task 8.1  
**Deliverable**: Rate limiting configuration

---

### Task 8.3: Rate Limiting Middleware
**Priority**: High | **Estimated Time**: 1 hour

**File**: `middleware.ts` (root directory)

**Features**:
- Apply rate limits to all /api/* routes
- Extract IP from headers (proxy-aware)
- Return 429 with RateLimit-* headers
- Exclude static assets

**Dependencies**: Task 8.2  
**Deliverable**: Global rate limiting middleware

---

## PHASE 9: Upload Infrastructure

### Task 9.1: S3 Pre-signed POST API
**Priority**: High | **Estimated Time**: 1.5 hours

**File**: `src/app/api/upload/s3/presign/route.ts`

**Endpoint**: `POST /api/upload/s3/presign`

**Features**:
- Generate pre-signed POST URLs
- User-scoped file paths
- Content-type validation
- 10MB size limit
- 60-second expiration

**Request Body**:
```json
{
  "contentType": "image/jpeg",
  "ext": ".jpg",
  "dir": "events"
}
```

**Response**:
```json
{
  "url": "https://s3...",
  "fields": {...},
  "publicUrl": "https://...",
  "key": "uploads/..."
}
```

**Dependencies**: Task 3.1  
**Deliverable**: S3 upload presign endpoint

---

### Task 9.2: Cloudinary Signature API
**Priority**: Medium | **Estimated Time**: 1 hour

**File**: `src/app/api/upload/cloudinary/sign/route.ts`

**Endpoint**: `POST /api/upload/cloudinary/sign`

**Features**:
- Generate upload signatures
- Configure folder and tags
- Return upload parameters

**Request Body**:
```json
{
  "folder": "events",
  "public_id": "optional",
  "tags": "saga,events"
}
```

**Response**:
```json
{
  "cloudName": "...",
  "apiKey": "...",
  "timestamp": 1234567890,
  "signature": "...",
  "folder": "events",
  "tags": "saga"
}
```

**Dependencies**: Task 3.1  
**Deliverable**: Cloudinary signature endpoint

---

## PHASE 10: Admin Health & Configuration

### Task 10.1: Feature Flags Configuration
**Priority**: Medium | **Estimated Time**: 30 mins

**File**: `src/config/flags.ts`

**Features**:
- Centralized feature flags
- UI, features, uploads, limits
- Type-safe with const assertion

**Dependencies**: None  
**Deliverable**: Feature flags configuration file

---

### Task 10.2: Config Endpoint
**Priority**: Medium | **Estimated Time**: 45 mins

**File**: `src/app/api/admin/config/route.ts`

**Endpoint**: `GET /api/admin/config`

**Features**:
- Expose flags safely
- Show environment status (configured/unset)
- Never expose secrets
- Admin-only access

**Dependencies**: Task 10.1, Task 3.1  
**Deliverable**: Configuration view endpoint

---

### Task 10.3: Health Check Endpoint
**Priority**: High | **Estimated Time**: 1.5 hours

**File**: `src/app/api/admin/health/route.ts`

**Endpoint**: `GET /api/admin/health`

**Features**:
- Deep health checks with latencies
- Test: Database, Redis, S3, Cloudinary
- Return 503 if any component fails
- Admin-only access

**Response**:
```json
{
  "ok": true,
  "totalMs": 250,
  "results": {
    "db": {"ok": true, "ms": 45},
    "redis": {"ok": true, "ms": 23},
    "s3": {"ok": true, "ms": 178},
    "cloudinary": {"ok": true, "ms": 0}
  }
}
```

**Dependencies**: Task 8.1, Task 3.1  
**Deliverable**: Comprehensive health endpoint

---

## PHASE 11: Client Upload Components (Optional)

### Task 11.1: Upload Hook
**Priority**: Low | **Estimated Time**: 2 hours

**File**: `src/hooks/useUpload.ts`

**Features**:
- Wrapper for S3/Cloudinary uploads
- Progress tracking
- Retry logic
- Error handling

**Dependencies**: Task 9.1, Task 9.2  
**Deliverable**: Reusable upload hook

---

### Task 11.2: Upload Components
**Priority**: Low | **Estimated Time**: 3 hours

**Files**:
- `src/components/upload/UploadAvatar.tsx`
- `src/components/upload/UploadEventImage.tsx`
- `src/components/upload/UploadDropzone.tsx`

**Features**:
- Drag & drop support
- Image preview
- Progress indicators
- File validation
- Multiple file support

**Dependencies**: Task 11.1  
**Deliverable**: Ready-made upload components

---

## PHASE 12: Testing & Verification

### Task 12.1: API Testing
**Priority**: Critical | **Estimated Time**: 2 hours

**Test Cases**:
1. User management (list, role change, suspend/unsuspend)
2. Audit logs (creation, retrieval)
3. Event moderation (approve, reject, restore, bulk)
4. Organization members (add, update, remove)
5. Rate limiting (verify 429 responses)
6. Uploads (S3 presign, Cloudinary sign)
7. Health checks

**Dependencies**: All previous tasks  
**Deliverable**: Verified API functionality

---

### Task 12.2: Create Test Documentation
**Priority**: Medium | **Estimated Time**: 1 hour

**File**: `BACKEND_TESTING_GUIDE.md`

**Contents**:
- API endpoint list
- cURL examples for each endpoint
- Expected responses
- Common error scenarios
- Rate limit testing procedures

**Dependencies**: Task 12.1  
**Deliverable**: Testing documentation

---

## PHASE 13: Update Existing Code

### Task 13.1: Update Event Creation Flow
**Priority**: High | **Estimated Time**: 1 hour

**File**: `src/app/api/events/route.ts`

**Actions**:
- Change default status back to 'draft' (enable moderation)
- Add audit logging to event creation
- Use new RBAC system

**Dependencies**: Phase 2, Phase 3  
**Deliverable**: Updated event creation

---

### Task 13.2: Update Existing Admin Routes
**Priority**: Medium | **Estimated Time**: 1 hour

**Files**:
- `src/app/api/admin/events/[id]/approve/route.ts`
- `src/app/api/admin/events/[id]/reject/route.ts`
- `src/app/api/admin/flags/[id]/resolve/route.ts`

**Actions**:
- Add audit logging
- Use new RBAC system
- Update error handling

**Dependencies**: Phase 3  
**Deliverable**: Consistent admin endpoints

---

### Task 13.3: Add Soft Delete Queries
**Priority**: Medium | **Estimated Time**: 1.5 hours

**Files**:
- All event query endpoints
- All organizer query endpoints
- All venue query endpoints

**Actions**:
- Exclude soft-deleted records by default
- Add `includeDeleted` flag for admin endpoints
- Update Prisma queries with `deletedAt: null`

**Dependencies**: Phase 2  
**Deliverable**: Soft delete filtering

---

## PHASE 14: Documentation

### Task 14.1: Update Backend Documentation
**Priority**: High | **Estimated Time**: 2 hours

**File**: `BACKEND_STATE_MANAGEMENT.md`

**Actions**:
- Add new endpoints
- Document RBAC system
- Add audit logging section
- Document rate limiting
- Add upload infrastructure
- Update API endpoint list

**Dependencies**: All phases  
**Deliverable**: Updated backend docs

---

### Task 14.2: Create Admin Guide
**Priority**: High | **Estimated Time**: 1.5 hours

**File**: `ADMIN_GUIDE.md`

**Contents**:
- User management workflows
- Event moderation procedures
- Organization team management
- Audit log interpretation
- Health monitoring
- Rate limit configuration

**Dependencies**: Task 14.1  
**Deliverable**: Admin user guide

---

## Implementation Summary

### Critical Path (Must Complete)
1. Phase 1: Prerequisites (1 hour)
2. Phase 2: Database Schema (3 hours)
3. Phase 3: RBAC & Audit (2 hours)
4. Phase 4: Admin User APIs (4 hours)
5. Phase 7: Admin Seed (1 hour)

**Total Critical Path**: ~11 hours

### High Priority (Production Ready)
6. Phase 5: Event Moderation (3 hours)
7. Phase 6: Org Team Management (3 hours)
8. Phase 8: Rate Limiting (2.5 hours)
9. Phase 9: Upload Infrastructure (2.5 hours)
10. Phase 10: Health & Config (2.5 hours)
11. Phase 12: Testing (3 hours)

**Total High Priority**: ~16.5 hours

### Medium/Low Priority (Optional)
12. Phase 11: Client Components (5 hours)
13. Phase 13: Code Updates (3.5 hours)
14. Phase 14: Documentation (3.5 hours)

**Total Optional**: ~12 hours

---

## Estimated Total Time: 40-50 hours
## Recommended Approach: Complete phases 1-10 and 12 first (30 hours)

---

**Next Steps**: 
1. Review this plan
2. Prioritize phases based on immediate needs
3. Begin with Phase 1 (Prerequisites)
4. Execute sequentially to maintain dependencies
