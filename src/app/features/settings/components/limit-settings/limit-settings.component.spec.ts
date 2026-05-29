import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LimitSettingsComponent } from './limit-settings.component';

describe('LimitSettingsComponent', () => {
  let component: LimitSettingsComponent;
  let fixture: ComponentFixture<LimitSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LimitSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LimitSettingsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
