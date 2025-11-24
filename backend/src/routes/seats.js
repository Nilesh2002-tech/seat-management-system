const express = require('express');
const router = express.Router();
const Seat = require('../models/Seat');

// GET /api/seats - Get all seats with status
router.get('/', async (req, res) => {
  try {
    const seats = await Seat.getAllSeats();
    
    // Group seats by row for easier frontend consumption
    const seatMap = seats.reduce((acc, seat) => {
      if (!acc[seat.row_label]) {
        acc[seat.row_label] = [];
      }
      acc[seat.row_label].push(seat);
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: {
        seats: seats,
        seatMap: seatMap,
        summary: {
          total: seats.length,
          available: seats.filter(s => s.status === 'available' && s.lock_status === 'free').length,
          booked: seats.filter(s => s.status === 'booked').length,
          locked: seats.filter(s => s.lock_status === 'locked').length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching seats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch seats',
      error: error.message
    });
  }
});

// GET /api/seats/available - Get only available seats
router.get('/available', async (req, res) => {
  try {
    const seats = await Seat.getAvailableSeats();
    
    res.json({
      success: true,
      data: seats,
      count: seats.length
    });
  } catch (error) {
    console.error('Error fetching available seats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available seats',
      error: error.message
    });
  }
});

// POST /api/seats/lock - Lock seats temporarily
router.post('/lock', async (req, res) => {
  try {
    const { seatIds, userSession } = req.body;
    
    // Validation
    if (!seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'seatIds array is required'
      });
    }
    
    if (!userSession) {
      return res.status(400).json({
        success: false,
        message: 'userSession is required'
      });
    }
    
    // Lock seats
    const result = await Seat.lockSeats(seatIds, userSession);
    
    // Get locked seat details
    const seatDetails = await Seat.getSeatsByIds(seatIds);
    
    res.json({
      success: true,
      message: 'Seats locked successfully',
      data: {
        lockedSeats: seatDetails,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes from now
        userSession: userSession
      }
    });
    
  } catch (error) {
    console.error('Error locking seats:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to lock seats',
      error: error.message
    });
  }
});

module.exports = router;