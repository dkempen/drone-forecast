import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Conclusion } from '../../../forecast/models/forecast';
import { ForecastSettingSun } from '../../models/forecast-settings';
import { ForecastSettingBaseComponent } from '../forecast-setting-base/forecast-setting-base.component';

@Component({
  selector: 'app-forecast-setting-sun',
  imports: [TranslocoPipe],
  templateUrl: './forecast-setting-sun.component.html',
  styleUrl: './forecast-setting-sun.component.scss',
})
export class ForecastSettingSunComponent extends ForecastSettingBaseComponent<ForecastSettingSun> {
  protected readonly conclusion = Conclusion;
}
