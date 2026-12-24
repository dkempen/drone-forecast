import { Component } from '@angular/core';
import { ForecastSetting } from '../../models/forecast-settings';
import { ForecastSettingBaseComponent } from '../forecast-setting-base/forecast-setting-base.component';

@Component({
  selector: 'app-forecast-setting-none',
  imports: [],
  templateUrl: './forecast-setting-none.component.html',
  styleUrl: './forecast-setting-none.component.scss',
})
export class ForecastSettingNoneComponent extends ForecastSettingBaseComponent<ForecastSetting> {}
