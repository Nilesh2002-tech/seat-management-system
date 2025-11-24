const API_BASE_URL = 'http://localhost:3004/api';

class ApiService {
  // Get all seats
  static async getSeats() {
    const response = await fetch(`${API_BASE_URL}/seats`);
    if (!response.ok) {
      throw new Error('Failed to fetch seats');
    }
    return response.json();
  }

  // Lock seats temporarily
  static async lockSeats(seatIds, userSession) {
    const response = await fetch(`${API_BASE_URL}/seats/lock`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        seatIds,
        userSession
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to lock seats');
    }

    return response.json();
  }

  // Create a booking
  static async createBooking(userId, seatIds, userSession) {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        seatIds,
        userSession
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create booking');
    }

    return response.json();
  }

  // Create a user (simplified - in real app you'd have proper user management)
  static async createUser(userData) {
    // For demo purposes, we'll create a user with a fixed ID
    // In a real app, you'd have a proper user registration endpoint
    return {
      id: Date.now(), // Simple ID generation for demo
      ...userData
    };
  }
}

export default ApiService;