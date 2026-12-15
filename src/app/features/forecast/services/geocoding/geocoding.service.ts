import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { injectQuery, toResource } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';
import { ForecastLocation } from '../../models/location';

@Injectable({
  providedIn: 'root',
})
export class GeocodingService {
  private readonly http = inject(HttpClient);

  public search(query: Signal<string>, language: Signal<string>) {
    return toResource(
      injectQuery(() => {
        const name = query().trim();
        const languageCode = language();

        return {
          queryKey: ['geocoding', name, languageCode],
          enabled: name.length >= 2,
          initialData: { results: [] },
          queryFn: () =>
            firstValueFrom(
              this.http.get<GeocodingResponse>('https://geocoding-api.open-meteo.com/v1/search', {
                params: { name, language: languageCode },
              }),
            ),
          select: (response) => response.results ?? [],
        };
      }),
    );
  }
}

interface GeocodingResponse {
  results?: ForecastLocation[];
}
