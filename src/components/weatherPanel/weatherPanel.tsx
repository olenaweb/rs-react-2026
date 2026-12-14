import type { SavedLocation } from '../../types/types';

interface WeatherPanelProps {
  location: SavedLocation | null;
  isLoading?: boolean;
  isSaved?: boolean;
  onSave?: (location: SavedLocation) => void;
}

const getWeatherCodeLabel = (code: number): string => {
  if (code === 0) {
    return 'Clear sky';
  }

  if (code === 1) {
    return 'Mainly clear';
  }

  if (code === 2) {
    return 'Partly cloudy';
  }

  if (code === 3) {
    return 'Overcast';
  }

  return 'Unknown weather code';
};

const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString();
};

export default function WeatherPanel({
  location,
  isLoading = false,
  isSaved = false,
  onSave,
}: WeatherPanelProps) {
  const canShowWeather = location?.status === 'success' && Boolean(location.weather);

  return (
    <section className="weather-panel card" aria-label="Current weather panel">
      <h3>Current weather</h3>
      {isLoading && <p>Loading latest weather data...</p>}
      {!isLoading && !canShowWeather && (
        <p>No weather data yet. Search for a city.</p>
      )}
      {!isLoading && canShowWeather && location.weather && (
        <div className="weather-panel-content">
          <p>
            <span className="bold">City:</span> {location.name}
          </p>
          <p>
            <span className="bold">Coordinates:</span> {location.latitude.toFixed(3)},{' '}
            {location.longitude.toFixed(3)}
          </p>
          <p>
            <span className="bold">Temperature:</span> {location.weather.temp}&deg;
            {location.units === 'metric' ? 'C' : 'F'}
          </p>
          <p>
            <span className="bold">Code:</span> {location.weather.code} ({getWeatherCodeLabel(location.weather.code)})
          </p>
          <p>
            <span className="bold">Fetched:</span> {formatDate(location.weather.fetchedAt)}
          </p>
          <div className="weather-panel-actions">
            <button
              type="button"
              onClick={() => onSave?.(location)}
              disabled={isSaved || isLoading}
            >
              {isSaved ? 'Saved' : 'Save to history'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
