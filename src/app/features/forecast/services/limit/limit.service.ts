import { Injectable } from '@angular/core';
import { Conclusion, Forecasts, Height } from '../../models/forecast';
import { Limit, Limits } from '../../models/limits';
import { WeatherCode } from '../../models/weather';

@Injectable({
  providedIn: 'root',
})
export class LimitService {
  private readonly defaultLimits: Limits = {
    weatherCode: { caution: [WeatherCode.DrizzleLight], danger: [WeatherCode.DrizzleModerate] },
    isDay: { caution: false },
    temperature: { caution: 35, cautionLower: 5, danger: 40, dangerLower: 0 },
    precipitation: { caution: 25, danger: 50 },
    windSpeed: { caution: 40, danger: 48 },
    windGusts: { caution: 40, danger: 48 },
    visibility: { cautionLower: 3, dangerLower: 1 },
  };

  public conclusionFor(key: string, value: keyof Forecasts | null): Conclusion {
    const limit = this.defaultLimits[key as unknown as keyof Limits];
    return this.conclude(value, limit as any);
  }

  private conclude<TValue = number>(value: unknown, limit?: Limit<TValue>): Conclusion {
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

    // handle numeric and height comparisons
    if (typeof value === 'number' || typeof value === 'object') {
      const number = Math.round(typeof value === 'object' ? (value as Height).at10m : value);
      if (limit.danger !== undefined && number > (limit.danger as number)) return Conclusion.Dangerous;
      if (limit.dangerLower !== undefined && number < (limit.dangerLower as number)) return Conclusion.Dangerous;
      if (limit.caution !== undefined && number > (limit.caution as number)) return Conclusion.Caution;
      if (limit.cautionLower !== undefined && number < (limit.cautionLower as number)) return Conclusion.Caution;
      return Conclusion.Safe;
    }

    return Conclusion.Unknown;
  }
}
