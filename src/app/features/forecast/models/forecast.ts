import { Type } from '@angular/core';
import { ForecastValueBaseComponent } from '../components/forecast-value-base/forecast-value-base.component';
import { WeatherCode } from './weather';

export interface Forecast {
  weatherCode: WeatherCode;
  sun: Sun;
  isDay: boolean;
  temperature: HeightValue;
  precipitationProbability: number;
  windSpeed: HeightValue;
  windGusts: number;
  windDirection: HeightValue;
  cloudCover: number;
  visibility: number;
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
