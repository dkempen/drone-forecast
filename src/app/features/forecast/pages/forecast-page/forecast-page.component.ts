import { Component } from '@angular/core';
import { ForecastCardsComponent } from '../../components/forecast-cards/forecast-cards.component';
import { SummaryCardComponent } from '../../components/summary-card/summary-card.component';
import { TimePickerComponent } from '../../components/time-picker/time-picker.component';

@Component({
  selector: 'app-forecast-page',
  imports: [SummaryCardComponent, ForecastCardsComponent, TimePickerComponent],
  templateUrl: './forecast-page.component.html',
  styleUrl: './forecast-page.component.scss',
})
export class ForecastPageComponent {}
