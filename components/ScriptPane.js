import { useEffect, useMemo, useRef, useState } from "react";

// Use the same one-based coordinates as the interpreter and the transcription.
export function replyLine(trace) {
  const last = trace?.steps.at(-1);
  return trace?.recalled?.line ?? last?.templateLine ?? last?.line ?? 1;
}

export default function ScriptPane({ source, script, view, close }) {
  const [selection, select] = useState(view);
  const active = useRef(null);
  const listing = useRef(null);
  const lines = useMemo(() => source.trimEnd().split("\n"), [source]);
  const entries = useMemo(() => [
    { name: "MEMORY", line: script.memory.line }, ...script.rules.values(),
  ].sort((a, b) => a.name.localeCompare(b.name)), [script]);

  useEffect(() => { select(view); }, [view]);
  useEffect(() => {
    const container = listing.current;
    const row = active.current;
    // Keep the pattern above the selected reply in sight. Never scroll the host page.
    container.scrollTop = row.offsetTop - container.clientHeight / 3;
    if (!selection.follow) container.focus({ preventScroll: true });
  }, [selection]);

  return (
    <section id="doctor-script" className="ds-dock" aria-labelledby="script-heading"
      onKeyDown={event => { if (event.key === "Escape") close(); }}>
      <div className="ds-drawer-head">
        <h2 id="script-heading">DOCTOR script</h2>
        <button type="button" className="ds-icon-button" onClick={close} aria-label="Close script">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg>
        </button>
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
