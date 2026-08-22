import { inject, Injectable, linkedSignal } from '@angular/core';

import { ForecastValueDirectionComponent } from '../../components/forecast-value-direction/forecast-value-direction.component';
import { ForecastValueHeightComponent } from '../../components/forecast-value-height/forecast-value-height.component';
import { ForecastValueNumberComponent } from '../../components/forecast-value-number/forecast-value-number.component';
import { ForecastValueSunComponent } from '../../components/forecast-value-sun/forecast-value-sun.component';
import { ForecastValueWeatherComponent } from '../../components/forecast-value-weather/forecast-value-weather.component';
import { ForecastCard, ForecastType, Unit } from '../../models/forecast';
import { WeatherCode, weatherCodeDisplayNames } from '../../models/weather';
import { LimitService } from '../limit/limit.service';

@Injectable({
  providedIn: 'root',
})
export class CardService {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private forecastCards: ForecastCard<any>[] = [
    {
      component: ForecastValueWeatherComponent,
      type: ForecastType.Conditions,
      icon: 'bi-cloud-sun',
      icons: new Map<WeatherCode, string>([
        [WeatherCode.ClearSky, 'bi-sun'],
        [WeatherCode.MainlyClear, 'bi-brightness-high'],
        [WeatherCode.PartlyCloudy, 'bi-cloud-sun'],
        [WeatherCode.Overcast, 'bi-cloud'],
        [WeatherCode.Fog, 'bi-cloud-fog'],
        [WeatherCode.DepositingRimeFog, 'bi-cloud-fog2'],
        [WeatherCode.DrizzleLight, 'bi-cloud-drizzle'],
        [WeatherCode.DrizzleModerate, 'bi-cloud-drizzle'],
        [WeatherCode.DrizzleDense, 'bi-cloud-drizzle'],
        [WeatherCode.FreezingDrizzleLight, 'bi-cloud-drizzle'],
        [WeatherCode.FreezingDrizzleDense, 'bi-cloud-drizzle'],
        [WeatherCode.RainSlight, 'bi-cloud-rain'],
        [WeatherCode.RainModerate, 'bi-cloud-rain'],
        [WeatherCode.RainHeavy, 'bi-cloud-rain-heavy'],
        [WeatherCode.FreezingRainLight, 'bi-cloud-rain'],
        [WeatherCode.FreezingRainHeavy, 'bi-cloud-rain-heavy'],
        [WeatherCode.SnowSlight, 'bi-snow'],
        [WeatherCode.SnowModerate, 'bi-snow'],
        [WeatherCode.SnowHeavy, 'bi-snow2'],
        [WeatherCode.SnowGrains, 'bi-snow2'],
        [WeatherCode.RainShowerSlight, 'bi-cloud-rain'],
        [WeatherCode.RainShowerModerate, 'bi-cloud-rain'],
        [WeatherCode.RainShowerViolent, 'bi-cloud-rain-heavy'],
        [WeatherCode.SnowShowerSlight, 'bi-cloud-snow'],
        [WeatherCode.SnowShowerHeavy, 'bi-cloud-snow'],
        [WeatherCode.Thunderstorm, 'bi-cloud-lightning'],
        [WeatherCode.ThunderstormWithSlightHail, 'bi-cloud-lightning-rain'],
        [WeatherCode.ThunderstormWithHeavyHail, 'bi-cloud-hail'],
      ]),
      display: weatherCodeDisplayNames,
      property: 'weatherCode',
    },
    {
      component: ForecastValueSunComponent,
      type: ForecastType.Sun,
      icon: 'bi-sun',
      icons: new Map<boolean, string>([
        [true, 'bi-sun'],
        [false, 'bi-moon-stars'],
      ]),
      iconValue: 'isDay',
      property: 'sun',
    },
    {
      component: ForecastValueHeightComponent,
      type: ForecastType.Temperature,
      icon: 'bi-thermometer-half',
      icons: new Map<number, string>([
        [0, 'bi-thermometer-snow'],
        [1, 'bi-thermometer-low'],
        [10, 'bi-thermometer-half'],
        [20, 'bi-thermometer-high'],
        [30, 'bi-thermometer-sun'],
      ]),
      iconValue: 'at10m',
      unit: Unit.DegreesCelsius,
      property: 'temperature',
    },
    {
      component: ForecastValueNumberComponent,
      type: ForecastType.Precipitation,
      icon: 'bi-cloud-rain',
      icons: new Map<number, string>([
        [0, 'bi-cloud'],
        [10, 'bi-cloud-drizzle'],
        [25, 'bi-cloud-rain'],
        [50, 'bi-cloud-rain-heavy'],
      ]),
      unit: Unit.Percent,
      property: 'precipitation',
    },
    {
      component: ForecastValueHeightComponent,
      type: ForecastType.WindSpeed,
      icon: 'bi-wind',
      unit: Unit.KilometersPerHour,
      property: 'windSpeed',
    },
    {
      component: ForecastValueNumberComponent,
      type: ForecastType.WindGusts,
      icon: 'bi-wind',
      unit: Unit.KilometersPerHour,
      property: 'windGusts',
    },
    {
      component: ForecastValueDirectionComponent,
      type: ForecastType.WindDirection,
      icon: 'bi-compass',
      unit: Unit.Degrees,
      property: 'windDirection',
    },
    {
      component: ForecastValueNumberComponent,
      type: ForecastType.CloudCover,
      icon: 'bi-clouds',
      icons: new Map<number, string>([
        [0, 'bi-sun'],
        [25, 'bi-cloud-sun'],
        [50, 'bi-clouds'],
        [75, 'bi-cloud'],
      ]),
      unit: Unit.Percent,
      property: 'cloudCover',
    },
    {
      component: ForecastValueNumberComponent,
      type: ForecastType.Visibility,
      icon: 'bi-eye',
      icons: new Map<number, string>([
        [0, 'bi-eye-slash'],
        [3, 'bi-eye'],
      ]),
      unit: Unit.Kilometers,
      property: 'visibility',
    },
  ];

  private readonly limitService = inject(LimitService);

  public readonly cardSettings = this.limitService.cardSettings;

  public readonly cards = linkedSignal(() => {
    const cardSettings = this.cardSettings();

    return cardSettings
      .map((setting) => {
        const card = this.forecastCards.find((card) => card.type === setting.forecast);
        if (!card) {
          return undefined;
        }
        return { ...card, setting };
      })
      .filter((card) => card !== undefined);
  });
}
