import { Routes } from '@angular/router';
import { ForecastPageComponent } from './features/forecast/pages/forecast-page/forecast-page.component';

export const routes: Routes = [
  { path: '', component: ForecastPageComponent },
  { path: '**', redirectTo: '' },
];
