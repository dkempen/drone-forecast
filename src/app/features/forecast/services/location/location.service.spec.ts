import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SettingsService } from '../../../settings/services/settings/settings.service';
import { ForecastLocation } from '../../models/location';
import { GEOLOCATION, GEOLOCATION_PERMISSION, LocationService } from './location.service';

describe('LocationService', () => {
  let service: LocationService;
  let getCurrentPosition: ReturnType<typeof vi.fn>;
  let watchPosition: ReturnType<typeof vi.fn>;
  let clearWatch: ReturnType<typeof vi.fn>;
  let resolvePermission: (permission: PermissionStatus) => void;
  let rejectPermission: (reason?: unknown) => void;

  beforeEach(() => {
    localStorage.removeItem('settings');

    getCurrentPosition = vi.fn();
    watchPosition = vi.fn().mockReturnValue(1);
    clearWatch = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        {
          provide: GEOLOCATION,
          useValue: { getCurrentPosition, watchPosition, clearWatch },
        },
        {
          provide: GEOLOCATION_PERMISSION,
          useValue: {
            query: vi.fn(
              () =>
                new Promise<PermissionStatus>((resolve, reject) => {
                  resolvePermission = resolve;
                  rejectPermission = reject;
                }),
            ),
          },
        },
      ],
    });

    service = TestBed.inject(LocationService);
  });

  afterEach(() => {
    localStorage.removeItem('settings');
  });

  const setPermission = async (state: PermissionState): Promise<void> => {
    resolvePermission({ state } as PermissionStatus);

    if (state === 'granted') {
      await vi.waitFor(() => expect(getCurrentPosition).toHaveBeenCalledOnce());
    } else {
      await vi.waitFor(() => expect(service.isCheckingInitialLocation()).toBe(false));
    }
  };

  const succeedWithLocation = (latitude = 52.37, longitude = 4.9): void => {
    const success = getCurrentPosition.mock.calls[0][0] as PositionCallback;

    success({
      coords: { latitude, longitude },
    } as GeolocationPosition);
  };

  const selectManualLocation = (): void => {
    service.selectLocation({
      id: 1,
      name: 'Amsterdam',
      country: 'Netherlands',
      latitude: 52.37,
      longitude: 4.9,
    });
  };

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('checks permission on startup without requesting location', () => {
    expect(service.isCheckingInitialLocation()).toBe(true);
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it('requests location automatically when permission is granted', async () => {
    await setPermission('granted');

    expect(service.deviceLocationStatus()).toBe('loading');
    expect(service.isCheckingInitialLocation()).toBe(true);
  });

  it('uses a cached browser position up to five minutes old during startup', async () => {
    await setPermission('granted');

    expect(getCurrentPosition.mock.calls[0][2]).toMatchObject({
      enableHighAccuracy: false,
      maximumAge: 5 * 60 * 1000,
    });
  });

  it('uses the same maximum age for the background location watch', async () => {
    await setPermission('granted');
    succeedWithLocation();

    expect(watchPosition.mock.calls[0][2]).toMatchObject({
      enableHighAccuracy: false,
      maximumAge: 5 * 60 * 1000,
    });
  });

  it('does not request location when permission requires a prompt and device location was not enabled', async () => {
    await setPermission('prompt');

    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(service.deviceLocationStatus()).toBe('idle');
    expect(service.hasLocation()).toBe(false);
  });

  it('restores a previously enabled device location when Safari reports prompt after reload', async () => {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        location: { useDevice: true },
      }),
    );

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        {
          provide: GEOLOCATION,
          useValue: { getCurrentPosition, watchPosition, clearWatch },
        },
        {
          provide: GEOLOCATION_PERMISSION,
          useValue: {
            query: vi.fn().mockResolvedValue({ state: 'prompt' } as PermissionStatus),
          },
        },
      ],
    });

    service = TestBed.inject(LocationService);

    await vi.waitFor(() => expect(getCurrentPosition).toHaveBeenCalledOnce());

    expect(service.deviceLocationStatus()).toBe('loading');
    expect(service.isCheckingInitialLocation()).toBe(true);
  });

  it('does not request location when permission is denied', async () => {
    await setPermission('denied');

    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(service.deviceLocationStatus()).toBe('denied');
  });

  it('uses the device location after a successful request', async () => {
    await setPermission('granted');
    succeedWithLocation();

    expect(service.currentLocation()).toEqual({ latitude: 52.37, longitude: 4.9 });
    expect(service.deviceLocationStatus()).toBe('available');
    expect(service.isCheckingInitialLocation()).toBe(false);
    expect(watchPosition).toHaveBeenCalledOnce();
    expect(TestBed.inject(SettingsService).settings().location.useDevice).toBe(true);

    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.location.useDevice).toBe(true);
    expect(persisted.location.device).toBeUndefined();
  });

  it('updates device coordinates through the location watch', async () => {
    await setPermission('granted');
    succeedWithLocation();

    const update = watchPosition.mock.calls[0][0] as PositionCallback;
    update({ coords: { latitude: 52.4, longitude: 4.95 } } as GeolocationPosition);

    expect(service.deviceCoordinates()).toEqual({ latitude: 52.4, longitude: 4.95 });
    expect(service.deviceLocationStatus()).toBe('available');
  });

  it('updates the location status when the watch reports an error', async () => {
    await setPermission('granted');
    succeedWithLocation();

    const error = watchPosition.mock.calls[0][1] as PositionErrorCallback;
    error({ code: 3 } as GeolocationPositionError);

    expect(service.deviceLocationStatus()).toBe('timeout');
  });

  it('continues watching and updating device coordinates after selecting a manual location', async () => {
    await setPermission('granted');
    succeedWithLocation();

    selectManualLocation();

    const update = watchPosition.mock.calls[0][0] as PositionCallback;
    update({ coords: { latitude: 52.4, longitude: 4.95 } } as GeolocationPosition);

    expect(clearWatch).not.toHaveBeenCalled();
    expect(service.deviceCoordinates()).toEqual({ latitude: 52.4, longitude: 4.95 });
    expect(service.currentLocation()).toEqual({ latitude: 52.37, longitude: 4.9 });
    expect(TestBed.inject(SettingsService).settings().location.useDevice).toBe(false);
  });

  it('updates the location status when the watch reports an error after selecting a manual location', async () => {
    await setPermission('granted');
    succeedWithLocation();

    selectManualLocation();

    const error = watchPosition.mock.calls[0][1] as PositionErrorCallback;
    error({ code: 1 } as GeolocationPositionError);

    expect(service.deviceLocationStatus()).toBe('denied');
  });

  it('does not persist device coordinates in settings', async () => {
    await setPermission('granted');
    succeedWithLocation();

    expect(TestBed.inject(SettingsService).settings().location).not.toHaveProperty('device');
    expect(service.deviceCoordinates()).toEqual({ latitude: 52.37, longitude: 4.9 });
  });

  it('uses a selected saved location instead of device coordinates', () => {
    const selected: ForecastLocation = {
      id: 1,
      name: 'Amsterdam',
      country: 'Netherlands',
      latitude: 52.37,
      longitude: 4.9,
    };

    service.selectLocation(selected);

    expect(service.currentLocation()).toEqual({ latitude: 52.37, longitude: 4.9 });
    expect(service.isCheckingInitialLocation()).toBe(true);
  });

  it('continues the pending permission check after selecting a manual location', async () => {
    selectManualLocation();

    resolvePermission({ state: 'granted' } as PermissionStatus);
    await vi.waitFor(() => expect(getCurrentPosition).toHaveBeenCalledOnce());

    expect(service.currentLocation()).toEqual({ latitude: 52.37, longitude: 4.9 });

    succeedWithLocation(52.4, 4.95);

    expect(service.deviceCoordinates()).toEqual({ latitude: 52.4, longitude: 4.95 });
    expect(service.currentLocation()).toEqual({ latitude: 52.37, longitude: 4.9 });
    expect(watchPosition).toHaveBeenCalledOnce();
  });

  it('reuses the latest device coordinates when switching back from a manual location', async () => {
    await setPermission('granted');
    succeedWithLocation();

    const update = watchPosition.mock.calls[0][0] as PositionCallback;
    update({ coords: { latitude: 52.4, longitude: 4.95 } } as GeolocationPosition);

    selectManualLocation();
    service.useDeviceLocation();

    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expect(clearWatch).not.toHaveBeenCalled();
    expect(service.deviceCoordinates()).toEqual({ latitude: 52.4, longitude: 4.95 });
    expect(service.currentLocation()).toEqual({ latitude: 52.4, longitude: 4.95 });
    expect(service.deviceLocationStatus()).toBe('available');
    expect(TestBed.inject(SettingsService).settings().location.useDevice).toBe(true);
  });

  it('requests device coordinates when switching back and no device location is available', () => {
    selectManualLocation();
    service.useDeviceLocation();

    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expect(service.deviceCoordinates()).toBeNull();
    expect(service.currentLocation()).toBeNull();
    expect(service.deviceLocationStatus()).toBe('loading');
  });

  it('opens and closes the location picker', () => {
    service.openLocationPicker();
    expect(service.locationPickerOpen()).toBe(true);

    service.closeLocationPicker();
    expect(service.locationPickerOpen()).toBe(false);
  });

  it('allows an explicit request when permission is not already granted', () => {
    service.requestDeviceLocation();

    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expect(getCurrentPosition.mock.calls[0][2]).toMatchObject({
      maximumAge: 5 * 60 * 1000,
    });
    expect(service.deviceLocationStatus()).toBe('loading');
  });

  it('maps location errors to the correct status', async () => {
    await setPermission('granted');

    const error = getCurrentPosition.mock.calls[0][1] as PositionErrorCallback;
    error({ code: 1 } as GeolocationPositionError);

    expect(service.deviceLocationStatus()).toBe('denied');
    expect(service.isCheckingInitialLocation()).toBe(false);
    expect(TestBed.inject(SettingsService).settings().location.useDevice).toBe(false);
  });

  it('reports an error when the permissions query rejects', async () => {
    rejectPermission(new Error('Permission query failed'));

    await vi.waitFor(() => expect(service.isCheckingInitialLocation()).toBe(false));

    expect(service.deviceLocationStatus()).toBe('idle');
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it('reports unsupported when geolocation is unavailable', () => {
    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        { provide: GEOLOCATION, useValue: null },
        { provide: GEOLOCATION_PERMISSION, useValue: null },
      ],
    });

    service = TestBed.inject(LocationService);

    expect(service.deviceLocationStatus()).toBe('unsupported');
    expect(service.isCheckingInitialLocation()).toBe(false);
  });

  it('does not perform an initial permission check when the permissions API is unavailable', () => {
    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      providers: [
        { provide: GEOLOCATION, useValue: { getCurrentPosition, watchPosition, clearWatch } },
        { provide: GEOLOCATION_PERMISSION, useValue: null },
      ],
    });

    service = TestBed.inject(LocationService);

    expect(service.deviceLocationStatus()).toBe('idle');
    expect(service.isCheckingInitialLocation()).toBe(false);
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it('handles a synchronous error when requesting a position', () => {
    getCurrentPosition.mockImplementation(() => {
      throw new Error('Geolocation failed');
    });

    service.requestDeviceLocation();

    expect(service.deviceLocationStatus()).toBe('error');
    expect(service.isCheckingInitialLocation()).toBe(false);
  });

  it('ignores callbacks from a superseded location request', () => {
    service.requestDeviceLocation();
    service.requestDeviceLocation();

    const previousSuccess = getCurrentPosition.mock.calls[0][0] as PositionCallback;
    const currentSuccess = getCurrentPosition.mock.calls[1][0] as PositionCallback;

    previousSuccess({
      coords: { latitude: 10, longitude: 20 },
    } as GeolocationPosition);

    expect(service.deviceCoordinates()).toBeNull();

    currentSuccess({
      coords: { latitude: 52.37, longitude: 4.9 },
    } as GeolocationPosition);

    expect(service.deviceCoordinates()).toEqual({ latitude: 52.37, longitude: 4.9 });
  });

  it('keeps the successful location when starting the location watch throws', () => {
    watchPosition.mockImplementation(() => {
      throw new Error('Watch failed');
    });

    service.requestDeviceLocation();

    const success = getCurrentPosition.mock.calls[0][0] as PositionCallback;

    success({
      coords: { latitude: 52.37, longitude: 4.9 },
    } as GeolocationPosition);

    expect(service.deviceCoordinates()).toEqual({ latitude: 52.37, longitude: 4.9 });
    expect(service.deviceLocationStatus()).toBe('available');
  });

  it('preserves the existing coordinates object when a location update is unchanged', async () => {
    await setPermission('granted');
    succeedWithLocation();

    const previous = service.deviceCoordinates();
    const update = watchPosition.mock.calls[0][0] as PositionCallback;

    update({
      coords: { latitude: 52.37, longitude: 4.9 },
    } as GeolocationPosition);

    expect(service.deviceCoordinates()).toBe(previous);
  });

  it('maps unknown geolocation error codes to error', () => {
    service.requestDeviceLocation();

    const error = getCurrentPosition.mock.calls[0][1] as PositionErrorCallback;
    error({ code: 99 } as GeolocationPositionError);

    expect(service.deviceLocationStatus()).toBe('error');
  });

  it('clears an active watch and ignores its callbacks when requesting a fresh device location', async () => {
    await setPermission('granted');
    succeedWithLocation();

    const previousUpdate = watchPosition.mock.calls[0][0] as PositionCallback;
    const previousError = watchPosition.mock.calls[0][1] as PositionErrorCallback;

    service.requestDeviceLocation();

    expect(clearWatch).toHaveBeenCalledWith(1);
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
    expect(service.deviceLocationStatus()).toBe('loading');
    expect(service.deviceCoordinates()).toBeNull();

    previousUpdate({
      coords: { latitude: 10, longitude: 20 },
    } as GeolocationPosition);

    previousError({ code: 1 } as GeolocationPositionError);

    // The old watch must not restore coordinates or change the new request's status.
    expect(service.deviceCoordinates()).toBeNull();
    expect(service.deviceLocationStatus()).toBe('loading');

    const currentError = getCurrentPosition.mock.calls[1][1] as PositionErrorCallback;
    currentError({ code: 2 } as GeolocationPositionError);

    expect(service.deviceLocationStatus()).toBe('unavailable');
  });
});
