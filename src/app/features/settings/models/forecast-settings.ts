import { Conclusion, ForecastType } from '../../forecast/models/forecast';
import { WeatherCode } from '../../forecast/models/weather';

export enum ForecastSettingType {
  None = 'none',
  Thresholds = 'thresholds',
  Conditions = 'conditions',
  Sun = 'sun',
}

export interface ForecastSettingBase {
  forecast: ForecastType;
  show: boolean;
}

export interface ForecastThresholdValues {
  fair?: number;
  poor?: number;
}

export interface ForecastThresholds {
  lower?: ForecastThresholdValues;
  upper?: ForecastThresholdValues;
}

export type ThresholdDirection = keyof ForecastThresholds;
export type ThresholdLevel = keyof ForecastThresholdValues;

export interface ForecastSettingNone extends ForecastSettingBase {
  setting: ForecastSettingType.None;
}

export interface ForecastSettingThresholds extends ForecastSettingBase {
  setting: ForecastSettingType.Thresholds;
  thresholds: ForecastThresholds;
}

export interface ForecastSettingSun extends ForecastSettingBase {
  setting: ForecastSettingType.Sun;
  night?: Conclusion;
}

export interface ForecastSettingConditions extends ForecastSettingBase {
  setting: ForecastSettingType.Conditions;
  fair?: WeatherCode[];
  poor?: WeatherCode[];
}

export type ForecastSetting =
  ForecastSettingNone | ForecastSettingThresholds | ForecastSettingSun | ForecastSettingConditions;

export const defaultForecastSettings: ForecastSetting[] = [
  {
    forecast: ForecastType.Conditions,
    setting: ForecastSettingType.Conditions,
    show: true,
    fair: [
      WeatherCode.Fog,
      WeatherCode.DepositingRimeFog,
      WeatherCode.DrizzleLight,
      WeatherCode.RainSlight,
      WeatherCode.SnowSlight,
      WeatherCode.RainShowerSlight,
      WeatherCode.SnowShowerSlight,
    ],
    poor: [
      WeatherCode.DrizzleModerate,
      WeatherCode.DrizzleDense,
      WeatherCode.FreezingDrizzleLight,
      WeatherCode.FreezingDrizzleDense,
      WeatherCode.RainModerate,
      WeatherCode.RainHeavy,
      WeatherCode.FreezingRainLight,
      WeatherCode.FreezingRainHeavy,
      WeatherCode.SnowModerate,
      WeatherCode.SnowHeavy,
      WeatherCode.SnowGrains,
      WeatherCode.RainShowerModerate,
      WeatherCode.RainShowerViolent,
      WeatherCode.SnowShowerHeavy,
      WeatherCode.Thunderstorm,
      WeatherCode.ThunderstormWithSlightHail,
      WeatherCode.ThunderstormWithHeavyHail,
    ],
  },
  {
    forecast: ForecastType.Sun,
    setting: ForecastSettingType.Sun,
    show: true,
  },
  {
    forecast: ForecastType.Temperature,
    setting: ForecastSettingType.Thresholds,
    show: true,
    thresholds: {
      lower: { fair: -5, poor: -10 },
      upper: { fair: 35, poor: 40 },
    },
  },
  {
    forecast: ForecastType.Precipitation,
    setting: ForecastSettingType.Thresholds,
    show: true,
    thresholds: {
      upper: { fair: 50, poor: 75 },
    },
  },
  {
    forecast: ForecastType.WindSpeed,
    setting: ForecastSettingType.Thresholds,
    show: true,
    thresholds: {
      upper: { fair: 33, poor: 38 },
    },
  },
  {
    forecast: ForecastType.WindGusts,
    setting: ForecastSettingType.Thresholds,
    show: true,
    thresholds: {
      upper: { fair: 33, poor: 38 },
    },
  },
  {
    forecast: ForecastType.WindDirection,
    setting: ForecastSettingType.None,
    show: true,
  },
  {
    forecast: ForecastType.CloudCover,
    setting: ForecastSettingType.Thresholds,
    show: true,
    thresholds: {
      upper: {},
    },
  },
  {
    forecast: ForecastType.Visibility,
    setting: ForecastSettingType.Thresholds,
    show: true,
    thresholds: {
      lower: { fair: 3, poor: 1 },
    },
  },
];
