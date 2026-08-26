import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { translateSignal, TranslocoPipe } from '@jsverse/transloco';
import { map, timer } from 'rxjs';
import { LocaleService } from '../../../../core/services/i10n/i10n.service';
import { TimeFlowComponent } from '../../../../shared/components/time-flow/time-flow.component';
import { SettingsService } from '../../../settings/services/settings/settings.service';
import { Conclusion } from '../../models/forecast';
import { ForecastService } from '../../services/forecast/forecast.service';
import { TimeService } from '../../services/time/time.service';

@Component({
  selector: 'app-time-picker',
  imports: [DatePipe, TranslocoPipe, NgxSliderModule, TimeFlowComponent],
  templateUrl: './time-picker.component.html',
  styleUrl: './time-picker.component.scss',
})
export class TimePickerComponent {
  private readonly forecastService = inject(ForecastService);
  protected readonly activeLocale = inject(LocaleService).locale;
  protected readonly hourlyConclusions = this.forecastService.hourlyConclusions;
  protected readonly hour = inject(TimeService).hourNumber;
  protected readonly day = inject(TimeService).dayNumber;
  protected readonly currentTimeSelected = inject(TimeService).currentTimeSelected;
  protected readonly now = toSignal(timer(1000 - new Date().getMilliseconds(), 1000).pipe(map(() => new Date())), {
    initialValue: new Date(),
  });
  protected readonly forecastDays = inject(SettingsService).get((x) => x.app.forecastDays);
  protected readonly days = linkedSignal(() => this.getNextDays(this.forecastDays()));
  protected readonly gradient = computed(() => {
    const gradients = this.gradients();
    if (!gradients) return null;
    return gradients[this.day()];
  });
  protected readonly gradients = computed(() => {
    const hourlyConclusions = this.hourlyConclusions();
    const gradients: string[] = [];

    if (!hourlyConclusions) {
      for (let i = 0; i < this.forecastDays(); i++) {
        gradients.push(this.generateGradient([this.conclusionColors.unknown, this.conclusionColors.unknown]));
      }
      return gradients;
    }

    for (let i = 0; i < this.forecastDays(); i++) {
      const dateConclusions = this.forecastService.getHourlyForDay(hourlyConclusions, i);
      const colors = Object.values(dateConclusions).map((c) => this.conclusionColors[c]);
      gradients.push(this.generateGradient(colors));
    }

    return gradients;
  });
  private readonly unitHour = translateSignal('time.hour');
  private readonly unitHourShort = translateSignal('time.hourShort');
  private readonly locale = inject(LocaleService).locale;
  protected readonly sliderOptions = computed<Options>(() => ({
    ceil: 23,
    animate: false,
    hideLimitLabels: true,
    ariaLabel: this.unitHour(),
    translate: (hour: number): string => this.getDayPeriod(hour, this.locale()!, this.unitHourShort()),
  }));
  protected readonly showSeconds = inject(SettingsService).get((x) => x.app.showSeconds);

  private readonly conclusionColors: { [key in Conclusion]: string } = {
    [Conclusion.Good]: 'success',
    [Conclusion.Fair]: 'warning',
    [Conclusion.Poor]: 'danger',
    [Conclusion.Unknown]: 'secondary',
  };

  constructor() {
    const nextDay = new Date();
    nextDay.setHours(0, 0, 0, 0);
    const msUntilNextDay = nextDay.getTime() - new Date().getTime();
    const dayInMs = 24 * 60 * 60 * 1000;
    timer(msUntilNextDay, dayInMs)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.days.set(this.getNextDays(this.forecastDays())));
  }

  protected onNowButtonClicked() {
    this.day.set(0);
    this.hour.set(new Date().getHours());
  }

  private getNextDays(daysAhead: number): Date[] {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const days: Date[] = [];
    for (let i = 0; i < daysAhead; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  }

  private generateGradient(colors: string[], solidFraction: number = 0.25): string {
    if (colors.length < 2) return colors[0] || '';

    type GradientStop = { color: string; position: string };
    const stops: GradientStop[] = [];
    const usableRange = 'calc(100% - var(--buffer) * 2)';

    for (let i = 0; i < colors.length; i++) {
      const position = `calc(var(--buffer) + (${usableRange} / ${colors.length - 1}) * ${i})`;

      if (i < colors.length - 1) {
        const solidEnd = `calc(var(--buffer) + (${usableRange} / ${colors.length - 1}) * (${i} + ${solidFraction}))`;
        const transitionEnd = `calc(var(--buffer) + (${usableRange} / ${colors.length - 1}) * ${i + 1})`;

        stops.push({ color: colors[i], position });
        stops.push({ color: colors[i], position: solidEnd });
        stops.push({ color: colors[i + 1], position: transitionEnd });
      } else {
        stops.push({ color: colors[i], position });
        stops.push({ color: colors[i], position: 'calc(100% - var(--buffer))' });
      }
    }

    stops.unshift({ color: colors[0], position: 'var(--buffer)' });
    stops.push({ color: colors[colors.length - 1], position: '100%' });

    // Optimization: remove stops surrounded by the same color
    const optimizedStops = stops.filter((stop, i, arr) => {
      const prev = arr[i - 1]?.color;
      const next = arr[i + 1]?.color;
      return !(prev === stop.color && next === stop.color);
    });

    return `linear-gradient(to right, ${optimizedStops.map((stop) => `var(--bs-${stop.color}) ${stop.position}`).join(', ')})`;
  }

  private getDayPeriod(hour: number, locale: string, unitHour: string): string {
    const date = new Date();
    date.setHours(hour);
    const formatter = new Intl.DateTimeFormat(locale, { hour: 'numeric' });
    const dayPeriod = formatter.formatToParts(date).find((part) => part.type === 'dayPeriod')?.value;
    return dayPeriod ? formatter.format(date) : hour + unitHour;
  }
}
