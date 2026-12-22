import { inject, Injectable } from '@angular/core';

import { AssessmentAltitude } from '../../../settings/models/app-settings';
import {
  ForecastSetting,
  ForecastSettingConditions,
  ForecastSettingLower,
  ForecastSettingLowerUpper,
  ForecastSettingSun,
  ForecastSettingType,
  ForecastSettingUpper,
} from '../../../settings/models/forecast-settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, Forecasts, ForecastType } from '../../models/forecast';
import { WeatherCode } from '../../models/weather';

@Injectable({
  providedIn: 'root',
})
export class LimitService {
  private readonly settings = inject(SettingsService);

  public readonly cardSettings = this.settings.select((x) => x.forecasts);
  private readonly assessmentAltitude = this.settings.select((x) => x.app.assessmentAltitude);

  public conclusionFor(
    key: keyof Forecasts,
    value: unknown,
    altitude: AssessmentAltitude = this.assessmentAltitude(),
  ): Conclusion {
    const cardType = this.cardTypeForForecastKey(key);
    const setting = this.cardSettings().find((x) => x.forecast === cardType);

    // One Show setting intentionally controls both card visibility and participation in the overall assessment.
    if (!setting || !setting.show) {
      return Conclusion.Good;
    }

    return this.conclude(this.valueAtAltitude(key, value, altitude), setting);
  }

  private cardTypeForForecastKey(key: keyof Forecasts): ForecastType {
    switch (key) {
      case 'weatherCode':
        return ForecastType.Conditions;
      case 'sun':
        return ForecastType.Sun;
      case 'temperature':
        return ForecastType.Temperature;
      case 'precipitation':
        return ForecastType.Precipitation;
      case 'windSpeed':
        return ForecastType.WindSpeed;
      case 'windGusts':
        return ForecastType.WindGusts;
      case 'windDirection':
        return ForecastType.WindDirection;
      case 'cloudCover':
        return ForecastType.CloudCover;
      case 'visibility':
        return ForecastType.Visibility;
    }
  }

  private valueAtAltitude(key: keyof Forecasts, value: unknown, altitude: AssessmentAltitude): unknown {
    if (
      (key !== 'temperature' && key !== 'windSpeed' && key !== 'windDirection') ||
      typeof value !== 'object' ||
      value === null
    ) {
      return value;
    }

    // The app's 10m assessment option uses Open-Meteo's actual 2m temperature measurement.
    const property = key === 'temperature' && altitude === 10 ? 'at2m' : `at${altitude}m`;

    return (value as Record<string, unknown>)[property] ?? null;
  }

  private conclude(value: unknown, setting: ForecastSetting): Conclusion {
    if (value === null || value === undefined) {
      return Conclusion.Unknown;
    }

    switch (setting.setting) {
      case ForecastSettingType.None:
        return Conclusion.Good;
      case ForecastSettingType.Conditions:
        return this.concludeConditions(value, setting);
      case ForecastSettingType.Sun:
        return this.concludeSun(value, setting);
      case ForecastSettingType.Lower:
        return this.concludeLowerLimit(value, setting);
      case ForecastSettingType.Upper:
        return this.concludeUpperLimit(value, setting);
      case ForecastSettingType.LowerUpper:
        return this.concludeLowerUpperLimit(value, setting);
    }
  }

  private concludeConditions(value: unknown, setting: ForecastSettingConditions): Conclusion {
    if (
      typeof value !== 'number' ||
      !Object.values(WeatherCode).some((code) => typeof code === 'number' && code === value)
    ) {
      return Conclusion.Unknown;
    }

    const weatherCode = value as WeatherCode;

    if (setting.poor?.includes(weatherCode)) {
      return Conclusion.Poor;
    }
    if (setting.fair?.includes(weatherCode)) {
      return Conclusion.Fair;
    }

    return Conclusion.Good;
  }

  private concludeSun(value: unknown, setting: ForecastSettingSun): Conclusion {
    if (typeof value !== 'object' || value === null || !('isDay' in value)) {
      return Conclusion.Unknown;
    }

    const isDay = (value as { isDay: unknown }).isDay;

    if (typeof isDay !== 'boolean') {
      return Conclusion.Unknown;
    }

    const conclusion = isDay ? null : setting.night;

    return conclusion ?? Conclusion.Good;
  }

  private concludeLowerLimit(value: unknown, setting: ForecastSettingLower): Conclusion {
    const number = this.toNumber(value);

    if (number === null) {
      return Conclusion.Unknown;
    }
    if (setting.poorLower !== null && setting.poorLower !== undefined && number < setting.poorLower) {
      return Conclusion.Poor;
    }
    if (setting.fairLower !== null && setting.fairLower !== undefined && number < setting.fairLower) {
      return Conclusion.Fair;
    }

    return Conclusion.Good;
  }

  private concludeUpperLimit(value: unknown, setting: ForecastSettingUpper): Conclusion {
    const number = this.toNumber(value);

    if (number === null) {
      return Conclusion.Unknown;
    }
    if (setting.poorUpper !== null && setting.poorUpper !== undefined && number > setting.poorUpper) {
      return Conclusion.Poor;
    }
    if (setting.fairUpper !== null && setting.fairUpper !== undefined && number > setting.fairUpper) {
      return Conclusion.Fair;
    }

    return Conclusion.Good;
  }

  private concludeLowerUpperLimit(value: unknown, setting: ForecastSettingLowerUpper): Conclusion {
    const number = this.toNumber(value);

    if (number === null) {
      return Conclusion.Unknown;
    }

    const poorLowerExceeded =
      setting.poorLower !== null && setting.poorLower !== undefined && number < setting.poorLower;
    const poorUpperExceeded =
      setting.poorUpper !== null && setting.poorUpper !== undefined && number > setting.poorUpper;

    if (poorLowerExceeded || poorUpperExceeded) {
      return Conclusion.Poor;
    }

    const fairLowerExceeded =
      setting.fairLower !== null && setting.fairLower !== undefined && number < setting.fairLower;
    const fairUpperExceeded =
      setting.fairUpper !== null && setting.fairUpper !== undefined && number > setting.fairUpper;

    if (fairLowerExceeded || fairUpperExceeded) {
      return Conclusion.Fair;
    }

    return Conclusion.Good;
  }

  private toNumber(value: unknown): number | null {
    if (typeof value !== 'number') {
      return null;
    }

    // Assessment intentionally uses rounded values so the result matches the integer displayed to the user.
    return Math.round(value);
  }
}
