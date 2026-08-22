import { Language } from '../../../core/providers/i18n/i18n.provider';
import { ForecastSetting } from './forecast-settings';

export interface Preferences {
  language: Language;
  app: {
    animations: boolean;
    showSeconds: boolean;
  };
  forecasts: ForecastSetting[];
}
