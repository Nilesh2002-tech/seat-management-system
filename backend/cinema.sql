-- Additive cinema schema, intended for a separate preview database.
CREATE TABLE IF NOT EXISTS movies (
 id text PRIMARY KEY, title text NOT NULL, genre text NOT NULL, language text NOT NULL,
 duration integer NOT NULL, certificate text NOT NULL, synopsis text NOT NULL, theme text NOT NULL
);
CREATE TABLE IF NOT EXISTS cinemas (id text PRIMARY KEY, name text NOT NULL, city text NOT NULL, address text NOT NULL);
CREATE TABLE IF NOT EXISTS screens (id text PRIMARY KEY, cinema_id text NOT NULL REFERENCES cinemas(id), name text NOT NULL);
CREATE TABLE IF NOT EXISTS cinema_seats (
 id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, screen_id text NOT NULL REFERENCES screens(id),
 row_label text NOT NULL, seat_number integer NOT NULL, tier text NOT NULL, price integer NOT NULL CHECK(price>0),
 UNIQUE(screen_id,row_label,seat_number)
);
CREATE TABLE IF NOT EXISTS showtimes (
 id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, movie_id text NOT NULL REFERENCES movies(id),
 screen_id text NOT NULL REFERENCES screens(id), starts_at timestamptz NOT NULL,
 UNIQUE(screen_id,starts_at)
);
CREATE TABLE IF NOT EXISTS cinema_bookings (
 id uuid PRIMARY KEY, guest_hash text NOT NULL, showtime_id integer NOT NULL REFERENCES showtimes(id),
 customer_name text NOT NULL, total integer NOT NULL CHECK(total>0), created_at timestamptz NOT NULL DEFAULT now(),
 hold_id uuid NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS show_seats (
 showtime_id integer NOT NULL REFERENCES showtimes(id), seat_id integer NOT NULL REFERENCES cinema_seats(id),
 hold_id uuid, holder_hash text, expires_at timestamptz, booking_id uuid REFERENCES cinema_bookings(id),
 PRIMARY KEY(showtime_id,seat_id)
);
CREATE INDEX IF NOT EXISTS cinema_bookings_guest ON cinema_bookings(guest_hash,created_at DESC);
INSERT INTO movies VALUES
 ('signal','After the Signal','Sci-fi · Thriller','English',132,'UA 16+','A lone astronaut intercepts a signal that should not exist. With time running out, she must decide whether the voice is a warning or an invitation.','signal'),
 ('monsoon','Monsoon Letters','Romance · Drama','Hindi',118,'UA 13+','Two strangers in a rain-soaked city exchange anonymous letters, unaware that their lives have already crossed.','monsoon'),
 ('summit','Beyond the Summit','Adventure · Drama','English',124,'U','A young climber and an unlikely partner attempt a remote Himalayan ascent, discovering what it means to trust each other.','summit'),
 ('midnight','Midnight Circuit','Action · Mystery','Hindi',141,'UA 16+','A disgraced investigator races through a neon-lit city to unravel a conspiracy before dawn.','midnight'),
 ('orbit','The Little Orbit','Animation · Family','English',96,'U','A curious little robot journeys across the galaxy to bring a lost star home.','orbit'),
 ('coast','The Last Coast','Drama · Mystery','Marathi',110,'UA 13+','Returning to her quiet coastal town, a photographer finds that an old family secret has reshaped everything.','coast'),
 ('the-gray-man','The Gray Man','Action · Thriller','English',129,'UA 16+','A covert operative becomes the target of a global manhunt after uncovering a dangerous secret.','grayman')
ON CONFLICT DO NOTHING;
INSERT INTO cinemas VALUES ('aurora','Aurora Cinemas','Pune','Baner'),('metro','Metrohouse Cinema','Pune','Koregaon Park'),('studio','Studio Nine','Pune','Viman Nagar') ON CONFLICT DO NOTHING;
INSERT INTO screens SELECT c.id||'-'||n, c.id, 'Screen '||n FROM cinemas c CROSS JOIN generate_series(1,7) n ON CONFLICT DO NOTHING;
INSERT INTO cinema_seats(screen_id,row_label,seat_number,tier,price)
SELECT s.id,chr(64+r),n,CASE WHEN r<=2 THEN 'Premium' WHEN r<=5 THEN 'Classic' ELSE 'Economy' END,
 CASE WHEN r<=2 THEN 350 WHEN r<=5 THEN 250 ELSE 180 END
FROM screens s CROSS JOIN generate_series(1,8) r CROSS JOIN generate_series(1,12) n ON CONFLICT DO NOTHING;
