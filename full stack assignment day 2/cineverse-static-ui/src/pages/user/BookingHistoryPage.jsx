import DashboardLayout from '../../components/DashboardLayout';
import { bookingHistory, dashboardLinks } from '../../data/mockData';

export default function BookingHistoryPage() {
  return (
    <DashboardLayout title="Customer Panel" links={dashboardLinks.user}>
      <section className="card">
        <div className="section-header">
          <div>
            <p className="eyebrow">Booking History</p>
            <h1>Recent Bookings</h1>
          </div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Movie</th>
                <th>Theatre</th>
                <th>Showtime</th>
                <th>Seats</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookingHistory.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.movie}</td>
                  <td>{item.theatre}</td>
                  <td>{item.showtime}</td>
                  <td>{item.seats.join(', ')}</td>
                  <td>₹{item.total}</td>
                  <td><span className="badge success">{item.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardLayout>
  );
}
