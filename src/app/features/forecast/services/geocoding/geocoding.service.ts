import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { injectQuery, toResource } from '@tanstack/angular-query';
import { firstValueFrom, Observable, takeUntil } from 'rxjs';
import { ForecastLocation } from '../../models/location';

interface GeocodingResponse {
  results?: ForecastLocation[];
}

const EMPTY_GEOCODING_RESPONSE: GeocodingResponse = {
  results: [],
};

function abortNotifier(signal: AbortSignal): Observable<void> {
  return new Observable<void>((subscriber) => {
    const onAbort = (): void => {
      subscriber.next();
      subscriber.complete();
    };

    if (signal.aborted) {
      onAbort();
      return;
    }

    signal.addEventListener('abort', onAbort, { once: true });

    return () => signal.removeEventListener('abort', onAbort);
  });
}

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
          initialData: EMPTY_GEOCODING_RESPONSE,
          queryFn: ({ signal }): Promise<GeocodingResponse> =>
            firstValueFrom(
              this.http
                .get<GeocodingResponse>('https://geocoding-api.open-meteo.com/v1/search', {
                  params: { name, language: languageCode },
                })
                .pipe(takeUntil(abortNotifier(signal))),
            ),
          select: (response) => response.results ?? [],
        };
      }),
    );
  }
}
