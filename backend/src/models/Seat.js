const { mockSeats } = require('../mock-data');

// In-memory storage for locks
const seatLocks = new Map();

class Seat {
  // Get all seats with their current status
  static async getAllSeats() {
    // Clean expired locks
    const now = Date.now();
    for (const [key, lock] of seatLocks.entries()) {
      if (lock.expiresAt < now) {
        seatLocks.delete(key);
      }
    }
    
    return mockSeats.map(seat => ({
      ...seat,
      lock_status: seatLocks.has(seat.id) ? 'locked' : 'free'
    }));
  }

  // Get available seats only
  static async getAvailableSeats() {
    const now = Date.now();
    return mockSeats.filter(seat => 
      seat.status === 'available' && !seatLocks.has(seat.id)
    );
  }

  // Lock seats temporarily for a user session
  static async lockSeats(seatIds, userSession) {
    // Check if seats are available
    const unavailable = seatIds.filter(id => {
      const seat = mockSeats.find(s => s.id === id);
      return !seat || seat.status !== 'available' || seatLocks.has(id);
    });
    
    if (unavailable.length > 0) {
      throw new Error('Some seats are not available');
    }
    
    // Lock the seats
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
    seatIds.forEach(seatId => {
      seatLocks.set(seatId, { userSession, expiresAt });
    });
    
    return { success: true, message: 'Seats locked successfully' };
  }

  // Get seat details by IDs
  static async getSeatsByIds(seatIds) {
    return mockSeats.filter(seat => seatIds.includes(seat.id));
  }

  // Update seat status
  static async updateSeatStatus(seatIds, status) {
    seatIds.forEach(id => {
      const seat = mockSeats.find(s => s.id === id);
      if (seat) seat.status = status;
    });
    return mockSeats.filter(seat => seatIds.includes(seat.id));
  }
}

module.exports = Seat;