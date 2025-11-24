const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import routes
const seatRoutes = require('./routes/seats');
const bookingRoutes = require('./routes/bookings');

// Using mock data for development

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: 'mock-data'
  });
});

// API Routes
app.use('/api/seats', seatRoutes);
app.use('/api/bookings', bookingRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Seat Management API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      seats: '/api/seats',
      availableSeats: '/api/seats/available',
      lockSeats: 'POST /api/seats/lock',
      bookings: '/api/bookings',
      createBooking: 'POST /api/bookings'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Mock cleanup for expired locks
const cleanupExpiredLocks = () => {
  console.log('Mock cleanup - expired locks cleared');
};

// Start cleanup interval
setInterval(cleanupExpiredLocks, 5 * 60 * 1000); // Every 5 minutes

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Seat Management API running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📖 API docs: http://localhost:${PORT}/`);
  
  // Run initial cleanup
  cleanupExpiredLocks();
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});