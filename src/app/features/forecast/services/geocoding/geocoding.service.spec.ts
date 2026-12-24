import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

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
    vi.useRealTimers();
  });

  it('searches Open-Meteo and maps results to forecast locations', async () => {
    const query = signal(' Amsterdam ');
    const language = signal('nl');
    const resource = TestBed.runInInjectionContext(() => service.search(query, language));

    await TestBed.tick();

    const request = http.expectOne((req) => req.url === 'https://geocoding-api.open-meteo.com/v1/search');

    expect(request.request.params.get('name')).toBe('Amsterdam');
    expect(request.request.params.get('language')).toBe('nl');
    expect(request.request.timeout).toBe(15_000);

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

  it('reuses cached results regardless of their age', async () => {
    const first = TestBed.runInInjectionContext(() => service.search(signal('Amsterdam'), signal('nl')));

    await TestBed.tick();

    const request = http.expectOne((req) => req.url === 'https://geocoding-api.open-meteo.com/v1/search');

    request.flush({
      results: [
        { id: 1, name: 'Amsterdam', country: 'Netherlands', admin1: 'North Holland', latitude: 52.37, longitude: 4.9 },
      ],
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const second = TestBed.runInInjectionContext(() => service.search(signal('Amsterdam'), signal('nl')));

    await TestBed.tick();

    expect(second.value()).toEqual(first.value());
    http.expectNone((req) => req.url === 'https://geocoding-api.open-meteo.com/v1/search');
  });

  it('does not request results for short search terms', async () => {
    const resource = TestBed.runInInjectionContext(() => service.search(signal('a'), signal('en')));

    await TestBed.tick();

    expect(resource.hasValue()).toBe(false);
    http.expectNone('https://geocoding-api.open-meteo.com/v1/search');
  });

  it('returns an empty result when the response has no results property', async () => {
    const resource = TestBed.runInInjectionContext(() => service.search(signal('NoResults'), signal('en')));

    await TestBed.tick();

    const request = http.expectOne(
      (candidate) =>
        candidate.url === 'https://geocoding-api.open-meteo.com/v1/search' &&
        candidate.params.get('name') === 'NoResults',
    );

    request.flush({});

    await vi.waitFor(() => expect(resource.value()).toEqual([]));
  });

  it('cancels a pending request when the search query changes', async () => {
    const query = signal('Amsterdam');
    const language = signal('nl');

    const resource = TestBed.runInInjectionContext(() => service.search(query, language));

    await TestBed.tick();

    const firstRequest = http.expectOne(
      (candidate) =>
        candidate.url === 'https://geocoding-api.open-meteo.com/v1/search' &&
        candidate.params.get('name') === 'Amsterdam',
    );

    query.set('Rotterdam');

    await TestBed.tick();

    expect(firstRequest.cancelled).toBe(true);

    const secondRequest = http.expectOne(
      (candidate) =>
        candidate.url === 'https://geocoding-api.open-meteo.com/v1/search' &&
        candidate.params.get('name') === 'Rotterdam',
    );

    secondRequest.flush({
      results: [{ id: 2, name: 'Rotterdam', country: 'Netherlands', latitude: 51.92, longitude: 4.48 }],
    });

    await vi.waitFor(() =>
      expect(resource.value()).toEqual([
        { id: 2, name: 'Rotterdam', country: 'Netherlands', latitude: 51.92, longitude: 4.48 },
      ]),
    );
  });
});
