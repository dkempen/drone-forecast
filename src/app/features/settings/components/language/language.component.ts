import { Component, inject, signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  NgbDropdown,
  NgbDropdownButtonItem,
  NgbDropdownItem,
  NgbDropdownMenu,
  NgbDropdownToggle,
} from '@ng-bootstrap/ng-bootstrap/dropdown';

@Component({
  selector: 'app-language',
  imports: [NgbDropdown, NgbDropdownToggle, NgbDropdownMenu, NgbDropdownItem, NgbDropdownButtonItem, TranslocoPipe],
  templateUrl: './language.component.html',
  styleUrl: './language.component.scss',
})
export class LanguageComponent {
  private readonly translocoService = inject(TranslocoService);
  protected currentLanguage = this.translocoService.activeLang;
  protected languages = signal<string[]>(this.translocoService.getAvailableLangs().map((x) => x.toString()));

  protected setLanguage(newLang: string) {
    this.translocoService.setActiveLang(newLang);
  }
}
