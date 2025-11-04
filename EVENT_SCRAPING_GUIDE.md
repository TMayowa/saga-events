# Event Web Scraping Guide for Saga Events

## 📋 Quick Overview

This guide provides the exact format and categories needed to scrape real-world events and import them into Saga Events.

---

## 🎯 Required Categories

Use ONLY these exact category names (case-sensitive):

```
1. Music & Concerts
2. Tech & Startups
3. Sports & Fitness
4. Arts & Culture
5. Food & Drink
6. Language Exchange
7. Outdoors
8. Family
9. Nightlife
10. Education
```

**Important**: Each event must have exactly ONE category from this list.

---

## 📝 JSON Format for Scraped Events

Save your scraped events in a file called `scraped-events.json` with this exact structure:

```json
{
  "events": [
    {
      "title": "Oslo Jazz Festival 2025",
      "category": "Music & Concerts",
      "description": "Annual jazz festival featuring international and local artists. Three days of amazing performances across multiple venues in Oslo city center.",
      "startDate": "2025-08-15",
      "startTime": "18:00",
      "endDate": "2025-08-15",
      "endTime": "23:00",
      "venueName": "Oslo Concert Hall",
      "venueAddress": "Munkedamsveien 14, 0250 Oslo, Norway",
      "city": "Oslo",
      "latitude": 59.9127,
      "longitude": 10.7346,
      "priceNOK": 450,
      "isFree": false,
      "imageUrl": "https://example.com/jazz-festival.jpg",
      "ticketsUrl": "https://www.ticketmaster.no/oslo-jazz-festival",
      "language": "English,Norwegian",
      "audience": "Adults",
      "tags": "jazz,music,festival,live-performance",
      "organizerName": "Oslo Music Foundation",
      "organizerBio": "We organize cultural events in Oslo",
      "organizerWebsite": "https://www.oslomusic.no",
      "organizerEmail": "info@oslomusic.no"
    }
  ]
}
```

---

## 📊 Field Specifications

### Required Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `title` | String | Event name (max 200 chars) | "Oslo Jazz Festival 2025" |
| `category` | String | ONE of the 10 categories above | "Music & Concerts" |
| `description` | String | Full event description (min 50 chars) | "Annual jazz festival..." |
| `startDate` | String | ISO date format YYYY-MM-DD | "2025-08-15" |
| `startTime` | String | 24-hour format HH:MM | "18:00" |
| `endDate` | String | ISO date format YYYY-MM-DD | "2025-08-15" |
| `endTime` | String | 24-hour format HH:MM | "23:00" |
| `venueName` | String | Venue name | "Oslo Concert Hall" |
| `venueAddress` | String | Full address with postal code | "Munkedamsveien 14, 0250 Oslo" |
| `city` | String | City name | "Oslo" |
| `latitude` | Number | Latitude coordinate | 59.9127 |
| `longitude` | Number | Longitude coordinate | 10.7346 |
| `priceNOK` | Number | Price in Norwegian Kroner (0 if free) | 450 |
| `isFree` | Boolean | true if free, false if paid | false |
| `language` | String | Comma-separated languages | "English,Norwegian" |
| `audience` | String | Comma-separated audience types | "Adults,Families" |
| `tags` | String | Comma-separated tags | "jazz,music,festival" |
| `organizerName` | String | Organization name | "Oslo Music Foundation" |

### Optional Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `imageUrl` | String | Event image URL (will use placeholder if empty) | "https://..." |
| `ticketsUrl` | String | Ticket purchase link | "https://ticketmaster.no/..." |
| `organizerBio` | String | Short organizer description | "We organize cultural events" |
| `organizerWebsite` | String | Organizer website | "https://oslomusic.no" |
| `organizerEmail` | String | Contact email | "info@oslomusic.no" |

---

## 🌍 Cities to Target

Focus on these Norwegian cities:

```
Primary: Oslo, Bergen, Trondheim, Stavanger
Secondary: Tromsø, Drammen, Kristiansand, Fredrikstad, Sandnes, Bodø
```

**Note**: Stavanger is Norway's 4th largest city and oil capital - great for tech events, outdoor activities, and cultural festivals.

---

## 🔍 Where to Scrape Events

### Recommended Sources

1. **Meetup.com** - Great for tech, language exchange, sports
2. **Eventbrite.no** - Mixed categories
3. **VisitOslo.com** - Tourism and culture events
4. **Ticketmaster.no** - Concerts and sports
5. **Facebook Events** - Local events
6. **Local venue websites** - Concert halls, museums, theaters

### Category-Specific Sources

**Music & Concerts**:
- Ticketmaster.no, Oslo Konserthus, Sentrum Scene

**Tech & Startups**:
- Meetup.com (Oslo Tech groups), StartupLab events

**Sports & Fitness**:
- Local gyms, running clubs, sports venues

**Arts & Culture**:
- Museums, galleries, theaters (Nationaltheatret, Munch Museum)

**Food & Drink**:
- Food festivals, restaurant events, farmers markets

**Language Exchange**:
- Meetup.com language groups, international centers

**Outdoors**:
- Hiking groups, DNT (Norwegian Trekking Association)

**Family**:
- Libraries, children's museums, family centers

**Nightlife**:
- Clubs, bars (Jaeger, The Villa, Himkok)

**Education**:
- Universities, libraries, online course providers

---

## ⚠️ Important Data Rules

### Dates & Times
- All dates must be in the future (after today)
- Use ISO format: YYYY-MM-DD for dates
- Use 24-hour format: HH:MM for times
- End time must be after start time
- Multi-day events: endDate can be different from startDate

### Coordinates
- Use Google Maps to get accurate lat/lng
- Format: Decimal degrees (e.g., 59.9127, not 59°54'45"N)
- Norway coordinates roughly: 58-71°N, 5-31°E

### Prices
- Use NOK (Norwegian Kroner) only
- If free: set `priceNOK: 0` and `isFree: true`
- If paid: set actual price and `isFree: false`
- Remove currency symbols from price

### Images
- Use direct image URLs (ending in .jpg, .png, .webp)
- Prefer high-resolution images (at least 800x600)
- If no image available, leave as empty string: `"imageUrl": ""`

### Text Content
- Remove HTML tags from descriptions
- Remove special characters that could break JSON
- Escape quotes: Use `\"` for quotes inside strings
- Keep descriptions informative (100-500 words ideal)

---

## 📦 Example: Complete Scraped Events File

Save as `scraped-events.json`:

```json
{
  "events": [
    {
      "title": "Norwegian Wood Festival 2025",
      "category": "Music & Concerts",
      "description": "Norway's premier rock festival featuring international headliners and emerging artists. Three days of music in the beautiful Frognerbadet park.",
      "startDate": "2025-06-12",
      "startTime": "14:00",
      "endDate": "2025-06-14",
      "endTime": "23:00",
      "venueName": "Frognerbadet",
      "venueAddress": "Middelthuns gate 28, 0368 Oslo, Norway",
      "city": "Oslo",
      "latitude": 59.9276,
      "longitude": 10.7054,
      "priceNOK": 1200,
      "isFree": false,
      "imageUrl": "https://example.com/norwegian-wood.jpg",
      "ticketsUrl": "https://www.norwegianwood.no",
      "language": "English,Norwegian",
      "audience": "Adults,Youth",
      "tags": "rock,festival,outdoor,music",
      "organizerName": "Norwegian Wood AS",
      "organizerBio": "Organizing Oslo's best music festival since 1992",
      "organizerWebsite": "https://www.norwegianwood.no",
      "organizerEmail": "info@norwegianwood.no"
    },
    {
      "title": "Free Yoga in Vigeland Park",
      "category": "Sports & Fitness",
      "description": "Join us for free outdoor yoga every Sunday morning. All levels welcome. Bring your own mat.",
      "startDate": "2025-05-04",
      "startTime": "10:00",
      "endDate": "2025-05-04",
      "endTime": "11:30",
      "venueName": "Vigeland Park",
      "venueAddress": "Nobels gate 32, 0268 Oslo, Norway",
      "city": "Oslo",
      "latitude": 59.9271,
      "longitude": 10.7004,
      "priceNOK": 0,
      "isFree": true,
      "imageUrl": "",
      "ticketsUrl": "",
      "language": "Norwegian,English",
      "audience": "Adults",
      "tags": "yoga,outdoor,fitness,wellness",
      "organizerName": "Oslo Yoga Community",
      "organizerBio": "Free community yoga sessions",
      "organizerWebsite": "https://osloyoga.no",
      "organizerEmail": "contact@osloyoga.no"
    }
  ]
}
```

---

## 🚀 How to Import Events

Once you have `scraped-events.json`, use this command:

```bash
npm run import:events
```

This will:
1. ✅ Validate all event data
2. ✅ Create or find existing venues
3. ✅ Create or find existing organizers
4. ✅ Import all events with status 'published'
5. ✅ Show summary of imported events

---

## ✅ Validation Checklist

Before importing, verify:

- [ ] All events have valid category from the 10 allowed categories
- [ ] All dates are in YYYY-MM-DD format and in the future
- [ ] All times are in HH:MM format (24-hour)
- [ ] Latitude/longitude are valid decimal numbers
- [ ] Prices are numbers (no currency symbols)
- [ ] isFree matches priceNOK (free = 0, paid > 0)
- [ ] City names are correct (Oslo, Bergen, etc.)
- [ ] Venue addresses include postal codes
- [ ] No HTML tags in descriptions
- [ ] JSON is valid (use jsonlint.com to check)

---

## 🎯 Target: 50-100 Events

**Recommended Distribution**:
- Music & Concerts: 15-20 events
- Tech & Startups: 8-10 events
- Sports & Fitness: 10-12 events
- Arts & Culture: 10-12 events
- Food & Drink: 8-10 events
- Language Exchange: 5-7 events
- Outdoors: 5-7 events
- Family: 5-7 events
- Nightlife: 5-7 events
- Education: 5-7 events

**Date Range**: Next 3-6 months (May 2025 - October 2025)

---

## 🛠️ Tips for ChatGPT Scraper

When asking ChatGPT to scrape:

1. **Provide this exact format** - Share the example JSON structure
2. **Specify date range** - "Events happening between May 2025 and October 2025"
3. **Request specific cities** - "Focus on Oslo, Bergen, and Trondheim"
4. **Category distribution** - "Get at least 5 events per category"
5. **Verify coordinates** - "Include accurate latitude and longitude"
6. **Real data only** - "Use real events from real websites, not fictional"
7. **Complete descriptions** - "Include full event descriptions, at least 100 words"

Example prompt for ChatGPT:
```
Please scrape real events from Oslo, Norway happening between May 2025 and October 2025. 
I need 50+ events in JSON format following this structure: [paste JSON example].
Focus on these categories: Music & Concerts, Tech & Startups, Sports & Fitness, etc.
Include accurate venue addresses and coordinates. Use real data from Meetup.com, 
Eventbrite.no, and local venue websites.
```

---

## 📞 Support

If you encounter issues during import, check:
1. JSON syntax is valid
2. All required fields are present
3. Dates are in the future
4. Categories match exactly (case-sensitive)

The import script will show detailed error messages if validation fails.

---

**Ready to import real events into Saga Events! 🎉**
