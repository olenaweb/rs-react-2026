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

## 2026-12-12 — Weather request and persistence progress

- **Did:** Recorded the completed progress reported by the student and confirmed in the current code: the request is initiated from `App` with `useEffect`; loading/error state and `Loader` are connected; the result is temporarily logged and shown as a last-request summary; temperature is stored as `temp` in the selected units; saved locations are persisted through `useLocalStorage`; and the effect uses `AbortController` plus an active flag to ignore stale responses.
- **Options considered:** For the next UI slice, keep `App` as the owner of the current result and saved-history state, or move some state/behavior into child components. Criteria: a single source of truth, clear ownership of refresh/delete actions, and avoiding duplicate persistence. No implementation option was selected in this session.
- **Decision & justification:** Unresolved (not student's call) — the student requested feedback on the proposed plan but has not yet selected component boundaries or justified a choice.
- **Concepts explained:** Weather-code presentation should cover all values returned by the API, not only codes 0–3; request time (`fetchedAt`) and API observation time are distinct; refresh must reuse the selected units and location coordinates; localStorage updates should flow from the shared state owner.
- **TODO:** Decide and justify component boundaries and whether to show request timestamp or observation timestamp; then implement the presentation and history actions in small slices. `docs/TASK.md` currently contains only its title, so confirm/populate assignment requirements before treating this plan as the full specification.

## 2026-12-12 — Decisions on weather state model

- **Did:** Recorded the student's decisions for the upcoming saved-locations UI; no implementation changes were made.
- **Options considered:** Temperature field could retain the example name `tempC` or use a unit-neutral name such as `temp`; saved-list transitions could use `useState` or `useReducer`; testing strategy could be finalized now or revisited after implementation. Criteria/readings: preserve the actual selected-unit value without implying Celsius conversion; compare state-update complexity and testability (`docs/README.md` → Hooks); plan behavior-focused Vitest/RTL tests and mocked external calls (`docs/README.md` → Testing).
- **Decision & justification:** The student chose `temp` because it stores the returned temperature in the selected units without conversion; chose `useState` because it is sufficient for the current scope; deferred the test-strategy decision until implementation is complete.
- **Concepts explained:** `tempC` was an example in the assignment's data shape, not a mandatory field name; a neutral field name avoids falsely claiming Celsius when values may be imperial. The task's saved-location state remains the shared source for history and per-item lifecycle.
- **TODO:** Revisit test scope and strategy last, as requested; implement only after each upcoming design choice is made and recorded. Ensure the saved-location addition is an explicit user action, separate from a successful search.

## 2026-12-13 — Saved locations and persistence concept

- **Did:** Reviewed the proposed `WeatherPanel`/`HistoryPanel` flow against Features 4–6 in `docs/TASK.md`; no code changes were made.
- **Options considered:** The shared saved-location list can be owned by a parent component using `useLocalStorage`, or persistence could be placed inside `HistoryPanel`. Criteria: one source of truth, props-based list/actions, reusable persistence logic, and separation of current search results from saved items. Reading: `docs/TASK.md`, Features 4–6.
- **Decision & justification:** Unresolved (not student's call) — the user asked whether their interpretation matched the task; they have not selected or justified a component/state ownership option.
- **Concepts explained:** `useLocalStorage` can initialize React state from stored JSON and synchronize subsequent list changes back to storage. The parent can pass the list and handlers to `HistoryPanel`; successful search updates the current result but does not save it automatically, and removing a saved item need not clear the current weather result.
- **TODO:** Decide and justify where the shared list and persistence hook are owned before implementing this slice.

## 2026-12-14 — GitHub Pages base path fix

- **Did:** Updated Vite config for GitHub Pages deployment so production assets resolve under the repository path; no feature logic changed.
- **Options considered:** Keep default root-relative asset paths (`/assets/...`) or set an explicit Vite `base` for project pages (`/rs-react-2026/`). Criteria: where the app is hosted, actual asset URL resolution in production, and avoiding 404s for the JS bundle.
- **Decision & justification:** The student chose to apply the explicit `base` path fix after confirming that root-relative `/assets` returns 404 while `/rs-react-2026/assets` returns 200 in production.
- **Concepts explained:** GitHub project pages are served from a subpath, so root-relative asset links point to the wrong location unless `base` is configured.
- **TODO:** Rebuild and redeploy to `gh-pages`, then verify in browser devtools that `index.html` references `/rs-react-2026/assets/...` and no script 404s remain.
