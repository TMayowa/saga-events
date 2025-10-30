import { z } from 'zod';

export const EventCreateSchema = z.object({
  title: z.string().min(3),
  category: z.string().min(2),
  tags: z.array(z.string()).default([]),
  description: z.string().min(10),
  startTs: z.string().or(z.date()),
  endTs: z.string().or(z.date()),
  priceNok: z.union([
    z.number().nonnegative(),
    z.string().transform((val) => val === '' ? 0 : parseFloat(val))
  ]).default(0),
  isFree: z.union([
    z.boolean(),
    z.string().transform((val) => val === 'true' || val === 'on')
  ]).default(false),
  imageUrls: z.union([
    z.array(z.string()).min(1), // Accept any string (URLs or relative paths like /uploads/...)
    z.array(z.instanceof(File)).min(1)
  ]).refine((urls) => {
    // If it's an array of strings, validate they're not empty
    if (typeof urls[0] === 'string') {
      return urls.every((url: unknown) => typeof url === 'string' && url.length > 0);
    }
    return true;
  }, { message: 'At least one image is required' }),
  language: z.string().default('English'),
  audience: z.array(z.string()).default([]),
  ticketsUrl: z.union([z.string().url(), z.literal('')]).optional(),
  venue: z.object({ 
    name: z.string(), 
    address: z.string(), 
    city: z.string(), 
    lat: z.number(), 
    lng: z.number() 
  }),
  organizerSlug: z.string()
});

export const EventsQuerySchema = z.object({
  bounds: z.string().optional(),
  city: z.string().optional(),
  q: z.string().optional(),
  category: z.string().optional(),
  free: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  sort: z.enum(['relevance','soonest','closest','price_low','trending']).optional()
});
