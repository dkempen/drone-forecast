import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'abbreviate',
  standalone: true,
})
export class AbbreviatePipe implements PipeTransform {
  /**
   * Abbreviates the first word at the onset of its second syllable.
   * @param value The string to abbreviate.
   * @returns The abbreviated string ending with a period, or an empty string if no valid word is found.
   */
  transform(value: string | undefined): string {
    const firstWord = value?.trim().split(/\s+/)[0] ?? '';
    if (!firstWord) return '';

    const match = firstWord.match(/^[^aeiouy]*[aeiouy]+[^aeiouy]*(?=[aeiouy])/i);
    return `${match?.[0] ?? firstWord}.`;
  }
}
