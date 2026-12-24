import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { translateSignal, TranslocoPipe } from '@jsverse/transloco';
import { expand, map, switchMap, timer } from 'rxjs';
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
  private readonly timeService = inject(TimeService);
  private readonly settingsService = inject(SettingsService);
  private readonly locale = inject(LocaleService).locale;

  protected readonly activeLocale = this.locale;
  protected readonly timezone = this.timeService.timezone;
  protected readonly hourlyConclusions = this.forecastService.hourlyConclusions;
  protected readonly hour = this.timeService.hourNumber;
  protected readonly day = this.timeService.dayNumber;
  protected readonly currentTimeSelected = this.timeService.currentTimeSelected;
  protected readonly forecastDays = this.settingsService.select((settings) => settings.app.forecastDays);
  protected readonly showSeconds = this.settingsService.select((settings) => settings.app.showSeconds);

  private readonly hourFormatter = computed(
    () => new Intl.DateTimeFormat(this.locale()!, { hour: 'numeric', timeZone: this.timeService.timezone() }),
  );

  protected readonly now = toSignal(
    toObservable(this.showSeconds).pipe(
      switchMap((showSeconds) => {
        const interval = showSeconds ? 1000 : 60_000;

        return timer(interval - (Date.now() % interval), interval).pipe(map(() => new Date()));
      }),
    ),
    { initialValue: new Date() },
  );

  protected readonly days = linkedSignal(() => this.getNextDays(this.forecastDays()));

  private readonly unitHour = translateSignal('time.hour');
  private readonly unitHourShort = translateSignal('time.hourShort');

  protected readonly sliderOptions = computed<Options>(() => ({
    ceil: this.timeService.selectedDayTimes().length - 1,
    animate: false,
    hideLimitLabels: true,
    ariaLabel: this.unitHour(),
    translate: (index: number): string => this.getDayPeriod(index, this.hourFormatter(), this.unitHourShort()),
  }));

  private readonly conclusionColors: Record<Conclusion, string> = {
    [Conclusion.Good]: 'success',
    [Conclusion.Fair]: 'warning',
    [Conclusion.Poor]: 'danger',
    [Conclusion.Unknown]: 'secondary',
  };

  protected readonly gradients = computed(() => {
    const hourlyConclusions = this.hourlyConclusions();

    if (!hourlyConclusions) {
      return this.days().map(() => 'var(--secondary-bg)');
    }

    const conclusionsByDay = this.forecastService.getHourlyConclusionsByDay(hourlyConclusions, this.days().length);

    return conclusionsByDay.map((conclusions) => {
      const colors = Object.values(conclusions).map((conclusion) => this.conclusionColors[conclusion]);

      return this.generateGradient(colors);
    });
  });

  protected readonly gradient = computed(() => this.gradients()[this.day()] ?? null);

  constructor() {
    toObservable(this.timeService.timezone)
      .pipe(
        switchMap(() =>
          timer(this.millisecondsUntilNextDay()).pipe(expand(() => timer(this.millisecondsUntilNextDay()))),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.days.set(this.getNextDays(this.forecastDays())));
  }

  protected onNowButtonClicked(): void {
    this.day.set(0);
    this.hour.set(this.timeService.currentTimeIndex());
  }

  private millisecondsUntilNextDay(): number {
    return this.timeService.millisecondsUntilNextDay();
  }

  private getNextDays(daysAhead: number): Date[] {
    return Array.from({ length: daysAhead }, (_, index) => this.timeService.getCalendarDateForDay(index));
  }

  private generateGradient(colors: string[], solidFraction: number = 0.25): string {
    if (colors.length === 0) {
      return 'var(--secondary-bg)';
    }

    const firstColor = colors[0];
    const lastColor = colors.at(-1);

    if (firstColor === undefined || lastColor === undefined) {
      return 'var(--secondary-bg)';
    }

    if (colors.length === 1) {
      return `var(--${firstColor}-bg)`;
    }

    type GradientStop = { color: string; position: string };

    const stops: GradientStop[] = [];
    const usableRange = 'calc(100% - var(--buffer) * 2)';

    for (let i = 0; i < colors.length; i++) {
      const color = colors[i];

      if (color === undefined) {
        continue;
      }

      const position = `calc(var(--buffer) + (${usableRange} / ${colors.length - 1}) * ${i})`;
      const nextColor = colors[i + 1];

      if (nextColor !== undefined) {
        const solidEnd = `calc(var(--buffer) + (${usableRange} / ${colors.length - 1}) * (${i} + ${solidFraction}))`;
        const transitionEnd = `calc(var(--buffer) + (${usableRange} / ${colors.length - 1}) * ${i + 1})`;

        stops.push({ color, position });
        stops.push({ color, position: solidEnd });
        stops.push({ color: nextColor, position: transitionEnd });
      } else {
        stops.push({ color, position });
        stops.push({ color, position: 'calc(100% - var(--buffer))' });
      }
    }

    stops.unshift({ color: firstColor, position: 'var(--buffer)' });
    stops.push({ color: lastColor, position: '100%' });

    const optimizedStops = stops.filter((stop, i, arr) => {
      const prev = arr[i - 1]?.color;
      const next = arr[i + 1]?.color;

      return !(prev === stop.color && next === stop.color);
    });

    return `linear-gradient(to right, ${optimizedStops
      .map((stop) => `var(--${stop.color}-bg) ${stop.position}`)
      .join(', ')})`;
  }

  private getDayPeriod(index: number, formatter: Intl.DateTimeFormat, unitHour: string): string {
    const date = this.timeService.selectedDayTimes()[index];

    if (!date) {
      return '';
    }

    const parts = formatter.formatToParts(date);
    const dayPeriod = parts.find((part) => part.type === 'dayPeriod')?.value;
    const hour = Number(parts.find((part) => part.type === 'hour')?.value);

    return dayPeriod ? formatter.format(date) : `${hour}${unitHour}`;
  }
}
