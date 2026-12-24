import { Component } from '@angular/core';
import { ForecastSettingUpper } from '../../models/forecast-settings';
import { ForecastSettingBaseComponent } from '../forecast-setting-base/forecast-setting-base.component';

@Component({
  selector: 'app-forecast-setting-upper',
  imports: [],
  templateUrl: './forecast-setting-upper.component.html',
  styleUrl: './forecast-setting-upper.component.scss',
})
export class ForecastSettingUpperComponent extends ForecastSettingBaseComponent<ForecastSettingUpper> {}
