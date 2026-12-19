import { z } from 'zod';
import { Language } from '../../../core/providers/i18n/i18n.provider';
import { Conclusion, ForecastType } from '../../forecast/models/forecast';
import { WeatherCode } from '../../forecast/models/weather';
import { FORECAST_DAYS } from './app-settings';
import { droneSettings } from './drone-settings';
import { ForecastSettingType, defaultForecastSettings } from './forecast-settings';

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
  language: z.nativeEnum(Language),
  animations: z.boolean(),
  showSeconds: z.boolean(),
  forecastDays: z.union(FORECAST_DAYS.map((days) => z.literal(days))),
  assessmentAltitude: z.union([z.literal(10), z.literal(80), z.literal(120)]).default(10),
  showOtherAltitudeValues: z.boolean().default(false),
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

const forecastsSchema = z.array(forecastSettingSchema).superRefine((forecasts, context) => {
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

const droneSchema = z
  .string()
  .refine((value) => value === 'custom' || droneSettings.some((drone) => drone.name === value));

const locationSettingsSchema = z.object({
  selected: locationSchema.nullable(),
  favorites: z.array(locationSchema),
});

export const settingsSchema = z.object({
  app: appSettingsSchema,
  forecasts: forecastsSchema,
  drone: droneSchema,
  location: locationSettingsSchema,
});

export const settingsSectionSchemas = {
  app: appSettingsSchema,
  forecasts: forecastsSchema,
  drone: droneSchema,
  location: locationSettingsSchema,
};

export type ValidatedSettings = z.infer<typeof settingsSchema>;

export const defaultForecastSettingsForValidation = defaultForecastSettings;
