# Cineverse cinema preview
Original, fictional movie and cinema catalog. The production-readiness branch and legacy backend remain unchanged. The feature branch adds an independent cinema service (backend/src/cinema-server.js) and an additive schema (backend/cinema.sql). The old React implementation is retained in frontend/src/LegacyApp.js.
 
Backend: set DATABASE_URL to an empty isolated preview database, then use node src/cinema-migrate.js && node src/cinema-server.js from backend/. Frontend: set REACT_APP_CINEMA_API_URL to the preview Render URL; npm install --legacy-peer-deps && npm run build from frontend/.
 
Showtimes are generated for the next seven days in IST. Each show has an independent seat inventory. A five-minute hold uses PostgreSQL row locks and server-side price computation; booking converts the exact hold to an immutable demo ticket within a transaction. Guest history is scoped to a random browser-local key, not an account. Clearing browser data loses access to that history. No payment processor or real cinema integration. Preview must not be used for real transactions; production requires account authentication, rate limiting, abuse prevention, observability and load testing.

## Cinematic discovery update

The React-only update adds an animated, manually controllable streaming spotlight, six curated Netflix titles, official YouTube trailer embeds, and outbound links to the corresponding Netflix India title pages. The streaming recommendations are intentionally distinct from the fictional booking catalog and never call booking APIs. The catalog is curated in frontend/src/Discovery.js, not fetched from a Netflix API. Trailer images are official YouTube thumbnails; playback is subject to the publisher's embed availability, with direct YouTube links as a fallback. Reduced-motion preferences disable automatic slideshow motion. Existing Render/Neon booking service and API contracts are unchanged.
