import DashboardLayout from '../../components/DashboardLayout';
import { dashboardLinks, theatres } from '../../data/mockData';

export default function ManageTheatresPage() {
  return (
    <DashboardLayout title="Platform Admin" links={dashboardLinks.admin}>
      <section className="card">
        <p className="eyebrow">Manage Theatres</p>
        <h1>Theatre Directory</h1>
        <div className="list-grid">
          {theatres.map((theatre) => (
            <div key={theatre.id} className="list-item">
              <div>
                <strong>{theatre.name}</strong>
                <p className="muted">Owner: {theatre.owner}</p>
              </div>
              <span className={`badge ${theatre.status === 'Approved' ? 'success' : 'warning'}`}>{theatre.status}</span>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
