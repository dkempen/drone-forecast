import { z } from 'zod';
import { Language } from '../../../core/providers/i18n/i18n.provider';
import { Conclusion, ForecastType } from '../../forecast/models/forecast';
import { WeatherCode } from '../../forecast/models/weather';
import { ASSESSMENT_ALTITUDES, FORECAST_DAYS } from './app-settings';
import { DronePresetSelection, droneSettings } from './drone-settings';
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

const thresholdValuesSchema = z.object({
  fair: z.number().int().optional(),
  poor: z.number().int().optional(),
});

const storedThresholdValuesSchema = z.object({
  fair: z.number().int().nullable().optional(),
  poor: z.number().int().nullable().optional(),
});

const thresholdsSchema = z
  .object({
    lower: thresholdValuesSchema.optional(),
    upper: thresholdValuesSchema.optional(),
  })
  .superRefine(({ lower, upper }, context) => {
    const values = [
      { path: ['lower', 'poor'], value: lower?.poor },
      { path: ['lower', 'fair'], value: lower?.fair },
      { path: ['upper', 'fair'], value: upper?.fair },
      { path: ['upper', 'poor'], value: upper?.poor },
    ].filter((entry): entry is { path: string[]; value: number } => entry.value !== undefined);

    for (let index = 1; index < values.length; index++) {
      const previous = values[index - 1];
      const current = values[index];

      if (previous && current && current.value < previous.value) {
        context.addIssue({
          code: 'custom',
          message: 'Thresholds must be in ascending order.',
          path: current.path,
        });
      }
    }
  });

const storedThresholdsSchema = z.object({
  lower: storedThresholdValuesSchema.optional(),
  upper: storedThresholdValuesSchema.optional(),
});

const forecastSettingSchema = z.discriminatedUnion('setting', [
  z.object({
    forecast: forecastTypeSchema,
    setting: z.literal(ForecastSettingType.None),
    show: z.boolean(),
  }),
  z.object({
    forecast: forecastTypeSchema,
    setting: z.literal(ForecastSettingType.Thresholds),
    show: z.boolean(),
    thresholds: thresholdsSchema,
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

const dronePresetSchema = z.custom<DronePresetSelection>(
  (value): value is DronePresetSelection =>
    typeof value === 'string' && (value === 'custom' || droneSettings.some((drone) => drone.name === value)),
);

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
  drone: dronePresetSchema,
  location: z.object({
    selected: locationSchema.nullable(),
    favorites: z.array(locationSchema),
    useDevice: z.boolean().optional(),
  }),
});

/**
 * Stored forecasts contain their identifier and only customized properties.
 *
 * null explicitly removes an optional value inherited from the defaults.
 */
export const storedForecastSettingSchema = z.object({
  forecast: forecastTypeSchema,
  setting: z.enum(ForecastSettingType).optional(),
  show: z.boolean().optional(),
  thresholds: storedThresholdsSchema.optional(),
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
 * Sparse settings schema. Omitted properties inherit their current defaults.
 */
export const storedSettingsSchema = z.object({
  app: appSettingsSchema.partial().optional(),
  forecasts: storedForecastsSchema.optional(),
  drone: settingsSchema.shape.drone.optional(),
  location: z
    .object({
      selected: locationSchema.nullable().optional(),
      favorites: z.array(locationSchema).optional(),
      useDevice: z.boolean().optional(),
    })
    .optional(),
});

export type StoredSettings = z.infer<typeof storedSettingsSchema>;
export type StoredForecastSetting = z.infer<typeof storedForecastSettingSchema>;
export type ValidatedSettings = z.infer<typeof settingsSchema>;
