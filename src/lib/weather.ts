import { prisma } from './db';

interface WeatherHour {
  time: string;
  precipProb: number;
  tempC: number;
  precipMm?: number;
  windMps?: number;
}

// Round coordinates to 2 decimal places for caching
function roundCoord(coord: number): number {
  return Math.round(coord * 100) / 100;
}

// Round hour to nearest hour for caching
function roundToHour(date: Date): Date {
  const rounded = new Date(date);
  rounded.setMinutes(0, 0, 0);
  return rounded;
}

// Fetch weather from Open-Meteo API
async function fetchWeatherFromAPI(
  lat: number,
  lng: number,
  from: Date,
  to: Date
): Promise<WeatherHour[]> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lng.toString(),
    hourly: 'temperature_2m,precipitation,precipitation_probability,windspeed_10m',
    start_date: from.toISOString().split('T')[0],
    end_date: to.toISOString().split('T')[0],
    timezone: 'Europe/Oslo'
  });

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params.toString()}`
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Weather API error: ${response.statusText} - ${errorBody}`);
  }

  const data = await response.json();

  const hours: WeatherHour[] = [];
  const times = data.hourly.time || [];
  const temps = data.hourly.temperature_2m || [];
  const precips = data.hourly.precipitation || [];
  const precipProbs = data.hourly.precipitation_probability || [];
  const winds = data.hourly.windspeed_10m || [];

  for (let i = 0; i < times.length; i++) {
    hours.push({
      time: new Date(times[i]).toISOString(),
      tempC: temps[i] ?? 10,
      precipMm: precips[i] ?? 0,
      precipProb: (precipProbs[i] ?? 0) / 100, // Convert to 0-1 range
      windMps: winds[i] ? winds[i] / 3.6 : undefined // Convert km/h to m/s
    });
  }

  return hours;
}

// Cache weather data in database
async function cacheWeatherData(
  lat: number,
  lng: number,
  hours: WeatherHour[]
): Promise<void> {
  const roundedLat = roundCoord(lat);
  const roundedLng = roundCoord(lng);

  for (const hour of hours) {
    const roundedTime = roundToHour(new Date(hour.time));

    await prisma.weatherCache.upsert({
      where: {
        lat_lng_hour: {
          lat: roundedLat,
          lng: roundedLng,
          hour: roundedTime
        }
      },
      create: {
        lat: roundedLat,
        lng: roundedLng,
        hour: roundedTime,
        tempC: hour.tempC,
        precipMm: hour.precipMm,
        precipProb: hour.precipProb,
        windMps: hour.windMps
      },
      update: {
        tempC: hour.tempC,
        precipMm: hour.precipMm,
        precipProb: hour.precipProb,
        windMps: hour.windMps,
        fetchedAt: new Date()
      }
    });
  }
}

// Get weather from cache
async function getWeatherFromCache(
  lat: number,
  lng: number,
  from: Date,
  to: Date
): Promise<WeatherHour[]> {
  const roundedLat = roundCoord(lat);
  const roundedLng = roundCoord(lng);

  const cached = await prisma.weatherCache.findMany({
    where: {
      lat: roundedLat,
      lng: roundedLng,
      hour: {
        gte: roundToHour(from),
        lte: roundToHour(to)
      }
    },
    orderBy: { hour: 'asc' }
  });

  return cached.map(c => ({
    time: c.hour.toISOString(),
    tempC: c.tempC ?? 10,
    precipMm: c.precipMm ?? 0,
    precipProb: c.precipProb ?? 0,
    windMps: c.windMps ?? undefined
  }));
}

// Check if cache is stale (older than 60 minutes)
async function isCacheStale(
  lat: number,
  lng: number,
  from: Date
): Promise<boolean> {
  const roundedLat = roundCoord(lat);
  const roundedLng = roundCoord(lng);
  const roundedTime = roundToHour(from);

  const cached = await prisma.weatherCache.findUnique({
    where: {
      lat_lng_hour: {
        lat: roundedLat,
        lng: roundedLng,
        hour: roundedTime
      }
    }
  });

  if (!cached) return true;

  const now = new Date();
  const cacheAge = now.getTime() - cached.fetchedAt.getTime();
  const oneHour = 60 * 60 * 1000;

  return cacheAge > oneHour;
}

// Main function: Get weather with caching
export async function getWeather(
  lat: number,
  lng: number,
  from: string,
  to: string
): Promise<{ hours: WeatherHour[] }> {
  const fromDate = new Date(from);
  const toDate = new Date(to);

  // Check if we need to refresh cache
  const needsRefresh = await isCacheStale(lat, lng, fromDate);

  if (needsRefresh) {
    try {
      // Fetch fresh data from API
      const hours = await fetchWeatherFromAPI(lat, lng, fromDate, toDate);
      
      // Cache it
      await cacheWeatherData(lat, lng, hours);
      
      return { hours };
    } catch (error) {
      console.error('Error fetching weather from API:', error);
      
      // Fall back to cache if API fails
      const cachedHours = await getWeatherFromCache(lat, lng, fromDate, toDate);
      if (cachedHours.length > 0) {
        return { hours: cachedHours };
      }
      
      throw error;
    }
  }

  // Use cache
  const cachedHours = await getWeatherFromCache(lat, lng, fromDate, toDate);
  return { hours: cachedHours };
}

// Helper: Check if it's likely to rain during a time window
export function isLikelyToRain(hours: WeatherHour[], threshold: number = 0.6): boolean {
  if (hours.length === 0) return false;
  
  const avgPrecipProb = hours.reduce((sum, h) => sum + h.precipProb, 0) / hours.length;
  return avgPrecipProb >= threshold;
}

// Helper: Get weather suitability score (0-1, higher is better)
export function getWeatherSuitabilityScore(hours: WeatherHour[]): number {
  if (hours.length === 0) return 0.5; // Neutral if no data

  let score = 1.0;

  const avgPrecipProb = hours.reduce((sum, h) => sum + h.precipProb, 0) / hours.length;
  const avgTemp = hours.reduce((sum, h) => sum + h.tempC, 0) / hours.length;

  // Penalize high precipitation probability
  score -= avgPrecipProb * 0.7;

  // Penalize extreme temperatures
  if (avgTemp < 0) score -= 0.3; // Too cold
  if (avgTemp > 30) score -= 0.2; // Too hot

  return Math.max(0, Math.min(1, score));
}
