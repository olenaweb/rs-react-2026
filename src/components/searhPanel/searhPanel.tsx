import { useState } from 'react';
import ErrorTestButton from '../error/ErrorTestButton';
import type { Units } from '../../types/types';


interface SearhPanelProps {
  onSearch?: (city: string, units: Units) => void;
}

export default function SearhPanel({ onSearch }: SearhPanelProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedCity = city.trim();

    if (!normalizedCity) {
      return;
    }

    onSearch?.(normalizedCity, units);
  };

  return (
    <section className="search-panel" aria-label="Search area">
      <h3>Choose a city to view the weather.</h3>
      <form className="search-panel-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Enter city"
          aria-label="City name"
        />
        <select
          value={units}
          onChange={(event) => setUnits(event.target.value as Units)}
          aria-label="Units"
        >
          <option value="metric">metric</option>
          <option value="imperial">imperial</option>
        </select>
        <button type="submit" disabled={!city.trim()}>
          Search
        </button>
      </form>
      <div className="search-panel-actions">
        <ErrorTestButton />
      </div>
    </section>
  );
}
