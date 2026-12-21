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
                new Promise<PermissionStatus>((resolve) => {
                  resolvePermission = resolve;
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

  it('does not request location when permission requires a prompt', async () => {
    await setPermission('prompt');

    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(service.deviceLocationStatus()).toBe('idle');
    expect(service.hasLocation()).toBe(false);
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

  it('ignores watch errors after switching to a manual location', async () => {
    await setPermission('granted');
    succeedWithLocation();

    service.selectLocation({
      id: 1,
      name: 'Amsterdam',
      country: 'Netherlands',
      latitude: 52.37,
      longitude: 4.9,
    });

    const error = watchPosition.mock.calls[0][1] as PositionErrorCallback;
    error({ code: 1 } as GeolocationPositionError);

    expect(service.deviceLocationStatus()).toBe('available');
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
    expect(service.isCheckingInitialLocation()).toBe(false);
  });

  it('ignores a pending permission result after manual selection', async () => {
    service.selectLocation({
      id: 1,
      name: 'Amsterdam',
      country: 'Netherlands',
      latitude: 52.37,
      longitude: 4.9,
    });

    resolvePermission({ state: 'granted' } as PermissionStatus);
    await Promise.resolve();

    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(service.currentLocation()).toEqual({ latitude: 52.37, longitude: 4.9 });
  });

  it('stops watching when selecting a manual location', async () => {
    await setPermission('granted');
    succeedWithLocation();

    service.selectLocation({
      id: 1,
      name: 'Amsterdam',
      country: 'Netherlands',
      latitude: 52.37,
      longitude: 4.9,
    });

    expect(clearWatch).toHaveBeenCalledWith(1);
    expect(service.currentLocation()).toEqual({ latitude: 52.37, longitude: 4.9 });
  });

  it('requests location again when switching back to device location', () => {
    service.selectLocation({
      id: 1,
      name: 'Amsterdam',
      country: 'Netherlands',
      latitude: 52.37,
      longitude: 4.9,
    });

    service.useDeviceLocation();

    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expect(service.currentLocation()).toBeNull();
  });

  it('allows an explicit request when permission is not already granted', () => {
    service.requestDeviceLocation();

    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expect(service.deviceLocationStatus()).toBe('loading');
  });

  it('maps location errors to the correct status', async () => {
    await setPermission('granted');

    const error = getCurrentPosition.mock.calls[0][1] as PositionErrorCallback;
    error({ code: 1 } as GeolocationPositionError);

    expect(service.deviceLocationStatus()).toBe('denied');
    expect(service.isCheckingInitialLocation()).toBe(false);
  });
});
