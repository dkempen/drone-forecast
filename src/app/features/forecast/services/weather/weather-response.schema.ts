// spell-checker: disable
import { z } from 'zod';

const nullableNumber = z.number().nullable();

const hourlyResponseSchema = z.object({
  time: z.array(z.number()),
  precipitation_probability: z.array(nullableNumber),
  weathercode: z.array(z.number().int().nullable()),
  is_day: z.array(z.number().int().nullable()),
  cloudcover: z.array(nullableNumber),
  visibility: z.array(nullableNumber),
  temperature_2m: z.array(nullableNumber),
  temperature_80m: z.array(nullableNumber),
  temperature_120m: z.array(nullableNumber),
  windspeed_10m: z.array(nullableNumber),
  windspeed_80m: z.array(nullableNumber),
  windspeed_120m: z.array(nullableNumber),
  winddirection_10m: z.array(nullableNumber),
  winddirection_80m: z.array(nullableNumber),
  winddirection_120m: z.array(nullableNumber),
  windgusts_10m: z.array(nullableNumber),
});

const dailyResponseSchema = z.object({
  time: z.array(z.number()),
  sunrise: z.array(nullableNumber),
  sunset: z.array(nullableNumber),
});

export const weatherResponseSchema = z
  .object({
    latitude: z.number(),
    longitude: z.number(),
    generationtime_ms: z.number(),
    utc_offset_seconds: z.number().int(),
    timezone: z.string(),
    timezone_abbreviation: z.string(),
    elevation: z.number(),
    hourly: hourlyResponseSchema,
    daily: dailyResponseSchema,
  })
  .superRefine((response, context) => {
    const hourlyLength = response.hourly.time.length;

    for (const [key, values] of Object.entries(response.hourly)) {
      if (values.length !== hourlyLength) {
        context.addIssue({
          code: 'custom',
          path: ['hourly', key],
          message: `Expected ${hourlyLength} hourly values, received ${values.length}.`,
        });
      }
    }

    const dailyLength = response.daily.time.length;

    for (const [key, values] of Object.entries(response.daily)) {
      if (values.length !== dailyLength) {
        context.addIssue({
          code: 'custom',
          path: ['daily', key],
          message: `Expected ${dailyLength} daily values, received ${values.length}.`,
        });
      }
    }
  });

export type WeatherResponse = z.infer<typeof weatherResponseSchema>;
