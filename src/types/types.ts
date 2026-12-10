export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface Location {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface GeocodingResult {
	id: number;
	name: string;
	latitude: number;
	longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  admin1_id?: number;
  admin2_id?: number;
  admin3_id?: number;
  timezone?: string;
  population?: number;
  country_id?: number;
  country: string;
  admin1?: string;
  admin2?: string;
  admin3?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
	generationtime_ms: number;
}

export interface OpenMeteoErrorResponse {
  error: true;
  reason: string;
}

export interface SavedWeather {
  tempC: number;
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

export interface OpenMeteoCurrentData {
  time: string;
  interval: number;
  temperature_2m: number;
  weather_code: number;
}

export interface OpenMeteoCurrentUnits {
  temperature_2m: string;
  weather_code: string;
}

export interface OpenMeteoCurrentWeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: OpenMeteoCurrentData;
  current_units: OpenMeteoCurrentUnits;
}

export interface SearchResult {
  location: Location;
  units: Units;
  weather: SavedWeather;
}
