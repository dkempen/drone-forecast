import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeFlowComponent } from './time-flow.component';

describe('TimeFlowComponent', () => {
  let component: TimeFlowComponent;
  let fixture: ComponentFixture<TimeFlowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimeFlowComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TimeFlowComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
