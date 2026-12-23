import { Component, inject, signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Language } from '../../../../core/providers/i18n/i18n.provider';
import { ASSESSMENT_ALTITUDES, AssessmentAltitude, FORECAST_DAYS, ForecastDays } from '../../models/app-settings';
import { SettingsService } from '../../services/settings/settings.service';

@Component({
  selector: 'app-app-settings',
  imports: [TranslocoPipe],
  templateUrl: './app-settings.component.html',
  styleUrl: './app-settings.component.scss',
})
export class AppSettingsComponent {
  private readonly translocoService = inject(TranslocoService);
  private readonly settingsService = inject(SettingsService);

  protected readonly languages = signal<string[]>(this.translocoService.getAvailableLangs().map((x) => x.toString()));
  protected readonly currentLanguage = this.settingsService.select((x) => x.app.language);
  protected readonly animations = this.settingsService.select((x) => x.app.animations);
  protected readonly showSeconds = this.settingsService.select((x) => x.app.showSeconds);
  protected readonly forecastDays = this.settingsService.select((x) => x.app.forecastDays);
  protected readonly assessmentAltitude = this.settingsService.select((x) => x.app.assessmentAltitude);
  protected readonly showOtherAltitudeValues = this.settingsService.select((x) => x.app.showOtherAltitudeValues);

  protected readonly forecastDaysOptions = FORECAST_DAYS;
  protected readonly altitudeOptions = ASSESSMENT_ALTITUDES;

  protected updateLanguage(event: Event): void {
    this.settingsService.updateAppSettings({ language: (event.target as HTMLSelectElement).value as Language });
  }

  protected updateAnimations(event: Event): void {
    this.settingsService.updateAppSettings({ animations: (event.target as HTMLInputElement).checked });
  }

  protected updateShowSeconds(event: Event): void {
    this.settingsService.updateAppSettings({ showSeconds: (event.target as HTMLInputElement).checked });
  }

  protected updateForecastDays(event: Event): void {
    this.settingsService.updateAppSettings({
      forecastDays: Number((event.target as HTMLSelectElement).value) as ForecastDays,
    });
  }

  protected updateAssessmentAltitude(event: Event): void {
    this.settingsService.updateAppSettings({
      assessmentAltitude: Number((event.target as HTMLSelectElement).value) as AssessmentAltitude,
    });
  }

  protected updateShowOtherAltitudeValues(event: Event): void {
    this.settingsService.updateAppSettings({
      showOtherAltitudeValues: (event.target as HTMLInputElement).checked,
    });
  }
}
