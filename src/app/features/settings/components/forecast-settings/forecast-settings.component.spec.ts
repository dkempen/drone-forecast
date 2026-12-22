import type { CdkDragDrop } from '@angular/cdk/drag-drop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ForecastType } from '../../../forecast/models/forecast';
import { LimitService } from '../../../forecast/services/limit/limit.service';
import { ForecastSetting } from '../../models/forecast-settings';
import { SettingsService } from '../../services/settings/settings.service';
import { ForecastSettingsComponent } from './forecast-settings.component';

describe('ForecastSettingsComponent', () => {
  let component: ForecastSettingsComponent;
  let fixture: ComponentFixture<ForecastSettingsComponent>;

  type ComponentInternals = {
    cardSettings: () => ForecastSetting[];
    reorderAnnouncement: () => string;
    getSetting: (forecast: unknown) => ForecastSetting | undefined;
    updateSetting: (forecast: ForecastSetting['forecast'], changes: Partial<ForecastSetting>) => void;
    selectDrone: (value: string) => void;
    updateShow: (forecast: ForecastSetting['forecast'], show: boolean) => void;
    moveSetting: (forecast: ForecastSetting['forecast'], forecastName: string, event: KeyboardEvent) => void;
    onDragStarted: () => void;
    onDragEnded: () => void;
    drop: (event: CdkDragDrop<ForecastSetting[]>) => void;
    ngOnDestroy: () => void;
  };

  const api = (): ComponentInternals => component as unknown as ComponentInternals;

  beforeEach(async () => {
    localStorage.removeItem('settings');

    await TestBed.configureTestingModule({
      imports: [ForecastSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ForecastSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    await fixture.whenStable();
  });

  afterEach(() => {
    document.body.classList.remove('forecast-settings-dragging');
    localStorage.removeItem('settings');
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('returns the matching forecast setting', () => {
    expect(api().getSetting(ForecastType.Temperature)).toBeDefined();
    expect(api().getSetting('unknown')).toBeUndefined();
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

    const row = input.closest('tr');

    expect(Array.from(row?.children ?? []).some((child) => child.matches('th[scope="row"]'))).toBe(true);
  });

  it('switches to custom when a temperature limit changes', () => {
    const settings = TestBed.inject(SettingsService);
    const updateDrone = vi.spyOn(settings, 'updateDrone');

    api().updateSetting(ForecastType.Temperature, { fairUpper: 30 });

    expect(updateDrone).toHaveBeenCalledWith('custom');
    expect(settings.settings().drone).toBe('custom');
    expect(
      settings.settings().forecasts.find((setting) => setting.forecast === ForecastType.Temperature),
    ).toMatchObject({
      fairUpper: 30,
    });
  });

  it('does not switch to custom when a non-limit setting changes', () => {
    const updateDrone = vi.spyOn(TestBed.inject(SettingsService), 'updateDrone');

    api().updateSetting(ForecastType.Temperature, { show: false });

    expect(updateDrone).not.toHaveBeenCalled();
  });

  it('does not switch to custom when an unrelated forecast limit changes', () => {
    const settings = TestBed.inject(SettingsService);
    const updateDrone = vi.spyOn(settings, 'updateDrone');

    api().updateSetting(ForecastType.WindGusts, { fairUpper: 30 });

    expect(updateDrone).not.toHaveBeenCalled();
    expect(settings.settings().forecasts.find((setting) => setting.forecast === ForecastType.WindGusts)).toMatchObject({
      fairUpper: 30,
    });
  });

  it('sets custom when the custom drone preset is selected', () => {
    const settings = TestBed.inject(SettingsService);
    const updateDrone = vi.spyOn(settings, 'updateDrone');

    api().selectDrone('custom');

    expect(updateDrone).toHaveBeenCalledWith('custom');
    expect(settings.settings().drone).toBe('custom');
  });

  it('ignores an unknown drone preset', () => {
    const settings = TestBed.inject(SettingsService);
    const updateDrone = vi.spyOn(settings, 'updateDrone');

    api().selectDrone('unknown drone');

    expect(updateDrone).not.toHaveBeenCalled();
  });

  it('updates forecast visibility', () => {
    const settings = TestBed.inject(SettingsService);

    api().updateShow(ForecastType.WindDirection, false);

    expect(settings.settings().forecasts.find((setting) => setting.forecast === ForecastType.WindDirection)?.show).toBe(
      false,
    );
  });

  it('ignores keyboard events other than ArrowUp and ArrowDown', () => {
    const before = api()
      .cardSettings()
      .map((setting) => setting.forecast);
    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });

    api().moveSetting(ForecastType.Temperature, 'Temperature', event);

    expect(event.defaultPrevented).toBe(false);
    expect(
      api()
        .cardSettings()
        .map((setting) => setting.forecast),
    ).toEqual(before);
  });

  it('does not move the first item above the start of the list', () => {
    const settings = api().cardSettings();
    const before = settings.map((setting) => setting.forecast);
    const event = new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true });

    api().moveSetting(settings[0].forecast, 'First', event);

    expect(event.defaultPrevented).toBe(true);
    expect(
      api()
        .cardSettings()
        .map((setting) => setting.forecast),
    ).toEqual(before);
  });

  it('does not move an unknown item', () => {
    const before = api()
      .cardSettings()
      .map((setting) => setting.forecast);
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });

    api().moveSetting('unknown' as ForecastType, 'Unknown', event);

    expect(event.defaultPrevented).toBe(true);
    expect(
      api()
        .cardSettings()
        .map((setting) => setting.forecast),
    ).toEqual(before);
  });

  it('does not move the last item beyond the end of the list', () => {
    const settings = api().cardSettings();
    const last = settings[settings.length - 1];
    const before = settings.map((setting) => setting.forecast);
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });

    api().moveSetting(last.forecast, 'Last', event);

    expect(event.defaultPrevented).toBe(true);
    expect(
      api()
        .cardSettings()
        .map((setting) => setting.forecast),
    ).toEqual(before);
  });

  it('moves an item down using the keyboard', () => {
    const settings = api().cardSettings();
    const first = settings[0];
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });

    api().moveSetting(first.forecast, 'First', event);

    expect(event.defaultPrevented).toBe(true);
    expect(api().cardSettings()[1].forecast).toBe(first.forecast);
    expect(api().reorderAnnouncement()).not.toBe('');
  });

  it('adds and removes drag styling', () => {
    api().onDragStarted();

    expect(document.body.classList.contains('forecast-settings-dragging')).toBe(true);

    api().onDragEnded();

    expect(document.body.classList.contains('forecast-settings-dragging')).toBe(false);
  });

  it('does not reorder items when the dropped position is unchanged', () => {
    const before = api()
      .cardSettings()
      .map((setting) => setting.forecast);

    api().drop({
      previousIndex: 0,
      currentIndex: 0,
    } as CdkDragDrop<ForecastSetting[]>);

    expect(
      api()
        .cardSettings()
        .map((setting) => setting.forecast),
    ).toEqual(before);
  });

  it('reorders items after a drag-and-drop operation', () => {
    const before = api().cardSettings();

    api().drop({
      previousIndex: 0,
      currentIndex: 1,
    } as CdkDragDrop<ForecastSetting[]>);

    const after = api().cardSettings();

    expect(after[0].forecast).toBe(before[1].forecast);
    expect(after[1].forecast).toBe(before[0].forecast);
  });

  it('cleans up drag styling when destroyed', () => {
    api().onDragStarted();

    expect(document.body.classList.contains('forecast-settings-dragging')).toBe(true);

    api().ngOnDestroy();

    expect(document.body.classList.contains('forecast-settings-dragging')).toBe(false);
  });

  it('applies and retains a drone preset until a related limit changes', () => {
    api().selectDrone('DJI Mini 4 Pro');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#drone-preset').value).toBe('DJI Mini 4 Pro');

    TestBed.tick();

    expect(JSON.parse(localStorage.getItem('settings') ?? '{}').drone).toBe('DJI Mini 4 Pro');

    const forecasts = TestBed.inject(LimitService).cardSettings();

    expect(forecasts.find((setting) => setting.forecast === ForecastType.Temperature)).toMatchObject({
      fairLower: -5,
      poorLower: -10,
      fairUpper: 35,
      poorUpper: 40,
    });

    expect(forecasts.find((setting) => setting.forecast === ForecastType.WindSpeed)).toMatchObject({
      fairUpper: 30,
      poorUpper: 38,
    });

    fixture.destroy();

    expect(TestBed.inject(SettingsService).settings().drone).toBe('DJI Mini 4 Pro');

    fixture = TestBed.createComponent(ForecastSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(TestBed.inject(SettingsService).settings().drone).toBe('DJI Mini 4 Pro');
    expect((component as unknown as { selectedDrone: () => string }).selectedDrone()).toBe('DJI Mini 4 Pro');
    expect(fixture.nativeElement.querySelector('#drone-preset').value).toBe('DJI Mini 4 Pro');

    api().updateSetting(ForecastType.Temperature, { fairUpper: 39 });

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#drone-preset').value).toBe('custom');

    TestBed.tick();

    const persisted = JSON.parse(localStorage.getItem('settings') ?? '{}');

    expect(persisted).not.toHaveProperty('drone');
    expect(TestBed.inject(SettingsService).settings().drone).toBe('custom');

    fixture.destroy();

    fixture = TestBed.createComponent(ForecastSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#drone-preset').value).toBe('custom');
  });
});
