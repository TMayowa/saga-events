# Postman/Insomnia Testing Guide for Saga Events Backend

**Last Updated**: 2025-10-12  
**Backend Version**: 11 of 14 phases complete  
**Tested Endpoints**: User Management, Event Moderation, Organization Teams, Health, Config, Uploads

## 🔑 **Important: Authentication Setup**

Most APIs require authentication. You need to get your session cookie first.

### Step 1: Get Session Cookie

1. **Sign in via browser** at http://localhost:3000/sign-in
   - Email: `admin@saga.local`
   - Password: (your set password)

2. **Get the session cookie**:
   - Open DevTools (F12)
   - Go to **Application** tab → **Cookies** → `http://localhost:3000`
   - Find cookie named `next-auth.session-token` or `__Secure-next-auth.session-token`
   - Copy the **Value**

3. **Use in Postman**:
   - In each request, go to **Headers** tab
   - Add header: `Cookie: next-auth.session-token={{session_token}}`

4. **Set up Postman Variable**:
   - Click on your Collection or Environment
   - Go to **Variables** tab
   - Add variable:
     - Name: `session_token`
     - Initial Value: `YOUR_COPIED_TOKEN_VALUE`
     - Current Value: `YOUR_COPIED_TOKEN_VALUE`
   - Now you can use `{{session_token}}` in all requests!

---

## 📋 **Test 3.1: List All Users**

### cURL Command:
```bash
curl --location 'http://localhost:3000/api/admin/users' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

### Postman Setup:
- **Method**: GET
- **URL**: `http://localhost:3000/api/admin/users`
- **Headers**: 
  - `Cookie`: `next-auth.session-token={{session_token}}`

**Expected Response** (200 OK):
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
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "nextCursor": null,
  "hasMore": false
}
```

---

## 📋 **Test 3.2: Update User Role**

### cURL Command:
```bash
curl --location --request PUT 'http://localhost:3000/api/admin/users/{{user_id}}' \
--header 'Content-Type: application/json' \
--header 'Cookie: next-auth.session-token={{session_token}}' \
--data '{
  "role": "organizer"
}'
```

### Postman Setup:
- **Method**: PUT
- **URL**: `http://localhost:3000/api/admin/users/{{user_id}}`
- **Headers**: 
  - `Content-Type`: `application/json`
  - `Cookie`: `next-auth.session-token={{session_token}}`
- **Body** (raw JSON):
```json
{
  "role": "organizer"
}
```

**Valid Roles**: `attendee`, `organizer`, `admin`

**Expected Response** (200 OK):
```json
{
  "user": {
    "id": "...",
    "name": "Test User",
    "email": "test@example.com",
    "role": "organizer",
    "emailVerified": null,
    "suspendedAt": null,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

## 📋 **Test 3.3: Suspend User**

### cURL Command:
```bash
curl --location --request POST 'http://localhost:3000/api/admin/users/{{user_id}}/suspend' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

### Postman Setup:
- **Method**: POST
- **URL**: `http://localhost:3000/api/admin/users/{{user_id}}/suspend`
- **Headers**: 
  - `Cookie`: `next-auth.session-token={{session_token}}`
- **Body**: None

**Expected Response** (200 OK):
```json
{
  "user": {
    "id": "...",
    "name": "Test User",
    "email": "test@example.com",
    "role": "organizer",
    "suspendedAt": "2025-10-09T16:30:00.000Z",
    ...
  }
}
```

---

## 📋 **Test 3.4: Unsuspend User**

### cURL Command:
```bash
curl --location --request POST 'http://localhost:3000/api/admin/users/{{user_id}}/unsuspend' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

### Postman Setup:
- **Method**: POST
- **URL**: `http://localhost:3000/api/admin/users/{{user_id}}/unsuspend`
- **Headers**: 
  - `Cookie`: `next-auth.session-token={{session_token}}`
- **Body**: None

**Expected Response** (200 OK):
```json
{
  "user": {
    "id": "...",
    "suspendedAt": null,
    ...
  }
}
```

---

## 🔒 **Test 3.5: Self-Suspension Protection (Should FAIL)**

### cURL Command:
```bash
curl --location --request POST 'http://localhost:3000/api/admin/users/{{admin_user_id}}/suspend' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

### Postman Setup:
- **Method**: POST
- **URL**: `http://localhost:3000/api/admin/users/{{admin_user_id}}/suspend`
  - ⚠️ **Set `admin_user_id` variable** with YOUR ADMIN user ID (from Test 3.1 response)
- **Headers**: 
  - `Cookie`: `next-auth.session-token={{session_token}}`

**Expected Response** (400 Bad Request):
```json
{
  "error": "Cannot suspend your own account"
}
```

✅ **This is CORRECT - Security protection working!**

---

## 🔒 **Test 3.6: Self-Demotion Protection (Should FAIL)**

### cURL Command:
```bash
curl --location --request PUT 'http://localhost:3000/api/admin/users/{{admin_user_id}}' \
--header 'Content-Type: application/json' \
--header 'Cookie: next-auth.session-token={{session_token}}' \
--data '{
  "role": "attendee"
}'
```

### Postman Setup:
- **Method**: PUT
- **URL**: `http://localhost:3000/api/admin/users/{{admin_user_id}}`
  - ⚠️ **Set `admin_user_id` variable** with YOUR ADMIN user ID (from Test 3.1 response)
- **Headers**: 
  - `Content-Type`: `application/json`
  - `Cookie`: `next-auth.session-token={{session_token}}`
- **Body** (raw JSON):
```json
{
  "role": "attendee"
}
```

**Expected Response** (400 Bad Request):
```json
{
  "error": "Cannot change your own admin role"
}
```

✅ **This is CORRECT - Security protection working!**

---

## 📋 **Bonus: Check Audit Logs**

### cURL Command:
```bash
curl --location 'http://localhost:3000/api/admin/audit?take=20' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

### Postman Setup:
- **Method**: GET
- **URL**: `http://localhost:3000/api/admin/audit?take=20`
- **Headers**: 
  - `Cookie`: `next-auth.session-token={{session_token}}`

**Expected Response** (200 OK):
```json
{
  "logs": [
    {
      "id": "...",
      "action": "user.role.changed",
      "actorId": "...",
      "actorEmail": "admin@saga.local",
      "entityType": "user",
      "entityId": "...",
      "metadata": {
        "oldRole": "attendee",
        "newRole": "organizer",
        ...
      },
      "createdAt": "..."
    }
  ],
  "nextCursor": null,
  "hasMore": false
}
```

---

---

## 📋 **PHASE 4: Audit Logs**

### Test 4.1: List All Audit Logs

**cURL**:
```bash
curl --location 'http://localhost:3000/api/admin/audit?take=20' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

**Postman**:
- **Method**: GET
- **URL**: `http://localhost:3000/api/admin/audit?take=20`
- **Headers**: `Cookie: next-auth.session-token={{session_token}}`

**Expected** (200 OK):
```json
{
  "logs": [
    {
      "id": "...",
      "action": "user.role.changed",
      "actorId": "...",
      "actorEmail": "admin@saga.local",
      "entityType": "user",
      "entityId": "...",
      "metadata": {...},
      "createdAt": "..."
    }
  ],
  "nextCursor": null,
  "hasMore": false
}
```

### Test 4.2: Filter Audit Logs by Action

**cURL**:
```bash
curl --location 'http://localhost:3000/api/admin/audit?action=user.role.changed' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

**Postman**:
- **Method**: GET
- **URL**: `http://localhost:3000/api/admin/audit?action=user.role.changed`
- **Query Params**:
  - `action`: `user.role.changed`
  - `take`: `10` (optional)

---

## 📄 **PHASE 5: Event Moderation**

### Test 5.1: List Events Pending Moderation

**cURL**:
```bash
curl --location 'http://localhost:3000/api/events?status=pending' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

### Test 5.2: Approve Event

**cURL**:
```bash
curl --location --request POST 'http://localhost:3000/api/admin/events/{{event_id}}/approve' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

**Postman**:
- **Method**: POST
- **URL**: `http://localhost:3000/api/admin/events/{{event_id}}/approve`

**Expected** (200 OK):
```json
{
  "event": {
    "id": "...",
    "status": "published",
    ...
  }
}
```

### Test 5.3: Reject Event

**cURL**:
```bash
curl --location --request POST 'http://localhost:3000/api/admin/events/{{event_id}}/reject' \
--header 'Content-Type: application/json' \
--header 'Cookie: next-auth.session-token={{session_token}}' \
--data '{
  "reason": "Event does not meet community guidelines"
}'
```

**Postman**:
- **Method**: POST
- **URL**: `http://localhost:3000/api/admin/events/{{event_id}}/reject`
- **Body** (raw JSON):
```json
{
  "reason": "Event does not meet community guidelines"
}
```

### Test 5.4: Bulk Approve Events

**cURL**:
```bash
curl --location --request POST 'http://localhost:3000/api/admin/events/bulk-approve' \
--header 'Content-Type: application/json' \
--header 'Cookie: next-auth.session-token={{session_token}}' \
--data '{
  "ids": ["event_id_1", "event_id_2", "event_id_3"]
}'
```

**Expected** (200 OK):
```json
{
  "approved": 3,
  "events": [...]
}
```

### Test 5.5: Restore Soft-Deleted Event

**cURL**:
```bash
curl --location --request POST 'http://localhost:3000/api/admin/events/{{event_id}}/restore' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

---

## 👥 **PHASE 6: Organization Team Management**

### Test 6.1: List Organization Members

**cURL**:
```bash
curl --location 'http://localhost:3000/api/organizers/{{org_slug}}/members' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

**Postman**:
- **Method**: GET
- **URL**: `http://localhost:3000/api/organizers/{{org_slug}}/members`
- Replace `{{org_slug}}` with actual organizer slug (e.g., `my-event-company`)

**Expected** (200 OK):
```json
{
  "members": [
    {
      "userId": "...",
      "role": "owner",
      "user": {
        "name": "...",
        "email": "..."
      },
      "joinedAt": "..."
    }
  ]
}
```

### Test 6.2: Add Team Member

**cURL**:
```bash
curl --location --request POST 'http://localhost:3000/api/organizers/{{org_slug}}/members' \
--header 'Content-Type: application/json' \
--header 'Cookie: next-auth.session-token={{session_token}}' \
--data '{
  "userId": "{{user_id}}",
  "role": "editor"
}'
```

**Postman Body** (raw JSON):
```json
{
  "userId": "{{user_id}}",
  "role": "editor"
}
```

**Valid Roles**: `owner`, `admin`, `editor`, `viewer`

### Test 6.3: Update Member Role

**cURL**:
```bash
curl --location --request PUT 'http://localhost:3000/api/organizers/{{org_slug}}/members/{{user_id}}' \
--header 'Content-Type: application/json' \
--header 'Cookie: next-auth.session-token={{session_token}}' \
--data '{
  "role": "admin"
}'
```

### Test 6.4: Remove Team Member

**cURL**:
```bash
curl --location --request DELETE 'http://localhost:3000/api/organizers/{{org_slug}}/members/{{user_id}}' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

**Expected** (200 OK):
```json
{
  "message": "Member removed successfully"
}
```

### Test 6.5: Last Owner Protection (Should Fail)

Try to remove the only owner from an organization.

**Expected** (400 Bad Request):
```json
{
  "error": "Cannot remove the last owner"
}
```

---

## ❤️‍🩹 **PHASE 7: System Health & Configuration**

### Test 7.1: Health Check

**cURL**:
```bash
curl --location 'http://localhost:3000/api/admin/health' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

**Expected** (200 or 503):
```json
{
  "ok": true,
  "totalMs": 150,
  "results": {
    "db": {"ok": true, "ms": 45},
    "redis": {"ok": false, "error": "Not configured"},
    "s3": {"ok": false, "error": "Not configured"},
    "cloudinary": {"ok": false, "error": "Not configured"},
    "email": {"ok": false, "error": "Not configured"}
  },
  "timestamp": "2025-10-12T..."
}
```

### Test 7.2: System Configuration

**cURL**:
```bash
curl --location 'http://localhost:3000/api/admin/config' \
--header 'Cookie: next-auth.session-token={{session_token}}'
```

**Expected** (200 OK):
```json
{
  "features": {
    "autoPublish": true,
    "requireVerificationForOrganizer": false,
    "rateLimitEnabled": false
  },
  "environment": {
    "redis": false,
    "s3": false,
    "cloudinary": false,
    "email": false
  },
  "runtime": {
    "nodeVersion": "...",
    "platform": "...",
    "uptime": 12345
  }
}
```

---

## 📸 **PHASE 8: Upload Infrastructure**

### Test 8.1: S3 Presigned URL

**cURL**:
```bash
curl --location --request POST 'http://localhost:3000/api/upload/s3/presign' \
--header 'Content-Type: application/json' \
--header 'Cookie: next-auth.session-token={{session_token}}' \
--data '{
  "contentType": "image/jpeg",
  "ext": ".jpg",
  "dir": "events"
}'
```

**Postman Body**:
```json
{
  "contentType": "image/jpeg",
  "ext": ".jpg",
  "dir": "events"
}
```

**Expected** (if not configured - 503):
```json
{
  "error": "S3 is not configured"
}
```

**Expected** (if configured - 200 OK):
```json
{
  "url": "https://...",
  "fields": {...},
  "key": "events/..."
}
```

### Test 8.2: Cloudinary Upload Signature

**cURL**:
```bash
curl --location --request POST 'http://localhost:3000/api/upload/cloudinary/sign' \
--header 'Content-Type: application/json' \
--header 'Cookie: next-auth.session-token={{session_token}}' \
--data '{
  "folder": "events",
  "tags": "saga,test"
}'
```

**Expected** (if not configured - 503):
```json
{
  "error": "Cloudinary is not configured"
}
```

---

## 🎯 **Quick Testing Workflow**

### Phase 3: User Management
1. Sign in as admin in browser
2. Copy session token from DevTools
3. **Test 3.1**: List users → Get a non-admin user ID
4. **Test 3.2**: Change that user's role to "organizer"
5. **Test 3.3**: Suspend that user
6. **Test 3.4**: Unsuspend that user
7. **Test 3.5**: Try to suspend YOUR OWN admin account (should fail ❌)
8. **Test 3.6**: Try to demote YOUR OWN admin role (should fail ❌)

### Phase 4: Audit Logs
1. **Test 4.1**: List all audit logs
2. **Test 4.2**: Filter by action type
3. Verify all previous actions are logged

### Phase 5: Event Moderation
1. Create test events as organizer
2. **Test 5.2**: Approve an event
3. **Test 5.3**: Reject an event with reason
4. **Test 5.4**: Bulk approve multiple events
5. **Test 5.5**: Restore a deleted event

### Phase 6: Organization Teams
1. Create an organizer organization
2. **Test 6.1**: List members
3. **Test 6.2**: Add a team member
4. **Test 6.3**: Update member role
5. **Test 6.4**: Remove a member
6. **Test 6.5**: Try removing last owner (should fail)

### Phase 7: System Health
1. **Test 7.1**: Check system health
2. **Test 7.2**: View configuration
3. Verify all services report correctly

### Phase 8: Uploads
1. **Test 8.1**: Request S3 presigned URL
2. **Test 8.2**: Request Cloudinary signature
3. If configured, test actual upload flow

---

## 🔧 **Troubleshooting**

### 401 Unauthorized
- Session token expired or invalid
- Get a fresh token by signing in again

### 403 Forbidden
- User is not an admin
- Check role in Test 3.1 response

### 405 Method Not Allowed
- Using wrong HTTP method
- Double-check: GET, POST, or PUT

### 400 Bad Request (on Tests 3.5 & 3.6)
- ✅ **This is expected!** Security protection working correctly

---

## 📦 **Postman Collection Setup**

### Quick Setup:

1. **Create new Collection**: "Saga Events - Admin API Tests"

2. **Add Collection Variables** (Collection → Variables tab):
   - `base_url`: `http://localhost:3000`
   - `session_token`: `YOUR_TOKEN_HERE` (paste your actual token)
   - `user_id`: `USER_ID_HERE` (get from Test 3.1 - non-admin user)
   - `admin_user_id`: `ADMIN_ID_HERE` (get from Test 3.1 - admin user)

3. **Add requests** using variables:
   - URLs: `{{base_url}}/api/admin/users/{{user_id}}`
   - Headers: `Cookie: next-auth.session-token={{session_token}}`

### Benefits:
- ✅ Update token once, use everywhere
- ✅ Switch between users easily
- ✅ Copy/paste cURL commands directly from this file
- ✅ No manual find-and-replace needed!
