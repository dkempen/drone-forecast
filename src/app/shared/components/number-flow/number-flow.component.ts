import { Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { DigitFlowComponent } from 'ngx-digit-flow';
import { throttleTime } from 'rxjs';
import { SettingsService } from '../../../features/settings/services/settings/settings.service';

@Component({
  selector: 'app-number-flow',
  imports: [DigitFlowComponent],
  templateUrl: './number-flow.component.html',
  styleUrl: './number-flow.component.scss',
})
export class NumberFlowComponent {
  public readonly value = input.required<number>();
  public readonly pad = input<number>();
  public readonly suffix = input<string>('');
  public readonly alwaysUp = input<boolean>(false);

  protected readonly format = computed<Intl.NumberFormatOptions>(() => ({ minimumIntegerDigits: this.pad() }));
  protected readonly animated = inject(SettingsService).get((x) => x.app.animations);
  protected readonly throttledValue = signal(0);

  constructor() {
    toObservable(this.value)
      .pipe(throttleTime(100, undefined, { trailing: true }), takeUntilDestroyed())
      .subscribe((value) => this.throttledValue.set(value));
  }
}
