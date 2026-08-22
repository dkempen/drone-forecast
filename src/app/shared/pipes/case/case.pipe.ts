import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'case',
})
export class CasePipe implements PipeTransform {
  /**
   * Transforms a value according to the requested casing.
   * @param value The value to transform. Non-string values are converted to strings.
   * @param casing The casing format to apply. Defaults to `'original'`.
   * @returns The transformed string.
   */
  transform(value: string | undefined, casing: Case = 'original'): string {
    if (!value) return '';

    switch (casing) {
      case 'upper':
        return value.toUpperCase();
      case 'lower':
        return value.toLowerCase();
      case 'title':
        return value.replace(/\b\w/g, (char) => char.toUpperCase());
      case 'sentence':
        return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
      case 'original':
      default:
        return value;
    }
  }
}

export type Case = 'original' | 'upper' | 'lower' | 'title' | 'sentence';
