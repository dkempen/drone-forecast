import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Conclusion, ForecastType } from '../../models/forecast';
import { ForecastCardComponent } from './forecast-card.component';

describe('ForecastCardComponent', () => {
  let fixture: ComponentFixture<ForecastCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForecastCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastCardComponent);

    fixture.componentRef.setInput('card', {
      type: ForecastType.Precipitation,
    });
    fixture.componentRef.setInput('forecast', null);
    fixture.detectChanges();
  });

  it.each([
    [Conclusion.Good, 'theme-success'],
    [Conclusion.Fair, 'theme-warning'],
    [Conclusion.Poor, 'theme-danger'],
    [Conclusion.Unknown, 'theme-secondary'],
  ])('applies the matching status class for %s', (conclusion, expectedClass) => {
    fixture.componentRef.setInput('forecast', {
      value: 10,
      conclusion,
    });
    fixture.detectChanges();

    const article = fixture.nativeElement.querySelector('article');

    expect(article.classList.contains(expectedClass)).toBe(true);
  });

  it('shows the loading placeholder when no forecast is available', () => {
    const article = fixture.nativeElement.querySelector('article');

    expect(article.classList.contains('placeholder-pulse')).toBe(true);
  });

  it('removes the loading placeholder when forecast data becomes available', () => {
    fixture.componentRef.setInput('forecast', {
      value: 10,
      conclusion: Conclusion.Good,
    });
    fixture.detectChanges();

    const article = fixture.nativeElement.querySelector('article');

    expect(article.classList.contains('placeholder-pulse')).toBe(false);
  });
});
