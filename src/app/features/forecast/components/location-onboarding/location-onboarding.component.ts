import { Component, computed, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { DeviceLocationStatus, LocationService } from '../../services/location/location.service';

const MESSAGE_KEYS: Record<DeviceLocationStatus, string> = {
  idle: 'location.onboardingDescription',
  loading: 'location.requestingDescription',
  available: 'location.onboardingDescription',
  denied: 'location.deviceDenied',
  timeout: 'location.deviceTimeout',
  unavailable: 'location.deviceUnavailable',
  unsupported: 'location.deviceUnsupported',
  error: 'location.deviceError',
};

const ACTION_KEYS: Record<DeviceLocationStatus, string> = {
  idle: 'location.useDevice',
  loading: 'location.requestingAction',
  available: 'location.useDevice',
  denied: 'location.retry',
  timeout: 'location.retry',
  unavailable: 'location.retry',
  unsupported: 'location.retry',
  error: 'location.retry',
};

@Component({
  selector: 'app-location-onboarding',
  imports: [TranslocoPipe],
  templateUrl: './location-onboarding.component.html',
  styleUrl: './location-onboarding.component.scss',
})
export class LocationOnboardingComponent {
  private readonly locationService = inject(LocationService);

  protected readonly locationStatus = this.locationService.deviceLocationStatus;
  protected readonly message = computed(() => MESSAGE_KEYS[this.locationStatus()]);
  protected readonly action = computed(() => ACTION_KEYS[this.locationStatus()]);

  protected requestDeviceLocation(): void {
    this.locationService.requestDeviceLocation();
  }

  protected chooseManually(): void {
    this.locationService.openLocationPicker();
  }
}
