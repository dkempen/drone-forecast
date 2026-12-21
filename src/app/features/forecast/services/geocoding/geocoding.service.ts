import { HttpClient } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { injectQuery, toResource } from '@tanstack/angular-query';
import { firstValueFrom, Observable, takeUntil } from 'rxjs';
import { GeocodingResponse, geocodingResponseSchema } from './geocoding-response.schema';

const EMPTY_GEOCODING_RESPONSE: GeocodingResponse = {
  results: [],
};

export function abortNotifier(signal: AbortSignal): Observable<void> {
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
          queryFn: async ({ signal }): Promise<GeocodingResponse> => {
            const response = await firstValueFrom(
              this.http
                .get<unknown>('https://geocoding-api.open-meteo.com/v1/search', {
                  params: { name, language: languageCode },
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
