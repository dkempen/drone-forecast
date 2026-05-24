import { Component, computed, inject, input } from '@angular/core';
import { LocaleService } from '../../../core/services/i10n/i10n.service';
import { NumberFlowComponent } from '../number-flow/number-flow.component';

@Component({
  selector: 'app-time-flow',
  imports: [NumberFlowComponent],
  templateUrl: './time-flow.component.html',
  styleUrl: './time-flow.component.scss',
})
export class TimeFlowComponent {
  public readonly value = input.required<Date>();
  public readonly showSeconds = input<boolean>(false);
  public readonly alwaysUp = input<boolean>(false);

  private readonly locale = inject(LocaleService).locale;
  protected readonly hours = computed(() => this.extractPart(this.value(), 'hours') as number);
  protected readonly minutes = computed(() => this.extractPart(this.value(), 'minutes') as number);
  protected readonly seconds = computed(() => this.extractPart(this.value(), 'seconds') as number);
  protected readonly period = computed(() => this.extractPart(this.value(), 'dayPeriod') as string);

  private extractPart(date: Date, value: 'hours' | 'minutes' | 'seconds' | 'dayPeriod'): number | string | undefined {
    const formatter = new Intl.DateTimeFormat(this.locale(), { hour: 'numeric', minute: '2-digit', second: '2-digit' });
    const parts = formatter.formatToParts(date);
    const getPart = (type: string) => parts.find((part) => part.type === type)?.value;

    switch (value) {
      case 'hours':
        return Number(getPart('hour'));
      case 'minutes':
        return Number(getPart('minute'));
      case 'seconds':
        return Number(getPart('second'));
      case 'dayPeriod':
        return getPart('dayPeriod');
      default:
        return undefined;
    }
  }
}
