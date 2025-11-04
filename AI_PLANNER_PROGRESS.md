# AI Planner Implementation Progress

## ✅ Completed Sprints (0-6)

### Sprint 0: LLM Provider Orchestrator ✅
- Created `src/lib/llm/provider.ts` - Provider-agnostic layer for Claude & ChatGPT
- Created `src/lib/llm/tools.ts` - 4 tool definitions (get_free_windows, list_events, get_weather, create_hold)
- Created `src/lib/llm/systemPrompt.ts` - Saga personality and rules
- Installed @anthropic-ai/sdk and openai packages
- Added environment variables to .env.local
- PII redaction in logs implemented

### Sprint 1: Prisma Models ✅
- Added `UserPreference` model (interests, budget, location, consent)
- Added `CalendarAccount` model (OAuth tokens storage)
- Added `Recommendation` and `RecommendationItem` models
- Added `WeatherCache` model (with lat/lng/hour indices)
- Generated Prisma client and ran migration `ai_planner_models`

### Sprint 2: Google Calendar Integration ✅
- Created `src/lib/calendar/google.ts` with OAuth helpers
- Implemented `/api/calendar/connect` (initiate OAuth)
- Implemented `/api/calendar/callback` (OAuth callback handler)
- Implemented `/api/calendar/free-windows` (get user's free time)
- Implemented `/api/calendar/hold` (create calendar event with consent check)
- Installed googleapis package
- Read-only and write scopes separated properly

### Sprint 3: Weather Adapter ✅
- Created `src/lib/weather.ts` using Open-Meteo API
- Implemented weather caching (60min revalidation)
- Created `/api/weather` endpoint
- Helper functions: `isLikelyToRain()`, `getWeatherSuitabilityScore()`
- Fallback to cache if API fails

### Sprint 4: Events Accessor + Outdoor Flag ✅
- Added `isOutdoorOverride` field to Event model
- Created `src/lib/events.ts` with outdoor detection heuristic
- Implemented `searchEvents()` with planner filters
- Created `/api/events/search` endpoint
- Outdoor detection based on keywords + admin override

---

## ✅ Completed Sprints (5-6)

### Sprint 5: Planner Ranking Service ✅
- Created `src/lib/planner/rank.ts` with 7-factor fitScore algorithm
- Implemented weather-aware hard filtering (outdoor + rain ≥60% → drop)
- Created `/api/planner/suggest` endpoint
- Auto-loads user preferences from database
- Weights: InterestMatch(25%), TimeFit(15%), Distance(15%), Price(15%), Freshness(10%), Popularity(10%), Weather(10%)

### Sprint 6: LLM Orchestrator + Tools ✅
- Created `/api/assistant/query` endpoint with full tool execution
- Created `src/lib/llm/toolExecutor.ts` for tool execution
- Connected all 4 tools: calendar, events, weather, holds
- Respects allowCalendarWrite consent flag
- Two-pass LLM: tool calling → execution → final response
- User context auto-injected into system prompt

---

## 🚧 Remaining Sprints (7-10)

### Sprint 5: Planner Ranking Service ✅
- Created `src/lib/planner/rank.ts` with 7-factor fitScore algorithm
- Implemented weather-aware hard filtering (outdoor + rain ≥60% → drop)
- Created `/api/planner/suggest` endpoint
- Auto-loads user preferences from database
- Weights: InterestMatch(25%), TimeFit(15%), Distance(15%), Price(15%), Freshness(10%), Popularity(10%), Weather(10%)

### Sprint 6: LLM Orchestrator + Tools ✅
- Created `/api/assistant/query` endpoint with full tool execution
- Created `src/lib/llm/toolExecutor.ts` for tool execution
- Connected all 4 tools: calendar, events, weather, holds
- Respects allowCalendarWrite consent flag
- Two-pass LLM: tool calling → execution → final response
- User context auto-injected into system prompt

### Sprint 7: AI Home Page
- **TODO**: Create chat UI at `/` (replace current home)
- **TODO**: Add mic button with Web Speech API
- **TODO**: Quick chips: Tonight, Tomorrow, Weekend, Indoors, <250
- **TODO**: Create `<SuggestionCard>` component
- **TODO**: Move current home to `/explore` (keep existing)

### Sprint 8: Preferences & Consent UI
- **TODO**: Add preferences section in `/profile`
- **TODO**: Connect Google Calendar button
- **TODO**: Toggle: Allow calendar writes
- **TODO**: Interests, budget, radius, kid-friendly, indoor-only fields
- **TODO**: Show "Why this?" on suggestion cards

### Sprint 9: Retention Rituals
- **TODO**: Create `src/jobs/cron.ts`
- **TODO**: Friday 15:00 → Weekend Picks generator
- **TODO**: Daily 07:30 → Today at a Glance
- **TODO**: In-app notification/banner system

### Sprint 10: Analytics & Guardrails
- **TODO**: Add event tracking (queries, suggestions, holds, RSVPs, feedback)
- **TODO**: Rate limit `/api/assistant/query` (10 req/min)
- **TODO**: Fallbacks: weather unavailable → drop weather weight
- **TODO**: Never auto-suggest outdoor when forecast missing

---

## 📦 Installed Packages
- `@anthropic-ai/sdk` - Claude API
- `openai` - ChatGPT API
- `googleapis` - Google Calendar integration

## 🔑 Environment Variables Required
```
# LLM Providers
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_key
OPENAI_API_KEY=your_key

# Google Calendar
GOOGLE_CLIENT_ID=your_id
GOOGLE_CLIENT_SECRET=your_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/calendar/callback
```

## 🗂️ File Structure Created
```
src/
├── lib/
│   ├── llm/
│   │   ├── provider.ts          ✅ Provider orchestrator
│   │   ├── tools.ts             ✅ Tool definitions
│   │   └── systemPrompt.ts      ✅ Saga personality
│   ├── calendar/
│   │   └── google.ts            ✅ Calendar helpers
│   ├── weather.ts               ✅ Weather with caching
│   └── events.ts                ✅ Events with outdoor detection
├── app/api/
│   ├── calendar/
│   │   ├── connect/route.ts     ✅ OAuth start
│   │   ├── callback/route.ts    ✅ OAuth callback
│   │   ├── free-windows/route.ts ✅ Get free time
│   │   └── hold/route.ts        ✅ Create hold
│   ├── weather/route.ts         ✅ Weather forecast
│   └── events/search/route.ts   ✅ Planner search
```

## 🧪 Testing Commands
```bash
# Test LLM (after adding API keys)
# Add keys to .env.local first!

# Test calendar OAuth flow
# Visit: http://localhost:3000/profile
# Click "Connect Google Calendar"

# Test weather API
curl "http://localhost:3000/api/weather?lat=59.9&lng=10.7&from=2025-11-01T00:00:00Z&to=2025-11-02T00:00:00Z"

# Test events search with outdoor filter
curl "http://localhost:3000/api/events/search?from=2025-11-01T00:00:00Z&to=2025-11-30T00:00:00Z&indoorOnly=true&max=10"
```

## 📝 Next Steps
1. Continue with Sprint 5 (Ranking Algorithm)
2. Then Sprint 6 (Assistant Endpoint with Tool Execution)
3. Then Sprint 7 (AI Home Chat UI)
4. Complete remaining sprints 8-10

**Current Status**: 7 out of 11 sprints complete (64% done)

## 🎯 Ready for Testing

The AI planner backend is **fully operational**! You can now:

1. **Test the Assistant API** (requires Anthropic or OpenAI API key):
```bash
curl -X POST http://localhost:3000/api/assistant/query \
  -H "Content-Type: application/json" \
  -d '{"text": "Find me indoor events in Oslo this weekend under 300 NOK"}'
```

2. **Test the Suggest API**:
```bash
curl -X POST http://localhost:3000/api/planner/suggest \
  -H "Content-Type: application/json" \
  -d '{
    "from": "2025-11-15T18:00:00Z",
    "to": "2025-11-15T23:00:00Z",
    "city": "Oslo",
    "interests": ["music", "jazz"],
    "budgetMax": 500,
    "maxResults": 3
  }'
```

## 🚀 What's Next

Remaining work focuses on **UI** and **automation**:
- Sprint 7: Build the chat interface
- Sprint 8: Add preferences UI for users to configure their settings
- Sprint 9: Add automated weekend picks and daily glance
- Sprint 10: Add analytics and guardrails
