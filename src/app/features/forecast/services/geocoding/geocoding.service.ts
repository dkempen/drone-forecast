import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { injectQuery, toResource } from '@tanstack/angular-query';
import { firstValueFrom, takeUntil } from 'rxjs';
import { abortNotifier } from '../../../../shared/util/abort-notifier/abort-notifier';
import { GeocodingResponse, geocodingResponseSchema } from './geocoding-response.schema';

const REQUEST_TIMEOUT_MS = 15_000;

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
          // Reuse cached search results for as long as they remain in the query cache.
          staleTime: Infinity,
          queryFn: async ({ signal }): Promise<GeocodingResponse> => {
            const response = await firstValueFrom(
              this.http
                .get<unknown>('https://geocoding-api.open-meteo.com/v1/search', {
                  params: { name, language: languageCode },
                  timeout: REQUEST_TIMEOUT_MS,
                })
                .pipe(takeUntil(abortNotifier(signal))),
            );

            return geocodingResponseSchema.parse(response);
          },
          select: (response) => response.results ?? [],
        };
      }),
    );
  }
}
