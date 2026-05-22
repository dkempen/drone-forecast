import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'appDisplay',
})
export class DisplayPipe implements PipeTransform {
  transform(value: unknown, map?: Map<unknown, string>): string | unknown {
    return !map ? value : map.get(value);
  }
}
