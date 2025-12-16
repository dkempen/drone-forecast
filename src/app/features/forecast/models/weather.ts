export interface Weather {
  hourly: HourlyWeather;
  daily: DailyWeather;
}

export interface HourlyWeather {
  time: Date[];
  precipitationProbability: number[];
  weatherCode: WeatherCode[];
  isDay: boolean[];
  cloudCover: number[];
  visibility: number[];
  temperature: HeightValues;
  windSpeed: HeightValues;
  windDirection: HeightValues;
  windGusts: number[];
}

export interface HeightValues {
  at10m: number[];
  at80m: number[];
  at120m: number[];
}

export interface DailyWeather {
  time: Date[];
  sun: Sun;
}

export interface Sun {
  sunrise: Date[];
  sunset: Date[];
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
