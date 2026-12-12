import type {
  GeocodingResponse,
  Location,
  OpenMeteoCurrentWeatherResponse,
  OpenMeteoErrorResponse,
  SavedLocation,
  SavedWeather,
  Units,
} from '../types/types';

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

const getTemperatureUnit = (units: Units): 'celsius' | 'fahrenheit' =>
  units === 'imperial' ? 'fahrenheit' : 'celsius';

const toErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Unknown error';
};

const toLocationId = (
  name: string,
  latitude: number,
  longitude: number,
  units: Units
): string => {
  return `${name.toLowerCase()}-${latitude.toFixed(4)}-${longitude.toFixed(4)}-${units}`;
};

const createPendingLocation = (name: string, units: Units): SavedLocation => ({
  id: `pending-${Date.now()}`,
  name,
  latitude: 0,
  longitude: 0,
  units,
  status: 'loading',
});

const withCoordinates = (
  location: SavedLocation,
  coordinates: Location,
  units: Units
): SavedLocation => ({
  ...location,
  id: toLocationId(
    coordinates.name,
    coordinates.latitude,
    coordinates.longitude,
    units
  ),
  name: coordinates.name,
  latitude: coordinates.latitude,
  longitude: coordinates.longitude,
});

const toSuccessLocation = (
  location: SavedLocation,
  weather: SavedWeather
): SavedLocation => ({
  ...location,
  weather,
  status: 'success',
  error: undefined,
});

const toErrorLocation = (
  location: SavedLocation,
  error: unknown
): SavedLocation => ({
  ...location,
  status: 'error',
  error: toErrorMessage(error),
});

const assertOpenMeteoError = (
  payload: unknown
): payload is OpenMeteoErrorResponse => {
  if (!payload || typeof payload !== 'object') {
    return false;
  }

  const candidate = payload as Partial<OpenMeteoErrorResponse>;
  return candidate.error === true && typeof candidate.reason === 'string';
};

export const getCoordinates = async (
  city: string,
  signal?: AbortSignal
): Promise<Location> => {
  const normalizedCity = city.trim();
  if (!normalizedCity) {
    throw new Error('City is empty');
  }

  const params = new URLSearchParams({
    name: normalizedCity,
    count: '1',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_BASE_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Geocoding request failed: ${response.status}`);
  }

  const payload: unknown = await response.json();

  if (assertOpenMeteoError(payload)) {
    throw new Error(payload.reason);
  }

  const geocoding = payload as GeocodingResponse;
  const firstResult = geocoding.results?.[0];

  if (!firstResult) {
    throw new Error('City not found');
  }

  return {
    name: firstResult.name,
    country: firstResult.country,
    latitude: firstResult.latitude,
    longitude: firstResult.longitude,
    timezone: firstResult.timezone,
  };
};

export const getCurrentWeather = async (
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal
): Promise<SavedWeather> => {
  const temperatureUnit = getTemperatureUnit(units);

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    timezone: 'auto',
    temperature_unit: temperatureUnit,
  });

  const response = await fetch(`${FORECAST_BASE_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Weather request failed: ${response.status}`);
  }

  const payload: unknown = await response.json();

  if (assertOpenMeteoError(payload)) {
    throw new Error(payload.reason);
  }

  const weatherResponse = payload as OpenMeteoCurrentWeatherResponse;
  const current = weatherResponse.current;

  if (
    !current ||
    typeof current.temperature_2m !== 'number' ||
    typeof current.weather_code !== 'number'
  ) {
    throw new Error('Invalid weather response');
  }

  return {
    temp: Number(current.temperature_2m.toFixed(1)),
    code: current.weather_code,
    fetchedAt: Date.now(),
  };
};

export const searchAndBuildLocation = async (
  city: string,
  units: Units,
  signal?: AbortSignal
): Promise<SavedLocation> => {
  const normalizedCity = city.trim();

  let baseLocation = createPendingLocation(normalizedCity, units);

  try {
    const coordinates = await getCoordinates(normalizedCity, signal);

    baseLocation = withCoordinates(baseLocation, coordinates, units);

    const weather = await getCurrentWeather(
      coordinates.latitude,
      coordinates.longitude,
      units,
      signal
    );

    return toSuccessLocation(baseLocation, weather);
  } catch (error) {
    return toErrorLocation(baseLocation, error);
  }
};

export const upsertSavedLocation = (
  items: SavedLocation[],
  nextLocation: SavedLocation
): SavedLocation[] => {
  const index = items.findIndex((item) => item.id === nextLocation.id);

  if (index === -1) {
    return [...items, nextLocation];
  }

  const copy = [...items];
  copy[index] = nextLocation;
  return copy;
};