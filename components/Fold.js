export default function Fold({ side, open, controls, label, children, onClick, hidden }) {
  const action = `${open ? "Fold" : "Open"} ${label}`;
  const pointsLeft = side === "left" ? open : !open;
  const arrow = (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d={pointsLeft ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"} />
    </svg>
  );
  return (
    <button type="button" className="fold" aria-expanded={open} hidden={hidden}
      aria-controls={controls} aria-label={action} title={action} onClick={onClick}>
      {(!open || pointsLeft) && arrow}
      {open ? <span>Fold</span> : children}
      {open && !pointsLeft && arrow}
    </button>
  );
}
