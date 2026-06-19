import DashboardLayout from '../../components/DashboardLayout';
import { dashboardLinks, users } from '../../data/mockData';

export default function ManageUsersPage() {
  return (
    <DashboardLayout title="Platform Admin" links={dashboardLinks.admin}>
      <section className="card">
        <p className="eyebrow">Manage Users</p>
        <h1>User Directory</h1>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{user.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardLayout>
  );
}
