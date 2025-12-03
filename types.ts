export interface HourlyData {
  time: string;
  temp: number;
  condition: string; // e.g., "Skyet", "Sol", "Regn"
  windSpeed: string; // e.g., "5 m/s"
  windDirection: string; // e.g., "NV"
  precipChance: string; // e.g., "10%"
  uvIndex: number;
}

export interface DailyData {
  day: string; // e.g., "Mandag"
  date: string;
  minTemp: number;
  maxTemp: number;
  condition: string;
  hourly: HourlyData[];
}

export interface CurrentWeather {
  temp: number;
  condition: string;
  windSpeed: string;
  uvIndex: number;
  humidity: string;
  precipChance: string;
  feelsLike: number;
}

export interface WeatherData {
  locationName: string;
  current: CurrentWeather;
  hourly24: HourlyData[];
  daily7: DailyData[];
  groundingUrls?: string[];
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
  LOCATION_DENIED = 'LOCATION_DENIED'
}