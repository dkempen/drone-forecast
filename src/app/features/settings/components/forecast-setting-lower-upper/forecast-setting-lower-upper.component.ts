import { Component } from '@angular/core';
import { ForecastSettingLowerUpper } from '../../models/forecast-settings';
import { ForecastSettingBaseComponent } from '../forecast-setting-base/forecast-setting-base.component';

@Component({
  selector: 'app-forecast-setting-lower-upper',
  imports: [],
  templateUrl: './forecast-setting-lower-upper.component.html',
  styleUrl: './forecast-setting-lower-upper.component.scss',
})
export class ForecastSettingLowerUpperComponent extends ForecastSettingBaseComponent<ForecastSettingLowerUpper> {}
