# 🚀 Quick Start Guide

## Prerequisites
- ✅ Node.js v22.20.0 LTS (installed via nvm)
- ✅ npm v10.9.3
- ✅ Database migrated and seeded

## Run the Application

### Development Mode
```bash
npm run dev
```
Opens at: http://localhost:3000

### Production Build
```bash
npm run build
npm start
```

## Key Routes

### Public Routes
- `/` - Redirects to `/explore`
- `/explore` - Main event discovery page with filters
- `/map` - Map view with clustered markers
- `/event/[id]` - Individual event details
- `/sign-in` - Authentication page
- `/sign-up` - Registration page

### User Routes  
- `/events` - My RSVPs (requires auth)
- `/saved` - Saved events (requires auth)
- `/profile` - User settings

### Organizer Routes
- `/organizers` - Browse and create organizer profiles
- `/organizer` - Organizer dashboard with event management
- `/organizer/new` - Create new event (with image upload & category dropdown)

### Admin Routes
- `/admin` - Admin moderation dashboard (requires admin role)
- `/admin/users` - User management (role updates, suspend/unsuspend)
- `/admin/events` - Event moderation (approve, reject, bulk operations)
- `/admin/audit` - Audit log viewer (track all admin actions)
- `/admin/health` - System health monitoring
- `/admin/config` - Feature flags and configuration

## Features to Test

### 1. Organizer Management (NEW)
- Navigate to `/organizers` to browse organizer profiles
- **When logged in**: Click "New Organizer" to create your profile
- **When not logged in**: See prominent sign-in CTA
- Auto-generated slugs from organization names
- View event count per organizer

### 2. Event Creation (IMPROVED)
- Navigate to `/organizer/new`
- **Category dropdown**: Select from 10 predefined categories
- **Image upload**: Click "Upload Image" to add event photos (max 5MB)
- **Google Places autocomplete**: Search venues (coordinates auto-fill)
- **Organizer selector**: Choose from your organizer profiles
- Events now **auto-publish** to Explore immediately

### 3. Event Discovery
- Navigate to `/explore`
- Use city dropdown and category filters
- Try the "Near Me" location button
- Search for events by name
- Click "Map View" to see events on map

### 4. Event Cards
- Hover over event cards to see animations
- Click bookmark icon to save (shows toast)
- Click calendar icon to RSVP (shows toast)
- Click card title to view details

### 5. Filters & Search
- Change city in dropdown
- Select category filter
- Toggle "Free only" checkbox
- Use search bar for event/venue names

### 6. Map View
- Pan and zoom the map
- Click markers to see event info
- Markers cluster when zoomed out
- Use filters to update map markers

### 7. Responsive Design
- Resize browser window
- Check mobile navigation (bottom nav)
- Test mobile carousel on map page
- Verify sticky headers work

## Design System Usage

### Using Components
```tsx
import { Button } from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Container from '@/components/layout/Container';

<Container>
  <Button variant="primary">Primary Action</Button>
  <Button variant="secondary">Secondary</Button>
  <Button variant="ghost">Ghost</Button>
  <Badge>Category</Badge>
</Container>
```

### Using Animations
```tsx
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  Your content
</motion.div>
```

### Toast Notifications
```tsx
import { toast } from 'sonner';

toast.success('Event saved!');
toast.error('Something went wrong');
toast.info('Check this out');
```

## Customization

### Change Theme Colors
Edit `src/app/globals.css`:
```css
:root {
  --token-primary: #2563eb;  /* Change to your brand color */
  --token-bg: #0b1020;       /* Change background */
}
```

### Update Logo
Replace `public/logo.svg` with your own SVG (32x32px recommended)

### Modify Layout
Edit `src/components/layout/Navbar.tsx` to add/remove navigation links

## Environment Variables

### Required (Development)
```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=change_me_to_random_string
GOOGLE_MAPS_API_KEY=your_google_maps_key
NEXT_PUBLIC_GMAPS_KEY=your_google_maps_key
DEFAULT_ADMIN_EMAIL=admin@saga.local
NEXT_PUBLIC_OAUTH_ONLY=0
```

### Optional (Production Features)
```env
# Rate Limiting (Upstash Redis)
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_token

# S3 Upload
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=your-bucket

# Cloudinary Upload
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# OAuth Providers
GOOGLE_CLIENT_ID=your_google_client
GOOGLE_CLIENT_SECRET=your_google_secret
GITHUB_ID=your_github_id
GITHUB_SECRET=your_github_secret
APPLE_CLIENT_ID=your_apple_id
APPLE_CLIENT_SECRET=your_apple_secret
```

## Troubleshooting

### Build Errors
```bash
# Clear build cache
rm -rf .next
npm run build
```

### Database Issues
```bash
# Reset database
npx prisma migrate reset
npm run prisma:seed
```

### Type Errors
```bash
# Regenerate Prisma types
npm run prisma:generate
```

## Recent Improvements

### ✅ Completed Features (Latest)

#### Frontend Features
1. **Image Upload API** - Events can upload images instead of URLs
2. **Organizer Management** - Full CRUD for organizer profiles  
3. **Category Dropdown** - Predefined categories prevent data inconsistency
4. **Auto-publish Events** - Events appear immediately (moderation can be re-enabled)
5. **Sign-in CTA** - Prominent call-to-action for non-authenticated users
6. **Improved Navigation** - Profile accessible via user dropdown (desktop) and tab bar (mobile)
7. **Status Badges** - Color-coded event statuses on organizer dashboard

#### Backend Infrastructure (NEW)
1. **Admin User Management** - Role updates, user suspension with self-action protection
2. **Audit Logging** - Complete audit trail for all admin and critical actions
3. **Organization Teams** - Multi-user organization membership with role-based access
4. **Rate Limiting** - API protection with Upstash Redis (optional)
5. **Upload Infrastructure** - S3 presigned URLs and Cloudinary signatures
6. **Health Monitoring** - Deep health checks for DB, Redis, S3, Cloudinary
7. **Soft Delete** - Restore deleted events, venues, and organizers
8. **RBAC Security** - Prevent admin self-suspension and self-demotion
9. **Bulk Operations** - Bulk approve events with transaction support

## Performance Tips

1. **Images**: Uploaded to `public/uploads/events/` directory
2. **Google Maps**: API key hardcoded in PlacesAutocomplete for immediate use
3. **Database**: SQLite is used - consider Postgres for production
4. **Caching**: Static pages are cached, dynamic pages are server-rendered

## Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Mobile Testing

The app is fully responsive. Test on:
- iOS Safari
- Android Chrome
- Various screen sizes (320px - 1920px)

---

**Need Help?** Check `UI_POLISH_COMPLETE.md` for detailed documentation.
