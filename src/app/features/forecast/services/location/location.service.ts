import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { ForecastLocation, UserLocation } from '../../models/location';

export type DeviceLocationStatus =
  'idle' | 'loading' | 'available' | 'denied' | 'timeout' | 'unavailable' | 'unsupported' | 'error';

export const GEOLOCATION = new InjectionToken<Geolocation | null>('GEOLOCATION', {
  providedIn: 'root',
  factory: () => (typeof navigator === 'undefined' ? null : (navigator.geolocation ?? null)),
});

export const GEOLOCATION_PERMISSION = new InjectionToken<Pick<Permissions, 'query'> | null>('GEOLOCATION_PERMISSION', {
  providedIn: 'root',
  factory: () => (typeof navigator === 'undefined' ? null : (navigator.permissions ?? null)),
});

const LOCATION_TIMEOUT_MS = 15_000;

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private readonly settings = inject(SettingsService);
  private readonly geolocation = inject(GEOLOCATION);
  private readonly permissions = inject(GEOLOCATION_PERMISSION);

  private readonly selectedLocation = this.settings.select((settings) => settings.location.selected);
  private readonly deviceLocation = signal<UserLocation | null>(null);
  private readonly locationStatus = signal<DeviceLocationStatus>('idle');
  private readonly initialLocationCheck = signal(false);

  private requestId = 0;
  private watchId: number | null = null;

  public readonly deviceCoordinates = this.deviceLocation.asReadonly();
  public readonly deviceLocationStatus = this.locationStatus.asReadonly();
  public readonly isCheckingInitialLocation = this.initialLocationCheck.asReadonly();
  public readonly locationPickerOpen = signal(false);

  public readonly currentLocation = computed<UserLocation | null>(() => {
    const selected = this.selectedLocation();
    return selected ? this.roundCoordinates(selected.latitude, selected.longitude) : this.deviceLocation();
  });

  public readonly hasLocation = computed(() => this.currentLocation() !== null);

  constructor() {
    if (!this.selectedLocation()) {
      void this.checkInitialPermission();
    }
  }

  public selectLocation(location: ForecastLocation): void {
    this.requestId++;
    this.initialLocationCheck.set(false);
    this.clearLocationWatch();

    this.settings.updateLocationSettings({
      selected: {
        ...location,
        ...this.roundCoordinates(location.latitude, location.longitude),
      },
    });
  }

  public useDeviceLocation(): void {
    this.settings.updateLocationSettings({ selected: null });
    this.requestDeviceLocation();
  }

  public requestDeviceLocation(): void {
    this.requestLocation(false);
  }

  public openLocationPicker(): void {
    this.locationPickerOpen.set(true);
  }

  public closeLocationPicker(): void {
    this.locationPickerOpen.set(false);
  }

  // Only reuse an existing grant on startup. Never trigger a permission prompt automatically.
  private async checkInitialPermission(): Promise<void> {
    const requestId = ++this.requestId;

    this.initialLocationCheck.set(true);

    if (!this.geolocation) {
      this.locationStatus.set('unsupported');
      this.initialLocationCheck.set(false);
      return;
    }

    if (!this.permissions) {
      this.initialLocationCheck.set(false);
      return;
    }

    try {
      const { state } = await this.permissions.query({ name: 'geolocation' });

      if (requestId !== this.requestId) {
        return;
      }

      if (state === 'granted') {
        this.requestLocation(true);
        return;
      }

      this.locationStatus.set(state === 'denied' ? 'denied' : 'idle');
    } catch {
      if (requestId !== this.requestId) {
        return;
      }

      this.locationStatus.set('idle');
    }

    this.initialLocationCheck.set(false);
  }

  private requestLocation(initialCheck: boolean): void {
    const requestId = ++this.requestId;

    this.initialLocationCheck.set(initialCheck);
    this.clearLocationWatch();
    this.locationStatus.set('loading');

    if (!this.geolocation) {
      this.finishRequest(requestId, 'unsupported');
      return;
    }

    try {
      this.geolocation.getCurrentPosition(
        (position) => {
          if (requestId !== this.requestId) {
            return;
          }

          this.updateDeviceLocation(position);
          this.finishRequest(requestId, 'available');
          this.watchLocation(requestId);
        },
        (error) => this.finishRequest(requestId, this.getErrorStatus(error)),
        {
          enableHighAccuracy: false,
          maximumAge: initialCheck ? Infinity : 0,
          timeout: LOCATION_TIMEOUT_MS,
        },
      );
    } catch {
      this.finishRequest(requestId, 'error');
    }
  }

  // Ignore callbacks from requests superseded by a retry or manual selection.
  private finishRequest(requestId: number, status: DeviceLocationStatus): void {
    if (requestId !== this.requestId) {
      return;
    }

    this.locationStatus.set(this.deviceLocation() ? 'available' : status);
    this.initialLocationCheck.set(false);
  }

  private watchLocation(requestId: number): void {
    if (!this.geolocation) {
      return;
    }

    try {
      this.watchId = this.geolocation.watchPosition(
        (position) => {
          if (requestId !== this.requestId) {
            return;
          }

          this.updateDeviceLocation(position);
          this.locationStatus.set('available');
        },
        (error) => {
          if (requestId !== this.requestId) {
            return;
          }

          this.locationStatus.set(this.getErrorStatus(error));
        },
        {
          enableHighAccuracy: false,
          maximumAge: 0,
          timeout: 30_000,
        },
      );
    } catch {
      this.watchId = null;
    }
  }

  private clearLocationWatch(): void {
    if (this.watchId === null) {
      return;
    }

    this.geolocation?.clearWatch(this.watchId);
    this.watchId = null;
  }

  private updateDeviceLocation(position: GeolocationPosition): void {
    const current = this.roundCoordinates(position.coords.latitude, position.coords.longitude);

    this.deviceLocation.update((previous) =>
      previous?.latitude === current.latitude && previous?.longitude === current.longitude ? previous : current,
    );
  }

  private getErrorStatus(error: GeolocationPositionError): DeviceLocationStatus {
    switch (error.code) {
      case 1:
        return 'denied';
      case 2:
        return 'unavailable';
      case 3:
        return 'timeout';
      default:
        return 'error';
    }
  }

  private roundCoordinates(latitude: number, longitude: number): UserLocation {
    return {
      latitude: Number(latitude.toFixed(2)),
      longitude: Number(longitude.toFixed(2)),
    };
  }
}
