import { Component, computed, inject, input } from '@angular/core';
import { LocaleService } from '../../../core/services/i10n/i10n.service';
import { TextMorphComponent } from '../text-morph/text-morph.component';

@Component({
  selector: 'app-time-flow',
  imports: [TextMorphComponent],
  templateUrl: './time-flow.component.html',
  styleUrl: './time-flow.component.scss',
})
export class TimeFlowComponent {
  public readonly value = input.required<Date>();
  public readonly showSeconds = input<boolean>(false);
  public readonly timezone = input<string>();

  private readonly locale = inject(LocaleService).locale;
  private readonly formatter = computed(
    () =>
      new Intl.DateTimeFormat(this.locale(), {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        timeZone: this.timezone(),
      }),
  );
  private readonly parts = computed(() => this.formatter().formatToParts(this.value()));

  protected readonly hours = computed(() => Number(this.getPart('hour')));
  protected readonly minutes = computed(() => Number(this.getPart('minute')));
  protected readonly seconds = computed(() => Number(this.getPart('second')));
  protected readonly period = computed(() => this.getPart('dayPeriod') as string);

  private getPart(type: 'hour' | 'minute' | 'second' | 'dayPeriod'): string | undefined {
    return this.parts().find((part) => part.type === type)?.value;
  }
}
