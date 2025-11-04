# ChatGPT Web Scraping Prompt

Copy and paste this prompt to ChatGPT to get real event data:

---

## Prompt for ChatGPT

```
I need you to scrape real events from Norwegian cities (Oslo, Bergen, Trondheim, Stavanger) 
happening between May 2025 and October 2025.

Create a JSON file with 50-70 real events in this exact format:

{
  "events": [
    {
      "title": "Event Name",
      "category": "Music & Concerts",
      "description": "Full description (at least 100 words)",
      "startDate": "2025-06-15",
      "startTime": "19:00",
      "endDate": "2025-06-15",
      "endTime": "23:00",
      "venueName": "Venue Name",
      "venueAddress": "Full address with postal code",
      "city": "Oslo",
      "latitude": 59.9127,
      "longitude": 10.7346,
      "priceNOK": 450,
      "isFree": false,
      "imageUrl": "https://direct-image-url.jpg",
      "ticketsUrl": "https://ticket-url.com",
      "language": "English,Norwegian",
      "audience": "Adults",
      "tags": "music,jazz,concert",
      "organizerName": "Organizer Name",
      "organizerBio": "Organizer description",
      "organizerWebsite": "https://website.com",
      "organizerEmail": "contact@email.com"
    }
  ]
}

IMPORTANT RULES:
1. Use ONLY these categories (exact spelling):
   - Music & Concerts
   - Tech & Startups
   - Sports & Fitness
   - Arts & Culture
   - Food & Drink
   - Language Exchange
   - Outdoors
   - Family
   - Nightlife
   - Education

2. Get events from these sources:
   - Meetup.com (tech, language, sports)
   - Eventbrite.no
   - VisitOslo.com
   - Ticketmaster.no (concerts)
   - Local venue websites

3. Distribution: Get 5-8 events per category

4. Include accurate:
   - Venue addresses with postal codes
   - Latitude/longitude coordinates (use Google Maps)
   - Real event descriptions (100+ words)
   - Actual prices in NOK
   - Direct image URLs (if available)

5. All dates must be:
   - Between May 2025 and October 2025
   - In format: YYYY-MM-DD
   - Times in 24-hour format: HH:MM

6. For free events: priceNOK = 0 and isFree = true
   For paid events: priceNOK > 0 and isFree = false

Please provide complete, valid JSON that I can copy directly into a file.
```

---

## After Getting Results

1. Copy the JSON output from ChatGPT
2. Save it as `scraped-events.json` in your project root
3. Validate JSON at https://jsonlint.com
4. Run import command:
   ```bash
   npm run import:events
   ```

---

## If ChatGPT Doesn't Return JSON

Ask:
```
Please provide the output as a complete JSON file, not as markdown or truncated.
Format it exactly as shown in the example, with all fields included.
```

---

## Sample Categories to Request

You can also be more specific:

**Music & Concerts (15-20 events)**:
- Jazz concerts at Oslo Jazz Club
- Rock festivals (Norwegian Wood)
- Classical concerts at Oslo Concert Hall
- DJ sets at nightclubs

**Tech & Startups (8-10 events)**:
- Meetup.com: Oslo Tech Meetup, Startup Grind
- Hackathons
- Tech conferences

**Sports & Fitness (10-12 events)**:
- Running clubs
- Yoga classes (Vigeland Park)
- CrossFit sessions
- Hiking trips with DNT

**Arts & Culture (10-12 events)**:
- Museum exhibitions (Munch Museum, National Museum)
- Theater performances
- Art gallery openings
- Film screenings

**Food & Drink (8-10 events)**:
- Food festivals
- Wine tastings
- Farmers markets
- Cooking classes

Continue with remaining categories...

---

## Troubleshooting

**If import fails with "No admin user found"**:
```bash
npm run seed:admin
npm run set-admin-password
# Then try import again
```

**If categories don't match**:
Check spelling and capitalization. Must match exactly:
- ✅ "Music & Concerts"
- ❌ "Music and Concerts"
- ❌ "music & concerts"

**If dates are invalid**:
All dates must be in the future (after today)

---

Good luck with your scraping! 🚀
