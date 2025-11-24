-- Useful queries for seat management system

-- 1. Get all available seats with pricing
SELECT row_label, seat_number, category, price 
FROM seats 
WHERE status = 'available' 
ORDER BY row_label, seat_number;

-- 2. Seat availability summary by category
SELECT 
    category,
    COUNT(*) as total_seats,
    SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available,
    SUM(CASE WHEN status = 'booked' THEN 1 ELSE 0 END) as booked,
    SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) as reserved
FROM seats 
GROUP BY category;

-- 3. Revenue summary
SELECT 
    category,
    SUM(CASE WHEN status = 'booked' THEN price ELSE 0 END) as revenue,
    COUNT(CASE WHEN status = 'booked' THEN 1 END) as seats_sold
FROM seats 
GROUP BY category;

-- 4. User bookings with seat details
SELECT 
    u.name,
    u.email,
    b.booking_reference,
    b.total_amount,
    b.status,
    STRING_AGG(s.row_label || s.seat_number, ', ') as seats
FROM users u
JOIN bookings b ON u.id = b.user_id
JOIN booking_seats bs ON b.id = bs.booking_id
JOIN seats s ON bs.seat_id = s.id
GROUP BY u.id, u.name, u.email, b.id, b.booking_reference, b.total_amount, b.status;

-- 5. Find best available seats (front rows first)
SELECT row_label, seat_number, category, price
FROM seats 
WHERE status = 'available'
ORDER BY 
    CASE category 
        WHEN 'premium' THEN 1 
        WHEN 'standard' THEN 2 
        WHEN 'economy' THEN 3 
    END,
    row_label, 
    seat_number
LIMIT 10;

-- 6. Lock seats for a user session (example)
INSERT INTO seat_locks (seat_id, user_session, expires_at)
VALUES 
    (5, 'session_123', CURRENT_TIMESTAMP + INTERVAL '10 minutes'),
    (6, 'session_123', CURRENT_TIMESTAMP + INTERVAL '10 minutes');

-- 7. Check if seats are available or locked
SELECT 
    s.id,
    s.row_label,
    s.seat_number,
    s.status,
    CASE 
        WHEN sl.id IS NOT NULL AND sl.expires_at > CURRENT_TIMESTAMP THEN 'locked'
        ELSE 'free'
    END as lock_status
FROM seats s
LEFT JOIN seat_locks sl ON s.id = sl.seat_id
WHERE s.id IN (5, 6, 7, 8);

-- 8. Release expired locks and update seat status
DELETE FROM seat_locks WHERE expires_at < CURRENT_TIMESTAMP;

-- 9. Get seat map layout (for frontend)
SELECT 
    row_label,
    JSON_AGG(
        JSON_BUILD_OBJECT(
            'seat_number', seat_number,
            'id', id,
            'status', status,
            'category', category,
            'price', price
        ) ORDER BY seat_number
    ) as seats
FROM seats
GROUP BY row_label
ORDER BY row_label;