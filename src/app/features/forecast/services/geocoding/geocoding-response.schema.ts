import { z } from 'zod';

const forecastLocationSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  country: z
    .string()
    .nullish()
    .transform((country) => country ?? ''),
  admin1: z.string().optional(),
});

export const geocodingResponseSchema = z.object({
  results: z.array(forecastLocationSchema).optional(),
});

export type GeocodingResponse = z.infer<typeof geocodingResponseSchema>;
