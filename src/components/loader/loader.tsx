import "./loader.css";

export default function Loader() {
  return (
    <output className="loader" aria-live="polite" aria-label="Loading weather data">
      <p>Loading...</p>
      <div className="loader-image" aria-hidden="true"></div>
    </output>
  );
}
