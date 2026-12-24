import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Language } from '../../../../core/providers/i18n/i18n.provider';
import { SettingsService } from '../../services/settings/settings.service';
import { AppSettingsComponent } from './app-settings.component';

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

  it('renders the configured forecast and altitude options', () => {
    const forecastDays = fixture.nativeElement.querySelector('#daysAhead') as HTMLSelectElement;
    const assessmentAltitude = fixture.nativeElement.querySelector('#assessmentAltitude') as HTMLSelectElement;

    expect(Array.from(forecastDays.options).map((option) => option.value)).toEqual(['1', '3', '7', '14']);

    expect(Array.from(assessmentAltitude.options).map((option) => option.value)).toEqual(['10', '80', '120']);
  });

  it('renders Dutch as selected when it is the configured language', async () => {
    settingsService.updateAppSettings({ language: Language.Dutch });

    fixture.detectChanges();
    await fixture.whenStable();

    const language = fixture.nativeElement.querySelector('#language') as HTMLSelectElement;
    expect(language.value).toBe(Language.Dutch);
  });

  it('updates and renders the language when the selection changes', async () => {
    const language = fixture.nativeElement.querySelector('#language') as HTMLSelectElement;
    language.value = Language.Dutch;
    language.dispatchEvent(new Event('change'));

    fixture.detectChanges();
    await fixture.whenStable();

    expect(settingsService.settings().app.language).toBe(Language.Dutch);
    expect(language.value).toBe(Language.Dutch);
    expect(language.selectedOptions[0].textContent).toContain('Nederlands');
  });

  it('updates animations when the checkbox changes', () => {
    const animations = fixture.nativeElement.querySelector('#animations') as HTMLInputElement;
    animations.checked = false;
    animations.dispatchEvent(new Event('change'));

    expect(settingsService.settings().app.animations).toBe(false);
  });

  it('updates the seconds setting when the checkbox changes', () => {
    const showSeconds = fixture.nativeElement.querySelector('#showSeconds') as HTMLInputElement;
    showSeconds.checked = true;
    showSeconds.dispatchEvent(new Event('change'));

    expect(settingsService.settings().app.showSeconds).toBe(true);
  });

  it('updates the assessment altitude when the selection changes', () => {
    const assessmentAltitude = fixture.nativeElement.querySelector('#assessmentAltitude') as HTMLSelectElement;
    assessmentAltitude.value = '80';
    assessmentAltitude.dispatchEvent(new Event('change'));

    expect(settingsService.settings().app.assessmentAltitude).toBe(80);
  });

  it('updates the additional altitude values setting when the checkbox changes', () => {
    const showOtherAltitudeValues = fixture.nativeElement.querySelector('#showOtherAltitudeValues') as HTMLInputElement;
    showOtherAltitudeValues.checked = true;
    showOtherAltitudeValues.dispatchEvent(new Event('change'));

    expect(settingsService.settings().app.showOtherAltitudeValues).toBe(true);
  });

  it('updates the forecast range when the selection changes', () => {
    const forecastDays = fixture.nativeElement.querySelector('#daysAhead') as HTMLSelectElement;
    forecastDays.value = '3';
    forecastDays.dispatchEvent(new Event('change'));

    expect(settingsService.settings().app.forecastDays).toBe(3);
  });
});
