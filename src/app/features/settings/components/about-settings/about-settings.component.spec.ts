import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AboutSettingsComponent } from './about-settings.component';

describe('AboutSettingsComponent', () => {
  let component: AboutSettingsComponent;
  let fixture: ComponentFixture<AboutSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AboutSettingsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
