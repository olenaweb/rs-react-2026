import type { SavedLocation } from '../../types/types';

interface HistoryPanelProps {
  items: SavedLocation[];
  isLoading?: boolean;
  onRemove?: (id: string) => void;
  onRefetch?: (location: SavedLocation) => void;
}

const describeLocation = (location: SavedLocation): string => {
  if (location.status === 'error') {
    return location.error ?? 'Unknown error';
  }

  if (!location.weather) {
    return 'No weather data';
  }

  return `${location.weather.temp}\u00B0${location.units === 'metric' ? 'C' : 'F'}, code ${location.weather.code}`;
};

export default function HistoryPanel({
  items,
  isLoading = false,
  onRemove,
  onRefetch,
}: HistoryPanelProps) {
  return (
    <section className="history-panel card" aria-label="Saved locations panel">
      <h3>Saved locations</h3>
      {items.length === 0 && <p>No saved locations yet.</p>}
      {items.length > 0 && (
        <ul className="history-list">
          {items.map((item) => (
            <li className="history-item" key={item.id}>
              <div>
                <p>
                  <span className="bold">{item.name}</span> ({item.units})
                </p>
                <p className="history-meta">{describeLocation(item)}</p>
              </div>
              <div className="history-actions">
                <button
                  type="button"
                  onClick={() => onRefetch?.(item)}
                  disabled={isLoading}
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={() => onRemove?.(item.id)}
                  disabled={isLoading}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
