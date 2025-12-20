import { Conclusion } from './forecast';
import { WeatherCode } from './weather';

export interface Limits {
  weatherCode?: Limit<WeatherCode[]>;
  isDay?: Limit<boolean>;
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

export interface Conclusions {
  weatherCode: Conclusion;
  isDay: Conclusion;
  temperature: Conclusion;
  precipitation: Conclusion;
  windSpeed: Conclusion;
  windGusts: Conclusion;
  cloudCover: Conclusion;
  visibility: Conclusion;
}
