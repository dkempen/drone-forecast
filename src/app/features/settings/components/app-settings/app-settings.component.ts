import { Component, effect, inject, linkedSignal, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Language } from '../../../../core/providers/i18n/i18n.provider';
import { ASSESSMENT_ALTITUDES, AssessmentAltitude, FORECAST_DAYS, ForecastDays } from '../../models/app-settings';
import { SettingsService } from '../../services/settings/settings.service';

@Component({
  selector: 'app-app-settings',
  imports: [TranslocoPipe, FormField],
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

  protected readonly form = form(
    linkedSignal<AppSettingsForm>(() => ({
      language: this.currentLanguage(),
      animations: this.animations(),
      showSeconds: this.showSeconds(),
      forecastDays: this.forecastDays().toString(),
      assessmentAltitude: this.assessmentAltitude().toString(),
      showOtherAltitudeValues: this.showOtherAltitudeValues(),
    })),
  );

  constructor() {
    effect(() =>
      this.settingsService.updateAppSettings({
        language: this.form.language().value() as Language,
      }),
    );

    effect(() =>
      this.settingsService.updateAppSettings({
        animations: this.form.animations().value(),
      }),
    );

    effect(() =>
      this.settingsService.updateAppSettings({
        showSeconds: this.form.showSeconds().value(),
      }),
    );

    effect(() =>
      this.settingsService.updateAppSettings({
        forecastDays: Number(this.form.forecastDays().value()) as ForecastDays,
      }),
    );

    effect(() =>
      this.settingsService.updateAppSettings({
        assessmentAltitude: Number(this.form.assessmentAltitude().value()) as AssessmentAltitude,
      }),
    );

    effect(() =>
      this.settingsService.updateAppSettings({
        showOtherAltitudeValues: this.form.showOtherAltitudeValues().value(),
      }),
    );
  }
}

interface AppSettingsForm {
  language: string;
  animations: boolean;
  showSeconds: boolean;
  forecastDays: string;
  assessmentAltitude: string;
  showOtherAltitudeValues: boolean;
}
