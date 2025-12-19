import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, Renderer2, viewChild } from '@angular/core';
import { ForecastService } from '../../services/forecast/forecast.service';
import { TimeService } from '../../services/time/time.service';

@Component({
  selector: 'app-time-picker',
  imports: [DatePipe, NgxSliderModule],
  templateUrl: './time-picker.component.html',
  styleUrl: './time-picker.component.scss',
})
export class TimePickerComponent {
  private readonly timeService = inject(TimeService);
  private readonly forecast = inject(ForecastService).forecast;
  protected readonly hour = this.timeService.hourNumber;
  protected readonly days = computed(() => {
    const now = this.timeService.time();
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  });

  protected readonly sliderOptions: Options = {
    floor: 0,
    ceil: 23,
    step: 1,
    hideLimitLabels: true,
    animate: false,
    translate: (x: number): string => `${x}H`,
  };

  sliderRoot = viewChild('hours');

  colors: string[] = [
    '#0b7e27',
    '#c24e00',
    '#a10a19',
    '#0b7e27',
    '#c24e00',
    '#a10a19',
    '#0b7e27',
    '#c24e00',
    '#a10a19',
    '#0b7e27',
    '#c24e00',
    '#a10a19',
    '#0b7e27',
    '#c24e00',
    '#a10a19',
    '#0b7e27',
    '#c24e00',
    '#a10a19',
    '#0b7e27',
    '#c24e00',
    '#a10a19',
    '#0b7e27',
    '#c24e00',
    '#a10a19',
  ];

  constructor(private renderer: Renderer2) {
    effect(() => {
      const element = (this.sliderRoot() as any).elementRef.nativeElement as HTMLElement;
      if (!element) return;
      const bar: HTMLElement | null = element.querySelector('.ngx-slider-full-bar > .ngx-slider-bar');
      if (bar) {
        this.renderer.setStyle(bar, 'background', this.generateGradient(this.colors));
      }
    });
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
