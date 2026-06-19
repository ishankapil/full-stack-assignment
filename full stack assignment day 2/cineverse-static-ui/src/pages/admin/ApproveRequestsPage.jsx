import DashboardLayout from '../../components/DashboardLayout';
import { dashboardLinks, theatreRequests } from '../../data/mockData';

export default function ApproveRequestsPage() {
  return (
    <DashboardLayout title="Platform Admin" links={dashboardLinks.admin}>
      <section className="card">
        <p className="eyebrow">Approve / Reject Theatre Requests</p>
        <h1>Pending Onboarding Queue</h1>
        <div className="list-grid">
          {theatreRequests.map((request) => (
            <div key={request.id} className="list-item stacked">
              <div>
                <strong>{request.theatre}</strong>
                <p>{request.owner}</p>
                <p className="muted">{request.city} • {request.id}</p>
              </div>
              <div className="inline-actions">
                <button className="btn btn-primary">Approve</button>
                <button className="btn btn-secondary">Reject</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
}
