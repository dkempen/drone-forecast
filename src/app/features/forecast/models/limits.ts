import { ForecastType } from './forecast';
import { WeatherCode } from './weather';

export interface Limits {
  weatherCode: Limit<WeatherCode[]>;
  sun: Limit<boolean>;
  temperature: Limit;
  precipitation: Limit;
  windSpeed: Limit;
  windGusts: Limit;
  cloudCover: Limit;
  visibility: Limit;
}

export interface Limit<TValue = number> {
  type: ForecastType;
  hidden?: boolean;
  caution?: TValue;
  cautionLower?: TValue;
  danger?: TValue;
  dangerLower?: TValue;
}

export const defaultLimits: Limits = {
  weatherCode: {
    type: ForecastType.Conditions,
    caution: [
      WeatherCode.Fog,
      WeatherCode.DepositingRimeFog,
      WeatherCode.DrizzleLight,
      WeatherCode.RainSlight,
      WeatherCode.SnowSlight,
      WeatherCode.RainShowerSlight,
      WeatherCode.SnowShowerSlight,
    ],
    danger: [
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
  sun: { type: ForecastType.Sun },
  temperature: { type: ForecastType.Temperature, caution: 35, cautionLower: 3, danger: 40, dangerLower: 0 },
  precipitation: { type: ForecastType.Precipitation, caution: 25, danger: 50 },
  windSpeed: { type: ForecastType.WindSpeed, caution: 40, danger: 48 },
  windGusts: { type: ForecastType.WindGusts, caution: 40, danger: 48 },
  cloudCover: { type: ForecastType.CloudCover },
  visibility: { type: ForecastType.Visibility, cautionLower: 3, dangerLower: 1 },
};
