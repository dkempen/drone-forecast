// spell-checker: disable
import { z } from 'zod';

const nullableNumber = z.number().nullable();
const nullableDayNight = z.union([z.literal(0), z.literal(1)]).nullable();

const hourlyResponseSchema = z.object({
  time: z.array(z.number()),
  precipitation_probability: z.array(nullableNumber),
  weather_code: z.array(z.number().int().nullable()),
  is_day: z.array(nullableDayNight),
  cloud_cover: z.array(nullableNumber),
  visibility: z.array(nullableNumber),
  temperature_2m: z.array(nullableNumber),
  temperature_80m: z.array(nullableNumber),
  temperature_120m: z.array(nullableNumber),
  wind_speed_10m: z.array(nullableNumber),
  wind_speed_80m: z.array(nullableNumber),
  wind_speed_120m: z.array(nullableNumber),
  wind_direction_10m: z.array(nullableNumber),
  wind_direction_80m: z.array(nullableNumber),
  wind_direction_120m: z.array(nullableNumber),
  wind_gusts_10m: z.array(nullableNumber),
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
