import { NavLink } from 'react-router-dom';

export default function Sidebar({ title, links = [] }) {
  return (
    <aside className="sidebar">
      <div>
        <p className="eyebrow">Module</p>
        <h2>{title}</h2>
      </div>
      <div className="sidebar-links">
        {links.map((link) => (
          <NavLink key={link.path} to={link.path} className="sidebar-link">
            {link.label}
          </NavLink>
        ))}
      </div>
    </aside>
  );
}
