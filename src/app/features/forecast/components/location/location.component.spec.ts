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

  const locationButtons = (): HTMLButtonElement[] =>
    Array.from(
      fixture.nativeElement.querySelectorAll(
        '.location-options button.location-option',
      ) as NodeListOf<HTMLButtonElement>,
    ).filter((button) => button.querySelector('.text-truncate') !== null);

  const locationNames = (): string[] =>
    locationButtons().map((button) => button.querySelector('.text-truncate')?.textContent?.trim() ?? '');

  const locationButton = (name: string): HTMLButtonElement => {
    const button = locationButtons().find(
      (option) => option.querySelector('.text-truncate')?.textContent?.trim() === name,
    );

    if (!button) {
      throw new Error(`Location option "${name}" was not found.`);
    }

    return button;
  };

  const triggerButton = (): HTMLButtonElement => {
    const button = fixture.nativeElement.querySelector('.location-trigger') as HTMLButtonElement | null;

    if (!button) {
      throw new Error('Location trigger button was not found.');
    }

    return button;
  };

  const searchInput = (): HTMLInputElement => {
    const input = fixture.nativeElement.querySelector('.location-search') as HTMLInputElement | null;

    if (!input) {
      throw new Error('Location search input was not found.');
    }

    return input;
  };

  const openPicker = async (): Promise<void> => {
    triggerButton().click();
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const enterSearch = (query: string): void => {
    const input = searchInput();
    input.value = query;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };

  const waitForSearch = async (): Promise<void> => {
    await new Promise<void>((resolve) => setTimeout(resolve, 350));
    fixture.detectChanges();
  };

  const waitForRender = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    selectedLocation = signal<ForecastLocation | null>(null);
    favorites = signal<ForecastLocation[]>([]);
    deviceCoordinates = signal<UserLocation | null>(null);
    results = signal<ForecastLocation[]>([]);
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
      hasValue: () => true,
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

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('exposes a focusable button when the picker is closed', () => {
    const button = triggerButton();

    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe('location-options');
    expect(button.querySelector('.location-trigger-label')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.location-search')).toBeNull();
    expect(fixture.nativeElement.querySelector('#location-options')).toBeNull();
  });

  it('opens the search input and focuses it on the first trigger click', async () => {
    triggerButton().click();
    await waitForRender();

    expect(openLocationPicker).toHaveBeenCalledOnce();
    expect(locationPickerOpen()).toBe(true);
    expect(document.activeElement).toBe(searchInput());
  });

  it('exposes the expanded picker region and its heading', async () => {
    await openPicker();

    const input = searchInput();
    const region = fixture.nativeElement.querySelector('#location-options') as HTMLElement;
    const heading = fixture.nativeElement.querySelector('#location-options-heading') as HTMLHeadingElement;

    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-controls')).toBe('location-options');
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-labelledby')).toBe('location-options-heading');
    expect(heading.textContent?.trim()).toBe('Location');
  });

  it('shows attribution links when location options are available', async () => {
    favorites.set([amsterdam]);

    await openPicker();

    const attribution = fixture.nativeElement.querySelector('.location-attribution') as HTMLElement | null;

    expect(attribution).not.toBeNull();
    expect(attribution?.textContent).toContain('GeoNames');
    expect(attribution?.textContent).toContain('Open-Meteo');
    expect(attribution?.classList.contains('text-nowrap')).toBe(true);

    const links = Array.from(attribution?.querySelectorAll('a') ?? []) as HTMLAnchorElement[];

    expect(links.map((link) => link.href)).toEqual([
      'https://www.geonames.org/',
      'https://open-meteo.com/en/docs/geocoding-api',
    ]);
    expect(links.every((link) => link.target === '_blank' && link.rel === 'noopener noreferrer')).toBe(true);
  });

  it('hides attribution when no location options are available', async () => {
    await openPicker();

    expect(fixture.nativeElement.querySelector('#location-options')).not.toBeNull();
    expect(locationButtons()).toHaveLength(0);
    expect(fixture.nativeElement.querySelector('.location-attribution')).toBeNull();
  });

  it('combines favorites and search results without duplicates', async () => {
    favorites.set([amsterdam]);
    results.set([amsterdam, rotterdam]);
    selectedLocation.set(amsterdam);

    await openPicker();

    expect(locationNames()).toEqual(['Amsterdam', 'Rotterdam']);

    const amsterdamButton = locationButton('Amsterdam');
    const amsterdamRow = amsterdamButton.closest('.location-row') as HTMLElement;

    expect(amsterdamButton.classList).toContain('fw-semibold');
    expect(amsterdamButton.getAttribute('aria-current')).toBe('true');
    expect(amsterdamRow.querySelector('.location-details')?.textContent?.trim()).toBe('North Holland, Netherlands');
    expect(amsterdamRow.querySelector('.location-favorite')?.getAttribute('aria-pressed')).toBe('true');

    const rotterdamButton = locationButton('Rotterdam');
    const rotterdamRow = rotterdamButton.closest('.location-row') as HTMLElement;

    expect(rotterdamButton.hasAttribute('aria-current')).toBe(false);
    expect(rotterdamRow.querySelector('.location-details')?.textContent?.trim()).toBe('South Holland, Netherlands');
    expect(rotterdamRow.querySelector('.location-favorite')?.getAttribute('aria-pressed')).toBe('false');
  });

  it('filters favorites by their name, region and country', async () => {
    favorites.set([amsterdam, rotterdam]);

    await openPicker();

    enterSearch('south holland');

    expect(locationNames()).toEqual(['Rotterdam']);

    enterSearch('netherlands');

    expect(locationNames()).toEqual(['Amsterdam', 'Rotterdam']);
  });

  it('sorts search results by distance from the device location', async () => {
    deviceCoordinates.set({
      latitude: amsterdam.latitude,
      longitude: amsterdam.longitude,
    });
    results.set([rotterdam, utrecht]);

    await openPicker();

    expect(locationNames()).toEqual(['Utrecht', 'Rotterdam']);
    expect(
      locationButtons().every((button) => button.querySelector('.text-nowrap')?.textContent?.trim().endsWith('km')),
    ).toBe(true);
  });

  it('does not display distances when device coordinates are unavailable', async () => {
    results.set([amsterdam, rotterdam]);

    await openPicker();

    expect(locationButtons().every((button) => button.querySelector('.text-nowrap') === null)).toBe(true);
  });

  it('shows no search results only after a completed search with no matching locations', async () => {
    await openPicker();

    enterSearch('a');
    await waitForSearch();

    expect(fixture.nativeElement.querySelector('p[aria-live="polite"]')).toBeNull();

    enterSearch('am');

    expect(fixture.nativeElement.querySelector('p[aria-live="polite"]')).toBeNull();

    await waitForSearch();

    expect(fixture.nativeElement.querySelector('p[aria-live="polite"]')).not.toBeNull();

    searchLoading.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p[aria-live="polite"]')).toBeNull();

    searchLoading.set(false);
    searchError.set(new Error('Search failed'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p[aria-live="polite"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();

    searchError.set(null);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p[aria-live="polite"]')).not.toBeNull();
  });

  it('opens the picker and resets the search when reopened', async () => {
    await openPicker();

    expect(openLocationPicker).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(searchInput());

    enterSearch('Amsterdam');

    searchInput().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await waitForRender();

    expect(locationPickerOpen()).toBe(false);
    expect(fixture.nativeElement.querySelector('.location-search')).toBeNull();
    expect(document.activeElement).toBe(triggerButton());

    await openPicker();

    expect(searchInput().value).toBe('');
  });

  it('adds and removes favorite locations', async () => {
    results.set([amsterdam]);

    await openPicker();

    const favoriteButton = (): HTMLButtonElement => {
      const row = locationButton('Amsterdam').closest('.location-row') as HTMLElement;
      const button = row.querySelector('.location-favorite') as HTMLButtonElement | null;

      if (!button) {
        throw new Error('Favorite button was not found.');
      }

      return button;
    };

    favoriteButton().click();
    fixture.detectChanges();

    expect(updateLocationSettings).toHaveBeenLastCalledWith({
      favorites: [amsterdam],
    });
    expect(favoriteButton().getAttribute('aria-pressed')).toBe('true');

    favoriteButton().click();
    fixture.detectChanges();

    expect(updateLocationSettings).toHaveBeenLastCalledWith({
      favorites: [],
    });
    expect(favoriteButton().getAttribute('aria-pressed')).toBe('false');
  });

  it('selects a location and closes the picker', async () => {
    results.set([amsterdam]);

    await openPicker();
    locationButton('Amsterdam').click();
    await waitForRender();

    expect(selectLocation).toHaveBeenCalledWith(amsterdam);
    expect(selectedLocation()).toEqual(amsterdam);
    expect(closeLocationPicker).toHaveBeenCalledOnce();
    expect(locationPickerOpen()).toBe(false);
    expect(triggerButton().querySelector('.location-trigger-label')?.textContent?.trim()).toBe('Amsterdam');
    expect(document.activeElement).toBe(triggerButton());
  });

  it('uses the device location and closes the picker', async () => {
    await openPicker();

    const deviceLocationButton = fixture.nativeElement.querySelector(
      '.location-options button.location-option',
    ) as HTMLButtonElement | null;

    if (!deviceLocationButton) {
      throw new Error('Device location button was not found.');
    }

    deviceLocationButton.click();
    await waitForRender();

    expect(useDeviceLocation).toHaveBeenCalledOnce();
    expect(closeLocationPicker).toHaveBeenCalledOnce();
    expect(locationPickerOpen()).toBe(false);
    expect(document.activeElement).toBe(triggerButton());
  });

  it('does not close when focus moves within the location picker', async () => {
    await openPicker();

    const deviceLocationButton = fixture.nativeElement.querySelector(
      '.location-options button.location-option',
    ) as HTMLButtonElement | null;

    if (!deviceLocationButton) {
      throw new Error('Device location button was not found.');
    }

    deviceLocationButton.focus();

    expect(locationPickerOpen()).toBe(true);
  });

  it('closes when focus moves outside without stealing focus', async () => {
    await openPicker();

    const outside = document.createElement('button');
    document.body.appendChild(outside);

    try {
      outside.focus();
      await waitForRender();

      expect(locationPickerOpen()).toBe(false);
      expect(fixture.nativeElement.querySelector('.location-search')).toBeNull();
      expect(document.activeElement).toBe(outside);
    } finally {
      outside.remove();
    }
  });

  it('closes on the first outside click, even when the target cannot receive focus', async () => {
    await openPicker();

    const outside = document.createElement('div');
    document.body.appendChild(outside);

    try {
      outside.click();
      await waitForRender();

      expect(locationPickerOpen()).toBe(false);
      expect(fixture.nativeElement.querySelector('#location-options')).toBeNull();
    } finally {
      outside.remove();
    }
  });

  it('does not close when clicking inside the picker', async () => {
    await openPicker();

    searchInput().click();
    fixture.detectChanges();

    expect(locationPickerOpen()).toBe(true);
  });

  it('restores focus to the location trigger when Escape closes the picker', async () => {
    await openPicker();

    searchInput().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await waitForRender();

    expect(locationPickerOpen()).toBe(false);
    expect(document.activeElement).toBe(triggerButton());
  });

  it('closes on Escape when a location option has focus', async () => {
    results.set([amsterdam]);

    await openPicker();

    const option = locationButton('Amsterdam');
    option.focus();
    option.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await waitForRender();

    expect(locationPickerOpen()).toBe(false);
    expect(document.activeElement).toBe(triggerButton());
  });

  it('closes on Escape when a favorite button has focus', async () => {
    results.set([amsterdam]);

    await openPicker();

    const favoriteButton = fixture.nativeElement.querySelector('.location-favorite') as HTMLButtonElement;
    favoriteButton.focus();
    favoriteButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await waitForRender();

    expect(locationPickerOpen()).toBe(false);
    expect(document.activeElement).toBe(triggerButton());
  });

  it('does not close when Escape is pressed while the picker is already closed', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(locationPickerOpen()).toBe(false);
    expect(closeLocationPicker).not.toHaveBeenCalled();
  });
});
