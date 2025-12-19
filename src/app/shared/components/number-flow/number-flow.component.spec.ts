import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NumberFlowComponent } from './number-flow.component';

describe('NumberFlowComponent', () => {
  let component: NumberFlowComponent;
  let fixture: ComponentFixture<NumberFlowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NumberFlowComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NumberFlowComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
