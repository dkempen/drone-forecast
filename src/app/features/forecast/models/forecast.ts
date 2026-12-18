import { Type } from '@angular/core';
import { ForecastSetting } from '../../settings/models/forecast-settings';
import { ForecastValueBaseComponent } from '../components/forecast-value-base/forecast-value-base.component';
import { WeatherCode } from './weather';

export interface HourlyForecasts {
  [isoTimestamp: string]: Forecasts;
}

export interface HourlyConclusions {
  [isoTimestamp: string]: Conclusion;
}

export interface Forecasts {
  weatherCode: Forecast<WeatherCode | null>;
  sun: Forecast<Sun>;
  temperature: Forecast<Height>;
  precipitation: Forecast<number | null>;
  windSpeed: Forecast<Height>;
  windGusts: Forecast<number | null>;
  windDirection: Forecast<Height>;
  cloudCover: Forecast<number | null>;
  visibility: Forecast<number | null>;
}

export type ForecastValueType = boolean | number | Height | WeatherCode | Sun | null;

export interface Forecast<TValue extends ForecastValueType = number> {
  value: TValue;
  conclusion: Conclusion;
}

export interface Height {
  at10m: number | null;
  at80m: number | null;
  at120m: number | null;
}

export interface Sun {
  isDay: boolean | null;
  rise: Date | null;
  set: Date | null;
}

export interface ForecastCard<TValue extends ForecastValueType> {
  component: Type<ForecastValueBaseComponent<TValue>>;
  type: ForecastType;
  icon: string;
  icons?: Map<TValue, string>;
  iconValue?: keyof TValue;
  unit?: Unit;
  property: keyof Forecasts;
  display?: Map<TValue, string>;
  setting?: ForecastSetting;
}

export enum ForecastType {
  Conditions = 'conditions',
  Sun = 'sun',
  WindSpeed = 'windSpeed',
  WindGusts = 'windGusts',
  Precipitation = 'precipitation',
  CloudCover = 'cloudCover',
  Visibility = 'visibility',
  Temperature = 'temperature',
  WindDirection = 'windDirection',
}

export enum Conclusion {
  Unknown = 'unknown',
  Good = 'good',
  Fair = 'fair',
  Poor = 'poor',
}

export enum Unit {
  DegreesCelsius = 'degreesCelsius',
  KilometersPerHour = 'kilometersPerHour',
  Kilometers = 'kilometers',
  Percent = 'percent',
  Degrees = 'degrees',
}
