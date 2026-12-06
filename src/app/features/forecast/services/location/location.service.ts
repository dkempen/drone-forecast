import { computed, inject, Injectable, signal } from '@angular/core';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { ForecastLocation, UserLocation } from '../../models/location';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private readonly settings = inject(SettingsService);
  private readonly selectedLocation = this.settings.get((settings) => settings.location.selected);
  private readonly deviceLocation = signal<UserLocation | null>(null);

  public readonly deviceCoordinates = this.deviceLocation.asReadonly();
  public readonly currentLocation = computed<UserLocation | null>(() => {
    const selected = this.selectedLocation();
    return selected ? { latitude: selected.latitude, longitude: selected.longitude } : this.deviceLocation();
  });

  public selectLocation(location: ForecastLocation): void {
    this.selectedLocation.set(location);
  }

  public useDeviceLocation(): void {
    this.selectedLocation.set(null);
  }

  constructor() {
    this.startWatchingLocation();
  }

  private startWatchingLocation(): void {
    if (!navigator.geolocation) {
      console.info('No current location available');
      return;
    }

    navigator.geolocation.watchPosition(
      (position: GeolocationPosition) => {
        // Round to 0.01° ≈ 1 km
        const current: UserLocation = {
          latitude: Number(position.coords.latitude.toFixed(2)),
          longitude: Number(position.coords.longitude.toFixed(2)),
        };
        const previous = this.deviceLocation();

        // Only update on significant location change
        if (!previous || previous.latitude !== current.latitude || previous.longitude !== current.longitude) {
          this.deviceLocation.set(current);
        }
      },
      (error) => console.error('Current location error', error),
      { maximumAge: 5 * 60 * 1000 }, // 5 minutes
    );
  }
}
