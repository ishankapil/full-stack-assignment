import Seat from './Seat';
import { seatNumbers, seatRows } from '../data/mockData';

export default function SeatGrid({ selectedSeats, occupiedSeats, onToggleSeat }) {
  return (
    <div>
      <div className="screen">SCREEN THIS WAY</div>
      <div className="seat-grid-wrapper">
        <div className="seat-grid">
          {seatRows.map((row) =>
            seatNumbers.map((number) => {
              const seatId = `${row}${number}`;
              return (
                <Seat
                  key={seatId}
                  id={seatId}
                  selected={selectedSeats.includes(seatId)}
                  occupied={occupiedSeats.includes(seatId)}
                  onClick={onToggleSeat}
                />
              );
            })
          )}
        </div>
      </div>
      <div className="seat-legend">
        <span><i className="legend available" /> Available</span>
        <span><i className="legend selected" /> Selected</span>
        <span><i className="legend occupied" /> Occupied</span>
      </div>
    </div>
  );
}
