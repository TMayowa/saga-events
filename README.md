# Saga — Maps × Events

A production-ready MVP for map-first events discovery with organizer publishing, RSVP, Save, and calendar export.

## Setup

1. **Google Maps API**: Enable **Maps JavaScript API** and **Places API** in Google Cloud Console. Set `GOOGLE_MAPS_API_KEY` in `.env.local`.

2. **Database Setup**:
   ```bash
   npm run prisma:migrate
   npm run prisma:seed
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Features

- 🗺️ **Interactive Map** with clustered markers synced to filters
- 🔍 **Real-time Filters**: city, category, free events, search
- 🎉 **Event Management**: Full CRUD API with Prisma ORM
- 🎪 **Organizer Dashboard**: Create and manage events
- 💾 **RSVP & Save**: User engagement endpoints
- 📅 **.ics Export**: Add events to calendar
- 🔐 **NextAuth**: GitHub + Email authentication (optional)

## Tech Stack

- **Framework**: Next.js 14 (App Router) + React 18 + TypeScript
- **UI**: Tailwind CSS + Lucide icons
- **Maps**: Google Maps JavaScript API + MarkerClusterer
- **State**: Zustand
- **Forms**: react-hook-form + zod validation
- **Database**: Prisma ORM + SQLite (dev) / Postgres (prod)
- **Auth**: NextAuth.js

## Deploy

1. Set environment variables in your hosting platform
2. Restrict Google Maps API key by HTTP referrers
3. Run database migrations: `npx prisma migrate deploy`
4. For production, switch to Postgres by updating `DATABASE_URL` and `datasource.provider` in `prisma/schema.prisma`
