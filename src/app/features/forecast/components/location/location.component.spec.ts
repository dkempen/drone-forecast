import { computed, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { Settings } from '../../../settings/models/settings';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { ForecastLocation, UserLocation } from '../../models/location';
import { GeocodingService } from '../../services/geocoding/geocoding.service';
import { LocationService } from '../../services/location/location.service';
import { LocationComponent } from './location.component';

describe('LocationComponent', () => {
  let fixture: ComponentFixture<LocationComponent>;

  let selectedLocation: WritableSignal<ForecastLocation | null>;
  let favorites: WritableSignal<ForecastLocation[]>;
  let deviceCoordinates: WritableSignal<UserLocation | null>;
  let results: WritableSignal<ForecastLocation[]>;
  let searchHasValue: WritableSignal<boolean>;
  let searchLoading: WritableSignal<boolean>;
  let searchError: WritableSignal<Error | null>;
  let locationPickerOpen: WritableSignal<boolean>;

  let updateLocationSettings: ReturnType<typeof vi.fn>;
  let openLocationPicker: ReturnType<typeof vi.fn>;
  let closeLocationPicker: ReturnType<typeof vi.fn>;
  let selectLocation: ReturnType<typeof vi.fn>;
  let useDeviceLocation: ReturnType<typeof vi.fn>;

  const amsterdam: ForecastLocation = {
    id: 1,
    name: 'Amsterdam',
    admin1: 'North Holland',
    country: 'Netherlands',
    latitude: 52.37,
    longitude: 4.9,
  };

  const rotterdam: ForecastLocation = {
    id: 2,
    name: 'Rotterdam',
    admin1: 'South Holland',
    country: 'Netherlands',
    latitude: 51.92,
    longitude: 4.48,
  };

  const utrecht: ForecastLocation = {
    id: 3,
    name: 'Utrecht',
    admin1: 'Utrecht',
    country: 'Netherlands',
    latitude: 52.09,
    longitude: 5.12,
  };

  interface LocationOption {
    location: ForecastLocation;
    details: string;
    distance: string | null;
    distanceKm: number | null;
    isFavorite: boolean;
    isSelected: boolean;
  }

  type ComponentInternals = {
    query: WritableSignal<string>;
    debouncedQuery: WritableSignal<string>;
    locationOptions: () => LocationOption[];
    hasNoSearchResults: () => boolean;
    openSearch: () => void;
    onQueryInput: (event: Event) => void;
    onPickerFocusout: () => void;
    selectLocation: (location: ForecastLocation) => void;
    useDeviceLocation: () => void;
    closeSearch: (restoreFocus?: boolean) => void;
    toggleFavorite: (location: ForecastLocation) => void;
  };

  const component = (): ComponentInternals => fixture.componentInstance as unknown as ComponentInternals;

  beforeEach(async () => {
    selectedLocation = signal<ForecastLocation | null>(null);
    favorites = signal<ForecastLocation[]>([]);
    deviceCoordinates = signal<UserLocation | null>(null);
    results = signal<ForecastLocation[]>([]);
    searchHasValue = signal(true);
    searchLoading = signal(false);
    searchError = signal<Error | null>(null);
    locationPickerOpen = signal(false);

    updateLocationSettings = vi.fn((patch: Partial<Settings['location']>) => {
      if (patch.favorites !== undefined) {
        favorites.set(patch.favorites);
      }

      if ('selected' in patch) {
        selectedLocation.set(patch.selected ?? null);
      }
    });

    openLocationPicker = vi.fn(() => locationPickerOpen.set(true));
    closeLocationPicker = vi.fn(() => locationPickerOpen.set(false));
    selectLocation = vi.fn((location: ForecastLocation) => selectedLocation.set(location));
    useDeviceLocation = vi.fn(() => selectedLocation.set(null));

    const searchResource = {
      hasValue: () => searchHasValue(),
      value: results.asReadonly(),
      isLoading: searchLoading.asReadonly(),
      error: searchError.asReadonly(),
    };

    await TestBed.configureTestingModule({
      imports: [LocationComponent],
      providers: [
        {
          provide: SettingsService,
          useValue: {
            select: (selector: (settings: Settings) => unknown) =>
              computed(() =>
                selector({
                  location: {
                    selected: selectedLocation(),
                    favorites: favorites(),
                  },
                } as Settings),
              ),
            updateLocationSettings,
          },
        },
        {
          provide: LocationService,
          useValue: {
            locationPickerOpen: locationPickerOpen.asReadonly(),
            deviceCoordinates: deviceCoordinates.asReadonly(),
            openLocationPicker,
            closeLocationPicker,
            selectLocation,
            useDeviceLocation,
          },
        },
        {
          provide: GeocodingService,
          useValue: {
            search: vi.fn(() => searchResource),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationComponent);
    fixture.detectChanges();

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('combines favorites and search results without duplicates', () => {
    favorites.set([amsterdam]);
    results.set([amsterdam, rotterdam]);
    selectedLocation.set(amsterdam);

    const options = component().locationOptions();

    expect(options.map((option) => option.location.id)).toEqual([1, 2]);
    expect(options[0]).toMatchObject({
      details: 'North Holland, Netherlands',
      distance: null,
      isFavorite: true,
      isSelected: true,
    });
    expect(options[1]).toMatchObject({
      details: 'South Holland, Netherlands',
      distance: null,
      isFavorite: false,
      isSelected: false,
    });
  });

  it('filters favorites by their name, region and country', () => {
    favorites.set([amsterdam, rotterdam]);

    component().query.set('south holland');

    expect(
      component()
        .locationOptions()
        .map((option) => option.location.name),
    ).toEqual(['Rotterdam']);

    component().query.set('netherlands');

    expect(
      component()
        .locationOptions()
        .map((option) => option.location.name),
    ).toEqual(['Amsterdam', 'Rotterdam']);
  });

  it('sorts search results by distance from the device location', () => {
    deviceCoordinates.set({
      latitude: amsterdam.latitude,
      longitude: amsterdam.longitude,
    });
    results.set([rotterdam, utrecht]);

    const options = component().locationOptions();

    expect(options.map((option) => option.location.name)).toEqual(['Utrecht', 'Rotterdam']);
    expect(options.every((option) => option.distanceKm !== null && option.distanceKm > 0)).toBe(true);
    expect(options.every((option) => option.distance !== null)).toBe(true);
  });

  it('does not calculate distances when device coordinates are unavailable', () => {
    deviceCoordinates.set(null);
    results.set([amsterdam, rotterdam]);

    expect(
      component()
        .locationOptions()
        .every((option) => option.distance === null),
    ).toBe(true);
  });

  it('reports no search results only for completed searches with no matching locations', () => {
    const api = component();

    api.query.set('a');
    api.debouncedQuery.set('a');

    expect(api.hasNoSearchResults()).toBe(false);

    api.query.set('am');
    api.debouncedQuery.set('a');

    expect(api.hasNoSearchResults()).toBe(false);

    api.debouncedQuery.set('am');
    searchLoading.set(true);

    expect(api.hasNoSearchResults()).toBe(false);

    searchLoading.set(false);
    searchError.set(new Error('Search failed'));

    expect(api.hasNoSearchResults()).toBe(false);

    searchError.set(null);
    searchHasValue.set(false);

    expect(api.hasNoSearchResults()).toBe(true);
  });

  it('resets the query when opening the location picker', () => {
    component().query.set('Amsterdam');
    component().debouncedQuery.set('Amsterdam');

    component().openSearch();

    expect(openLocationPicker).toHaveBeenCalledOnce();
    expect(locationPickerOpen()).toBe(true);
    expect(component().query()).toBe('');
    expect(component().debouncedQuery()).toBe('');
  });

  it('updates the search query from input events', () => {
    const input = document.createElement('input');
    input.value = 'Utrecht';

    component().onQueryInput({ target: input } as unknown as Event);

    expect(component().query()).toBe('Utrecht');
  });

  it('adds and removes favorite locations', () => {
    const api = component();

    api.toggleFavorite(amsterdam);

    expect(updateLocationSettings).toHaveBeenLastCalledWith({
      favorites: [amsterdam],
    });
    expect(favorites()).toEqual([amsterdam]);

    api.toggleFavorite(amsterdam);

    expect(updateLocationSettings).toHaveBeenLastCalledWith({
      favorites: [],
    });
    expect(favorites()).toEqual([]);
  });

  it('selects a location and closes the picker', async () => {
    locationPickerOpen.set(true);
    component().query.set('Amsterdam');
    component().debouncedQuery.set('Amsterdam');

    component().selectLocation(amsterdam);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(selectLocation).toHaveBeenCalledWith(amsterdam);
    expect(selectedLocation()).toEqual(amsterdam);
    expect(closeLocationPicker).toHaveBeenCalledOnce();
    expect(locationPickerOpen()).toBe(false);
    expect(component().query()).toBe('');
  });

  it('uses the device location and closes the picker', async () => {
    locationPickerOpen.set(true);

    component().useDeviceLocation();

    fixture.detectChanges();
    await fixture.whenStable();

    expect(useDeviceLocation).toHaveBeenCalledOnce();
    expect(closeLocationPicker).toHaveBeenCalledOnce();
    expect(locationPickerOpen()).toBe(false);
  });

  it('closes without restoring focus when requested', () => {
    locationPickerOpen.set(true);
    component().query.set('Amsterdam');

    component().closeSearch();

    expect(closeLocationPicker).toHaveBeenCalledOnce();
    expect(locationPickerOpen()).toBe(false);
    expect(component().query()).toBe('');
  });

  it('does not close when focus moves within the location picker', async () => {
    component().openSearch();
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('.location-search') as HTMLInputElement;
    input.focus();

    component().onPickerFocusout();

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(locationPickerOpen()).toBe(true);
  });

  it('closes when focus moves outside without stealing focus', async () => {
    component().openSearch();
    fixture.detectChanges();
    await fixture.whenStable();

    const outside = document.createElement('button');
    document.body.appendChild(outside);
    outside.focus();

    component().onPickerFocusout();

    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();

    expect(locationPickerOpen()).toBe(false);
    expect(fixture.nativeElement.querySelector('.location-search')).toBeNull();
    expect(document.activeElement).toBe(outside);

    outside.remove();
  });

  it('restores focus to the location trigger when Escape closes the picker', async () => {
    component().openSearch();
    fixture.detectChanges();
    await fixture.whenStable();

    const searchInput = fixture.nativeElement.querySelector('.location-search') as HTMLInputElement;

    expect(document.activeElement).toBe(searchInput);

    searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = fixture.nativeElement.querySelector('.location-trigger') as HTMLButtonElement;

    expect(trigger).not.toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
