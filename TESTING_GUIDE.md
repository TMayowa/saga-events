# Backend Testing Guide

## 🚀 **Quick Start**

### Prerequisites
1. Ensure your `.env.local` has at least:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=change_me
   DEFAULT_ADMIN_EMAIL=admin@saga.local
   GOOGLE_MAPS_API_KEY=<your-key>
   ```

2. Start the dev server:
   ```bash
   npm run dev
   ```

3. Server should be running at: http://localhost:3000

---

## 📝 **Test Plan**

### Phase 1: Basic Server Health

#### Test 1.1: Server is Running
- ✅ Open http://localhost:3000 in browser
- **Expected**: Homepage loads without errors
- **Status**: ⬜ Not tested yet

#### Test 1.2: Middleware is Working
- ✅ Check browser console for any errors
- **Expected**: No middleware errors, rate limiting warnings are OK (Redis not configured)
- **Status**: ⬜ Not tested yet

---

### Phase 2: Create Test User & Admin

#### Test 2.1: Create Regular User
1. Navigate to http://localhost:3000/sign-in
2. Click "Sign up" or create account
3. Fill in:
   - Name: Test User
   - Email: test@example.com
   - Password: testpass123
4. Sign in

**Expected**: 
- ✅ User created successfully
- ✅ Redirected to homepage
- ✅ User dropdown shows "Test User"

**Status**: ⬜ Not tested yet

#### Test 2.2: Seed Admin User
```bash
npm run seed:admin
```

**Expected Output**:
```
✅ Admin user created/updated: admin@saga.local (ID: ...)
   Role: admin
   Email Verified: Yes
```

**Status**: ⬜ Not tested yet

#### Test 2.3: Sign in as Admin
1. Sign out current user
2. Sign in with:
   - Email: admin@saga.local
   - Password: (set one if using credentials, or use OAuth)

**Expected**:
- ✅ Admin user signs in
- ✅ Has admin role

**Status**: ⬜ Not tested yet

---

### Phase 3: Test Admin User Management

#### Test 3.1: List Users (API)
**Method**: GET  
**Endpoint**: `http://localhost:3000/api/admin/users`  
**Auth**: Required (Admin only)

**Using Browser DevTools Console**:
```javascript
fetch('/api/admin/users', {
  method: 'GET',
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected Response**:
```json
{
  "users": [
    {
      "id": "...",
      "name": "Test User",
      "email": "test@example.com",
      "role": "attendee",
      "emailVerified": null,
      "suspendedAt": null,
      ...
    }
  ],
  "nextCursor": null,
  "hasMore": false
}
```

**Status**: ⬜ Not tested yet

#### Test 3.2: Update User Role
**Method**: PUT  
**Endpoint**: `http://localhost:3000/api/admin/users/[userId]`  
**Auth**: Required (Admin only)

**Using Browser DevTools Console**:
```javascript
// First get a user ID from the list
const userId = 'USER_ID_HERE';

fetch(`/api/admin/users/${userId}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    role: 'organizer'
  })
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ Role changed to 'organizer'
- ✅ Audit log created

**Status**: ⬜ Not tested yet

#### Test 3.3: Suspend User
**Method**: POST  
**Endpoint**: `http://localhost:3000/api/admin/users/[userId]/suspend`

```javascript
fetch(`/api/admin/users/${userId}/suspend`, {
  method: 'POST',
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ User suspended (suspendedAt timestamp set)
- ✅ Audit log created

**Status**: ⬜ Not tested yet

#### Test 3.4: Unsuspend User
**Method**: POST  
**Endpoint**: `http://localhost:3000/api/admin/users/[userId]/unsuspend`

```javascript
fetch(`/api/admin/users/${userId}/unsuspend`, {
  method: 'POST',
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ User unsuspended (suspendedAt = null)
- ✅ Audit log created

**Status**: ⬜ Not tested yet

---

### Phase 4: Test Audit Logs

#### Test 4.1: View Audit Logs
**Method**: GET  
**Endpoint**: `http://localhost:3000/api/admin/audit`

```javascript
fetch('/api/admin/audit?take=20', {
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ List of recent audit logs
- ✅ Shows actor, action, entity, metadata
- ✅ Previous role changes and suspend/unsuspend visible

**Status**: ⬜ Not tested yet

#### Test 4.2: Filter Audit Logs
```javascript
fetch('/api/admin/audit?action=user.role.changed', {
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ Only role change logs returned

**Status**: ⬜ Not tested yet

---

### Phase 5: Test Event Moderation

#### Test 5.1: Create Test Event
1. Sign in as organizer (or upgrade test user to organizer role)
2. Navigate to create event page
3. Create a test event

**Expected**:
- ✅ Event created with status 'published' (auto-publishing is ON)

**Status**: ⬜ Not tested yet

#### Test 5.2: Approve Event (Already Published)
**Method**: POST  
**Endpoint**: `http://localhost:3000/api/admin/events/[eventId]/approve`

```javascript
fetch(`/api/admin/events/${eventId}/approve`, {
  method: 'POST',
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ Event status remains 'published'
- ✅ Audit log created

**Status**: ⬜ Not tested yet

#### Test 5.3: Reject Event
**Method**: POST  
**Endpoint**: `http://localhost:3000/api/admin/events/[eventId]/reject`

```javascript
fetch(`/api/admin/events/${eventId}/reject`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    reason: 'Test rejection reason'
  })
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ Event status changed to 'rejected'
- ✅ Rejection reason saved
- ✅ Audit log created

**Status**: ⬜ Not tested yet

#### Test 5.4: Bulk Approve Events
**Method**: POST  
**Endpoint**: `http://localhost:3000/api/admin/events/bulk-approve`

```javascript
fetch('/api/admin/events/bulk-approve', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    ids: [eventId1, eventId2, eventId3]
  })
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ All events set to 'published'
- ✅ Audit log for each event

**Status**: ⬜ Not tested yet

---

### Phase 6: Test Organization Team Management

#### Test 6.1: Create Organizer
1. Create an organizer through the UI
2. Note the organizer slug

**Status**: ⬜ Not tested yet

#### Test 6.2: List Members
**Method**: GET  
**Endpoint**: `http://localhost:3000/api/organizers/[slug]/members`

```javascript
const slug = 'YOUR_ORG_SLUG';
fetch(`/api/organizers/${slug}/members`, {
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ List of members (should be empty initially)

**Status**: ⬜ Not tested yet

#### Test 6.3: Add Member
**Method**: POST  
**Endpoint**: `http://localhost:3000/api/organizers/[slug]/members`

```javascript
fetch(`/api/organizers/${slug}/members`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    userId: 'USER_ID_HERE',
    role: 'editor'
  })
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ Member added
- ✅ Audit log created

**Status**: ⬜ Not tested yet

#### Test 6.4: Update Member Role
**Method**: PUT  
**Endpoint**: `http://localhost:3000/api/organizers/[slug]/members/[userId]`

```javascript
fetch(`/api/organizers/${slug}/members/${userId}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    role: 'admin'
  })
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ Role updated
- ✅ Audit log created

**Status**: ⬜ Not tested yet

#### Test 6.5: Remove Member
**Method**: DELETE  
**Endpoint**: `http://localhost:3000/api/organizers/[slug]/members/[userId]`

```javascript
fetch(`/api/organizers/${slug}/members/${userId}`, {
  method: 'DELETE',
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ Member removed
- ✅ Audit log created

**Status**: ⬜ Not tested yet

---

### Phase 7: Test System Health & Config

#### Test 7.1: Health Check
**Method**: GET  
**Endpoint**: `http://localhost:3000/api/admin/health`

```javascript
fetch('/api/admin/health', {
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected Response**:
```json
{
  "ok": true/false,
  "totalMs": 250,
  "results": {
    "db": {"ok": true, "ms": 45},
    "redis": {"ok": false, "error": "Not configured"},
    "s3": {"ok": false, "error": "Not configured"},
    "cloudinary": {"ok": false, "error": "Not configured"}
  },
  "timestamp": "2025-10-08T..."
}
```

**Status**: ⬜ Not tested yet

#### Test 7.2: View Configuration
**Method**: GET  
**Endpoint**: `http://localhost:3000/api/admin/config`

```javascript
fetch('/api/admin/config', {
  credentials: 'include'
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ✅ Feature flags visible
- ✅ Environment config shows what's configured
- ✅ No secrets exposed

**Status**: ⬜ Not tested yet

---

### Phase 8: Test Upload Infrastructure

#### Test 8.1: S3 Presign (Without Config)
**Method**: POST  
**Endpoint**: `http://localhost:3000/api/upload/s3/presign`

```javascript
fetch('/api/upload/s3/presign', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    contentType: 'image/jpeg',
    ext: '.jpg',
    dir: 'events'
  })
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ❌ 503 error "S3 is not configured"

**Status**: ⬜ Not tested yet

#### Test 8.2: Cloudinary Sign (Without Config)
**Method**: POST  
**Endpoint**: `http://localhost:3000/api/upload/cloudinary/sign`

```javascript
fetch('/api/upload/cloudinary/sign', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    folder: 'events',
    tags: 'saga,test'
  })
}).then(r => r.json()).then(console.log)
```

**Expected**:
- ❌ 503 error "Cloudinary is not configured" (unless you have it set up)

**Status**: ⬜ Not tested yet

---

## 🎯 **Test Results Summary**

### Critical Features
- [ ] Server starts without errors
- [ ] Admin user can be seeded
- [ ] User management (list, role change, suspend/unsuspend)
- [ ] Audit logs are created and queryable
- [ ] Event moderation works
- [ ] Organization team management works
- [ ] Health checks respond correctly
- [ ] Config endpoint works
- [ ] RBAC blocks unauthorized access

### Optional Features  
- [ ] Rate limiting (requires Redis)
- [ ] S3 uploads (requires AWS config)
- [ ] Cloudinary uploads (requires config)
- [ ] Email notifications (requires SMTP config)

---

## 🐛 **Known Issues**

Record any issues found during testing here:

1. **Issue**: 
   **Status**: 
   **Fix**: 

---

## ✅ **Sign-off**

- [ ] All critical features tested
- [ ] All critical features working
- [ ] Documentation matches implementation
- [ ] Ready for production deployment

**Tested by**: _______________  
**Date**: _______________  
**Notes**: _______________
