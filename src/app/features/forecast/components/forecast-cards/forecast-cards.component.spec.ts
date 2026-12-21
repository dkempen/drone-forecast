import { Component, input, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForecastSettingType } from '../../../settings/models/forecast-settings';
import { ForecastCard, ForecastType } from '../../models/forecast';
import { CardService } from '../../services/card/card.service';
import { ForecastCardsComponent } from './forecast-cards.component';

@Component({
  selector: 'app-test-forecast-card',
  standalone: true,
  template: '<span class="rendered-card">{{ card().type }}</span>',
})
class TestForecastCardComponent {
  readonly card = input.required<ForecastCard>();
}

describe('ForecastCardsComponent', () => {
  let fixture: ComponentFixture<ForecastCardsComponent>;
  let cards: ReturnType<typeof signal<ForecastCard[]>>;

  const createCard = (type: ForecastType, show: boolean): ForecastCard => ({
    component: TestForecastCardComponent,
    type,
    icon: 'bi-cloud',
    property: 'precipitation',
    setting: {
      forecast: type,
      setting: ForecastSettingType.None,
      show,
    },
  });

  beforeEach(async () => {
    cards = signal<ForecastCard[]>([
      createCard(ForecastType.Temperature, true),
      createCard(ForecastType.WindSpeed, false),
      createCard(ForecastType.Visibility, true),
    ]);

    await TestBed.configureTestingModule({
      imports: [ForecastCardsComponent],
      providers: [
        {
          provide: CardService,
          useValue: { cards },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastCardsComponent);
    fixture.detectChanges();
  });

  it('renders only enabled cards in their configured order', () => {
    const renderedCards = Array.from(
      fixture.nativeElement.querySelectorAll('.rendered-card') as NodeListOf<HTMLElement>,
    ).map((element) => element.textContent);

    expect(renderedCards).toEqual([ForecastType.Temperature, ForecastType.Visibility]);
  });

  it('updates the rendered cards when the configuration changes', () => {
    cards.set([createCard(ForecastType.WindSpeed, true)]);

    fixture.detectChanges();

    const renderedCards = Array.from(
      fixture.nativeElement.querySelectorAll('.rendered-card') as NodeListOf<HTMLElement>,
    ).map((element) => element.textContent);

    expect(renderedCards).toEqual([ForecastType.WindSpeed]);
  });
});
