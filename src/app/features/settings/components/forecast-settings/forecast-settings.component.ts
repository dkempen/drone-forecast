import { Component, computed, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { ForecastType } from '../../../forecast/models/forecast';
import { CardService } from '../../../forecast/services/card/card.service';
import { LimitService } from '../../../forecast/services/limit/limit.service';
import { DronePresetSelection, droneSettings } from '../../models/drone-settings';
import { ForecastSetting, ForecastSettingType } from '../../models/forecast-settings';
import { SettingsService } from '../../services/settings/settings.service';
import { ForecastSettingConditionsComponent } from '../forecast-setting-conditions/forecast-setting-conditions.component';
import { ForecastSettingLowerUpperComponent } from '../forecast-setting-lower-upper/forecast-setting-lower-upper.component';
import { LowerForecastSettingComponent } from '../forecast-setting-lower/forecast-setting-lower.component';
import { ForecastSettingNoneComponent } from '../forecast-setting-none/forecast-setting-none.component';
import { ForecastSettingSunComponent } from '../forecast-setting-sun/forecast-setting-sun.component';
import { ForecastSettingUpperComponent } from '../forecast-setting-upper/forecast-setting-upper.component';

@Component({
  selector: 'app-forecast-settings',
  imports: [
    TranslocoPipe,
    ForecastSettingNoneComponent,
    LowerForecastSettingComponent,
    ForecastSettingUpperComponent,
    ForecastSettingLowerUpperComponent,
    ForecastSettingSunComponent,
    ForecastSettingConditionsComponent,
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
  ],
  templateUrl: './forecast-settings.component.html',
  styleUrl: './forecast-settings.component.scss',
})
export class ForecastSettingsComponent {
  protected readonly cards = inject(CardService).cards;
  private readonly limitService = inject(LimitService);

  protected readonly cardSettings = this.limitService.cardSettings;
  protected readonly cardSettingType = ForecastSettingType;
  protected readonly droneSettings = droneSettings;
  private readonly settingsService = inject(SettingsService);
  protected readonly selectedDrone = computed(() => this.settingsService.settings().drone);

  protected getSetting(forecast: unknown): ForecastSetting | undefined {
    return this.cardSettings().find((setting) => setting.forecast === forecast);
  }

  protected updateSetting(forecast: ForecastSetting['forecast'], changes: Partial<ForecastSetting>): void {
    this.cardSettings.update((settings) =>
      settings.map((setting) => (setting.forecast === forecast ? { ...setting, ...changes } : setting)),
    );

    const editedLimit = Object.keys(changes).some((key) =>
      ['fairLower', 'poorLower', 'fairUpper', 'poorUpper'].includes(key),
    );
    if (editedLimit && (forecast === ForecastType.Temperature || forecast === ForecastType.WindSpeed)) {
      this.settingsService.get((settings) => settings.drone).set('custom');
    }
  }

  protected selectDrone(value: string): void {
    const selection = this.settingsService.get((settings) => settings.drone);
    if (value === 'custom') {
      selection.set('custom');
      return;
    }

    const preset = this.droneSettings.find((drone) => drone.name === value);
    if (!preset) {
      return;
    }

    this.cardSettings.update((settings) =>
      settings.map((setting) => {
        if (setting.forecast === ForecastType.Temperature && setting.setting === ForecastSettingType.LowerUpper) {
          return {
            ...setting,
            fairLower: preset.minTemperature + 5,
            poorLower: preset.minTemperature,
            fairUpper: preset.maxTemperature - 5,
            poorUpper: preset.maxTemperature,
          };
        }
        if (setting.forecast === ForecastType.WindSpeed && setting.setting === ForecastSettingType.Upper) {
          return {
            ...setting,
            fairUpper: Math.round(preset.maxWindSpeed * 0.8),
            poorUpper: preset.maxWindSpeed,
          };
        }
        return setting;
      }),
    );
    this.settingsService.get((settings) => settings.drone).set(preset.name as DronePresetSelection);
  }

  protected updateShow(forecast: ForecastSetting['forecast'], show: boolean): void {
    this.updateSetting(forecast, { show });
  }

  protected drop(event: CdkDragDrop<ForecastSetting[]>): void {
    if (event.previousIndex === event.currentIndex) {
      return;
    }

    this.cardSettings.update((settings) => {
      const reorderedSettings = [...settings];
      moveItemInArray(reorderedSettings, event.previousIndex, event.currentIndex);
      return reorderedSettings;
    });
  }
}
