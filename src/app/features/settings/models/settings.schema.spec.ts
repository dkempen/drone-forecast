import { Language } from '../../../core/providers/i18n/i18n.provider';
import { ForecastType } from '../../forecast/models/forecast';
import { ForecastSettingType, ForecastThresholds } from './forecast-settings';
import { createDefaultSettings } from './settings';
import { settingsSchema } from './settings.schema';

describe('settingsSchema', () => {
  const settingsWithTemperatureThresholds = (thresholds: ForecastThresholds) => {
    const settings = createDefaultSettings(Language.English);

    settings.forecasts = settings.forecasts.map((setting) =>
      setting.forecast === ForecastType.Temperature && setting.setting === ForecastSettingType.Thresholds
        ? { ...setting, thresholds }
        : setting,
    );

    return settings;
  };

  it('accepts the default settings and threshold ordering', () => {
    expect(settingsSchema.safeParse(createDefaultSettings(Language.English)).success).toBe(true);
  });

  it('rejects lower thresholds when poor exceeds fair', () => {
    const settings = settingsWithTemperatureThresholds({
      lower: { poor: 5, fair: 3 },
    });

    expect(settingsSchema.safeParse(settings).success).toBe(false);
  });

  it('rejects upper thresholds when fair exceeds poor', () => {
    const settings = settingsWithTemperatureThresholds({
      upper: { fair: 10, poor: 8 },
    });

    expect(settingsSchema.safeParse(settings).success).toBe(false);
  });

  it('rejects lower thresholds that exceed upper thresholds', () => {
    const settings = settingsWithTemperatureThresholds({
      lower: { poor: 0, fair: 20 },
      upper: { fair: 10, poor: 30 },
    });

    expect(settingsSchema.safeParse(settings).success).toBe(false);
  });

  it('accepts valid partial thresholds and empty thresholds', () => {
    expect(
      settingsSchema.safeParse(
        settingsWithTemperatureThresholds({
          lower: { poor: 0 },
          upper: { poor: 30 },
        }),
      ).success,
    ).toBe(true);

    expect(settingsSchema.safeParse(settingsWithTemperatureThresholds({})).success).toBe(true);
  });
});
