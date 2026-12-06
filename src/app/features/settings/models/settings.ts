import { ForecastLocation } from '../../forecast/models/location';
import { AppSettings } from './app-settings';
import { DronePresetSelection } from './drone-settings';
import { ForecastSetting } from './forecast-settings';

export interface Settings {
  app: AppSettings;
  forecasts: ForecastSetting[];
  drone: DronePresetSelection;
  location: {
    selected: ForecastLocation | null;
    favorites: ForecastLocation[];
  };
}
