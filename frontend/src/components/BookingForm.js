import React, { useState } from 'react';
import './BookingForm.css';

const BookingForm = ({ selectedSeats, onBookingSubmit, loading }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onBookingSubmit(formData);
  };

  const totalAmount = selectedSeats.reduce((sum, seat) => sum + parseFloat(seat.price), 0);

  if (selectedSeats.length === 0) {
    return (
      <div className="booking-form-container">
        <div className="no-seats-message">
          <h3>Select seats to continue</h3>
          <p>Click on available seats in the seat map above to select them.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-form-container">
      <div className="selected-seats-summary">
        <h3>Selected Seats</h3>
        <div className="seats-list">
          {selectedSeats.map(seat => (
            <div key={seat.id} className="seat-item">
              <span className="seat-label">{seat.row_label}{seat.seat_number}</span>
              <span className="seat-category">({seat.category})</span>
              <span className="seat-price">${seat.price}</span>
            </div>
          ))}
        </div>
        <div className="total-amount">
          <strong>Total: ${totalAmount.toFixed(2)}</strong>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="booking-form">
        <h3>Booking Details</h3>
        
        <div className="form-group">
          <label htmlFor="name">Full Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            disabled={loading}
          />
        </div>

        <button 
          type="submit" 
          className="book-button"
          disabled={loading}
        >
          {loading ? 'Processing...' : `Book ${selectedSeats.length} Seat${selectedSeats.length > 1 ? 's' : ''}`}
        </button>
      </form>
    </div>
  );
};

export default BookingForm;