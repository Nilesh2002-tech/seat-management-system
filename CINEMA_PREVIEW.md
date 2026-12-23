# Cineverse cinema preview
Original, fictional movie and cinema catalog. The production-readiness branch and legacy backend remain unchanged. The feature branch adds an independent cinema service (backend/src/cinema-server.js) and an additive schema (backend/cinema.sql). The old React implementation is retained in frontend/src/LegacyApp.js.
 
Backend: set DATABASE_URL to an empty isolated preview database, then use node src/cinema-migrate.js && node src/cinema-server.js from backend/. Frontend: set REACT_APP_CINEMA_API_URL to the preview Render URL; npm install --legacy-peer-deps && npm run build from frontend/.
 
Showtimes are generated for the next seven days in IST. Each show has an independent seat inventory. A five-minute hold uses PostgreSQL row locks and server-side price computation; booking converts the exact hold to an immutable demo ticket within a transaction. Guest history is scoped to a random browser-local key, not an account. Clearing browser data loses access to that history. No payment processor or real cinema integration. Preview must not be used for real transactions; production requires account authentication, rate limiting, abuse prevention, observability and load testing.

## Cinematic discovery update

The React-only update adds an animated, manually controllable streaming spotlight, six curated Netflix titles, official YouTube trailer embeds, and outbound links to the corresponding Netflix India title pages. Streaming recommendations remain distinct from the demo booking catalog unless an explicit bookingId maps a title to a simulated cinema listing. The catalog is curated in frontend/src/Discovery.js, not fetched from a Netflix API. Trailer images are official YouTube thumbnails; playback is subject to the publisher's embed availability, with direct YouTube links as a fallback. Reduced-motion preferences disable automatic slideshow motion. The Render/Neon booking API contracts are unchanged.

## Gray Man booking and coming soon

The Gray Man is intentionally enabled for demo booking through its explicit movie ID (the-gray-man). Its simulated showtimes use screen 7 at each fictional cinema; the six original movies stay assigned to screens 1–6 by stable IDs. The migration only adds the movie, screens and seat inventory with ON CONFLICT DO NOTHING; it does not change or delete existing shows, holds or bookings. The streaming hero, gallery card and trailer modal route to this movie’s own showtimes.

The Coming Soon section includes studio-announced releases, official trailers/teasers and release windows; regional dates may vary. It hides entries after their announced release window and offers no cinema booking for upcoming titles. This is a curated catalog, not a live release feed. All tickets remain simulation-only.

## Auditorium and event discovery

The home spotlight prioritizes upcoming theatrical releases with studio trailers and teasers, followed by streaming titles. Coming Soon appears directly beneath it. The event discovery area offers curated, fictional sports, comedy, music, theatre, workshops, festivals and family experiences with local category filtering and browser-local saved events. All event imagery is illustrative. No real event schedules, ticket inventory or payments are integrated.

The seat view uses a curved cinema-screen visual, color-coded actual seat states, grouped prices, a center aisle, date/showtime controls, an accessible zoomable seat map and responsive booking summary. Changing showtime loads that show's inventory and clears selection. Selecting seats is local until checkout, when the existing backend transaction creates the five-minute hold. No backend or schema changes are needed.

## Expanded cinematic motion

The frontend now adds animated ambient lighting, layered featured-movie transitions, a timed slideshow indicator, viewport-triggered card entrances, fine-pointer card tilt and lighting, animated event favorites, seat-row arrivals and seat selection feedback, a live hold countdown bar and a finite celebration only after a confirmed demo booking. A persistent Motion control and system reduced-motion preference stop animations and automatic featured-movie advance. No booking API, database or payment changes.
