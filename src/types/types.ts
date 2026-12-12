export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface Location {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface GeocodingResponse {
  results?: Array<{
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    timezone?: string;
  }>;
}

export interface OpenMeteoErrorResponse {
  error: true;
  reason: string;
}

export interface SavedWeather {
  temp: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: SavedWeather;
  status: Status;
  error?: string;
}

export interface OpenMeteoCurrentWeatherResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
  };
}
