import DashboardLayout from '../../components/DashboardLayout';
import StatCards from '../../components/StatCards';
import { dashboardLinks, reports } from '../../data/mockData';

export default function ReportsPage() {
  return (
    <DashboardLayout title="Platform Admin" links={dashboardLinks.admin}>
      <section className="card">
        <p className="eyebrow">System Overview / Reports</p>
        <h1>Performance Insights</h1>
        <StatCards items={reports} />
        <div className="report-placeholder">
          <div className="bar" style={{ height: '55%' }} />
          <div className="bar" style={{ height: '82%' }} />
          <div className="bar" style={{ height: '68%' }} />
          <div className="bar" style={{ height: '91%' }} />
          <div className="bar" style={{ height: '74%' }} />
        </div>
      </section>
    </DashboardLayout>
  );
}
