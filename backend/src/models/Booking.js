const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Booking {
  // Create a new booking
  static async createBooking(userId, seatIds, userSession) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Verify seats are locked by this session
      const lockQuery = `
        SELECT seat_id FROM seat_locks 
        WHERE seat_id = ANY($1) AND user_session = $2 AND expires_at > CURRENT_TIMESTAMP
      `;
      
      const lockedSeats = await client.query(lockQuery, [seatIds, userSession]);
      
      if (lockedSeats.rows.length !== seatIds.length) {
        throw new Error('Not all seats are locked by this session');
      }
      
      // Get seat details and calculate total
      const seatQuery = `
        SELECT id, price FROM seats WHERE id = ANY($1)
      `;
      
      const seats = await client.query(seatQuery, [seatIds]);
      const totalAmount = seats.rows.reduce((sum, seat) => sum + parseFloat(seat.price), 0);
      
      // Create booking
      const bookingReference = 'BK' + Date.now();
      const bookingQuery = `
        INSERT INTO bookings (user_id, total_amount, status, booking_reference)
        VALUES ($1, $2, $3, $4)
        RETURNING id, booking_reference, total_amount
      `;
      
      const booking = await client.query(bookingQuery, [userId, totalAmount, 'confirmed', bookingReference]);
      
      // Link seats to booking
      const bookingSeatQuery = `
        INSERT INTO booking_seats (booking_id, seat_id)
        VALUES ${seatIds.map((_, i) => `($1, $${i + 2})`).join(', ')}
      `;
      
      await client.query(bookingSeatQuery, [booking.rows[0].id, ...seatIds]);
      
      // Update seat status to booked
      await client.query('UPDATE seats SET status = $1 WHERE id = ANY($2)', ['booked', seatIds]);
      
      // Remove locks
      await client.query('DELETE FROM seat_locks WHERE seat_id = ANY($1)', [seatIds]);
      
      await client.query('COMMIT');
      
      return {
        bookingId: booking.rows[0].id,
        bookingReference: booking.rows[0].booking_reference,
        totalAmount: booking.rows[0].total_amount,
        seats: seats.rows
      };
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Get booking details
  static async getBookingById(bookingId) {
    const query = `
      SELECT 
        b.id,
        b.booking_reference,
        b.total_amount,
        b.status,
        b.created_at,
        u.name as user_name,
        u.email as user_email,
        JSON_AGG(
          JSON_BUILD_OBJECT(
            'seat_id', s.id,
            'row_label', s.row_label,
            'seat_number', s.seat_number,
            'category', s.category,
            'price', s.price
          )
        ) as seats
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN booking_seats bs ON b.id = bs.booking_id
      JOIN seats s ON bs.seat_id = s.id
      WHERE b.id = $1
      GROUP BY b.id, u.name, u.email
    `;
    
    const result = await pool.query(query, [bookingId]);
    return result.rows[0];
  }

  // Get all bookings
  static async getAllBookings() {
    const query = `
      SELECT 
        b.id,
        b.booking_reference,
        b.total_amount,
        b.status,
        b.created_at,
        u.name as user_name,
        u.email as user_email,
        COUNT(bs.seat_id) as seat_count
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN booking_seats bs ON b.id = bs.booking_id
      GROUP BY b.id, u.name, u.email
      ORDER BY b.created_at DESC
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }
}

module.exports = Booking;