import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { APP_VERSION } from '../../../../core/version';

@Component({
  selector: 'app-about-settings',
  imports: [TranslocoPipe],
  templateUrl: './about-settings.component.html',
  styleUrl: './about-settings.component.scss',
})
export class AboutSettingsComponent {
  protected readonly appVersion = APP_VERSION;
  protected readonly authorUrl = 'https://github.com/dkempen';
  protected readonly releasesUrl = 'https://github.com/dkempen/drone-forecast/releases';
  protected readonly openMeteoUrl = 'https://open-meteo.com/';
  protected readonly geocodingApiUrl = 'https://open-meteo.com/en/docs/geocoding-api';
  protected readonly geoNamesUrl = 'https://www.geonames.org/';
  protected readonly openMeteoLicenseUrl = 'https://creativecommons.org/licenses/by/4.0/';
  protected readonly openMeteoTermsUrl = 'https://open-meteo.com/en/terms';
}
