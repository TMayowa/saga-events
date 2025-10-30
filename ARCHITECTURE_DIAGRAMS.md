# Saga Events - Architecture Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Browser     │  │   Mobile     │  │   Desktop    │          │
│  │  (Chrome,    │  │   (iOS,      │  │   (Electron) │          │
│  │   Firefox)   │  │   Android)   │  │              │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                  │                  │                   │
│         └──────────────────┴──────────────────┘                   │
│                            │                                       │
│                            ▼                                       │
│                   Next.js 15 App Router                           │
│                   (React 19 + TypeScript)                         │
│                                                                   │
└───────────────────────────┬───────────────────────────────────────┘
                            │
┌───────────────────────────▼───────────────────────────────────────┐
│                    PRESENTATION LAYER                              │
├───────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │   Server    │  │   Client    │  │    API      │              │
│  │ Components  │  │ Components  │  │   Routes    │              │
│  │             │  │             │  │             │              │
│  │ • Explore   │  │ • MapView   │  │ • /events   │              │
│  │ • Events    │  │ • Filters   │  │ • /auth     │              │
│  │ • Detail    │  │ • Cards     │  │ • /admin    │              │
│  │ • Admin     │  │ • Forms     │  │ • /rsvps    │              │
│  └─────┬───────┘  └─────┬───────┘  └─────┬───────┘              │
│        │                 │                 │                       │
└────────┼─────────────────┼─────────────────┼───────────────────────┘
         │                 │                 │
┌────────▼─────────────────▼─────────────────▼───────────────────────┐
│                      STATE MANAGEMENT                               │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │   Zustand    │  │     SWR      │  │  React Hook  │            │
│  │   (Global)   │  │ (Data Fetch) │  │     Form     │            │
│  │              │  │              │  │              │            │
│  │ • Filters    │  │ • Events     │  │ • Validation │            │
│  │ • UI State   │  │ • Cache      │  │ • Submission │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│                                                                     │
└────────────────────────────┬───────────────────────────────────────┘
                             │
┌────────────────────────────▼───────────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                           │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │     Auth     │  │     RBAC     │  │  Validation  │            │
│  │  (NextAuth)  │  │  (Security)  │  │    (Zod)     │            │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘            │
│         │                  │                  │                     │
│         └──────────────────┴──────────────────┘                     │
│                            │                                         │
│  ┌──────────────┐  ┌──────▼───────┐  ┌──────────────┐            │
│  │Rate Limiting │  │ Audit Logger │  │   Upload     │            │
│  │   (Redis)    │  │  (Tracking)  │  │   Manager    │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│                            │                                         │
│                            ▼                                         │
│                    Prisma ORM Layer                                 │
│                    (Query Builder)                                  │
│                                                                     │
└────────────────────────────┬───────────────────────────────────────┘
                             │
┌────────────────────────────▼───────────────────────────────────────┐
│                       DATA LAYER                                    │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│              ┌─────────────────────────────┐                       │
│              │       SQLite / PostgreSQL    │                       │
│              │                              │                       │
│              │  • Users                     │                       │
│              │  • Events                    │                       │
│              │  • Venues                    │                       │
│              │  • Organizers                │                       │
│              │  • RSVPs / Saves             │                       │
│              │  • Flags                     │                       │
│              │  • Sessions                  │                       │
│              └─────────────────────────────┘                       │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘

                             │
┌───────────────────────────▼───────────────────────────────────────┐
│                    EXTERNAL SERVICES                                │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │ Google Maps  │  │  Cloudinary  │  │  Email SMTP  │            │
│  │     API      │  │  (Images)    │  │   Server     │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │ Upstash      │  │   AWS S3     │  │   OAuth      │            │
│  │   Redis      │  │  (Uploads)   │  │  Providers   │            │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. Event Discovery Flow

```
User → Explore Page
         │
         ├──► Load Filters (Zustand)
         │
         ├──► Apply Filters (City, Category, Free, Search)
         │
         └──► Fetch Events
                │
                ├──► API Route: GET /api/events?city=Oslo&category=Music
                │
                └──► Prisma Query
                       │
                       └──► Database
                              │
                              ├──► Filter by status=published
                              ├──► Filter by city
                              ├──► Filter by category
                              └──► Include venue & organizer
                                     │
                                     └──► Return Events Array
                                            │
                                            └──► SWR Cache
                                                   │
                                                   └──► Render EventCards
                                                          │
                                                          └──► Display to User
```

### 2. Organizer Creation Flow (NEW)

```
User → /organizers
         │
         ├──► Not Authenticated?
         │     │
         │     └──► Show Sign-In CTA Card
         │           │
         │           └──► Click "Sign In to Create" → /sign-in
         │
         └──► Authenticated?
               │
               ├──► Click "New Organizer"
               │
               ├──► Fill Form
               │     │
               │     ├──► Organization Name
               │     ├──► Auto-generated Slug
               │     ├──► Bio (optional)
               │     ├──► Website (optional)
               │     └──► Contact Email (optional)
               │
               └──► Submit
                     │
                     └──► API Route: POST /api/organizers
                            │
                            ├──► Validate Session
                            │
                            ├──► Validate Data (Zod)
                            │     │
                            │     └──► Check slug uniqueness
                            │
                            ├──► Create Organizer
                            │     │
                            │     └──► Prisma: organizer.create()
                            │
                            └──► Return Success
                                   │
                                   └──► Update UI (add to list)
```

### 3. Event Creation Flow (Enhanced)

```
Organizer → /organizer/new
              │
              ├──► Load Organizers
              │     │
              │     └──► GET /api/organizers
              │
              ├──► Fill Form (Tab 1: Event Details)
              │     │
              │     ├──► Title Input
              │     ├──► Category Dropdown (10 options)
              │     ├──► Description Textarea
              │     ├──► Date/Time Selection
              │     ├──► Free Event Toggle
              │     ├──► Price Input (if not free)
              │     └──► Image Upload
              │           │
              │           └──► POST /api/upload
              │                 │
              │                 ├──► Validate file (type, size)
              │                 ├──► Save to public/uploads/events/
              │                 └──► Return URL
              │
              ├──► Fill Form (Tab 2: Venue & Organizer)
              │     │
              │     ├──► Venue Search (Google Places API)
              │     │     │
              │     │     └──► Auto-fill: name, address, city, lat, lng
              │     │           │
              │     │           └──► Hide coordinate inputs
              │     │
              │     └──► Select Organizer (dropdown)
              │
              ├──► Client-Side Validation (Zod + react-hook-form)
              │
              └──► Submit
                     │
                     └──► API Route: POST /api/events
                            │
                            ├──► Validate Session (NextAuth)
                            │
                            ├──► Validate Data (Zod)
                            │
                            ├──► Create/Find Venue
                            │     │
                            │     └──► Prisma: venue.findFirst() or create()
                            │
                            ├──► Find Organizer by Slug
                            │
                            ├──► Create Event (status: published)
                            │     │
                            │     └──► Prisma: event.create()
                            │
                            └──► Return Success
                                   │
                                   └──► Redirect to /event/[id]
```

### 4. Admin Moderation Flow

```
Admin → /admin Dashboard
          │
          ├──► View Stats
          │     │
          │     └──► Prisma Aggregations
          │           │
          │           ├──► Count total events
          │           ├──► Count published events
          │           ├──► Count users
          │           └──► Count organizers
          │
          ├──► View Pending Events (status: draft)
          │     │
          │     └──► Prisma Query: event.findMany({ status: 'draft' })
          │
          └──► Approve/Reject Event
                │
                ├──► Click Approve
                │     │
                │     └──► POST /api/admin/events/[id]/approve
                │           │
                │           ├──► Check RBAC (requireRole('admin'))
                │           └──► Update Event
                │                 │
                │                 └──► Prisma: event.update({ status: 'published' })
                │
                └──► Click Reject
                      │
                      └──► POST /api/admin/events/[id]/reject
                            │
                            ├──► Check RBAC (requireRole('admin'))
                            └──► Update Event
                                  │
                                  └──► Prisma: event.update({ status: 'rejected' })
```

### 5. Authentication Flow

```
User → /sign-in
         │
         ├──► Choose Auth Method
         │     │
         │     ├──► Credentials (Email + Password)
         │     │     │
         │     │     └──► POST /api/auth/callback/credentials
         │     │           │
         │     │           ├──► Validate Input
         │     │           ├──► Query User
         │     │           ├──► Verify Password (bcrypt.compare)
         │     │           └──► Create Session
         │     │
         │     ├──► Google OAuth
         │     │     │
         │     │     └──► Redirect to Google
         │     │           │
         │     │           └──► Callback → Create/Update User
         │     │
         │     └──► GitHub OAuth
         │           │
         │           └──► Redirect to GitHub
         │                 │
         │                 └──► Callback → Create/Update User
         │
         └──► Session Created
                │
                ├──► Store in Database (sessions table)
                ├──► Set Cookie (next-auth.session-token)
                └──► Redirect to /explore
```

### 6. RSVP/Save Flow

```
User → Click RSVP Button on Event Card
         │
         ├──► Client-Side Check (Is Authenticated?)
         │     │
         │     ├──► No → Redirect to /sign-in
         │     └──► Yes → Continue
         │
         └──► POST /api/rsvps
                │
                ├──► Validate Session
                │
                ├──► Create RSVP
                │     │
                │     └──► Prisma: rsvp.create({
                │           userId: session.user.id,
                │           eventId: event.id,
                │           state: 'going'
                │         })
                │
                ├──► Handle Duplicate (Unique Constraint)
                │
                └──► Return Success
                       │
                       └──► Show Toast ("RSVP'd to Event!")
                             │
                             └──► Update UI (Change button state)
```

### 7. Admin User Management with Audit Trail (NEW)

```
Admin → /admin/users
         │
         ├──► View User List
         │     │
         │     └──► GET /api/admin/users
         │           │
         │           ├──► Check RBAC (requireRole('admin'))
         │           │
         │           └──► Prisma Query: user.findMany()
         │                 │
         │                 └──► Return User List
         │
         ├──► Update User Role
         │     │
         │     └──► PUT /api/admin/users/[id]
         │           │
         │           ├──► Check RBAC (requireRole('admin'))
         │           │
         │           ├──► Check Self-Action Protection
         │           │     │
         │           │     └──► Prevent admin from changing own role
         │           │
         │           ├──► Update User
         │           │     │
         │           │     └──► Prisma: user.update()
         │           │
         │           └──► Create Audit Log
         │                 │
         │                 └──► Prisma: auditLog.create({
         │                       action: 'user.role.changed',
         │                       actorId, ip, userAgent,
         │                       metadata: { oldRole, newRole }
         │                     })
         │
         └──► Suspend User
               │
               └──► POST /api/admin/users/[id]/suspend
                     │
                     ├──► Check RBAC (requireRole('admin'))
                     │
                     ├──► Check Self-Action Protection
                     │     │
                     │     └──► Prevent admin from suspending self
                     │
                     ├──► Update User
                     │     │
                     │     └──► Prisma: user.update({ suspendedAt: now() })
                     │
                     └──► Create Audit Log
                           │
                           └──► auditLog.create({ action: 'user.suspended' })
```

### 8. Organization Team Management Flow (NEW)

```
Organizer → /organizer/team
              │
              ├──► List Members
              │     │
              │     └──► GET /api/organizers/[slug]/members
              │           │
              │           ├──► Check Auth
              │           │
              │           ├──► Check Org Permission (owner/admin)
              │           │
              │           └──► Prisma Query: membership.findMany()
              │                 │
              │                 └──► Return Members List
              │
              ├──► Add Member
              │     │
              │     └──► POST /api/organizers/[slug]/members
              │           │
              │           ├──► Check Auth
              │           │
              │           ├──► Check Org Permission (owner/admin)
              │           │
              │           ├──► Create Membership
              │           │     │
              │           │     └──► Prisma: membership.create({
              │           │           userId, organizerId, role
              │           │         })
              │           │
              │           └──► Create Audit Log
              │                 │
              │                 └──► auditLog.create({
              │                       action: 'member.added',
              │                       metadata: { role, email }
              │                     })
              │
              └──► Remove Member
                    │
                    └──► DELETE /api/organizers/[slug]/members/[id]
                          │
                          ├──► Check Auth
                          │
                          ├──► Check Org Permission (owner/admin)
                          │
                          ├──► Check Last Owner Protection
                          │     │
                          │     └──► Cannot remove last owner
                          │
                          ├──► Delete Membership
                          │     │
                          │     └──► Prisma: membership.delete()
                          │
                          └──► Create Audit Log
                                │
                                └──► auditLog.create({ action: 'member.removed' })
```

### 9. Map View Flow

```
User → /map
         │
         ├──► Load MapView Component
         │     │
         │     ├──► Initialize Google Maps
         │     │     │
         │     │     └──► Load Google Maps JavaScript API
         │     │
         │     ├──► Fetch Events (SWR)
         │     │     │
         │     │     └──► GET /api/events?city=Oslo
         │     │
         │     └──► Create Markers
         │           │
         │           ├──► For Each Event:
         │           │     │
         │           │     └──► new google.maps.Marker({
         │           │           position: { lat, lng },
         │           │           title: event.title
         │           │         })
         │           │
         │           └──► Cluster Markers (MarkerClusterer)
         │
         ├──► User Clicks Marker
         │     │
         │     └──► Show InfoWindow
         │           │
         │           └──► Display Event Details
         │
         └──► Mobile View
                │
                └──► Show CarouselBottomSheet
                       │
                       └──► Horizontal Scroll of Event Cards
```

---

## Component Hierarchy

```
App (Root Layout)
│
├── Navbar
│   ├── Logo
│   ├── Navigation Links
│   └── Sign In Button
│
├── Page Content
│   │
│   ├── Explore Page
│   │   ├── ExploreHeader
│   │   │   └── FiltersBar
│   │   │       ├── Search Input
│   │   │       ├── City Dropdown
│   │   │       ├── Category Dropdown
│   │   │       ├── Free Only Checkbox
│   │   │       └── Near Me Button
│   │   │
│   │   └── EventList
│   │       └── EventCardPro (Multiple)
│   │           ├── Image
│   │           ├── Title
│   │           ├── Venue & Date
│   │           ├── Category Badge
│   │           ├── Price Badge
│   │           ├── Save Button (Tooltip)
│   │           └── RSVP Button (Tooltip)
│   │
│   ├── Map Page
│   │   ├── FiltersBar
│   │   ├── MapView
│   │   │   ├── Google Maps
│   │   │   ├── Markers
│   │   │   └── InfoWindows
│   │   │
│   │   └── CarouselBottomSheet (Mobile)
│   │       └── EventCardPro (Horizontal Scroll)
│   │
│   ├── Event Detail
│   │   ├── Event Header
│   │   │   ├── Image
│   │   │   ├── Title
│   │   │   └── Date/Time
│   │   │
│   │   ├── Event Actions
│   │   │   ├── Add to Calendar
│   │   │   ├── Tickets Link
│   │   │   └── Share
│   │   │
│   │   ├── Description
│   │   └── Venue Info
│   │
│   ├── Organizer Dashboard
│   │   ├── Create Event Button
│   │   └── Event List
│   │       └── Event Items
│   │
│   ├── Create Event Form
│   │   ├── Basic Info Section
│   │   │   ├── Title Input
│   │   │   ├── Category Select
│   │   │   ├── Description Textarea
│   │   │   └── Tags Input
│   │   │
│   │   ├── Venue Section
│   │   │   └── PlacesAutocomplete
│   │   │
│   │   ├── Date/Time Section
│   │   │   ├── Start DateTime
│   │   │   └── End DateTime
│   │   │
│   │   ├── Pricing Section
│   │   │   ├── Free Checkbox
│   │   │   └── Price Input
│   │   │
│   │   └── Media Section
│   │       ├── Image Upload
│   │       └── Tickets URL
│   │
│   ├── Admin Dashboard
│   │   ├── Stats Grid
│   │   │   ├── Total Events
│   │   │   ├── Published Events
│   │   │   ├── Total Users
│   │   │   └── Total Organizers
│   │   │
│   │   ├── Pending Events Section
│   │   │   └── Event Card (Pending)
│   │   │       ├── Event Info
│   │   │       ├── Approve Button
│   │   │       ├── Reject Button
│   │   │       └── View Button
│   │   │
│   │   └── Open Flags Section
│   │       └── Flag Item
│   │           ├── Reason
│   │           ├── Details
│   │           ├── Event Link
│   │           └── Resolve Button
│   │
│   └── Auth Pages
│       ├── Sign In
│       │   ├── Credentials Form
│       │   ├── OAuth Buttons
│       │   └── Forgot Password Link
│       │
│       └── Sign Up
│           └── Registration Form
│
├── Footer
│   ├── About Section
│   ├── Links Section
│   └── Legal Section
│
└── Toaster (Global Toast Notifications)
```

---

## Database Relationships

```
User
├── has many → Sessions
├── has many → Accounts (OAuth)
├── has many → Organizers (as owner)
├── has many → RSVPs
├── has many → Saves
├── has many → Flags (reports)
└── has many → PasswordResetTokens

Organizer
├── belongs to → User (owner)
└── has many → Events

Event
├── belongs to → Organizer
├── belongs to → Venue
├── has many → RSVPs
├── has many → Saves
└── has many → Flags

Venue
└── has many → Events

RSVP
├── belongs to → User
└── belongs to → Event

Save
├── belongs to → User
└── belongs to → Event

Flag
├── belongs to → Event
└── belongs to → User (optional)

Session
└── belongs to → User

Account
└── belongs to → User

PasswordResetToken
└── belongs to → User
```

---

## Request/Response Flow

### Successful Event Creation

```
Client                     API                    Database
  │                         │                         │
  │  POST /api/events       │                         │
  ├────────────────────────►│                         │
  │  {                      │                         │
  │    title: "Concert",    │  Check Auth             │
  │    category: "Music",   ├────────────────────────►│
  │    ...                  │                         │
  │  }                      │  Query Session          │
  │                         │◄────────────────────────┤
  │                         │                         │
  │                         │  Validate with Zod      │
  │                         │  (in memory)            │
  │                         │                         │
  │                         │  Find/Create Venue      │
  │                         ├────────────────────────►│
  │                         │                         │
  │                         │  Venue Result           │
  │                         │◄────────────────────────┤
  │                         │                         │
  │                         │  Create Event           │
  │                         ├────────────────────────►│
  │                         │                         │
  │                         │  Event Created          │
  │                         │◄────────────────────────┤
  │                         │                         │
  │  201 Created            │                         │
  │◄────────────────────────┤                         │
  │  {                      │                         │
  │    event: { ... }       │                         │
  │  }                      │                         │
  │                         │                         │
```

### Failed Authentication

```
Client                     API                    Database
  │                         │                         │
  │  POST /api/auth/        │                         │
  │  callback/credentials   │                         │
  ├────────────────────────►│                         │
  │  {                      │                         │
  │    email: "user@...",   │  Query User             │
  │    password: "wrong"    ├────────────────────────►│
  │  }                      │                         │
  │                         │  User Found             │
  │                         │◄────────────────────────┤
  │                         │                         │
  │                         │  bcrypt.compare()       │
  │                         │  (fails)                │
  │                         │                         │
  │  401 Unauthorized       │                         │
  │◄────────────────────────┤                         │
  │  {                      │                         │
  │    error: "Invalid..."  │                         │
  │  }                      │                         │
  │                         │                         │
```

---

## Deployment Architecture (Production)

```
                            Internet
                               │
                               ▼
                    ┌──────────────────┐
                    │   Load Balancer  │
                    │     (NGINX)      │
                    └─────────┬────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
                ▼                           ▼
        ┌──────────────┐          ┌──────────────┐
        │   App Node   │          │   App Node   │
        │  (Next.js)   │          │  (Next.js)   │
        └──────┬───────┘          └──────┬───────┘
               │                          │
               └──────────┬───────────────┘
                          │
                          ▼
                ┌──────────────────┐
                │   PostgreSQL     │
                │   (Database)     │
                └──────────────────┘

External Services:
    ├──► Google Maps API
    ├──► Cloudinary (Images)
    ├──► SMTP Server (Email)
    └──► OAuth Providers (Google, GitHub, Apple)

CDN:
    └──► Vercel Edge Network (Static Assets)
```

---

This visual documentation complements the detailed breakdown and makes it easier to understand the system architecture at a glance.
