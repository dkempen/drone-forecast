export interface Weather {
  time: Date[];
  weatherCode: WeatherCode[];
  sun: Sun;
  temperature: HeightValues;
  precipitation: number[];
  windSpeed: HeightValues;
  windDirection: HeightValues;
  windGusts: number[];
  cloudCover: number[];
  visibility: number[];
}

export interface HeightValues {
  at10m: number[];
  at80m: number[];
  at120m: number[];
}

interface Sun {
  isDay: boolean[];
  rise: Date[];
  set: Date[];
}

export enum WeatherCode {
  ClearSky = 0,
  MainlyClear = 1,
  PartlyCloudy = 2,
  Overcast = 3,
  Fog = 45,
  DepositingRimeFog = 48,
  DrizzleLight = 51,
  DrizzleModerate = 53,
  DrizzleDense = 55,
  FreezingDrizzleLight = 56,
  FreezingDrizzleDense = 57,
  RainSlight = 61,
  RainModerate = 63,
  RainHeavy = 65,
  FreezingRainLight = 66,
  FreezingRainHeavy = 67,
  SnowSlight = 71,
  SnowModerate = 73,
  SnowHeavy = 75,
  SnowGrains = 77,
  RainShowerSlight = 80,
  RainShowerModerate = 81,
  RainShowerViolent = 82,
  SnowShowerSlight = 85,
  SnowShowerHeavy = 86,
  Thunderstorm = 95,
  ThunderstormWithSlightHail = 96,
  ThunderstormWithHeavyHail = 99,
}

export const weatherCodeDisplayNames: Map<WeatherCode, string> = new Map<WeatherCode, string>([
  [WeatherCode.ClearSky, 'Clear sky'],
  [WeatherCode.MainlyClear, 'Mainly clear'],
  [WeatherCode.PartlyCloudy, 'Partly cloudy'],
  [WeatherCode.Overcast, 'Overcast'],
  [WeatherCode.Fog, 'Fog'],
  [WeatherCode.DepositingRimeFog, 'Depositing rime fog'],
  [WeatherCode.DrizzleLight, 'Light drizzle'],
  [WeatherCode.DrizzleModerate, 'Moderate drizzle'],
  [WeatherCode.DrizzleDense, 'Dense drizzle'],
  [WeatherCode.FreezingDrizzleLight, 'Light freezing drizzle'],
  [WeatherCode.FreezingDrizzleDense, 'Dense freezing drizzle'],
  [WeatherCode.RainSlight, 'Slight rain'],
  [WeatherCode.RainModerate, 'Moderate rain'],
  [WeatherCode.RainHeavy, 'Heavy rain'],
  [WeatherCode.FreezingRainLight, 'Light freezing rain'],
  [WeatherCode.FreezingRainHeavy, 'Heavy freezing rain'],
  [WeatherCode.SnowSlight, 'Slight snow'],
  [WeatherCode.SnowModerate, 'Moderate snow'],
  [WeatherCode.SnowHeavy, 'Heavy snow'],
  [WeatherCode.SnowGrains, 'Snow grains'],
  [WeatherCode.RainShowerSlight, 'Slight rain shower'],
  [WeatherCode.RainShowerModerate, 'Moderate rain shower'],
  [WeatherCode.RainShowerViolent, 'Violent rain shower'],
  [WeatherCode.SnowShowerSlight, 'Slight snow shower'],
  [WeatherCode.SnowShowerHeavy, 'Heavy snow shower'],
  [WeatherCode.Thunderstorm, 'Thunderstorm'],
  [WeatherCode.ThunderstormWithSlightHail, 'Thunderstorm with slight hail'],
  [WeatherCode.ThunderstormWithHeavyHail, 'Thunderstorm with heavy hail'],
]);
