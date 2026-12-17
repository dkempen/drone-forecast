import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GeocodingService } from './geocoding.service';

describe('GeocodingService', () => {
  let service: GeocodingService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(GeocodingService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.match((req) => req.url === 'https://geocoding-api.open-meteo.com/v1/search');
    http.verify({ ignoreCancelled: true });
    TestBed.resetTestingModule();
  });

  it('searches Open-Meteo and maps results to forecast locations', async () => {
    const query = signal(' Amsterdam ');
    const language = signal('nl');
    const resource = TestBed.runInInjectionContext(() => service.search(query, language));

    await TestBed.tick();
    const request = http.expectOne((req) => req.url === 'https://geocoding-api.open-meteo.com/v1/search');
    expect(request.request.params.get('name')).toBe('Amsterdam');
    expect(request.request.params.get('language')).toBe('nl');
    request.flush({
      results: [
        { id: 1, name: 'Amsterdam', country: 'Netherlands', admin1: 'North Holland', latitude: 52.37, longitude: 4.9 },
      ],
    });
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(resource.value()).toEqual([
      { id: 1, name: 'Amsterdam', country: 'Netherlands', admin1: 'North Holland', latitude: 52.37, longitude: 4.9 },
    ]);
  });

  it('reuses cached results for the same search', async () => {
    const first = TestBed.runInInjectionContext(() => service.search(signal('Amsterdam'), signal('nl')));

    await TestBed.tick();
    const request = http.expectOne((req) => req.url === 'https://geocoding-api.open-meteo.com/v1/search');
    request.flush({
      results: [
        { id: 1, name: 'Amsterdam', country: 'Netherlands', admin1: 'North Holland', latitude: 52.37, longitude: 4.9 },
      ],
    });
    await new Promise((resolve) => setTimeout(resolve, 10));

    http.expectNone((req) => req.url === 'https://geocoding-api.open-meteo.com/v1/search');

    const second = TestBed.runInInjectionContext(() => service.search(signal('Amsterdam'), signal('nl')));
    await TestBed.tick();

    expect(second.value()).toEqual(first.value());
  });

  it('does not request results for short search terms', async () => {
    const resource = TestBed.runInInjectionContext(() => service.search(signal('a'), signal('en')));

    await TestBed.tick();

    expect(resource.value()).toEqual([]);
    http.expectNone('https://geocoding-api.open-meteo.com/v1/search');
  });
});
