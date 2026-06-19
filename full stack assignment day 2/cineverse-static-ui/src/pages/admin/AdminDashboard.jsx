import DashboardLayout from '../../components/DashboardLayout';
import StatCards from '../../components/StatCards';
import { adminStats, dashboardLinks } from '../../data/mockData';

export default function AdminDashboard() {
  return (
    <DashboardLayout title="Platform Admin" links={dashboardLinks.admin}>
      <section className="hero card gradient-card">
        <div>
          <p className="eyebrow">Admin Dashboard</p>
          <h1>Control platform-wide operations</h1>
          <p>Track user growth, theatre onboarding, approvals, and performance metrics with reusable dashboard components.</p>
        </div>
      </section>
      <StatCards items={adminStats} />
    </DashboardLayout>
  );
}
