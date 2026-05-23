import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';

@Injectable({ providedIn: 'root' })
export class LocaleService {
  public readonly locale = toSignal(inject(TranslocoLocaleService).localeChanges$);
}
