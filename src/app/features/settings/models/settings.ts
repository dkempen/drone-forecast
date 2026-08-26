import { AppSettings } from './app-settings';
import { ForecastSetting } from './forecast-settings';

export interface Settings {
  app: AppSettings;
  forecasts: ForecastSetting[];
}
