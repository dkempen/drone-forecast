import { DOCUMENT } from '@angular/common';
import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { debounceTime, fromEvent } from 'rxjs';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { ForecastLocation } from '../../models/location';
import { GeocodingService } from '../../services/location/geocoding.service';
import { LocationService } from '../../services/location/location.service';

@Component({
  selector: 'app-location',
  imports: [TranslocoPipe],
  templateUrl: './location.component.html',
  styleUrl: './location.component.scss',
})
export class LocationComponent {
  private readonly geocodingService = inject(GeocodingService);
  private readonly locationService = inject(LocationService);
  private readonly settings = inject(SettingsService);
  private readonly transloco = inject(TranslocoService);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly selectedLocation = this.settings.get((settings) => settings.location.selected);
  protected readonly favorites = this.settings.get((settings) => settings.location.favorites);

  protected readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly picker = viewChild<ElementRef<HTMLElement>>('picker');

  protected readonly isOpen = signal(false);
  protected readonly query = signal('');

  private readonly debouncedQuery = signal('');
  private readonly searchLanguage = signal(this.transloco.getActiveLang());

  private readonly searchQuery = computed(() => (this.isOpen() ? this.debouncedQuery() : ''));

  protected readonly searchRequest = this.geocodingService.search(this.searchQuery, this.searchLanguage);

  protected readonly deviceLocation = this.locationService.currentLocation;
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
        isSelected: !isFavorite && this.selectedLocation()?.id === location.id,
      };
    };

    const visibleFavorites = favorites
      .filter(
        (favorite) => !searchTerm || this.locationSearchText(favorite, this.searchLanguage()).includes(searchTerm),
      )
      .map((favorite) => createOption(favorite, true));

    const results = (this.searchRequest.value() ?? [])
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
      !this.searchRequest.isLoading() &&
      !this.searchRequest.error() &&
      (this.searchRequest.value()?.length ?? 0) === 0,
  );

  constructor() {
    fromEvent(this.document, 'click')
      .pipe(takeUntilDestroyed())
      .subscribe((event) => this.onDocumentClick(event));

    toObservable(this.query)
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe((query) => this.debouncedQuery.set(query));

    this.transloco.langChanges$.pipe(takeUntilDestroyed()).subscribe((language) => this.searchLanguage.set(language));

    effect(() => {
      if (this.isOpen()) {
        queueMicrotask(() => this.searchInput()?.nativeElement.focus());
      }
    });
  }

  protected openSearch(): void {
    this.query.set('');
    this.debouncedQuery.set('');
    this.isOpen.set(true);
  }

  protected onDocumentClick(event: Event): void {
    const target = event.target;

    if (this.isOpen() && !(target instanceof Node && this.picker()?.nativeElement.contains(target))) {
      this.closeSearch();
    }
  }

  protected onQueryInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected selectLocation(location: ForecastLocation): void {
    this.locationService.selectLocation(location);
    this.closeSearch();
  }

  protected useDeviceLocation(): void {
    this.locationService.useDeviceLocation();
    this.closeSearch();
  }

  protected closeSearch(): void {
    this.isOpen.set(false);
    this.query.set('');
    this.debouncedQuery.set('');
  }

  protected toggleFavorite(location: ForecastLocation): void {
    this.favorites.update((favorites) => {
      const isFavorite = favorites.some((favorite) => favorite.id === location.id);

      return isFavorite ? favorites.filter((favorite) => favorite.id !== location.id) : [...favorites, location];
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
