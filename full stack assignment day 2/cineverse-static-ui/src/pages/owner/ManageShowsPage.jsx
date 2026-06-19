import DashboardLayout from '../../components/DashboardLayout';
import { dashboardLinks, shows } from '../../data/mockData';

export default function ManageShowsPage() {
  return (
    <DashboardLayout title="Theatre Owner" links={dashboardLinks.owner}>
      <section className="card">
        <div className="section-header">
          <div>
            <p className="eyebrow">Manage Shows</p>
            <h1>Create or Update Timings</h1>
          </div>
          <button className="btn btn-primary">Add Showtime</button>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Show ID</th>
                <th>Movie ID</th>
                <th>Screen ID</th>
                <th>Date</th>
                <th>Time</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {shows.map((show) => (
                <tr key={show.id}>
                  <td>{show.id}</td>
                  <td>{show.movieId}</td>
                  <td>{show.screenId}</td>
                  <td>{show.date}</td>
                  <td>{show.time}</td>
                  <td>₹{show.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardLayout>
  );
}
