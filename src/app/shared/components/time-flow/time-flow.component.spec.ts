import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { LocaleService } from '../../../core/services/i10n/i10n.service';
import { setInput } from '../../util/test/test.util';
import { TimeFlowComponent } from './time-flow.component';

vi.mock('torph', () => ({
  TextMorph: class {
    private readonly element: HTMLElement;

    public constructor({ element }: { element: HTMLElement }) {
      this.element = element;
    }

    public update(value: string): void {
      this.element.textContent = value;
    }

    public destroy(): void {}
  },
}));

vi.mock('torph/plugins/odometer', () => ({
  odometer: () => ({
    name: 'odometer',
  }),
}));

describe('TimeFlowComponent', () => {
  let fixture: ComponentFixture<TimeFlowComponent>;
  let localeService: LocaleService;

  const value = new Date(2026, 5, 15, 13, 5, 9);

  const getDisplayedValues = (): number[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.text-morph__value') as NodeListOf<HTMLElement>).map((element) =>
      Number(element.textContent?.trim()),
    );

  const getSeparatorCount = (): number =>
    (fixture.nativeElement.querySelectorAll(':scope > span') as NodeListOf<HTMLSpanElement>).length;

  const getExpectedParts = (date: Date): number[] => {
    const parts = new Intl.DateTimeFormat(localeService.locale(), {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    }).formatToParts(date);

    return ['hour', 'minute', 'second'].map((type) => Number(parts.find((part) => part.type === type)?.value));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimeFlowComponent],
    }).compileComponents();

    localeService = TestBed.inject(LocaleService);
    fixture = TestBed.createComponent(TimeFlowComponent);

    setInput(fixture, 'value', value);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('renders hours and minutes without seconds by default', () => {
    const expected = getExpectedParts(value);

    expect(getDisplayedValues()).toEqual(expected.slice(0, 2));
    expect(getSeparatorCount()).toBe(1);
  });

  it('renders seconds when enabled', () => {
    setInput(fixture, 'showSeconds', true);
    fixture.detectChanges();

    expect(getDisplayedValues()).toEqual(getExpectedParts(value));
    expect(getSeparatorCount()).toBe(2);
  });

  it('updates the displayed time when the input changes', () => {
    const nextValue = new Date(2026, 5, 15, 18, 42, 30);

    setInput(fixture, 'showSeconds', true);
    setInput(fixture, 'value', nextValue);
    fixture.detectChanges();

    expect(getDisplayedValues()).toEqual(getExpectedParts(nextValue));
  });
});
