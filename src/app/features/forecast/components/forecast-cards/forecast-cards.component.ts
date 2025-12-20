import { NgComponentOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ForecastService } from '../../services/forecast/forecast.service';

@Component({
  selector: 'app-forecast-cards',
  imports: [NgComponentOutlet],
  templateUrl: './forecast-cards.component.html',
  styleUrl: './forecast-cards.component.scss',
})
export class ForecastCardsComponent {
  protected readonly cards = inject(ForecastService).cards;
}
