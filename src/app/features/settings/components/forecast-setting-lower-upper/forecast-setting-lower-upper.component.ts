import { Component } from '@angular/core';
import { ForecastSettingLowerUpper } from '../../models/forecast-settings';
import { ForecastSettingBasedComponent } from '../forecast-setting-none/forecast-setting-none.component';

@Component({
  selector: 'app-forecast-setting-lower-upper',
  imports: [],
  templateUrl: './forecast-setting-lower-upper.component.html',
  styleUrl: './forecast-setting-lower-upper.component.scss',
})
export class ForecastSettingLowerUpperComponent extends ForecastSettingBasedComponent<ForecastSettingLowerUpper> {}
