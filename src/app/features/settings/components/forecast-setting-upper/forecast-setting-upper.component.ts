import { Component } from '@angular/core';
import { ForecastSettingUpper } from '../../models/forecast-settings';
import { ForecastSettingBasedComponent } from '../forecast-setting-none/forecast-setting-none.component';

@Component({
  selector: 'app-forecast-setting-upper',
  imports: [],
  templateUrl: './forecast-setting-upper.component.html',
  styleUrl: './forecast-setting-upper.component.scss',
})
export class ForecastSettingUpperComponent extends ForecastSettingBasedComponent<ForecastSettingUpper> {}
