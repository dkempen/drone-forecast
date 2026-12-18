import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import '@angular/compiler';
import providers from './test-providers';

setupTestBed({ providers });

if (!Element.prototype.getAnimations) {
  Element.prototype.getAnimations = () => [];
}
