import { z } from 'zod';

export const EventCreateSchema = z.object({
  title: z.string().min(3),
  category: z.string().min(2),
  tags: z.array(z.string()).default([]),
  description: z.string().min(10),
  startTs: z.string().or(z.date()),
  endTs: z.string().or(z.date()),
  priceNok: z.number().nonnegative().default(0),
  isFree: z.boolean().default(false),
  imageUrls: z.array(z.string().url()).min(1),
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
