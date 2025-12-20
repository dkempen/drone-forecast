import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { timer } from 'rxjs';
import { TimeService } from '../../services/time/time.service';

@Component({
  selector: 'app-time-picker',
  imports: [DatePipe, NgxSliderModule],
  templateUrl: './time-picker.component.html',
  styleUrl: './time-picker.component.scss',
})
export class TimePickerComponent {
  private readonly timeService = inject(TimeService);
  protected readonly hour = this.timeService.hourNumber;
  protected readonly day = this.timeService.dayNumber;
  protected readonly days = signal(this.getNextDays());
  protected readonly colors: string[] = ['#0b7e27'];
  protected readonly gradient = computed(() => this.generateGradient(this.colors));
  protected readonly sliderOptions: Options = {
    floor: 0,
    ceil: 23,
    step: 1,
    animate: false,
    hideLimitLabels: true,
    translate: (x: number): string => `${x}H`,
  };

  constructor() {
    const nextDay = new Date();
    nextDay.setHours(0, 0, 0, 0);
    const msUntilNextDay = nextDay.getTime() - new Date().getTime();
    const dayInMs = 60 * 60 * 1000;
    timer(msUntilNextDay, dayInMs).subscribe(() => this.days.set(this.getNextDays()));
  }

  private getNextDays() {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  }

  private generateGradient(colors: string[], solidFraction: number = 0.25): string {
    if (colors.length < 2) return colors[0] || '';

    const stops: string[] = [];
    const step = 100 / (colors.length - 1);

    for (let i = 0; i < colors.length; i++) {
      const position = step * i;

      if (i < colors.length - 1) {
        const solidEnd = position + step * solidFraction;
        const transitionEnd = position + step;

        // solid part
        stops.push(`${colors[i]} ${position}%`);
        stops.push(`${colors[i]} ${solidEnd}%`);

        // transition part
        stops.push(`${colors[i + 1]} ${transitionEnd}%`);
      } else {
        // last color
        stops.push(`${colors[i]} ${position}%`);
        stops.push(`${colors[i]} 100%`);
      }
    }

    return `linear-gradient(to right, ${stops.join(', ')})`;
  }
}
