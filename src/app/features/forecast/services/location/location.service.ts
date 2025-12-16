import { Injectable, signal } from '@angular/core';
import { UserLocation } from '../../models/location';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  public readonly currentLocation = signal<UserLocation | null>(null);

  private readonly MIN_DELTA_DEGREES = 0.01; // ≈ 1 km
  private readonly MAX_LOCATION_AGE_MS = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.startWatchingLocation();
  }

  private startWatchingLocation(): void {
    if (!navigator.geolocation) {
      console.log('No current location available');
      return;
    }

    navigator.geolocation.watchPosition(
      (position: GeolocationPosition) => {
        const next: UserLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        const previous = this.currentLocation();

        if (
          !previous ||
          Math.abs(previous.latitude - next.latitude) > this.MIN_DELTA_DEGREES ||
          Math.abs(previous.longitude - next.longitude) > this.MIN_DELTA_DEGREES
        ) {
          // Only set on significant location change
          this.currentLocation.set(next);
          console.log('Current location', next);
        }
      },
      (error) => {
        console.log('Current location error', error);
      },
      {
        enableHighAccuracy: false,
        maximumAge: this.MAX_LOCATION_AGE_MS,
      }
    );
  }
}
