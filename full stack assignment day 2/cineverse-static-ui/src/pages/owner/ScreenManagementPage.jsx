import DashboardLayout from '../../components/DashboardLayout';
import { dashboardLinks, screens } from '../../data/mockData';

export default function ScreenManagementPage() {
  return (
    <DashboardLayout title="Theatre Owner" links={dashboardLinks.owner}>
      <section className="card">
        <div className="section-header">
          <div>
            <p className="eyebrow">Screen Management</p>
            <h1>Audis and Capacities</h1>
          </div>
          <button className="btn btn-primary">Add Screen</button>
        </div>
        <div className="select-grid">
          {screens.map((screen) => (
            <div key={screen.id} className="card option-card static-card">
              <h3>{screen.name}</h3>
              <p>{screen.type}</p>
              <p className="muted">Capacity: {screen.capacity}</p>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
