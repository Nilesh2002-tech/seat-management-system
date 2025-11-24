import React, { useState, useEffect } from 'react';

function App() {
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3004/api/seats')
      .then(res => res.json())
      .then(data => setSeats(data.data.seats))
      .catch(err => console.error(err));
  }, []);

  const handleSeatClick = (seat) => {
    if (seat.status !== 'available') return;
    
    setSelectedSeats(prev => 
      prev.includes(seat.id) 
        ? prev.filter(id => id !== seat.id)
        : [...prev, seat.id]
    );
  };

  return (
    <div style={{padding: '20px'}}>
      <h1>🎭 Seat Booking</h1>
      <p>Selected: {selectedSeats.length} seats</p>
      
      <div style={{display: 'grid', gap: '10px', maxWidth: '600px'}}>
        {['A','B','C','D','E','F','G','H','I','J'].map(row => (
          <div key={row} style={{display: 'flex', gap: '5px', alignItems: 'center'}}>
            <span style={{width: '20px', fontWeight: 'bold'}}>{row}</span>
            {seats.filter(s => s.row_label === row).map(seat => (
              <button
                key={seat.id}
                onClick={() => handleSeatClick(seat)}
                style={{
                  width: '30px',
                  height: '30px',
                  fontSize: '10px',
                  backgroundColor: 
                    seat.status === 'booked' ? '#f44336' :
                    selectedSeats.includes(seat.id) ? '#2196f3' : '#4caf50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: seat.status === 'available' ? 'pointer' : 'not-allowed'
                }}
                disabled={seat.status !== 'available'}
              >
                {seat.seat_number}
              </button>
            ))}
          </div>
        ))}
      </div>
      
      <div style={{marginTop: '20px'}}>
        <div>🟢 Available 🔵 Selected 🔴 Booked</div>
        <div>Total seats: {seats.length}</div>
      </div>
    </div>
  );
}

export default App;