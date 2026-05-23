import { Type } from '@angular/core';
import { ForecastValueBaseComponent } from '../components/forecast-value-base/forecast-value-base.component';
import { WeatherCode } from './weather';

export interface HourlyForecasts {
  [isoTimestamp: string]: Forecasts;
}

export interface HourlyConclusions {
  [isoTimestamp: string]: Conclusion;
}

export interface Forecasts {
  weatherCode: Forecast<WeatherCode>;
  sun: Forecast<Sun>;
  temperature: Forecast<Height>;
  precipitation: Forecast;
  windSpeed: Forecast<Height>;
  windGusts: Forecast;
  windDirection: Forecast<Height>;
  cloudCover: Forecast;
  visibility: Forecast;
}

export type ForecastValueType = boolean | number | Height | WeatherCode | Sun;

export interface Forecast<TValue extends ForecastValueType = number> {
  value: TValue;
  conclusion: Conclusion;
}

export interface Height {
  at10m: number;
  at80m: number;
  at120m: number;
}

export interface Sun {
  isDay: boolean;
  rise: Date;
  set: Date;
}

export interface ForecastCard<TValue extends ForecastValueType = number> {
  component: Type<ForecastValueBaseComponent<TValue>>;
  type: ForecastType;
  icon: string;
  icons?: Map<TValue, string>;
  iconValue?: keyof TValue;
  unit?: Unit;
  property: keyof Forecasts;
  display?: Map<TValue, string>;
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
  Safe = 'safe',
  Caution = 'caution',
  Dangerous = 'dangerous',
}

export enum Unit {
  DegreesCelsius = 'degreesCelsius',
  KilometersPerHour = 'kilometersPerHour',
  Kilometers = 'kilometers',
  Percent = 'percent',
  Degrees = 'degrees',
}
