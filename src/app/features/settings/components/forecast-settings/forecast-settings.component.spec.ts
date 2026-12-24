import { CdkDrag, CdkDragDrop, CdkDragEnd, CdkDragStart, CdkDropList } from '@angular/cdk/drag-drop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';

import { ForecastType } from '../../../forecast/models/forecast';
import { LimitService } from '../../../forecast/services/limit/limit.service';
import { ForecastSetting } from '../../models/forecast-settings';
import { SettingsService } from '../../services/settings/settings.service';
import { ForecastSettingsComponent } from './forecast-settings.component';

describe('ForecastSettingsComponent', () => {
  let fixture: ComponentFixture<ForecastSettingsComponent>;

  const forecastRow = (forecast: ForecastType): HTMLTableRowElement => {
    const label = fixture.nativeElement.querySelector(`#forecast-label-${forecast}`) as HTMLElement | null;
    const row = label?.closest('tr') as HTMLTableRowElement | null;

    if (!row) {
      throw new Error(`Forecast row "${forecast}" was not found.`);
    }

    return row;
  };

  const forecastOrder = (): string[] =>
    Array.from(fixture.nativeElement.querySelectorAll('tbody tr') as NodeListOf<HTMLTableRowElement>).map((row) => {
      const label = row.querySelector('span[id^="forecast-label-"]') as HTMLElement | null;
      return label?.id.replace('forecast-label-', '') ?? '';
    });

  const dronePreset = (): HTMLSelectElement => {
    const select = fixture.nativeElement.querySelector('#drone-preset') as HTMLSelectElement | null;

    if (!select) {
      throw new Error('Drone preset selector was not found.');
    }

    return select;
  };

  const selectPreset = (name: string): void => {
    const select = dronePreset();
    select.value = name;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    TestBed.tick();
    fixture.detectChanges();
  };

  const thresholdInput = (id: string): HTMLInputElement => {
    const input = fixture.nativeElement.querySelector(`#${id}`) as HTMLInputElement | null;

    if (!input) {
      throw new Error(`Threshold input "${id}" was not found.`);
    }

    return input;
  };

  beforeEach(async () => {
    localStorage.removeItem('settings');

    await TestBed.configureTestingModule({
      imports: [ForecastSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingsComponent);
    fixture.detectChanges();

    await fixture.whenStable();
  });

  afterEach(() => {
    document.body.classList.remove('forecast-settings-dragging');
    localStorage.removeItem('settings');
    vi.restoreAllMocks();
  });

  it('renders the forecast settings table', () => {
    expect(fixture.nativeElement.querySelector('table')).not.toBeNull();
    expect(forecastOrder()).toHaveLength(TestBed.inject(LimitService).cardSettings().length);
  });

  it('provides semantic table headers and accessible threshold names', () => {
    const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;

    expect(table.querySelector('#fair-heading')?.getAttribute('scope')).toBe('colgroup');
    expect(table.querySelector('#poor-heading')?.getAttribute('scope')).toBe('colgroup');
    expect(table.querySelector('#fair-lower-heading')?.getAttribute('scope')).toBe('col');
    expect(table.querySelector('#fair-upper-heading')?.getAttribute('scope')).toBe('col');
    expect(table.querySelector('#poor-lower-heading')?.getAttribute('scope')).toBe('col');
    expect(table.querySelector('#poor-upper-heading')?.getAttribute('scope')).toBe('col');

    const input = table.querySelector('#fair-lower-temperature') as HTMLInputElement;

    expect(input.getAttribute('aria-labelledby')).toBe('forecast-label-temperature fair-heading fair-lower-heading');

    expect(Array.from(input.closest('tr')?.children ?? []).some((child) => child.matches('th[scope="row"]'))).toBe(
      true,
    );
  });

  it('applies a drone preset and switches to custom when a related threshold changes', () => {
    const settings = TestBed.inject(SettingsService);

    selectPreset('DJI Mini 4 Pro');

    expect(settings.settings().drone).toBe('DJI Mini 4 Pro');
    expect(dronePreset().value).toBe('DJI Mini 4 Pro');
    expect(thresholdInput('fair-lower-temperature').value).toBe('-5');
    expect(thresholdInput('poor-lower-temperature').value).toBe('-10');
    expect(thresholdInput('fair-upper-temperature').value).toBe('35');
    expect(thresholdInput('poor-upper-temperature').value).toBe('40');
    expect(thresholdInput('fair-upper-windSpeed').value).toBe('30');
    expect(thresholdInput('poor-upper-windSpeed').value).toBe('38');

    const input = thresholdInput('fair-upper-temperature');
    input.value = '34';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    TestBed.tick();

    expect(settings.settings().drone).toBe('custom');
    expect(dronePreset().value).toBe('custom');
    expect(
      settings.settings().forecasts.find((setting) => setting.forecast === ForecastType.Temperature),
    ).toMatchObject({
      thresholds: {
        upper: { fair: 34, poor: 40 },
      },
    });

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}') as Record<string, unknown>;

    expect(persisted).not.toHaveProperty('drone');
  });

  it('does not switch to custom when an unrelated forecast threshold changes', () => {
    const settings = TestBed.inject(SettingsService);

    selectPreset('DJI Mini 4 Pro');

    const updateDrone = vi.spyOn(settings, 'updateDrone');
    const input = thresholdInput('poor-lower-visibility');

    input.value = '2';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(updateDrone).not.toHaveBeenCalled();
    expect(settings.settings().drone).toBe('DJI Mini 4 Pro');
    expect(settings.settings().forecasts.find((setting) => setting.forecast === ForecastType.Visibility)).toMatchObject(
      {
        thresholds: {
          lower: { fair: 3, poor: 2 },
        },
      },
    );
  });

  it('updates forecast visibility through its checkbox', () => {
    const settings = TestBed.inject(SettingsService);
    const checkbox = fixture.nativeElement.querySelector('#show-windDirection') as HTMLInputElement;

    checkbox.checked = false;
    checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(settings.settings().forecasts.find((setting) => setting.forecast === ForecastType.WindDirection)?.show).toBe(
      false,
    );
    expect(checkbox.checked).toBe(false);
  });

  it('sets the custom preset when selected', () => {
    const settings = TestBed.inject(SettingsService);

    selectPreset('DJI Mini 4 Pro');
    selectPreset('custom');

    expect(settings.settings().drone).toBe('custom');
    expect(dronePreset().value).toBe('custom');
  });

  it('moves a forecast down using its keyboard reorder control', () => {
    const before = forecastOrder();
    const temperatureIndex = before.indexOf(ForecastType.Temperature);
    const handle = forecastRow(ForecastType.Temperature).querySelector('.forecast-reorder-handle') as HTMLButtonElement;

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    });

    handle.dispatchEvent(event);
    fixture.detectChanges();

    expect(event.defaultPrevented).toBe(true);
    expect(forecastOrder()[temperatureIndex + 1]).toBe(ForecastType.Temperature);
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Temperature moved to position',
    );
  });

  it('does not reorder forecasts for unrelated keyboard keys or boundary moves', () => {
    const before = forecastOrder();

    const firstHandle = forecastRow(before[0] as ForecastType).querySelector(
      '.forecast-reorder-handle',
    ) as HTMLButtonElement;
    const firstUp = new KeyboardEvent('keydown', {
      key: 'ArrowUp',
      bubbles: true,
      cancelable: true,
    });

    firstHandle.dispatchEvent(firstUp);
    fixture.detectChanges();

    expect(firstUp.defaultPrevented).toBe(true);
    expect(forecastOrder()).toEqual(before);

    const lastHandle = forecastRow(before[before.length - 1] as ForecastType).querySelector(
      '.forecast-reorder-handle',
    ) as HTMLButtonElement;
    const lastDown = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    });

    lastHandle.dispatchEvent(lastDown);
    fixture.detectChanges();

    expect(lastDown.defaultPrevented).toBe(true);
    expect(forecastOrder()).toEqual(before);

    const temperatureHandle = forecastRow(ForecastType.Temperature).querySelector(
      '.forecast-reorder-handle',
    ) as HTMLButtonElement;
    const enter = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    });

    temperatureHandle.dispatchEvent(enter);
    fixture.detectChanges();

    expect(enter.defaultPrevented).toBe(false);
    expect(forecastOrder()).toEqual(before);
  });

  it('adds and removes drag styling through the drag directive events', () => {
    const drag = fixture.debugElement.query(By.directive(CdkDrag)).injector.get(CdkDrag);

    drag.started.emit({ source: drag } as CdkDragStart);

    expect(document.body.classList.contains('forecast-settings-dragging')).toBe(true);

    drag.ended.emit({ source: drag } as CdkDragEnd);

    expect(document.body.classList.contains('forecast-settings-dragging')).toBe(false);
  });

  it('reorders forecasts through the drop-list event', () => {
    const before = forecastOrder();
    const dropList = fixture.debugElement.query(By.directive(CdkDropList)).injector.get(CdkDropList);

    dropList.dropped.emit({
      previousIndex: 0,
      currentIndex: 1,
    } as CdkDragDrop<ForecastSetting[]>);

    fixture.detectChanges();

    expect(forecastOrder()[0]).toBe(before[1]);
    expect(forecastOrder()[1]).toBe(before[0]);
  });

  it('does not reorder forecasts when the dropped position is unchanged', () => {
    const before = forecastOrder();
    const dropList = fixture.debugElement.query(By.directive(CdkDropList)).injector.get(CdkDropList);

    dropList.dropped.emit({
      previousIndex: 0,
      currentIndex: 0,
    } as CdkDragDrop<ForecastSetting[]>);

    fixture.detectChanges();

    expect(forecastOrder()).toEqual(before);
  });

  it('cleans up drag styling when destroyed', () => {
    const drag = fixture.debugElement.query(By.directive(CdkDrag)).injector.get(CdkDrag);

    drag.started.emit({ source: drag } as CdkDragStart);

    expect(document.body.classList.contains('forecast-settings-dragging')).toBe(true);

    fixture.destroy();

    expect(document.body.classList.contains('forecast-settings-dragging')).toBe(false);
  });
});
