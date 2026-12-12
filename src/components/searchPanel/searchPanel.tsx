import { useState } from 'react';
import ErrorTestButton from '../error/ErrorTestButton';
import type { Units } from '../../types/types';

interface SearchPanelProps {
  onSearch?: (city: string, units: Units) => void;
  isLoading?: boolean;
}

export default function SearchPanel({ onSearch, isLoading = false }: SearchPanelProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  return (
    <section className="search-panel" aria-label="Search area">
      <h3>Choose a city to view the weather.</h3>
      <form
        className="search-panel-form"
        onSubmit={(event) => {
          event.preventDefault();
          const normalizedCity = city.trim();

          if (!normalizedCity) {
            return;
          }

          onSearch?.(normalizedCity, units);
        }}
      >
        <input
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Enter city"
          aria-label="City name"
          disabled={isLoading}
        />
        <select
          value={units}
          onChange={(event) => setUnits(event.target.value as Units)}
          aria-label="Units"
          disabled={isLoading}
        >
          <option value="metric">metric</option>
          <option value="imperial">imperial</option>
        </select>
        <button type="submit" disabled={!city.trim() || isLoading}>
          Search
        </button>
      </form>
      <div className="search-panel-actions">
        <ErrorTestButton />
      </div>
    </section>
  );
}
