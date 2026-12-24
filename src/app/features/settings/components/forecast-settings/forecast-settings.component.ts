import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { ForecastType } from '../../../forecast/models/forecast';
import { CardService } from '../../../forecast/services/card/card.service';
import { LimitService } from '../../../forecast/services/limit/limit.service';
import { DronePresetSelection, droneSettings } from '../../models/drone-settings';
import { ForecastSetting, ForecastSettingType } from '../../models/forecast-settings';
import { SettingsService } from '../../services/settings/settings.service';
import { ForecastSettingConditionsComponent } from '../forecast-setting-conditions/forecast-setting-conditions.component';
import { ForecastSettingNoneComponent } from '../forecast-setting-none/forecast-setting-none.component';
import { ForecastSettingSunComponent } from '../forecast-setting-sun/forecast-setting-sun.component';
import { ForecastSettingThresholdsComponent } from '../forecast-setting-thresholds/forecast-setting-thresholds.component';

@Component({
  selector: 'app-forecast-settings',
  imports: [
    TranslocoPipe,
    ForecastSettingNoneComponent,
    ForecastSettingThresholdsComponent,
    ForecastSettingSunComponent,
    ForecastSettingConditionsComponent,
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
  ],
  templateUrl: './forecast-settings.component.html',
  styleUrl: './forecast-settings.component.scss',
})
export class ForecastSettingsComponent implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly limitService = inject(LimitService);
  private readonly transloco = inject(TranslocoService);
  private readonly settingsService = inject(SettingsService);

  protected readonly cards = inject(CardService).cards;
  protected readonly cardSettings = this.limitService.cardSettings;
  protected readonly cardSettingType = ForecastSettingType;
  protected readonly droneSettings = droneSettings;
  protected readonly selectedDrone = computed(() => this.settingsService.settings().drone);
  protected readonly reorderAnnouncement = signal('');

  protected getSetting(forecast: unknown): ForecastSetting | undefined {
    return this.cardSettings().find((setting) => setting.forecast === forecast);
  }

  protected updateSetting(forecast: ForecastSetting['forecast'], changes: Partial<ForecastSetting>): void {
    this.settingsService.updateForecasts((settings) =>
      settings.map((setting) =>
        setting.forecast === forecast ? ({ ...setting, ...changes } as ForecastSetting) : setting,
      ),
    );

    const editedThresholds = 'thresholds' in changes;

    if (
      editedThresholds &&
      (forecast === ForecastType.Temperature ||
        forecast === ForecastType.WindSpeed ||
        forecast === ForecastType.WindGusts)
    ) {
      this.settingsService.updateDrone('custom');
    }
  }

  protected selectDrone(value: string): void {
    if (value === 'custom') {
      this.settingsService.updateDrone('custom');
      return;
    }

    const preset = this.droneSettings.find((drone) => drone.name === value);

    if (!preset) {
      return;
    }

    this.settingsService.updateForecasts((settings) =>
      settings.map((setting) => {
        if (setting.forecast === ForecastType.Temperature && setting.setting === ForecastSettingType.Thresholds) {
          return {
            ...setting,
            thresholds: {
              ...setting.thresholds,
              lower: {
                fair: preset.minTemperature + 5,
                poor: preset.minTemperature,
              },
              upper: {
                fair: preset.maxTemperature - 5,
                poor: preset.maxTemperature,
              },
            },
          };
        }

        if (
          (setting.forecast === ForecastType.WindSpeed || setting.forecast === ForecastType.WindGusts) &&
          setting.setting === ForecastSettingType.Thresholds
        ) {
          return {
            ...setting,
            thresholds: {
              ...setting.thresholds,
              upper: {
                fair: Math.round(preset.maxWindSpeed * 0.8),
                poor: preset.maxWindSpeed,
              },
            },
          };
        }

        return setting;
      }),
    );

    this.settingsService.updateDrone(preset.name as DronePresetSelection);
  }

  protected updateShow(forecast: ForecastSetting['forecast'], show: boolean): void {
    this.updateSetting(forecast, { show });
  }

  protected moveSetting(forecast: ForecastSetting['forecast'], forecastName: string, event: KeyboardEvent): void {
    const direction = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : null;

    if (direction === null) {
      return;
    }

    event.preventDefault();

    const settings = this.cardSettings();
    const currentIndex = settings.findIndex((setting) => setting.forecast === forecast);
    const targetIndex = currentIndex + direction;

    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= settings.length) {
      return;
    }

    const reorderedSettings = [...settings];
    moveItemInArray(reorderedSettings, currentIndex, targetIndex);

    this.settingsService.updateForecasts(() => reorderedSettings);

    this.reorderAnnouncement.set(
      this.transloco.translate('settings.forecasts.moved', {
        forecast: forecastName,
        position: targetIndex + 1,
        total: settings.length,
      }),
    );
  }

  protected onDragStarted(): void {
    this.document.body.classList.add('forecast-settings-dragging');
  }

  protected onDragEnded(): void {
    this.document.body.classList.remove('forecast-settings-dragging');
  }

  protected drop(event: CdkDragDrop<ForecastSetting[]>): void {
    if (event.previousIndex === event.currentIndex) {
      return;
    }

    this.settingsService.updateForecasts((settings) => {
      const reorderedSettings = [...settings];
      moveItemInArray(reorderedSettings, event.previousIndex, event.currentIndex);

      return reorderedSettings;
    });
  }

  public ngOnDestroy(): void {
    this.onDragEnded();
  }
}
