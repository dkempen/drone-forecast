import { Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { CardService } from '../../../forecast/services/card/card.service';
import { LimitService } from '../../../forecast/services/limit/limit.service';
import { ForecastSetting, ForecastSettingType } from '../../models/forecast-settings';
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

  protected getSetting(forecast: unknown): ForecastSetting | undefined {
    return this.cardSettings().find((setting) => setting.forecast === forecast);
  }

  protected updateSetting(forecast: ForecastSetting['forecast'], changes: Partial<ForecastSetting>): void {
    this.cardSettings.update((settings) =>
      settings.map((setting) => (setting.forecast === forecast ? { ...setting, ...changes } : setting)),
    );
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
