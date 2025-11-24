// Mock data for development without database
const mockSeats = [];
const mockBookings = [];
const mockUsers = [];

// Generate 150 seats (10 rows x 15 seats)
const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
let seatId = 1;

rows.forEach((row, rowIndex) => {
  for (let seatNum = 1; seatNum <= 15; seatNum++) {
    let category, price;
    
    if (rowIndex < 2) { // A, B - Premium
      category = 'premium';
      price = 150.00;
    } else if (rowIndex < 6) { // C, D, E, F - Standard
      category = 'standard';
      price = 100.00;
    } else { // G, H, I, J - Economy
      category = 'economy';
      price = 75.00;
    }
    
    // Mark some seats as booked for demo
    let status = 'available';
    if ((row === 'A' && seatNum <= 2) || (row === 'C' && seatNum <= 2)) {
      status = 'booked';
    }
    
    mockSeats.push({
      id: seatId++,
      row_label: row,
      seat_number: seatNum,
      category,
      price,
      status,
      created_at: new Date().toISOString()
    });
  }
});

// Mock users
mockUsers.push(
  { id: 1, name: 'John Doe', email: 'john@example.com', phone: '+1234567890' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '+1234567891' }
);

// Mock bookings
mockBookings.push(
  {
    id: 1,
    user_id: 1,
    total_amount: 300.00,
    status: 'confirmed',
    booking_reference: 'BK001',
    seat_ids: [1, 2],
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    user_id: 2,
    total_amount: 200.00,
    status: 'confirmed',
    booking_reference: 'BK002',
    seat_ids: [31, 32],
    created_at: new Date().toISOString()
  }
);

module.exports = {
  mockSeats,
  mockBookings,
  mockUsers
};