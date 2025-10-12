# Saga Events - Admin & Organizer UI Guide

**Last Updated**: 2025-10-12  
**Status**: Production Ready ✅

## Overview

Saga Events now includes a comprehensive admin panel and organizer tools with role-based access control (RBAC), allowing admins and organizers to manage users, events, teams, and system health through beautiful, intuitive interfaces.

---

## 🔐 Role-Based Access Control

The application implements a hierarchical role system:

### Role Hierarchy
```
admin (Level 3) > organizer (Level 2) > attendee (Level 1)
```

### Role Definitions

**Attendee** (Default)
- Browse and discover events
- Save favorite events
- RSVP to events
- View profile

**Organizer**
- All attendee permissions +
- Create and manage events
- Manage organization teams
- Invite team members
- Assign roles to team members

**Admin** (Super User)
- All organizer permissions +
- Manage all users (view, change roles, suspend/unsuspend)
- View audit logs of all administrative actions
- Moderate events (approve, reject, bulk operations)
- View system health and configuration
- Access to admin-only APIs

---

## 📱 Navigation Structure

### Global Navigation (All Users)
- **Map** - Browse events on map
- **Explore** - Discover events by filters
- **My Events** - View RSVPs and created events
- **Saved** - Access saved events
- **Profile** - User settings and role information

### Admin-Only Navigation
Access via user dropdown menu:
- **Admin Panel** - User management (`/admin/users`)
- **Audit Logs** - View all admin actions (`/admin/audit`)
- **Event Moderation** - Review and approve events (`/admin/events`)
- **System Health** - Monitor services (`/admin/health`)

### Organizer Navigation
Access via user dropdown menu:
- **Team Management** - Manage organization members (`/organizer/team`)
- **My Events** - Organization event dashboard (`/organizer/events`)
- **Create Event** - Quick create button (all pages)

---

## 🛠️ Admin Features

### 1. User Management (`/admin/users`)

**Features:**
- View all users with pagination
- Search users by name or email
- Filter users by role (admin, organizer, attendee)
- Change user roles with dropdown
- Suspend/unsuspend user accounts
- "You" badge for current admin
- Real-time loading states

**Security Protections:**
- ❌ Cannot change own admin role
- ❌ Cannot suspend own account
- ✅ All actions logged in audit trail
- ✅ Validates permissions server-side

**Usage:**
1. Navigate to `/admin/users`
2. Use search bar to find specific users
3. Use role filter dropdown to narrow results
4. Click role dropdown to change user role
5. Click Suspend/Unsuspend to manage account status

**API Endpoints Used:**
- `GET /api/admin/users` - List users with filters
- `PUT /api/admin/users/[id]` - Update user role
- `POST /api/admin/users/[id]/suspend` - Suspend user
- `POST /api/admin/users/[id]/unsuspend` - Unsuspend user

---

### 2. Audit Logs (`/admin/audit`)

**Features:**
- View all administrative actions
- Filter by action type
- Filter by actor (admin email)
- Expandable metadata for each log entry
- Color-coded action badges
- Auto-formatted timestamps

**Logged Actions:**
- User role changes
- User suspensions/unsuspensions
- Event approvals/rejections
- Team member additions/removals
- Organization role changes

**Usage:**
1. Navigate to `/admin/audit`
2. Enter action type to filter (e.g., `user.role.changed`)
3. Enter actor email to filter by specific admin
4. Click "Show details" to expand metadata

**API Endpoint:**
- `GET /api/admin/audit?action=...&actorEmail=...&take=50`

---

### 3. Event Moderation (`/admin/events`)

**Features:**
- Bulk approve events by IDs
- View rejected events table
- Individual event approval
- Rejection reasons displayed
- Loading states for all actions

**Usage:**
1. Navigate to `/admin/events`
2. **Bulk Approve**: Enter comma-separated event IDs
3. **Individual Approve**: Click "Approve" button on rejected events
4. View rejection reasons in table

**API Endpoints:**
- `GET /api/events?status=rejected` - List rejected events
- `POST /api/admin/events/[id]/approve` - Approve single event
- `POST /api/admin/events/[id]/reject` - Reject event with reason
- `POST /api/admin/events/bulk-approve` - Approve multiple events

---

### 4. System Health & Config (`/admin/health`)

**Features:**
- Real-time health monitoring (auto-refresh every 5s)
- Service status indicators:
  - Database (Prisma)
  - Redis (rate limiting)
  - S3 (file uploads)
  - Cloudinary (image uploads)
  - Email (notifications)
- Runtime configuration display
- Feature flags status
- Node version and platform info
- Server uptime

**Status Indicators:**
- ✅ Green "OK" - Service operational
- ❌ Red "Error" - Service unavailable
- ⚠️ Yellow "Not configured" - Optional service

**Usage:**
1. Navigate to `/admin/health`
2. View service status in real-time
3. Check feature flags configuration
4. Review runtime information

**API Endpoints:**
- `GET /api/admin/health` - System health check
- `GET /api/admin/config` - Runtime configuration

---

## 👥 Organizer Features

### 1. Team Management (`/organizer/team`)

**Features:**
- Multi-organization support with dropdown selector
- List all team members for selected organization
- Add new members by user ID or email
- Assign roles: Owner, Admin, Editor, Viewer, Support
- Update member roles via dropdown
- Remove members with confirmation dialog
- Empty state for users without organizations
- Member join date tracking

**Organization Roles:**
- **Owner** - Full control, cannot be removed if last owner
- **Admin** - Add/remove members, change roles
- **Editor** - Create and edit events
- **Viewer** - Read-only access
- **Support** - Customer support access

**Security:**
- ✅ Cannot remove last owner from organization
- ✅ Role checks on all operations
- ✅ Audit trail for all team changes
- ✅ Confirmation required for removals

**Usage:**
1. Navigate to `/organizer/team`
2. Select organization from dropdown (if multiple)
3. Enter user ID/email and select role
4. Click "Add Member" to invite
5. Use role dropdown to change existing member roles
6. Click trash icon to remove member (with confirmation)

**API Endpoints:**
- `GET /api/organizers` - List user's organizations
- `GET /api/organizers/[slug]/members` - List team members
- `POST /api/organizers/[slug]/members` - Add member
- `PUT /api/organizers/[slug]/members/[userId]` - Update role
- `DELETE /api/organizers/[slug]/members/[userId]` - Remove member

---

### 2. My Events (`/organizer/events`)

**Status:** Coming Soon  
**Purpose:** Organization-scoped event management

Currently shows placeholder with links to:
- Main organizer dashboard
- Create event form

**Future Features:**
- List all events for selected organization
- Edit event details inline
- Publish/unpublish events
- View event analytics
- Manage RSVPs

---

## 🎨 UX Features

### Loading States
- **Skeleton Loaders** - Smooth loading placeholders for tables
- **Disabled Buttons** - Buttons disable during operations
- **Aria-Busy** - Accessibility support for loading states
- **Progress Indicators** - Visual feedback during async operations

### Error Handling
- **Toast Notifications** - Non-intrusive success/error messages
- **Inline Validation** - Form field validation
- **Empty States** - Helpful messages when no data
- **Fallback UI** - Graceful degradation on errors

### Visual Polish
- **Badges** - Role and status indicators
- **Icons** - Lucide icons throughout
- **Dark Theme** - Consistent styling
- **Hover States** - Interactive feedback
- **Color Coding** - Action types (green=approve, red=reject, blue=change)

### Responsive Design
- **Mobile-First** - Works on all screen sizes
- **Dropdown Menus** - Compact navigation on mobile
- **Flexible Tables** - Horizontal scroll on small screens
- **Touch-Friendly** - Large click targets

---

## 🔒 Security Features

### Server-Side Protection
- **Role Gates** - `ensureRole()` function checks permissions
- **Auto Redirects** - Unauthorized users redirected to home/login
- **Session Validation** - All requests verify active session
- **Input Validation** - Zod schemas validate all inputs

### Self-Action Protection
Admin users cannot:
- ❌ Suspend their own account
- ❌ Change their own admin role to lower role
- ❌ Remove themselves as last owner from organization

### Audit Trail
All admin actions are logged with:
- Actor ID and email
- Action type
- Entity affected
- Metadata (before/after values)
- IP address
- User agent
- Timestamp

---

## 🧪 Testing Guide

### Manual Testing Checklist

**Admin Features:**
- [ ] Sign in as admin user
- [ ] Access `/admin/users` - Verify user list loads
- [ ] Search for user by name/email
- [ ] Filter users by role
- [ ] Change a user's role
- [ ] Suspend a user
- [ ] Unsuspend a user
- [ ] Try to suspend own account (should fail)
- [ ] Try to demote own role (should fail)
- [ ] Access `/admin/audit` - Verify logs visible
- [ ] Filter audit logs by action
- [ ] Filter audit logs by actor
- [ ] Access `/admin/events` - Verify rejected events
- [ ] Bulk approve events
- [ ] Approve individual event
- [ ] Access `/admin/health` - Verify health display
- [ ] Check service statuses
- [ ] Verify auto-refresh works (5s interval)

**Organizer Features:**
- [ ] Sign in as organizer user
- [ ] Access `/organizer/team`
- [ ] Select organization (if multiple)
- [ ] Add team member
- [ ] Update member role
- [ ] Remove member (confirm dialog appears)
- [ ] Try to remove last owner (should fail)
- [ ] Access `/organizer/events` - Verify placeholder
- [ ] Click "Create Event" button

**Navigation:**
- [ ] Open user dropdown menu
- [ ] Verify admin links visible (admin only)
- [ ] Verify organizer links visible (organizer/admin)
- [ ] Click each link to verify routing works
- [ ] Verify badges and icons display correctly

---

## 📋 API Response Formats

### User List Response
```json
{
  "users": [
    {
      "id": "user_123",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "organizer",
      "emailVerified": "2025-10-12T00:00:00.000Z",
      "suspendedAt": null,
      "createdAt": "2025-10-01T00:00:00.000Z",
      "updatedAt": "2025-10-12T00:00:00.000Z"
    }
  ],
  "nextCursor": null,
  "hasMore": false
}
```

### Audit Log Response
```json
{
  "logs": [
    {
      "id": "log_123",
      "action": "user.role.changed",
      "actorId": "admin_456",
      "actorEmail": "admin@saga.local",
      "entityType": "user",
      "entityId": "user_123",
      "metadata": {
        "oldRole": "attendee",
        "newRole": "organizer",
        "userId": "user_123",
        "userEmail": "john@example.com"
      },
      "createdAt": "2025-10-12T12:00:00.000Z",
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0..."
    }
  ],
  "nextCursor": null,
  "hasMore": false
}
```

### Team Members Response
```json
{
  "members": [
    {
      "id": "member_123",
      "userId": "user_123",
      "organizerId": "org_456",
      "role": "editor",
      "createdAt": "2025-10-01T00:00:00.000Z",
      "user": {
        "id": "user_123",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "image": "https://...",
        "role": "organizer"
      }
    }
  ]
}
```

---

## 🚀 Quick Start for Developers

### Setup
```bash
# Install dependencies
npm install

# Run database migrations
npx prisma migrate dev

# Seed admin user
npm run seed:admin

# Start development server
npm run dev
```

### Create Admin User
```bash
# Set admin password
npm run set-admin-password
# Enter password when prompted
```

### Access Admin Panel
1. Navigate to http://localhost:3000
2. Sign in with admin credentials
3. Open user dropdown menu (top right)
4. Click "Admin Panel"

### File Structure
```
src/app/
├── (admin)/                 # Admin route group
│   └── admin/
│       ├── users/          # User management
│       ├── audit/          # Audit logs
│       ├── events/         # Event moderation
│       └── health/         # System health
├── (org)/                  # Organizer route group
│   └── organizer/
│       ├── team/           # Team management
│       └── events/         # Event dashboard
└── profile/                # User profile

src/lib/
├── role-gate.ts            # RBAC server-side checks
├── rbac.ts                 # API-level RBAC middleware
└── audit.ts                # Audit logging utilities

src/components/
└── layout/
    ├── Navbar.tsx          # Navigation with role-based menu
    ├── page-shell.tsx      # Page layout wrapper
    └── page-header.tsx     # Page title component
```

---

## 🐛 Troubleshooting

### "Unauthorized" Error
**Problem:** Cannot access admin pages  
**Solution:** 
1. Verify you're signed in
2. Check your role: `GET /api/admin/users` (look for your email)
3. Ensure role is "admin" in database
4. Run `npm run seed:admin` to create/update admin user

### "Cannot change your own admin role" Error
**Problem:** Trying to demote yourself  
**Solution:** This is a security feature. Use another admin account to change your role.

### Empty Organizations List
**Problem:** "No Organizations" message in team management  
**Solution:**
1. Create an organization first at `/organizers`
2. Ensure you have organizer or admin role
3. Check database for Organizer records

### Health Check Failing
**Problem:** Services showing as unavailable  
**Solution:**
1. Redis, S3, Cloudinary are optional - "Not configured" is normal
2. Database error? Check `DATABASE_URL` in `.env.local`
3. Check console logs for specific error messages

---

## 📚 Related Documentation

- **BACKEND_STATE_MANAGEMENT.md** - Backend architecture and API details
- **TESTING_GUIDE.md** - Comprehensive API testing guide
- **POSTMAN_TESTS.md** - Postman collection for API testing
- **README.md** - Project overview and setup

---

## ✨ Future Enhancements

### Planned Features
- [ ] Pagination for large datasets
- [ ] Export audit logs to CSV
- [ ] Bulk user operations
- [ ] Advanced search and filters
- [ ] Event analytics dashboard
- [ ] Role permissions customization
- [ ] Email notification settings per user
- [ ] Two-factor authentication
- [ ] IP-based rate limiting display
- [ ] Real-time notifications with WebSocket

### UI Improvements
- [ ] Confirmation modals (replace browser confirm())
- [ ] Inline editing for quick updates
- [ ] Drag-and-drop role assignment
- [ ] Keyboard shortcuts
- [ ] Dark/light theme toggle
- [ ] Customizable dashboard widgets
- [ ] Advanced table sorting
- [ ] Column visibility controls

---

**Last Updated**: October 12, 2025  
**Maintained by**: Saga Events Team  
**Questions?** Check TESTING_GUIDE.md or create an issue on GitHub
