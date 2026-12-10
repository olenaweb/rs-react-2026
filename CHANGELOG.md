# Decision log

## 2026-12-09 — Weather app implementation plan

- **Did:** Created a plan based on the requirements shared in chat; implementation has not started. The project already includes Vite + React + TypeScript, Oxlint/Oxfmt, Husky, Vitest/RTL, and Playwright. `docs/TASK.md` has not been updated.
- **Options considered:** For the saved-location collection: `useReducer` or `useState`; for persistence logic: a dedicated custom hook or keeping it alongside the component; for tests: component, hook, and reducer tests with RTL/Vitest and mocked external requests. Criteria: cohesion of `idle/loading/success/error` transitions, purity and testability of updates, user-visible behavior, and maintainability. The reading index in `docs/README.md` is currently empty.
- **Decision & justification:** Recorded the user-provided Open-Meteo endpoint (coordinates 52.52, 13.41; `current=temperature_2m,wind_speed_10m`; hourly temperature, humidity, and wind speed) and a one-week period starting from the current date. No rationale for the period choice was provided. The choice of `useReducer`/`useState`, custom-hook boundaries, testing strategy, and hourly forecast presentation remains open.
- **Concepts explained:** A forecast endpoint with fixed coordinates does not search for a city by itself; the city-search requirement needs a way to resolve a city to coordinates before requesting its weather. For the weekly view, the hourly-data presentation, units, and handling of current conditions versus the forecast need to be agreed.
- **TODO:** 1) Clarify city search and the source of coordinates. 2) Choose component structure and forecast presentation. 3) Discuss `useReducer` or `useState`, `useLocalStorage` boundaries, and the testing strategy. 4) Implement data handling and UI in small, verifiable steps. 5) Run checks and prepare deployment.

## 2026-12-10 — Review of types and local storage hook

- **Did:** Reviewed `src/types/types.tsx` and `src/utils/useLocalStorage.tsx`; no code changes were made.
- **Options considered:** For persisted JSON, trust a type assertion or validate the parsed array at runtime; for storage errors, allow exceptions to propagate or handle them; consider how the hook should behave if its key changes. Criteria: runtime safety, resilience to unavailable/full storage, and consistency between state and storage. No implementation option was selected in this review.
- **Decision & justification:** Deferred by student — first try requesting the API data, then return to the review notes and decide how to address them.
- **Concepts explained:** Type assertions do not validate runtime data. `localStorage` access can fail, and changing a hook's key does not automatically reinitialize its state. The saved-location array could also use a plural variable name; the types currently omit hourly humidity and wind-speed data mentioned in the earlier plan, and API error/success response shapes should be considered together.
- **TODO:** After trying the API requests, revisit runtime validation, storage error behavior, key-change semantics, initial-array handling, naming, and completeness/accuracy of API response types. Confirm requirements when `docs/TASK.md` is populated.
