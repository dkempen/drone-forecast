import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ForecastLocation } from '../../models/location';

@Injectable({
  providedIn: 'root',
})
export class GeocodingService {
  private readonly http = inject(HttpClient);

  public search(query: Signal<string>, language: Signal<string>) {
    return rxResource({
      params: () => {
        const name = query().trim();
        return name.length >= 2 ? { name, language: language() } : undefined;
      },
      defaultValue: [],
      stream: ({ params }) =>
        this.http
          .get<GeocodingResponse>('https://geocoding-api.open-meteo.com/v1/search', { params })
          .pipe(map((response) => response.results ?? [])),
    });
  }
}

interface GeocodingResponse {
  results?: ForecastLocation[];
}
