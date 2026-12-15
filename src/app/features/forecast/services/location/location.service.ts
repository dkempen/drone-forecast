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
    return selected ? this.roundCoordinates(selected.latitude, selected.longitude) : this.deviceLocation();
  });

  public selectLocation(location: ForecastLocation): void {
    this.selectedLocation.set({
      ...location,
      ...this.roundCoordinates(location.latitude, location.longitude),
    });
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
        const current = this.roundCoordinates(position.coords.latitude, position.coords.longitude);
        const previous = this.deviceLocation();

        if (!previous || previous.latitude !== current.latitude || previous.longitude !== current.longitude) {
          this.deviceLocation.set(current);
        }
      },
      (error) => console.error('Current location error', error),
      { maximumAge: 5 * 60 * 1000 },
    );
  }

  private roundCoordinates(latitude: number, longitude: number): UserLocation {
    return {
      latitude: Number(latitude.toFixed(2)),
      longitude: Number(longitude.toFixed(2)),
    };
  }
}
