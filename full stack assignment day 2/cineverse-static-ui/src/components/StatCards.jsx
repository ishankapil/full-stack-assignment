export default function StatCards({ items = [] }) {
  return (
    <div className="stats-grid">
      {items.map((item) => (
        <div key={item.label} className="card stat-card">
          <p className="muted">{item.label}</p>
          <h2>{item.value}</h2>
          {item.trend ? <span className="trend">{item.trend}</span> : null}
        </div>
      ))}
    </div>
  );
}
