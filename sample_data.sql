-- Sample data for 150 seats (10 rows x 15 seats each)

-- Insert 150 seats with different categories and pricing
INSERT INTO seats (row_label, seat_number, category, price) VALUES
-- Row A (Premium - Front row)
('A', 1, 'premium', 150.00), ('A', 2, 'premium', 150.00), ('A', 3, 'premium', 150.00), ('A', 4, 'premium', 150.00), ('A', 5, 'premium', 150.00),
('A', 6, 'premium', 150.00), ('A', 7, 'premium', 150.00), ('A', 8, 'premium', 150.00), ('A', 9, 'premium', 150.00), ('A', 10, 'premium', 150.00),
('A', 11, 'premium', 150.00), ('A', 12, 'premium', 150.00), ('A', 13, 'premium', 150.00), ('A', 14, 'premium', 150.00), ('A', 15, 'premium', 150.00),

-- Row B (Premium)
('B', 1, 'premium', 150.00), ('B', 2, 'premium', 150.00), ('B', 3, 'premium', 150.00), ('B', 4, 'premium', 150.00), ('B', 5, 'premium', 150.00),
('B', 6, 'premium', 150.00), ('B', 7, 'premium', 150.00), ('B', 8, 'premium', 150.00), ('B', 9, 'premium', 150.00), ('B', 10, 'premium', 150.00),
('B', 11, 'premium', 150.00), ('B', 12, 'premium', 150.00), ('B', 13, 'premium', 150.00), ('B', 14, 'premium', 150.00), ('B', 15, 'premium', 150.00),

-- Row C (Standard)
('C', 1, 'standard', 100.00), ('C', 2, 'standard', 100.00), ('C', 3, 'standard', 100.00), ('C', 4, 'standard', 100.00), ('C', 5, 'standard', 100.00),
('C', 6, 'standard', 100.00), ('C', 7, 'standard', 100.00), ('C', 8, 'standard', 100.00), ('C', 9, 'standard', 100.00), ('C', 10, 'standard', 100.00),
('C', 11, 'standard', 100.00), ('C', 12, 'standard', 100.00), ('C', 13, 'standard', 100.00), ('C', 14, 'standard', 100.00), ('C', 15, 'standard', 100.00),

-- Row D (Standard)
('D', 1, 'standard', 100.00), ('D', 2, 'standard', 100.00), ('D', 3, 'standard', 100.00), ('D', 4, 'standard', 100.00), ('D', 5, 'standard', 100.00),
('D', 6, 'standard', 100.00), ('D', 7, 'standard', 100.00), ('D', 8, 'standard', 100.00), ('D', 9, 'standard', 100.00), ('D', 10, 'standard', 100.00),
('D', 11, 'standard', 100.00), ('D', 12, 'standard', 100.00), ('D', 13, 'standard', 100.00), ('D', 14, 'standard', 100.00), ('D', 15, 'standard', 100.00),

-- Row E (Standard)
('E', 1, 'standard', 100.00), ('E', 2, 'standard', 100.00), ('E', 3, 'standard', 100.00), ('E', 4, 'standard', 100.00), ('E', 5, 'standard', 100.00),
('E', 6, 'standard', 100.00), ('E', 7, 'standard', 100.00), ('E', 8, 'standard', 100.00), ('E', 9, 'standard', 100.00), ('E', 10, 'standard', 100.00),
('E', 11, 'standard', 100.00), ('E', 12, 'standard', 100.00), ('E', 13, 'standard', 100.00), ('E', 14, 'standard', 100.00), ('E', 15, 'standard', 100.00),

-- Row F (Standard)
('F', 1, 'standard', 100.00), ('F', 2, 'standard', 100.00), ('F', 3, 'standard', 100.00), ('F', 4, 'standard', 100.00), ('F', 5, 'standard', 100.00),
('F', 6, 'standard', 100.00), ('F', 7, 'standard', 100.00), ('F', 8, 'standard', 100.00), ('F', 9, 'standard', 100.00), ('F', 10, 'standard', 100.00),
('F', 11, 'standard', 100.00), ('F', 12, 'standard', 100.00), ('F', 13, 'standard', 100.00), ('F', 14, 'standard', 100.00), ('F', 15, 'standard', 100.00),

-- Row G (Economy)
('G', 1, 'economy', 75.00), ('G', 2, 'economy', 75.00), ('G', 3, 'economy', 75.00), ('G', 4, 'economy', 75.00), ('G', 5, 'economy', 75.00),
('G', 6, 'economy', 75.00), ('G', 7, 'economy', 75.00), ('G', 8, 'economy', 75.00), ('G', 9, 'economy', 75.00), ('G', 10, 'economy', 75.00),
('G', 11, 'economy', 75.00), ('G', 12, 'economy', 75.00), ('G', 13, 'economy', 75.00), ('G', 14, 'economy', 75.00), ('G', 15, 'economy', 75.00),

-- Row H (Economy)
('H', 1, 'economy', 75.00), ('H', 2, 'economy', 75.00), ('H', 3, 'economy', 75.00), ('H', 4, 'economy', 75.00), ('H', 5, 'economy', 75.00),
('H', 6, 'economy', 75.00), ('H', 7, 'economy', 75.00), ('H', 8, 'economy', 75.00), ('H', 9, 'economy', 75.00), ('H', 10, 'economy', 75.00),
('H', 11, 'economy', 75.00), ('H', 12, 'economy', 75.00), ('H', 13, 'economy', 75.00), ('H', 14, 'economy', 75.00), ('H', 15, 'economy', 75.00),

-- Row I (Economy)
('I', 1, 'economy', 75.00), ('I', 2, 'economy', 75.00), ('I', 3, 'economy', 75.00), ('I', 4, 'economy', 75.00), ('I', 5, 'economy', 75.00),
('I', 6, 'economy', 75.00), ('I', 7, 'economy', 75.00), ('I', 8, 'economy', 75.00), ('I', 9, 'economy', 75.00), ('I', 10, 'economy', 75.00),
('I', 11, 'economy', 75.00), ('I', 12, 'economy', 75.00), ('I', 13, 'economy', 75.00), ('I', 14, 'economy', 75.00), ('I', 15, 'economy', 75.00),

-- Row J (Economy - Back row)
('J', 1, 'economy', 75.00), ('J', 2, 'economy', 75.00), ('J', 3, 'economy', 75.00), ('J', 4, 'economy', 75.00), ('J', 5, 'economy', 75.00),
('J', 6, 'economy', 75.00), ('J', 7, 'economy', 75.00), ('J', 8, 'economy', 75.00), ('J', 9, 'economy', 75.00), ('J', 10, 'economy', 75.00),
('J', 11, 'economy', 75.00), ('J', 12, 'economy', 75.00), ('J', 13, 'economy', 75.00), ('J', 14, 'economy', 75.00), ('J', 15, 'economy', 75.00);

-- Sample users
INSERT INTO users (name, email, phone) VALUES
('John Doe', 'john@example.com', '+1234567890'),
('Jane Smith', 'jane@example.com', '+1234567891'),
('Mike Johnson', 'mike@example.com', '+1234567892');

-- Sample bookings (some seats already booked)
INSERT INTO bookings (user_id, total_amount, status, booking_reference) VALUES
(1, 300.00, 'confirmed', 'BK001'),
(2, 200.00, 'confirmed', 'BK002');

-- Link seats to bookings
INSERT INTO booking_seats (booking_id, seat_id) VALUES
(1, 1), (1, 2),  -- John booked A1, A2
(2, 31), (2, 32); -- Jane booked C1, C2

-- Update seat status for booked seats
UPDATE seats SET status = 'booked' WHERE id IN (1, 2, 31, 32);