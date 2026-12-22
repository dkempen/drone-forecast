import { Type } from '@angular/core';
import { ForecastSetting } from '../../settings/models/forecast-settings';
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
  temperature: Forecast<Temperature>;
  precipitation: Forecast<number | null>;
  windSpeed: Forecast<Height>;
  windGusts: Forecast<number | null>;
  windDirection: Forecast<Height>;
  cloudCover: Forecast<number | null>;
  visibility: Forecast<number | null>;
}

export type AltitudeValues = Height | Temperature;

export type ForecastValueType = boolean | number | AltitudeValues | WeatherCode | Sun | null;

export interface Forecast<TValue extends ForecastValueType = number> {
  value: TValue;
  conclusion: Conclusion;
}

export interface Height {
  at10m: number | null;
  at80m: number | null;
  at120m: number | null;
}

export interface Temperature {
  at2m: number | null;
  at80m: number | null;
  at120m: number | null;
}

export interface Sun {
  isDay: boolean | null;
  rise: Date | null;
  set: Date | null;
}

export interface ForecastCard {
  component: Type<unknown>;
  type: ForecastType;
  icon: string;
  icons?: ReadonlyMap<number, string> | ReadonlyMap<boolean, string>;
  iconValue?: string;
  unit?: Unit;
  property: keyof Forecasts;
  display?: ReadonlyMap<WeatherCode, string>;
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
