import { TestBed } from '@angular/core/testing';

import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('provides location defaults when loading older saved settings', () => {
    localStorage.setItem('settings', JSON.stringify({ app: {}, forecasts: [] }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);

    expect(service.settings().location).toEqual({ selected: null, favorites: [] });
  });

  it('stores the selected location and favorites under the existing settings key', () => {
    const location = { id: 1, name: 'Amsterdam', country: 'Netherlands', latitude: 52.37, longitude: 4.9 };
    service.get((settings) => settings.location.selected).set(location);
    service.get((settings) => settings.location.favorites).set([location]);

    TestBed.flushEffects();
    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.location).toEqual({ selected: location, favorites: [location] });
  });
});
