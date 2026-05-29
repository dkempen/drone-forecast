import { Options } from '@angular-slider/ngx-slider';
import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Limit } from '../../../forecast/models/limits';

@Component({
  selector: 'app-limit-settings',
  imports: [TranslocoPipe],
  templateUrl: './limit-settings.component.html',
  styleUrl: './limit-settings.component.scss',
})
export class LimitSettingsComponent {
  public readonly limit = input.required<Limit>();
  protected readonly sliderOptions: Options = {
    ceil: 23,
    animate: false,
    hideLimitLabels: true,
  };

  protected toggleHide() {
    this.limit().hidden = !this.limit().hidden;
  }
}
