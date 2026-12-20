import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { createSession } from "../lib/eliza.mjs";
import { copiedParts, explain, reasoning, references } from "../lib/notes.mjs";

const alternatePrompt = "Computers make me happy.";

function Highlight({ input, trace }) {
  const { start, end } = trace.selected ?? {};
  if (start === undefined) return input;
  return <>{input.slice(0, start)}<mark>{input.slice(start, end)}</mark>{input.slice(end)}</>;
}

export function Reply({ children }) {
  return <div className="line machine"><span>ELIZA</span><samp>{children}</samp></div>;
}

function LineButton({ line, showScript }) {
  return (
    <button className="ds-button ds-button--ghost source-line" type="button"
      onClick={event => showScript(event.currentTarget, line)}>
      View line {line}
    </button>
  );
}

function RuleDetails({ trace, onToggle, showScript }) {
  const memory = trace.stored ?? trace.recalled;
  return (
    <details className="trace" onToggle={onToggle}>
      <summary>Rule details</summary>
      <dl>
        <dt>Keywords and their priority scores</dt>
        <dd>{trace.keywords.map(({ word, rank }) => `${word} (${rank})`).join(" → ") || "No keywords"}</dd>
        {trace.changes.length > 0 && <>
          <dt>Substitutions</dt>
          <dd>{trace.changes.map(pair => pair.join(" → ")).join(", ")}</dd>
        </>}
        {trace.clause && <><dt>Words for matching</dt><dd>{trace.clause}</dd></>}
        {trace.steps.map((step, i) => (
          <Fragment key={i}>
            <dt>{step.key} <LineButton line={step.line} showScript={showScript} /></dt>
            {!step.pattern ? (
              <dd>{trace.steps[i + 1] ? `Go to ${trace.steps[i + 1].key}` : "No matching pattern"}</dd>
            ) : (
              <>
                <dd>Pattern <code>({step.pattern})</code></dd>
                <dd>Choice {step.index + 1} of {step.count} <code>({step.template})</code>{" "}
                  <LineButton line={step.templateLine} showScript={showScript} />
                </dd>
                {copiedParts(step).map(n =>
                  <dd key={n}>Part {n} → {step.slots[n - 1] || "(empty)"}</dd>
                )}
                {step.prepared && <dd>Rewritten as <code>{step.prepared}</code></dd>}
                {step.template === "NEWKEY" && <dd>Try the next keyword.</dd>}
              </>
            )}
          </Fragment>
        ))}
        {trace.unmatched && <><dt>Built-in prompt</dt><dd>Counter {trace.limit} of 4</dd></>}
        {memory && <>
          <dt>{trace.recalled ? "Recalled from" : "Saved on"} turn {memory.turn} <LineButton line={memory.line} showScript={showScript} /></dt>
          {trace.recalled && <dd>You wrote “{memory.input}”</dd>}
          <dd>Memory {memory.choice + 1} of 4 <code>({memory.template})</code></dd>
          <dd>{memory.response}</dd>
          <dd>ELIZA used the last word of the transformed sentence to pick one of four memory templates.</dd>
        </>}
      </dl>
      {trace.steps.some(step => step.pattern) && <p>In a pattern, 0 matches any number of words, even none.
        In a reply, a number copies that part of the pattern, counting from 1.</p>}
    </details>
  );
}

// Scroll only the transcript, even if the explorable is inside another page.
function showNote(event) {
  const detail = event.currentTarget;
  if (detail !== event.target || !detail.open) return;
  reveal(detail);
}

function reveal(detail) {
  const transcript = detail.closest("#transcript");
  const item = detail.getBoundingClientRect();
  const view = transcript.getBoundingClientRect();
  const offset = Math.min(item.bottom - view.bottom, item.top - view.top);
  if (offset > 0) transcript.scrollTop += offset;
}

function Walkthrough({ exchange, lines, showScript }) {
  const [index, setIndex] = useState(0);
  const guide = useRef(null);
  const pages = useMemo(() => reasoning(exchange), [exchange]);
  const { title, line, text, detail, parts } = pages[index];
  const last = index === pages.length - 1;
  function go(to) {
    setIndex(to);
    requestAnimationFrame(() => { if (guide.current) reveal(guide.current); });
  }
  return (
    <details className="walk" ref={guide} onToggle={showNote}>
      <summary>Step through the code</summary>
      <div className="walk-controls">
        <button type="button" className="ds-button ds-button--ghost" disabled={!index}
          onClick={() => go(index - 1)}>Back</button>
        <span>Step {index + 1} of {pages.length}</span>
        <button type="button" className="ds-button ds-button--primary"
          onClick={() => go(last ? 0 : index + 1)}>{last ? "Replay" : "Next step"}</button>
      </div>
      <div className="walk-step" aria-live="polite" aria-atomic="true">
        <strong>{title}</strong>
        {line && <div className="instruction">
          <button type="button" onClick={event => showScript(event.currentTarget, line)}
            aria-label={`Open line ${line} in DOCTOR`}>Line {line}</button>
          <code>{lines[line - 1].trim()}</code>
        </div>}
        <p>{text}</p>
        {parts && <table>
          <thead><tr><th>Part</th><th>Pattern</th><th>Matching words</th></tr></thead>
          <tbody>
            {parts.map(({ term, words, copied }, i) => (
              <tr key={i} className={copied ? "copied" : undefined}>
                <th scope="row">{i + 1}</th>
                <td><code>{term}</code></td>
                <td>{words || <em>empty</em>}{copied && <small> · copied</small>}</td>
              </tr>
            ))}
          </tbody>
        </table>}
        {detail && <samp>{detail}</samp>}
      </div>
    </details>
  );
}

export default function Exchange({ turn, lines, openingScript, showScript, enableNotes }) {
  const [variation, setVariation] = useState(null);
  const why = useRef(null);
  useEffect(() => {
    if (openingScript && !matchMedia("(max-height: 640px), (max-width: 840px) and (max-height: 790px)").matches) {
      why.current.open = true;
    }
  }, [openingScript]);

  function openExplanation() {
    enableNotes();
    why.current.open = true;
    requestAnimationFrame(() => {
      if (!why.current) return;
      why.current.querySelector("summary").focus({ preventScroll: true });
      reveal(why.current);
    });
  }

  // Run the substitution as a separate first turn. The reader's conversation
  // keeps its own memory, next reply and any text still in the composer.
  function toggleVariation() {
    setVariation(variation ? null : createSession(openingScript).respond(alternatePrompt));
  }

  const exchange = variation ?? turn;
  const { input, response, trace } = exchange;
  return (
    <article>
      <div className="line human"><span>You</span><p><Highlight input={input} trace={trace} /></p></div>
      <Reply>{response}</Reply>
      <button type="button" className="ask-why" onClick={openExplanation}>Why this reply?</button>
      <div className="notes">
        <details className="reasoning" ref={why} onToggle={showNote}>
          <summary>Why this reply?</summary>
          <div className="annotation">
            <p>{explain(exchange)}</p>
            {openingScript && <p>{variation
              ? "Same question. Does it still sound as if ELIZA noticed how you felt?"
              : "Would “nervous” and “happy” get the same question? Compare them as two separate first turns."}</p>}
            {openingScript && (
              <>
                <button className="variation" type="button" onClick={toggleVariation}>
                  {variation ? "Restore the original line" : `Try “${alternatePrompt}”`}
                </button>
                {variation && <p>Sending another line about computers in the conversation advances the list.</p>}
              </>
            )}
            <Walkthrough key={input} exchange={exchange} lines={lines} showScript={showScript} />
            <RuleDetails trace={trace} onToggle={showNote} showScript={showScript} />
          </div>
        </details>
        <details className="references" onToggle={showNote}>
          <summary>References</summary>
          <ol>
            {references(trace).map(([href, label]) =>
              <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>
            )}
          </ol>
        </details>
      </div>
    </article>
  );
}
