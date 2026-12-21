import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingsService } from '../../services/settings/settings.service';
import { AppSettingsComponent } from './app-settings.component';

interface FormField<T> {
  (): {
    value: {
      set(value: T): void;
    };
  };
}

interface AppSettingsForm {
  forecastDays: FormField<string>;
  assessmentAltitude: FormField<string>;
  showOtherAltitudeValues: FormField<boolean>;
}

describe('AppSettingsComponent', () => {
  let fixture: ComponentFixture<AppSettingsComponent>;
  let settingsService: SettingsService;

  beforeEach(async () => {
    localStorage.removeItem('settings');

    await TestBed.configureTestingModule({
      imports: [AppSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AppSettingsComponent);
    settingsService = TestBed.inject(SettingsService);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  const getForm = (): AppSettingsForm => (fixture.componentInstance as unknown as { form: AppSettingsForm }).form;

  it('renders the configured forecast and altitude options', () => {
    const forecastDays = fixture.nativeElement.querySelector('#daysAhead') as HTMLSelectElement;
    const assessmentAltitude = fixture.nativeElement.querySelector('#assessmentAltitude') as HTMLSelectElement;

    expect(Array.from(forecastDays.options).map((option) => option.value)).toEqual(['1', '3', '7', '14']);

    expect(Array.from(assessmentAltitude.options).map((option) => option.value)).toEqual(['10', '80', '120']);
  });

  it('updates the assessment altitude when the form value changes', () => {
    getForm().assessmentAltitude().value.set('80');
    fixture.detectChanges();
    TestBed.tick();

    expect(settingsService.settings().app.assessmentAltitude).toBe(80);
  });

  it('updates the additional altitude values setting when the form value changes', () => {
    getForm().showOtherAltitudeValues().value.set(true);
    fixture.detectChanges();
    TestBed.tick();

    expect(settingsService.settings().app.showOtherAltitudeValues).toBe(true);
  });

  it('updates the forecast range when the form value changes', () => {
    getForm().forecastDays().value.set('3');
    fixture.detectChanges();
    TestBed.tick();

    expect(settingsService.settings().app.forecastDays).toBe(3);
  });
});
