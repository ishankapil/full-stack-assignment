export default function Seat({ id, selected, occupied, onClick }) {
  return (
    <button
      type="button"
      className={`seat ${selected ? 'selected' : ''} ${occupied ? 'occupied' : ''}`}
      onClick={() => !occupied && onClick(id)}
      disabled={occupied}
      title={id}
    >
      {id}
    </button>
  );
}
