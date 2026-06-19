import DashboardLayout from '../../components/DashboardLayout';
import { dashboardLinks } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

export default function UserProfilePage() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Customer Panel" links={dashboardLinks.user}>
      <section className="card profile-grid">
        <div>
          <p className="eyebrow">Profile</p>
          <h1>{user?.name || 'Guest User'}</h1>
          <p className="muted">{user?.email}</p>
        </div>
        <div className="summary-list compact">
          <div><span>Preferred Language</span><strong>English</strong></div>
          <div><span>Favourite Genre</span><strong>Sci-Fi</strong></div>
          <div><span>Membership Tier</span><strong>Gold</strong></div>
          <div><span>Saved Payment Mode</span><strong>UPI</strong></div>
        </div>
      </section>
    </DashboardLayout>
  );
}
