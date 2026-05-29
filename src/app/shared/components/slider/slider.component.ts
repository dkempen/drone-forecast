import { NgxSliderModule, Options } from '@angular-slider/ngx-slider';
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-slider',
  imports: [NgxSliderModule],
  templateUrl: './slider.component.html',
  styleUrl: './slider.component.scss',
})
export class SliderComponent {
  public value = input.required<number>();
  public options = input.required<Options>();
  public valueChange = output<number>();
}
