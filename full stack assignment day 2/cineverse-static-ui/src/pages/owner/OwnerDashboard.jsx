import DashboardLayout from '../../components/DashboardLayout';
import StatCards from '../../components/StatCards';
import { dashboardLinks, ownerStats } from '../../data/mockData';

export default function OwnerDashboard() {
  return (
    <DashboardLayout title="Theatre Owner" links={dashboardLinks.owner}>
      <section className="hero card gradient-card">
        <div>
          <p className="eyebrow">Owner Dashboard</p>
          <h1>Monitor your theatre operations</h1>
          <p>Manage movies, shows, screens, and booking visibility through a structured static admin-style interface.</p>
        </div>
      </section>
      <StatCards items={ownerStats} />
    </DashboardLayout>
  );
}
