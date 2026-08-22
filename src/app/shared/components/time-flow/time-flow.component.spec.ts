import { ComponentFixture, TestBed } from '@angular/core/testing';

import { setInput } from '../../util/test/test.util';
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
    setInput(fixture, 'value', new Date());
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
