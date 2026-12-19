import { useEffect, useMemo, useRef } from "react";
import Fold from "./Fold";

// Use the same one-based coordinates as the interpreter and the transcription.
export function replyLine(trace) {
  const last = trace?.steps.at(-1);
  return trace?.recalled?.line ?? last?.templateLine ?? last?.line ?? 1;
}

export default function ScriptPane({ source, script, open, selection, select, close }) {
  const active = useRef(null);
  const listing = useRef(null);
  const lastShown = useRef(null);
  const lines = useMemo(() => source.trimEnd().split("\n"), [source]);
  const entries = useMemo(() => [
    { name: "MEMORY", line: script.memory.line }, ...script.rules.values(),
  ].sort((a, b) => a.name.localeCompare(b.name)), [script]);

  useEffect(() => {
    if (!open) return;
    const container = listing.current;
    const row = active.current;
    // Reopening the same selection keeps the reader's scroll position.
    const changed = lastShown.current !== selection;
    if (changed) container.scrollTop = row.offsetTop - container.clientHeight / 3;
    if (!changed || !selection.follow) container.focus({ preventScroll: true });
    lastShown.current = selection;
  }, [selection, open]);

  return (
    <section id="doctor-script" className="ds-dock" hidden={!open} aria-labelledby="script-heading"
      onKeyDown={event => { if (event.key === "Escape") close(); }}>
      <div className="ds-drawer-head">
        <h2 id="script-heading">DOCTOR script</h2>
        <Fold side="right" open controls="doctor-script" label="DOCTOR script" onClick={close} />
      </div>
      <div className="script-tools">
        <select aria-label="Jump to a rule" value="" onChange={event => select({ line: Number(event.target.value) })}>
          <option value="" disabled>Jump to a rule</option>
          <option value="1">Start of script</option>
          {entries.map(({ name, line }) => <option key={name} value={line}>{name}</option>)}
        </select>
        <a href="/DOCTOR.txt" target="_blank" rel="noreferrer">Plain text ↗</a>
      </div>
      <pre ref={listing} tabIndex={0} aria-label={`1966 DOCTOR script, line ${selection.line} highlighted`}>
        {lines.map((text, i) => {
          const selected = selection.line === i + 1;
          return (
            <span key={i} ref={selected ? active : null} aria-current={selected ? "true" : undefined}
              data-number={i + 1} className={text.startsWith(";") ? "comment" : undefined}>{text}{"\n"}</span>
          );
        })}
      </pre>
      <p className="ds-label">Published in 1966 · Transcribed by Anthony Hay</p>
    </section>
  );
}
