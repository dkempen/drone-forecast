import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { LocationComponent } from '../../../features/forecast/components/location/location.component';
import { LanguageComponent } from '../../../features/settings/components/language/language.component';

@Component({
  selector: 'app-header',
  imports: [LocationComponent, LanguageComponent, TranslocoPipe],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {}
