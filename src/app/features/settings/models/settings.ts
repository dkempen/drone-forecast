import { Language } from '../../../core/providers/i18n/i18n.provider';
import { ForecastLocation } from '../../forecast/models/location';
import { AppSettings } from './app-settings';
import { DronePresetSelection } from './drone-settings';
import { defaultForecastSettings, ForecastSetting } from './forecast-settings';

export interface Settings {
  app: AppSettings;
  forecasts: ForecastSetting[];
  drone: DronePresetSelection;
  location: {
    selected: ForecastLocation | null;
    favorites: ForecastLocation[];
    useDevice?: boolean;
  };
}

export function createDefaultSettings(language: Language): Settings {
  return {
    app: {
      language,
      animations: true,
      showSeconds: false,
      forecastDays: 7,
      assessmentAltitude: 10,
      showOtherAltitudeValues: false,
    },
    forecasts: structuredClone(defaultForecastSettings),
    drone: 'custom',
    location: {
      selected: null,
      favorites: [],
    },
  };
}
