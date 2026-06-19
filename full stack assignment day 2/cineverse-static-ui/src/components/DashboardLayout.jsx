import Sidebar from './Sidebar';

export default function DashboardLayout({ title, links, children }) {
  return (
    <div className="dashboard-layout container">
      <Sidebar title={title} links={links} />
      <main className="dashboard-content">{children}</main>
    </div>
  );
}
