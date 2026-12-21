import { TestBed } from '@angular/core/testing';
import { Language } from '../../../../core/providers/i18n/i18n.provider';

import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('defaults additional altitude values to false', () => {
    expect(service.settings().app.showOtherAltitudeValues).toBe(false);
  });

  it('defaults additional altitude values to false when loading older saved settings', () => {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        app: {
          language: Language.English,
          animations: true,
          showSeconds: false,
          forecastDays: 7,
          assessmentAltitude: 10,
        },
        forecasts: [],
        drone: 'custom',
        location: { selected: null, favorites: [] },
      }),
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);

    expect(service.settings().app.showOtherAltitudeValues).toBe(false);
  });

  it('updates the document language when the application language changes', () => {
    service.get((settings) => settings.app.language).set(Language.Dutch);
    TestBed.tick();

    expect(document.documentElement.lang).toBe(Language.Dutch);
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

    TestBed.tick();
    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted.location).toEqual({ selected: location, favorites: [location] });
  });
});
