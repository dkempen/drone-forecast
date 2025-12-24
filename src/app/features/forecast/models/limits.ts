import { WeatherCode } from './weather';

export interface Limits {
  weatherCode?: Limit<WeatherCode[]>;
  sun?: Limit<boolean>;
  temperature?: Limit;
  precipitation?: Limit;
  windSpeed?: Limit;
  windGusts?: Limit;
  cloudCover?: Limit;
  visibility?: Limit;
}

export interface Limit<TValue = number> {
  caution?: TValue;
  cautionLower?: TValue;
  danger?: TValue;
  dangerLower?: TValue;
}
