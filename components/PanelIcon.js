// The divider marks the pane. The arrow points in the direction it will move.
export default function PanelIcon({ side, open }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <g transform={side === "right" ? "translate(24 0) scale(-1 1)" : undefined}>
        <path d="M9 4v16" />
        <path d={open ? "m17 9-3 3 3 3" : "m14 9 3 3-3 3"} />
      </g>
    </svg>
  );
}
