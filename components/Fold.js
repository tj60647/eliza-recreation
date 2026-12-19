export default function Fold({ side, open, controls, label, children, onClick }) {
  const action = `${open ? "Hide" : "View"} ${label}`;
  const pointsLeft = side === "left" ? open : !open;
  return (
    <button type="button" className={`fold fold-${side}`} aria-expanded={open}
      aria-controls={controls} aria-label={action} title={action} onClick={onClick}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d={pointsLeft ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"} />
      </svg>
      {!open && children && <span>{children}</span>}
    </button>
  );
}
