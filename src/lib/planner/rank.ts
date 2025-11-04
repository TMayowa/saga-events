import { EventSearchResult } from '../events';
import { getWeather, getWeatherSuitabilityScore, isLikelyToRain } from '../weather';

export interface RankingParams {
  interests?: string[];
  budgetMin?: number;
  budgetMax?: number;
  homeLat?: number;
  homeLng?: number;
  radiusKm?: number;
  indoorOnly?: boolean;
  kidFriendly?: boolean;
}

export interface RankedEvent extends EventSearchResult {
  fitScore: number;
  reasons: string[];
}

// Weights for fitScore calculation
const WEIGHTS = {
  interestMatch: 0.25,
  timeFit: 0.15,
  distanceBand: 0.15,
  priceFit: 0.15,
  freshness: 0.10,
  popularity: 0.10,
  weatherSuitability: 0.10
};

// Calculate interest match score
function calculateInterestMatch(event: EventSearchResult, interests: string[]): number {
  if (!interests || interests.length === 0) return 0.5; // Neutral

  const eventTerms = [
    event.title,
    event.description,
    event.category,
    ...event.tags
  ].join(' ').toLowerCase();

  let matches = 0;
  for (const interest of interests) {
    if (eventTerms.includes(interest.toLowerCase())) {
      matches++;
    }
  }

  return Math.min(1, matches / Math.max(interests.length, 1));
}

// Calculate time fit score (how well it fits the requested window)
function calculateTimeFit(event: EventSearchResult, windowStart: Date, windowEnd: Date): number {
  const eventStart = new Date(event.start);
  const eventEnd = new Date(event.end);

  // Check if event is within window
  const isWithinWindow = eventStart >= windowStart && eventEnd <= windowEnd;
  if (!isWithinWindow) return 0;

  // Bonus for evening events (18:00-22:00)
  const hour = eventStart.getHours();
  const isEveningTime = hour >= 18 && hour <= 22;

  return isEveningTime ? 1.0 : 0.8;
}

// Calculate distance band score
function calculateDistanceBand(event: EventSearchResult, homeLat?: number, homeLng?: number, radiusKm?: number): number {
  if (!homeLat || !homeLng) return 0.7; // Neutral if no home location

  const R = 6371; // Earth's radius in km
  const dLat = (event.lat - homeLat) * Math.PI / 180;
  const dLng = (event.lng - homeLng) * Math.PI / 180;

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(homeLat * Math.PI / 180) * Math.cos(event.lat * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  const maxRadius = radiusKm || 50; // Default 50km

  if (distance <= maxRadius * 0.3) return 1.0; // Very close
  if (distance <= maxRadius * 0.6) return 0.8; // Close
  if (distance <= maxRadius) return 0.5; // Within radius
  return 0.2; // Outside radius but not impossible
}

// Calculate price fit score
function calculatePriceFit(event: EventSearchResult, budgetMin?: number, budgetMax?: number): number {
  if (event.isFree) return 1.0; // Free is always good

  const price = event.price;

  if (budgetMin !== undefined && price < budgetMin) return 0.5; // Suspiciously cheap?
  if (budgetMax !== undefined && price > budgetMax) return 0; // Out of budget

  // Within budget, closer to lower end is better
  if (budgetMax !== undefined) {
    const ratio = price / budgetMax;
    return 1 - (ratio * 0.3); // Max penalty 0.3 for being at top of budget
  }

  return 0.7; // Neutral if no budget set
}

// Calculate freshness score (newly added events are more relevant)
function calculateFreshness(event: EventSearchResult): number {
  const now = new Date();
  const updated = new Date(event.lastUpdated);
  const ageInDays = (now.getTime() - updated.getTime()) / (1000 * 60 * 60 * 24);

  if (ageInDays <= 7) return 1.0;
  if (ageInDays <= 30) return 0.7;
  if (ageInDays <= 90) return 0.5;
  return 0.3;
}

// Calculate popularity score (placeholder - would use actual metrics)
function calculatePopularity(event: EventSearchResult): number {
  // TODO: Implement based on RSVP count, saves, views
  return 0.5; // Neutral for now
}

// Main ranking function
export async function rankEvents(
  events: EventSearchResult[],
  params: RankingParams,
  windowStart: Date,
  windowEnd: Date
): Promise<RankedEvent[]> {
  const rankedEvents: RankedEvent[] = [];

  for (const event of events) {
    const reasons: string[] = [];

    // Calculate individual scores
    const interestMatch = calculateInterestMatch(event, params.interests || []);
    const timeFit = calculateTimeFit(event, windowStart, windowEnd);
    const distanceBand = calculateDistanceBand(event, params.homeLat, params.homeLng, params.radiusKm);
    const priceFit = calculatePriceFit(event, params.budgetMin, params.budgetMax);
    const freshness = calculateFreshness(event);
    const popularity = calculatePopularity(event);

    // Weather suitability with improved fallback
    let weatherSuitability = 0.5; // Neutral default
    let weatherCheckFailed = false;

    try {
      const weather = await getWeather(event.lat, event.lng, event.start, event.end);
      
      if (weather && weather.hours && weather.hours.length > 0) {
        weatherSuitability = getWeatherSuitabilityScore(weather.hours);

        // GUARDRAIL: Drop outdoor events with high rain probability
        if (event.outdoor && isLikelyToRain(weather.hours, 0.6)) {
          console.log(`[Ranking] Filtering out ${event.title} - high rain probability`);
          continue; // Skip this event
        }

        // Add weather reason if relevant
        if (event.outdoor && isLikelyToRain(weather.hours, 0.3)) {
          reasons.push('rain possible');
        } else if (event.outdoor && weatherSuitability > 0.7) {
          reasons.push('good weather');
        }
      } else {
        weatherCheckFailed = true;
      }
    } catch (error) {
      console.error(`[Ranking] Weather check failed for ${event.title}:`, error);
      weatherCheckFailed = true;
    }

    // GUARDRAIL: If weather data unavailable for outdoor event, be conservative
    if (weatherCheckFailed && event.outdoor) {
      // Don't auto-suggest outdoor events without weather confirmation
      // unless user explicitly requested outdoor or it's far in the future
      const eventStart = new Date(event.start);
      const hoursUntilEvent = (eventStart.getTime() - Date.now()) / (1000 * 60 * 60);
      
      if (hoursUntilEvent < 168) { // Less than 7 days away
        console.log(`[Ranking] Skipping ${event.title} - outdoor event without weather data`);
        continue; // Skip to be safe
      } else {
        // Far in future, use neutral score but add warning
        reasons.push('weather forecast unavailable');
        weatherSuitability = 0.4; // Slightly penalize
      }
    }

    // GUARDRAIL: If user prefers indoor only, skip outdoor events entirely
    if (params.indoorOnly && event.outdoor) {
      console.log(`[Ranking] Skipping ${event.title} - user prefers indoor only`);
      continue;
    }

    // Calculate weighted fitScore
    const fitScore =
      WEIGHTS.interestMatch * interestMatch +
      WEIGHTS.timeFit * timeFit +
      WEIGHTS.distanceBand * distanceBand +
      WEIGHTS.priceFit * priceFit +
      WEIGHTS.freshness * freshness +
      WEIGHTS.popularity * popularity +
      WEIGHTS.weatherSuitability * weatherSuitability;

    // Generate reasons
    if (interestMatch > 0.6) {
      reasons.push(`matches: ${params.interests?.slice(0, 2).join(', ')}`);
    }
    if (timeFit === 1.0) {
      reasons.push('perfect timing');
    }
    if (distanceBand >= 0.8) {
      reasons.push('nearby');
    }
    if (event.isFree) {
      reasons.push('free');
    } else if (priceFit > 0.8) {
      reasons.push('within budget');
    }
    if (event.outdoor === false || params.indoorOnly) {
      reasons.push('indoors');
    }

    rankedEvents.push({
      ...event,
      fitScore: Math.round(fitScore * 100) / 100,
      reasons
    });
  }

  // Sort by fitScore descending
  return rankedEvents.sort((a, b) => b.fitScore - a.fitScore);
}

// Get top N suggestions
export async function getSuggestions(
  events: EventSearchResult[],
  params: RankingParams,
  windowStart: Date,
  windowEnd: Date,
  maxResults: number = 5
): Promise<RankedEvent[]> {
  const ranked = await rankEvents(events, params, windowStart, windowEnd);
  return ranked.slice(0, maxResults);
}
