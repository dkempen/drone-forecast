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
  isDay: Forecast<boolean>;
  temperature: Forecast<Height>;
  precipitation: Forecast;
  windSpeed: Forecast<Height>;
  windGusts: Forecast;
  windDirection: Forecast<Height>;
  cloudCover: Forecast;
  visibility: Forecast;
}

export interface Forecast<TValue = number> {
  value: TValue;
  conclusion: Conclusion;
}

export interface Height {
  at10m: number;
  at80m: number;
  at120m: number;
}

export interface Sun {
  rise: Date;
  set: Date;
}

export interface ForecastCard<TValue = number> {
  component: Type<ForecastValueBaseComponent<TValue>>;
  type: ForecastType;
  icon: string;
  unit?: Unit;
  property: keyof Forecasts;
}

export enum ForecastType {
  Conditions = 'Conditions',
  Sun = 'Sun',
  WindSpeed = 'Wind speed',
  WindGusts = 'Wind gusts',
  Precipitation = 'Precipitation',
  CloudCover = 'Cloud cover',
  Visibility = 'Visibility',
  Temperature = 'Temperature',
  WindDirection = 'Wind direction',
}

export enum Conclusion {
  Unknown = 'Unknown',
  Safe = 'Safe',
  Caution = 'Caution',
  Dangerous = 'Dangerous',
}

export enum Unit {
  DegreesCelsius = '°C',
  KilometersPerHour = 'km/h',
  Kilometers = 'km',
  Percent = '%',
  Degrees = '°',
}
