import { Language } from '../../../core/providers/i18n/i18n.provider';
import { Forecasts } from '../../forecast/models/forecast';
import { Limits } from '../../forecast/models/limits';

export interface HourlyForecasts {
  [isoTimestamp: string]: Forecasts;
}

export interface Preferences {
  language: Language;
  app: {
    animations: boolean;
    showSeconds: boolean;
  };
  limits: Limits;
}
