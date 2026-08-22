import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Conclusion } from '../../../forecast/models/forecast';
import { ForecastSettingSun } from '../../models/forecast-settings';
import { ForecastSettingBasedComponent } from '../forecast-setting-none/forecast-setting-none.component';

@Component({
  selector: 'app-forecast-setting-sun',
  imports: [TranslocoPipe],
  templateUrl: './forecast-setting-sun.component.html',
  styleUrl: './forecast-setting-sun.component.scss',
})
export class ForecastSettingSunComponent extends ForecastSettingBasedComponent<ForecastSettingSun> {
  protected readonly conclusion = Conclusion;
}
