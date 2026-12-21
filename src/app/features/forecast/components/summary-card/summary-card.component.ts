import { Component, computed, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { IconTransitionComponent } from '../../../../shared/components/icon-transition/icon-transition.component';
import { TextMorphComponent } from '../../../../shared/components/text-morph/text-morph.component';
import { Conclusion } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { LocationService } from '../../services/location/location.service';
import { LocationOnboardingComponent } from '../location-onboarding/location-onboarding.component';

@Component({
  selector: 'app-summary-card',
  imports: [TranslocoPipe, TextMorphComponent, IconTransitionComponent, LocationOnboardingComponent],
  templateUrl: './summary-card.component.html',
  styleUrl: './summary-card.component.scss',
})
export class SummaryCardComponent {
  private readonly locationService = inject(LocationService);

  protected readonly conclusion = inject(ForecastService).conclusion;
  protected readonly hasLocation = this.locationService.hasLocation;
  protected readonly isCheckingInitialLocation = this.locationService.isCheckingInitialLocation;
  protected readonly type = Conclusion;

  protected readonly icon = computed(() => {
    switch (this.conclusion()) {
      case Conclusion.Good:
        return 'bi-hand-thumbs-up';
      case Conclusion.Fair:
        return 'bi-exclamation-triangle';
      case Conclusion.Poor:
        return 'bi-x-octagon';
      default:
        return null;
    }
  });
}
