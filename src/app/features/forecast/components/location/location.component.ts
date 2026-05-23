import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-location',
  imports: [TranslocoPipe],
  templateUrl: './location.component.html',
  styleUrl: './location.component.scss',
})
export class LocationComponent {}
