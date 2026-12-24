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

const LOCATION_MAXIMUM_AGE_MS = 5 * 60 * 1000;
const LOCATION_TIMEOUT_MS = 15_000;

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private readonly settings = inject(SettingsService);
  private readonly geolocation = inject(GEOLOCATION);
  private readonly permissions = inject(GEOLOCATION_PERMISSION);

  private readonly selectedLocation = this.settings.select((settings) => settings.location.selected);
  private readonly useDeviceLocationPreference = this.settings.select(
    (settings) => settings.location.useDevice ?? false,
  );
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
    this.settings.updateLocationSettings({
      selected: {
        ...location,
        ...this.roundCoordinates(location.latitude, location.longitude),
      },
      useDevice: false,
    });
  }

  public useDeviceLocation(): void {
    const hasDeviceLocation = !!this.deviceLocation();

    this.settings.updateLocationSettings({
      selected: null,
      useDevice: hasDeviceLocation,
    });

    if (!hasDeviceLocation) {
      this.requestDeviceLocation();
    }
  }

  public requestDeviceLocation(): void {
    this.requestLocation();
  }

  public openLocationPicker(): void {
    this.locationPickerOpen.set(true);
  }

  public closeLocationPicker(): void {
    this.locationPickerOpen.set(false);
  }

  // Only restore device location after a previous successful, user-initiated request.
  // Safari can report "prompt" after reload even when the site is already allowed.
  private async checkInitialPermission(): Promise<void> {
    const requestId = ++this.requestId;
    const restoreDeviceLocation = this.useDeviceLocationPreference();

    this.initialLocationCheck.set(true);

    if (!this.geolocation) {
      this.locationStatus.set('unsupported');
      this.initialLocationCheck.set(false);
      return;
    }

    if (!this.permissions) {
      if (restoreDeviceLocation) {
        this.requestLocation(true);
      } else {
        this.initialLocationCheck.set(false);
      }

      return;
    }

    try {
      const { state } = await this.permissions.query({ name: 'geolocation' });

      if (requestId !== this.requestId) {
        return;
      }

      if (state === 'granted' || (state === 'prompt' && restoreDeviceLocation)) {
        this.requestLocation(true);
        return;
      }

      if (state === 'denied') {
        this.settings.updateLocationSettings({ useDevice: false });
        this.locationStatus.set('denied');
      } else {
        this.locationStatus.set('idle');
      }
    } catch {
      if (requestId !== this.requestId) {
        return;
      }

      if (restoreDeviceLocation) {
        this.requestLocation(true);
        return;
      }

      this.locationStatus.set('idle');
    }

    this.initialLocationCheck.set(false);
  }

  private requestLocation(initialCheck = false): void {
    const requestId = ++this.requestId;

    this.initialLocationCheck.set(initialCheck);
    this.clearLocationWatch();

    if (!initialCheck) {
      this.deviceLocation.set(null);
    }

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
          this.settings.updateLocationSettings({ useDevice: true });
          this.finishRequest(requestId, 'available');
          this.watchLocation(requestId);
        },
        (error) => this.finishRequest(requestId, this.getErrorStatus(error)),
        {
          enableHighAccuracy: false,
          maximumAge: LOCATION_MAXIMUM_AGE_MS,
          timeout: LOCATION_TIMEOUT_MS,
        },
      );
    } catch {
      this.finishRequest(requestId, 'error');
    }
  }

  private finishRequest(requestId: number, status: DeviceLocationStatus): void {
    if (requestId !== this.requestId) {
      return;
    }

    if (status === 'denied') {
      this.settings.updateLocationSettings({ useDevice: false });
    }

    this.locationStatus.set(status);
    this.initialLocationCheck.set(false);
  }

  private watchLocation(requestId: number): void {
    try {
      this.watchId = this.geolocation!.watchPosition(
        (position) => {
          if (requestId !== this.requestId) {
            return;
          }

          this.updateDeviceLocation(position);
          this.locationStatus.set('available');
        },
        (error) => {
          if (requestId === this.requestId) {
            this.locationStatus.set(this.getErrorStatus(error));
          }
        },
        {
          enableHighAccuracy: false,
          maximumAge: LOCATION_MAXIMUM_AGE_MS,
          timeout: LOCATION_TIMEOUT_MS,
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
