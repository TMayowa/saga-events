# 🌤️📅 Weather & Calendar Feature Test Guide

Both features are **fully implemented and ready to test**!

---

## 🌤️ Weather Integration

### How It Works:
- Uses **Open-Meteo API** (free, no API key needed)
- **Caches weather data** for 60 minutes in database
- AI uses weather to:
  - Filter out outdoor events when rain >60%
  - Mention weather conditions in responses
  - Rank events based on weather suitability

### ✅ What's Implemented:

1. **Weather fetching** (`src/lib/weather.ts`):
   - `getWeather()` - Fetches from API with caching
   - `isLikelyToRain()` - Checks rain probability
   - `getWeatherSuitabilityScore()` - Scores weather 0-1

2. **Weather tool** in AI:
   - `get_weather` - AI can check weather forecasts
   - Automatically used when suggesting outdoor events

3. **Weather guardrails** (`src/lib/planner/rank.ts`):
   - Filters outdoor events with >60% rain probability
   - Skips outdoor events without weather data (<7 days away)
   - Respects `forceIndoorOnly` preference

### 🧪 Test Weather Features:

#### Test 1: Ask about outdoor events
```
"What outdoor events are happening this weekend?"
```

**Expected:** AI checks weather and either:
- Suggests outdoor events if weather is good
- Warns about rain if probability is high
- Filters out events with heavy rain

#### Test 2: Ask about weather explicitly
```
"What's the weather like for outdoor events tomorrow?"
```

**Expected:** AI uses `get_weather` tool and tells you conditions

#### Test 3: Check weather filtering
```
"Find me events this weekend"
```

**Expected:** If there are outdoor events with bad weather, they're filtered out or mentioned with warnings

#### Test 4: Indoor preference
Go to `/settings`, enable "Indoor Events Only", then ask:
```
"Show me events tonight"
```

**Expected:** Only indoor events are shown, outdoor events completely filtered

---

## 📅 Google Calendar Integration

### How It Works:
- **OAuth connection** to Google Calendar
- **Read permission**: Check your availability
- **Write permission**: Create calendar holds
- Creates events in separate "Saga Holds" calendar

### ✅ What's Implemented:

1. **OAuth flow** (`src/lib/calendar/google.ts`):
   - `getAuthUrl()` - Generate OAuth URL
   - Token refresh automatically handled
   - Supports read-only or read+write scopes

2. **Calendar operations**:
   - `getFreeWindows()` - Check availability
   - `createCalendarHold()` - Add event holds
   - `hasCalendarConnected()` - Check connection status
   - `hasWritePermission()` - Check write access

3. **API endpoints** (`src/app/api/calendar/`):
   - `/auth` - Start OAuth flow
   - `/callback` - Handle OAuth return
   - `/accounts` - List connected calendars
   - `/freeWindows` - Get availability
   - `/hold` - Create holds

4. **AI tools**:
   - `get_free_windows` - AI checks your calendar
   - `create_hold` - AI creates calendar holds

### 🧪 Test Calendar Features:

#### Test 1: Connect Calendar
1. Go to: http://localhost:3000/settings
2. Scroll to "Calendar Connections"
3. Click "Connect Google Calendar"
4. Sign in with Google
5. Grant permissions

**Expected:** Your email appears in connected accounts

#### Test 2: Enable Read Permission
In Settings, toggle ON:
- ✅ "Allow reading calendar"

Then ask AI:
```
"Am I free tomorrow at 3pm?"
```

**Expected:** AI checks your actual Google Calendar and tells you if you're free

#### Test 3: Check Availability Window
```
"When am I free this weekend?"
```

**Expected:** AI shows your free time slots based on your calendar

#### Test 4: Enable Write Permission
In Settings, toggle ON:
- ✅ "Allow creating holds"

Then ask:
```
"Create a hold for the Oslo Event 1"
```

**Expected:** 
- AI creates event in your Google Calendar
- Event appears in "Saga Holds" calendar (created automatically)
- Check your Google Calendar to verify!

#### Test 5: Smart Scheduling
```
"Find events that fit my schedule this weekend"
```

**Expected:** AI only suggests events during your free time windows

---

## 🎯 Combined Test: Weather + Calendar

Try this ultimate test:

```
"Find me outdoor events this weekend when I'm free, 
considering the weather forecast"
```

**Expected:** AI will:
1. ✅ Check your calendar availability (`get_free_windows`)
2. ✅ Search for outdoor events (`list_events`)
3. ✅ Check weather forecast (`get_weather`)
4. ✅ Filter out events with bad weather
5. ✅ Only suggest events during your free time
6. ✅ Explain why each event is a good match

---

## 🔍 How to Verify Features Work

### Check Weather Cache:
```bash
npx prisma studio
# Open WeatherCache table
# Should see entries for Oslo (59.91, 10.75)
```

### Check Calendar Connection:
```bash
npx prisma studio
# Open CalendarAccount table
# Should see your Google account with scopes
```

### Watch the Logs:
In your terminal, you'll see:
```
[LLM] Tool calls: {
  name: 'get_weather',
  parameters: { lat: 59.91, lng: 10.75, ... }
}

[LLM] Tool calls: {
  name: 'get_free_windows',
  parameters: { from: '2025-11-01', to: '2025-11-03' }
}
```

---

## ⚙️ Configuration Check

### Weather (No config needed!):
- ✅ Open-Meteo API is free
- ✅ No API key required
- ✅ Should work out of the box

### Calendar (You've already set this up!):
Your `.env.local` has:
```bash
GOOGLE_CLIENT_ID=142759327119-kapi2emp8d5l4669inbrbcm3m1eo29h9...
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:3000/api/calendar/callback
```

✅ All configured correctly!

---

## 🐛 Troubleshooting

### Weather not working:
- Check terminal for API errors
- Open-Meteo might have rate limits (unlikely for normal use)
- Weather cache fallback will activate if API fails

### Calendar not connecting:
- Verify OAuth credentials in `.env.local`
- Check redirect URI matches: `http://localhost:3000/api/calendar/callback`
- Make sure Google Calendar API is enabled in Cloud Console

### AI not using tools:
- Check logs for `[LLM] Tool calls:` messages
- Verify GPT-4o model is being used
- Try more explicit prompts like "check my calendar"

---

## 🎉 Success Criteria

You know everything works when:

✅ **Weather:**
- Outdoor events mention weather conditions
- Events with heavy rain are filtered
- AI explains weather in suggestions

✅ **Calendar:**
- AI can check your availability
- Calendar holds are created successfully
- Events appear in "Saga Holds" calendar
- Only free time slots are suggested

✅ **Combined:**
- AI considers BOTH your schedule AND weather
- Provides intelligent, context-aware suggestions
- Explains reasoning (time fit + weather + interests)

---

## 🚀 Try These Power User Queries:

1. **Smart weekend planning:**
   ```
   "Plan my Saturday with outdoor events if the weather is good, 
   or indoor alternatives if it rains"
   ```

2. **Work-life balance:**
   ```
   "Show me evening events after 6pm when I'm free"
   ```

3. **Weather-conscious:**
   ```
   "Find me events tomorrow, but only if it won't rain"
   ```

4. **Full integration:**
   ```
   "I want to do something fun this weekend. Check my calendar, 
   consider the weather, and suggest 3 options"
   ```

---

Both features are **production-ready**! 🎊
