import { TestBed } from '@angular/core/testing';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { ForecastLocation } from '../../models/location';
import { LocationService } from './location.service';

describe('LocationService', () => {
  let service: LocationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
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
  });

  it('persists favorites in the existing settings store', () => {
    const selected: ForecastLocation = {
      id: 1,
      name: 'Amsterdam',
      country: 'Netherlands',
      latitude: 52.37,
      longitude: 4.9,
    };
    const settings = TestBed.inject(SettingsService);
    const favorites = settings.get((value) => value.location.favorites);

    favorites.set([selected]);

    expect(favorites()).toEqual([selected]);
  });

  it('returns to device location when manual selection is cleared', () => {
    service.selectLocation({ id: 1, name: 'Amsterdam', country: 'Netherlands', latitude: 52.37, longitude: 4.9 });
    service.useDeviceLocation();

    expect(service.currentLocation()).toBeNull();
  });
});
