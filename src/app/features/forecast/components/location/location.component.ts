import {
  afterNextRender,
  ChangeDetectorRef,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { debounceTime } from 'rxjs';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { ForecastLocation } from '../../models/location';
import { GeocodingService } from '../../services/geocoding/geocoding.service';
import { LocationService } from '../../services/location/location.service';

@Component({
  selector: 'app-location',
  imports: [TranslocoPipe],
  templateUrl: './location.component.html',
  styleUrl: './location.component.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:focusin)': 'onDocumentFocusIn($event)',
    '(document:keydown.escape)': 'onDocumentEscape($event)',
  },
})
export class LocationComponent {
  private readonly geocodingService = inject(GeocodingService);
  private readonly locationService = inject(LocationService);
  private readonly settings = inject(SettingsService);
  private readonly transloco = inject(TranslocoService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly injector = inject(Injector);

  protected readonly geoNamesUrl = 'https://www.geonames.org/';
  protected readonly geocodingApiUrl = 'https://open-meteo.com/en/docs/geocoding-api';

  protected readonly selectedLocation = this.settings.select((settings) => settings.location.selected);
  protected readonly favorites = this.settings.select((settings) => settings.location.favorites);

  protected readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  protected readonly locationTrigger = viewChild<ElementRef<HTMLButtonElement>>('locationTrigger');

  protected readonly isOpen = this.locationService.locationPickerOpen;
  protected readonly query = signal('');

  private readonly debouncedQuery = signal('');
  private readonly searchLanguage = signal(this.transloco.getActiveLang());

  private readonly searchQuery = computed(() => (this.isOpen() ? this.debouncedQuery() : ''));

  protected readonly search = this.geocodingService.search(this.searchQuery, this.searchLanguage);

  protected readonly deviceCoordinates = this.locationService.deviceCoordinates;

  protected readonly locationOptions = computed(() => {
    const favorites = this.favorites();
    const favoriteIds = new Set(favorites.map((favorite) => favorite.id));
    const searchTerm = this.query().trim().toLocaleLowerCase(this.searchLanguage());
    const origin = this.deviceCoordinates();

    const formatter = origin ? new Intl.NumberFormat(this.searchLanguage(), { maximumFractionDigits: 0 }) : null;

    const createOption = (location: ForecastLocation, isFavorite: boolean): LocationOptionViewModel => {
      const distanceKm = origin ? this.distanceFrom(origin.latitude, origin.longitude, location) : null;

      return {
        location,
        details: [location.admin1, location.country].filter(Boolean).join(', '),
        distance: distanceKm === null ? null : formatter!.format(distanceKm),
        distanceKm,
        isFavorite,
        isSelected: this.selectedLocation()?.id === location.id,
      };
    };

    const visibleFavorites = favorites
      .filter(
        (favorite) => !searchTerm || this.locationSearchText(favorite, this.searchLanguage()).includes(searchTerm),
      )
      .map((favorite) => createOption(favorite, true));

    const results = (this.search.value() ?? [])
      .filter((result) => !favoriteIds.has(result.id))
      .map((result) => createOption(result, false));

    if (origin) {
      results.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }

    return [...visibleFavorites, ...results];
  });

  protected readonly hasNoSearchResults = computed(
    () =>
      this.query().trim().length >= 2 &&
      this.query().trim() === this.debouncedQuery().trim() &&
      !this.search.isLoading() &&
      !this.search.error() &&
      this.locationOptions().length === 0,
  );

  constructor() {
    toObservable(this.query)
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe((query) => this.debouncedQuery.set(query));

    this.transloco.langChanges$.pipe(takeUntilDestroyed()).subscribe((language) => this.searchLanguage.set(language));
  }

  protected openSearch(event: Event): void {
    event.stopPropagation();

    this.query.set('');
    this.debouncedQuery.set('');
    this.locationService.openLocationPicker();

    // Keep focus inside the user's click so mobile Safari can open its keyboard.
    this.changeDetector.detectChanges();
    this.searchInput()?.nativeElement.focus();
  }

  protected onQueryInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onDocumentFocusIn(event: FocusEvent): void {
    if (this.isOpen() && event.target instanceof Node && !this.host.nativeElement.contains(event.target)) {
      this.closeSearch();
    }
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.isOpen() && event.target instanceof Node && !this.host.nativeElement.contains(event.target)) {
      this.closeSearch();
    }
  }

  protected onDocumentEscape(event: Event): void {
    if (!this.isOpen() || !(event.target instanceof Node) || !this.host.nativeElement.contains(event.target)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.closeSearch(true);
  }

  protected selectLocation(location: ForecastLocation): void {
    this.locationService.selectLocation(location);
    this.closeSearch(true);
  }

  protected useDeviceLocation(): void {
    this.locationService.useDeviceLocation();
    this.closeSearch(true);
  }

  protected closeSearch(restoreFocus = false): void {
    this.locationService.closeLocationPicker();
    this.query.set('');
    this.debouncedQuery.set('');

    if (restoreFocus) {
      afterNextRender({ write: () => this.locationTrigger()?.nativeElement.focus() }, { injector: this.injector });
    }
  }

  protected toggleFavorite(location: ForecastLocation): void {
    const favorites = this.favorites();
    const isFavorite = favorites.some((favorite) => favorite.id === location.id);

    this.settings.updateLocationSettings({
      favorites: isFavorite ? favorites.filter((favorite) => favorite.id !== location.id) : [...favorites, location],
    });
  }

  private locationSearchText(location: ForecastLocation, language: string): string {
    return [location.name, location.admin1, location.country].filter(Boolean).join(' ').toLocaleLowerCase(language);
  }

  private distanceFrom(latitude: number, longitude: number, location: ForecastLocation): number {
    const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

    const latitudeDelta = toRadians(location.latitude - latitude);
    const longitudeDelta = toRadians(location.longitude - longitude);

    const haversine =
      Math.sin(latitudeDelta / 2) ** 2 +
      Math.cos(toRadians(latitude)) * Math.cos(toRadians(location.latitude)) * Math.sin(longitudeDelta / 2) ** 2;

    const clampedHaversine = Math.min(1, Math.max(0, haversine));

    return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(clampedHaversine), Math.sqrt(1 - clampedHaversine));
  }
}

const EARTH_RADIUS_KM = 6371;

interface LocationOptionViewModel {
  location: ForecastLocation;
  details: string;
  distance: string | null;
  distanceKm: number | null;
  isFavorite: boolean;
  isSelected: boolean;
}
