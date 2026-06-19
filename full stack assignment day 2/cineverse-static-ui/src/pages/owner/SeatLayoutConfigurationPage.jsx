import { useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import SeatGrid from '../../components/SeatGrid';
import { dashboardLinks, occupiedSeats } from '../../data/mockData';

export default function SeatLayoutConfigurationPage() {
  const [blockedSeats, setBlockedSeats] = useState(occupiedSeats.slice(0, 4));

  const toggleSeat = (seatId) => {
    setBlockedSeats((current) =>
      current.includes(seatId) ? current.filter((seat) => seat !== seatId) : [...current, seatId]
    );
  };

  return (
    <DashboardLayout title="Theatre Owner" links={dashboardLinks.owner}>
      <section className="card">
        <p className="eyebrow">Seat Layout Configuration</p>
        <h1>Configure blocked or premium seats</h1>
        <SeatGrid selectedSeats={blockedSeats} occupiedSeats={[]} onToggleSeat={toggleSeat} />
        <p className="muted">Selected seats in this screen represent blocked / custom configured positions in the mock UI.</p>
      </section>
    </DashboardLayout>
  );
}
