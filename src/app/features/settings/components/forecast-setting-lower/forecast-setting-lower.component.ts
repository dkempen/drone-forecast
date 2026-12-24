import { Component } from '@angular/core';
import { ForecastSettingLower } from '../../models/forecast-settings';
import { ForecastSettingBaseComponent } from '../forecast-setting-base/forecast-setting-base.component';

@Component({
  selector: 'app-forecast-setting-lower',
  imports: [],
  templateUrl: './forecast-setting-lower.component.html',
  styleUrl: './forecast-setting-lower.component.scss',
})
export class LowerForecastSettingComponent extends ForecastSettingBaseComponent<ForecastSettingLower> {}
