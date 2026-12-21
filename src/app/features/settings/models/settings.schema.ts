import { z } from 'zod';
import { Language } from '../../../core/providers/i18n/i18n.provider';
import { Conclusion, ForecastType } from '../../forecast/models/forecast';
import { WeatherCode } from '../../forecast/models/weather';
import { ASSESSMENT_ALTITUDES, FORECAST_DAYS } from './app-settings';
import { droneSettings } from './drone-settings';
import { ForecastSettingType } from './forecast-settings';

const forecastTypeSchema = z.enum(ForecastType);
const conclusionSchema = z.enum(Conclusion);
const weatherCodeSchema = z
  .number()
  .int()
  .refine((value) => Object.values(WeatherCode).some((entry) => entry === value));

const locationSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  country: z.string(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  admin1: z.string().optional(),
});

const appSettingsSchema = z.object({
  language: z.enum(Language),
  animations: z.boolean(),
  showSeconds: z.boolean(),
  forecastDays: z.union(FORECAST_DAYS.map((days) => z.literal(days))),
  assessmentAltitude: z.union(ASSESSMENT_ALTITUDES.map((altitude) => z.literal(altitude))),
  showOtherAltitudeValues: z.boolean(),
});

const forecastSettingSchema = z.discriminatedUnion('setting', [
  z.object({
    forecast: forecastTypeSchema,
    setting: z.literal(ForecastSettingType.None),
    show: z.boolean(),
  }),
  z.object({
    forecast: forecastTypeSchema,
    setting: z.literal(ForecastSettingType.Lower),
    show: z.boolean(),
    fairLower: z.number().optional(),
    poorLower: z.number().optional(),
  }),
  z.object({
    forecast: forecastTypeSchema,
    setting: z.literal(ForecastSettingType.Upper),
    show: z.boolean(),
    fairUpper: z.number().optional(),
    poorUpper: z.number().optional(),
  }),
  z.object({
    forecast: forecastTypeSchema,
    setting: z.literal(ForecastSettingType.LowerUpper),
    show: z.boolean(),
    fairLower: z.number().optional(),
    fairUpper: z.number().optional(),
    poorLower: z.number().optional(),
    poorUpper: z.number().optional(),
  }),
  z.object({
    forecast: forecastTypeSchema,
    setting: z.literal(ForecastSettingType.Sun),
    show: z.boolean(),
    night: conclusionSchema.optional(),
  }),
  z.object({
    forecast: forecastTypeSchema,
    setting: z.literal(ForecastSettingType.Conditions),
    show: z.boolean(),
    fair: z.array(weatherCodeSchema).optional(),
    poor: z.array(weatherCodeSchema).optional(),
  }),
]);

export const settingsSchema = z.object({
  app: appSettingsSchema,
  forecasts: z.array(forecastSettingSchema).superRefine((forecasts, context) => {
    const seen = new Set<ForecastType>();

    forecasts.forEach((forecast, index) => {
      if (seen.has(forecast.forecast)) {
        context.addIssue({
          code: 'custom',
          message: `Duplicate forecast setting: ${forecast.forecast}`,
          path: [index, 'forecast'],
        });
      }

      seen.add(forecast.forecast);
    });
  }),
  drone: z.string().refine((value) => value === 'custom' || droneSettings.some((drone) => drone.name === value)),
  location: z.object({
    selected: locationSchema.nullable(),
    favorites: z.array(locationSchema),
  }),
});

/**
 * Stored forecasts contain their identifier and only customized properties.
 *
 * null explicitly removes an optional property inherited from the defaults.
 * Optional fields also allow loading the original complete settings format.
 */
export const storedForecastSettingSchema = z.object({
  forecast: forecastTypeSchema,
  setting: z.enum(ForecastSettingType).optional(),
  show: z.boolean().optional(),
  fairLower: z.number().nullable().optional(),
  poorLower: z.number().nullable().optional(),
  fairUpper: z.number().nullable().optional(),
  poorUpper: z.number().nullable().optional(),
  night: conclusionSchema.nullable().optional(),
  fair: z.array(weatherCodeSchema).nullable().optional(),
  poor: z.array(weatherCodeSchema).nullable().optional(),
});

export const storedForecastsSchema = z.array(storedForecastSettingSchema).superRefine((forecasts, context) => {
  const seen = new Set<ForecastType>();

  forecasts.forEach((forecast, index) => {
    if (seen.has(forecast.forecast)) {
      context.addIssue({
        code: 'custom',
        message: `Duplicate forecast setting: ${forecast.forecast}`,
        path: [index, 'forecast'],
      });
    }

    seen.add(forecast.forecast);
  });
});

/**
 * Sparse settings schema.
 *
 * All properties are optional so the original complete settings format
 * is also accepted without a separate migration path.
 */
export const storedSettingsSchema = z.object({
  app: appSettingsSchema.partial().optional(),
  forecasts: storedForecastsSchema.optional(),
  drone: settingsSchema.shape.drone.optional(),
  location: z
    .object({
      selected: locationSchema.nullable().optional(),
      favorites: z.array(locationSchema).optional(),
    })
    .optional(),
});

export type StoredSettings = z.infer<typeof storedSettingsSchema>;
export type StoredForecastSetting = z.infer<typeof storedForecastSettingSchema>;
export type ValidatedSettings = z.infer<typeof settingsSchema>;
