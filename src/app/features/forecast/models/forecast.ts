import { Type } from '@angular/core';
import { ForecastValueBaseComponent } from '../components/forecast-value-base/forecast-value-base.component';
import { WeatherCode } from './weather';

export interface Forecast {
  weather: WeatherCode;
  isDay: boolean;
  precipitation: number;
  cloudCover: number;
  visibility: number;
  temperature: HeightValue;
  windSpeed: HeightValue;
  windGusts: number;
  windDirection: HeightValue;
  sun: Sun;
}

export interface HeightValue {
  at10m: number;
  at80m: number;
  at120m: number;
}

export interface Sun {
  sunrise: Date;
  sunset: Date;
}

export interface ForecastData<TValue> {
  component: Type<ForecastValueBaseComponent<TValue>>;
  type: ForecastType;
  icon: string;
  unit?: Unit;
  conclusion: Conclusion;
  value: (forecast: Forecast) => TValue;
}

export enum ForecastType {
  Conditions = 'Conditions',
  WindSpeed = 'Wind speed',
  WindGusts = 'Wind gusts',
  Precipitation = 'Precipitation',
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
}
