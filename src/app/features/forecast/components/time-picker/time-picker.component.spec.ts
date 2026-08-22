import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimePickerComponent],
    })
      .overrideComponent(TimePickerComponent, { set: { template: '' } })
      .compileComponents();

    fixture = TestBed.createComponent(TimePickerComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
