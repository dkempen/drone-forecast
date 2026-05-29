import { inject, Injectable } from '@angular/core';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion, Forecasts, Height } from '../../models/forecast';
import { Limit, Limits } from '../../models/limits';

@Injectable({
  providedIn: 'root',
})
export class LimitService {
  public readonly limits = inject(SettingsService).get((x) => x.limits);

  public conclusionFor(key: string, value: keyof Forecasts | null): Conclusion {
    const limit = this.limits()[key as unknown as keyof Limits];
    return this.conclude(value, limit as never);
  }

  private conclude<TValue = number>(value: unknown, limit?: Limit<TValue>): Conclusion {
    if (!limit) return Conclusion.Safe;
    if (value === null) return Conclusion.Unknown;

    // Handle array matching (weatherCode)
    if (Array.isArray(limit.danger) && limit.danger.includes(value)) return Conclusion.Dangerous;
    if (Array.isArray(limit.caution) && limit.caution.includes(value)) return Conclusion.Caution;

    // Handle sun comparison (isDay)
    if (typeof value === 'object' && 'isDay' in value) {
      const isDay = value.isDay;
      if (limit.danger !== undefined && isDay === limit.danger) return Conclusion.Dangerous;
      if (limit.caution !== undefined && isDay === limit.caution) return Conclusion.Caution;
      return Conclusion.Safe;
    }

    // Handle numeric and height comparisons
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
