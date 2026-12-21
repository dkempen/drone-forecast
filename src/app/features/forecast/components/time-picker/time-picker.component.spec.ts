import { Component, EventEmitter, Input, Output, signal, type Signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ForecastService } from '../../services/forecast/forecast.service';

import { TimePickerComponent } from './time-picker.component';

// eslint-disable-next-line @angular-eslint/component-selector
@Component({ selector: 'ngx-slider', template: '' })
export class NgxSliderMockComponent {
  @Input() value = 0;
  @Input() options: unknown;
  @Output() valueChange = new EventEmitter<number>();
}

describe('TimePickerComponent', () => {
  let component: TimePickerComponent;
  let fixture: ComponentFixture<TimePickerComponent>;
  let getHourlyForDay: ReturnType<typeof vi.fn>;
  let days: WritableSignal<Date[]>;
  let gradients: Signal<string[]>;

  beforeEach(async () => {
    getHourlyForDay = vi.fn(() => ({}));

    await TestBed.configureTestingModule({
      imports: [TimePickerComponent],
      providers: [
        {
          provide: ForecastService,
          useValue: {
            hourlyConclusions: signal({}),
            getHourlyForDay,
          },
        },
      ],
    })
      .overrideComponent(TimePickerComponent, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(TimePickerComponent);
    component = fixture.componentInstance;

    days = Reflect.get(component, 'days') as WritableSignal<Date[]>;
    gradients = Reflect.get(component, 'gradients') as Signal<string[]>;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('recalculates gradients when the displayed dates change', () => {
    const currentDays = days();

    gradients();

    expect(getHourlyForDay).toHaveBeenCalledTimes(currentDays.length);

    days.set(currentDays.map((date) => new Date(date.getTime() + 1)));
    gradients();

    expect(getHourlyForDay).toHaveBeenCalledTimes(currentDays.length * 2);
  });
});
