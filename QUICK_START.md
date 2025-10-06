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
- `/organizer` - Organizer dashboard
- `/organizer/new` - Create new event

### Admin Routes
- `/admin` - Admin moderation dashboard (requires admin role)

## Features to Test

### 1. Event Discovery
- Navigate to `/explore`
- Use city dropdown and category filters
- Try the "Near Me" location button
- Search for events by name
- Click "Map View" to see events on map

### 2. Event Cards
- Hover over event cards to see animations
- Click bookmark icon to save (shows toast)
- Click calendar icon to RSVP (shows toast)
- Click card title to view details

### 3. Filters & Search
- Change city in dropdown
- Select category filter
- Toggle "Free only" checkbox
- Use search bar for event/venue names

### 4. Map View
- Pan and zoom the map
- Click markers to see event info
- Markers cluster when zoomed out
- Use filters to update map markers

### 5. Responsive Design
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

## Performance Tips

1. **Images**: Event images load from URLs - ensure they're optimized
2. **Google Maps**: API key is required for map functionality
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
