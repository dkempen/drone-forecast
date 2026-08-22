import { Conclusion, ForecastType } from '../../forecast/models/forecast';
import { WeatherCode } from '../../forecast/models/weather';

export enum ForecastSettingType {
  None = 'none',
  Lower = 'lower',
  Upper = 'upper',
  LowerUpper = 'lowerUpper',
  Conditions = 'conditions',
  Sun = 'sun',
}

export interface ForecastSettingBase {
  forecast: ForecastType;
  show: boolean;
}

export interface ForecastSettingNone extends ForecastSettingBase {
  setting: ForecastSettingType.None;
}

export interface ForecastSettingLower extends ForecastSettingBase {
  setting: ForecastSettingType.Lower;
  fairLower?: number;
  poorLower?: number;
}

export interface ForecastSettingUpper extends ForecastSettingBase {
  setting: ForecastSettingType.Upper;
  fairUpper?: number;
  poorUpper?: number;
}

export interface ForecastSettingLowerUpper extends ForecastSettingBase {
  setting: ForecastSettingType.LowerUpper;
  fairLower?: number;
  fairUpper?: number;
  poorLower?: number;
  poorUpper?: number;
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
  | ForecastSettingNone
  | ForecastSettingLower
  | ForecastSettingUpper
  | ForecastSettingLowerUpper
  | ForecastSettingSun
  | ForecastSettingConditions;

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
    setting: ForecastSettingType.LowerUpper,
    show: true,
    fairLower: 3,
    fairUpper: 35,
    poorLower: 0,
    poorUpper: 40,
  },
  {
    forecast: ForecastType.Precipitation,
    setting: ForecastSettingType.Upper,
    show: true,
    fairUpper: 25,
    poorUpper: 75,
  },
  {
    forecast: ForecastType.WindSpeed,
    setting: ForecastSettingType.Upper,
    show: true,
    fairUpper: 40,
    poorUpper: 48,
  },
  {
    forecast: ForecastType.WindGusts,
    setting: ForecastSettingType.Upper,
    show: true,
    fairUpper: 40,
    poorUpper: 48,
  },
  {
    forecast: ForecastType.WindDirection,
    setting: ForecastSettingType.None,
    show: true,
  },
  {
    forecast: ForecastType.CloudCover,
    setting: ForecastSettingType.Upper,
    show: true,
  },
  {
    forecast: ForecastType.Visibility,
    setting: ForecastSettingType.Lower,
    show: true,
    fairLower: 3,
    poorLower: 1,
  },
];
