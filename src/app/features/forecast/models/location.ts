export interface UserLocation {
  latitude: number;
  longitude: number;
}

export interface ForecastLocation extends UserLocation {
  id: number;
  name: string;
  country: string;
  /** Area */
  admin1?: string;
}
