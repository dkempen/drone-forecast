import { Component } from '@angular/core';
import { ForecastSettingLower } from '../../models/forecast-settings';
import { ForecastSettingBasedComponent } from '../forecast-setting-none/forecast-setting-none.component';

@Component({
  selector: 'app-forecast-setting-lower',
  imports: [],
  templateUrl: './forecast-setting-lower.component.html',
  styleUrl: './forecast-setting-lower.component.scss',
})
export class LowerForecastSettingComponent extends ForecastSettingBasedComponent<ForecastSettingLower> {}
