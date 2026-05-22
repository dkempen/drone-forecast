import { Injectable, signal } from '@angular/core';
import { UserLocation } from '../../models/location';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  public readonly currentLocation = signal<UserLocation | null>(null);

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
        const next: UserLocation = {
          latitude: Number(position.coords.latitude.toFixed(2)),
          longitude: Number(position.coords.longitude.toFixed(2)),
        };

        const previous = this.currentLocation();

        // Only update on significant location change
        if (!previous) this.currentLocation.set(next);
      },
      (error) => console.error('Current location error', error),
      { maximumAge: 5 * 60 * 1000 },
    );
  }
}
