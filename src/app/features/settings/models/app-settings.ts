import { Language } from '../../../core/providers/i18n/i18n.provider';

export interface AppSettings {
  language: Language;
  animations: boolean;
  showSeconds: boolean;
  forecastDays: ForecastDays;
  assessmentAltitude: AssessmentAltitude;
  showOtherAltitudeValues: boolean;
}

export const FORECAST_DAYS = [1, 3, 7, 14] as const;
export type ForecastDays = (typeof FORECAST_DAYS)[number];

export const ASSESSMENT_ALTITUDES = [10, 80, 120] as const;
export type AssessmentAltitude = (typeof ASSESSMENT_ALTITUDES)[number];
