import { useEffect, useMemo, useRef } from "react";
import Fold from "./Fold";

// Use the same one-based coordinates as the interpreter and the transcription.
export function replyLine(trace) {
  const last = trace?.steps.at(-1);
  return trace?.recalled?.line ?? last?.templateLine ?? last?.line ?? 1;
}

export default function ScriptPane({ source, script, open, selection, select, close }) {
  const active = useRef(null);
  const guide = useRef(null);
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
    if (changed) {
      guide.current.open = false;
      container.scrollTop = row.offsetTop - container.clientHeight / 3;
    }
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
      <details className="script-key" ref={guide}>
        <summary>How to read this script</summary>
        <p>ELIZA is the program. DOCTOR supplies its rules. Parentheses group each rule, its patterns and its replies.</p>
        <p><code>REMEMBER 5</code> gives REMEMBER priority 5. The highest priority goes first.
          {" "}<code>I = YOU</code> replaces a word. <code>(=COMPUTER)</code> sends ELIZA to another rule.</p>
        <p>In a pattern, <code>0</code> matches any number of words, even none.
          {" "}<code>*</code> lists alternatives. <code>/</code> names a group like FAMILY.</p>
        <p>In <code>(0 YOU REMEMBER 0)</code>, count all four parts, including empty ones.
          The <code>4</code> in <code>(DO YOU OFTEN THINK OF 4)</code> copies whatever follows REMEMBER.</p>
      </details>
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
