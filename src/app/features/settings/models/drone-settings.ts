export interface DroneSettings {
  name: string;
  minTemperature: number;
  maxTemperature: number;
  /** Maximum wind speed in km/h. */
  maxWindSpeed: number;
}

/**
 * Manufacturer operating limits; wind speeds converted from m/s to km/h.
 * Per-preset source links are intentionally omitted to avoid maintaining duplicate references.
 */
export const droneSettings = [
  { name: 'DJI Mini 2', minTemperature: 0, maxTemperature: 40, maxWindSpeed: 38 },
  { name: 'DJI Mini 3', minTemperature: -10, maxTemperature: 40, maxWindSpeed: 38 },
  { name: 'DJI Mini 3 Pro', minTemperature: -10, maxTemperature: 40, maxWindSpeed: 38 },
  { name: 'DJI Mini 4 Pro', minTemperature: -10, maxTemperature: 40, maxWindSpeed: 38 },
] as const satisfies readonly DroneSettings[];

export type DronePresetSelection = (typeof droneSettings)[number]['name'] | 'custom';
