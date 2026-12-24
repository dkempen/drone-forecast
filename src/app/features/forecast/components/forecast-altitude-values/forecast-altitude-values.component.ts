import { Component, computed, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextMorphComponent } from '../../../../shared/components/text-morph/text-morph.component';
import { ASSESSMENT_ALTITUDES, AssessmentAltitude } from '../../../settings/models/app-settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { AltitudeValues, Conclusion, Forecast, ForecastCard } from '../../models/forecast';
import { LimitService } from '../../services/limit/limit.service';

@Component({
  selector: 'app-forecast-altitude-values',
  imports: [TranslocoPipe, TextMorphComponent],
  templateUrl: './forecast-altitude-values.component.html',
  styleUrl: './forecast-altitude-values.component.scss',
})
export class ForecastAltitudeValuesComponent {
  public readonly card = input.required<ForecastCard>();
  public readonly forecast = input.required<Forecast<AltitudeValues> | null>();
  public readonly directionAngles = input<Readonly<Record<AssessmentAltitude, number>> | null>(null);
  public readonly changedDirections = input<ReadonlySet<AssessmentAltitude>>(new Set());
  public readonly animate = input(false);

  private readonly settings = inject(SettingsService);
  private readonly assessmentAltitude = this.settings.select((x) => x.app.assessmentAltitude);
  private readonly showOtherAltitudeValues = this.settings.select((x) => x.app.showOtherAltitudeValues);
  private readonly limitService = inject(LimitService);

  protected readonly conclusionType = Conclusion;
  protected readonly altitudes = computed(() =>
    ASSESSMENT_ALTITUDES.filter((altitude) => altitude !== this.assessmentAltitude()),
  );
  protected readonly visible = computed(() => this.forecast() !== null && this.showOtherAltitudeValues());

  protected readonly joinAltitudeValues = computed(() => {
    const forecast = this.forecast();

    if (!forecast) {
      return false;
    }

    const [firstAltitude, secondAltitude] = this.altitudes();

    if (firstAltitude === undefined || secondAltitude === undefined) {
      return false;
    }

    const firstValue = this.getAltitudeValue(firstAltitude);
    const secondValue = this.getAltitudeValue(secondAltitude);
    const firstStatus = this.getAltitudeConclusion(firstAltitude);
    const secondStatus = this.getAltitudeConclusion(secondAltitude);

    return (
      firstValue !== null &&
      secondValue !== null &&
      firstStatus !== forecast.conclusion &&
      secondStatus !== forecast.conclusion
    );
  });

  protected getAltitudeLabel(altitude: AssessmentAltitude): string {
    return `${this.card().property === 'temperature' && altitude === 10 ? 2 : altitude}m`;
  }

  protected getAltitudeValue(altitude: AssessmentAltitude): number | null {
    const forecast = this.forecast();

    if (!forecast) {
      return null;
    }

    if ('at2m' in forecast.value) {
      return altitude === 10 ? forecast.value.at2m : altitude === 80 ? forecast.value.at80m : forecast.value.at120m;
    }

    return forecast.value[`at${altitude}m`];
  }

  protected getAltitudeConclusion(altitude: AssessmentAltitude): Conclusion {
    const forecast = this.forecast();

    return forecast
      ? this.limitService.conclusionFor(this.card().property, forecast.value, altitude)
      : Conclusion.Unknown;
  }

  protected round(value: number): number {
    return Math.round(value);
  }
}
