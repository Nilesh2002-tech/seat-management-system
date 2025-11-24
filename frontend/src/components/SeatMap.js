import React from 'react';
import './SeatMap.css';

const SeatMap = ({ seats, selectedSeats, onSeatClick }) => {
  // Group seats by row
  const seatsByRow = seats.reduce((acc, seat) => {
    if (!acc[seat.row_label]) {
      acc[seat.row_label] = [];
    }
    acc[seat.row_label].push(seat);
    return acc;
  }, {});

  const getSeatStatus = (seat) => {
    if (seat.status === 'booked') return 'booked';
    if (seat.lock_status === 'locked') return 'locked';
    if (selectedSeats.includes(seat.id)) return 'selected';
    return 'available';
  };

  const getSeatClass = (seat) => {
    const status = getSeatStatus(seat);
    return `seat ${status} ${seat.category}`;
  };

  const canSelectSeat = (seat) => {
    return seat.status === 'available' && seat.lock_status === 'free';
  };

  return (
    <div className="seat-map">
      <div className="stage">STAGE</div>
      
      {Object.keys(seatsByRow).sort().map(rowLabel => (
        <div key={rowLabel} className="seat-row">
          <div className="row-label">{rowLabel}</div>
          <div className="seats">
            {seatsByRow[rowLabel]
              .sort((a, b) => a.seat_number - b.seat_number)
              .map(seat => (
                <button
                  key={seat.id}
                  className={getSeatClass(seat)}
                  onClick={() => canSelectSeat(seat) && onSeatClick(seat)}
                  disabled={!canSelectSeat(seat)}
                  title={`${seat.row_label}${seat.seat_number} - $${seat.price} (${seat.category})`}
                >
                  {seat.seat_number}
                </button>
              ))}
          </div>
        </div>
      ))}
      
      <div className="legend">
        <div className="legend-item">
          <div className="seat available"></div>
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="seat selected"></div>
          <span>Selected</span>
        </div>
        <div className="legend-item">
          <div className="seat locked"></div>
          <span>Locked</span>
        </div>
        <div className="legend-item">
          <div className="seat booked"></div>
          <span>Booked</span>
        </div>
      </div>
    </div>
  );
};

export default SeatMap;