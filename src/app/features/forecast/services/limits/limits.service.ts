import { computed, inject, Injectable } from '@angular/core';
import { Conclusion, Forecast, HeightValue } from '../../models/forecast';
import { Conclusions, Limit, Limits } from '../../models/limits';
import { WeatherCode } from '../../models/weather';
import { ForecastService } from '../forecast/forecast.service';

@Injectable({
  providedIn: 'root',
})
export class LimitsService {
  private readonly defaultLimits: Limits = {
    weatherCode: { caution: [WeatherCode.DrizzleLight], danger: [WeatherCode.DrizzleModerate] },
    isDay: { caution: false },
    temperature: { caution: 40, cautionLower: 5, danger: 48, dangerLower: 0 },
    precipitation: { caution: 25, danger: 50 },
    cloudCover: { caution: 50 },
    windSpeed: { caution: 40, danger: 48 },
    windGusts: { caution: 40, danger: 48 },
    visibility: { cautionLower: 3, dangerLower: 1 },
  };
  private readonly forecast = inject(ForecastService).forecast;

  public readonly conclusions = computed<Conclusions | null>(() => {
    const forecast = this.forecast();
    if (!forecast) return null;

    const limits = this.defaultLimits;
    const result = {} as Conclusions;

    for (const key in limits) {
      const limit = limits[key as keyof Limits];
      const raw = forecast[key as keyof Forecast];
      const value = raw && typeof raw === 'object' && raw !== null && 'at10m' in raw ? (raw as HeightValue).at10m : raw;
      result[key as keyof Conclusions] = this.resolve(value, limit as any);
    }

    return result;
  });

  public conclusionFor(key: keyof Forecast): Conclusion {
    const forecast = this.forecast();
    if (!forecast) return Conclusion.Unknown;

    const raw = forecast[key];
    const value = raw && typeof raw === 'object' && 'at10m' in raw ? (raw as HeightValue).at10m : raw;
    const limit = this.defaultLimits[key as unknown as keyof Limits];

    return this.resolve(value, limit as any);
  }

  public readonly summaryConclusion = computed<Conclusion>(() => {
    const conclusions = this.conclusions();
    if (!conclusions) return Conclusion.Unknown;

    const list = Object.keys(conclusions).map((k) => conclusions[k as keyof Conclusions]);
    const conclusion = Object.values(Conclusion);
    const summary = list.sort((a, b) => conclusion.indexOf(b) - conclusion.indexOf(a))[0];
    return summary;
  });

  private resolve<TValue = number>(value: unknown, limit?: Limit<TValue>): Conclusion {
    if (!limit) return Conclusion.Safe;

    // handle array matching (weatherCode)
    if (Array.isArray(limit.danger) && limit.danger.includes(value)) return Conclusion.Dangerous;
    if (Array.isArray(limit.caution) && limit.caution.includes(value)) return Conclusion.Caution;

    // handle boolean comparison (isDay)
    if (typeof value === 'boolean') {
      if (limit.danger !== undefined && value === limit.danger) return Conclusion.Dangerous;
      if (limit.caution !== undefined && value === limit.caution) return Conclusion.Caution;
      return Conclusion.Safe;
    }

    // numeric comparisons
    if (typeof value === 'number') {
      const number = Math.round(value);
      if (limit.danger !== undefined && number >= (limit.danger as number)) return Conclusion.Dangerous;
      if (limit.dangerLower !== undefined && number <= (limit.dangerLower as number)) return Conclusion.Dangerous;
      if (limit.caution !== undefined && number >= (limit.caution as number)) return Conclusion.Caution;
      if (limit.cautionLower !== undefined && number <= (limit.cautionLower as number)) return Conclusion.Caution;
      return Conclusion.Safe;
    }

    return Conclusion.Unknown;
  }
}
