import { Fragment, useEffect, useRef, useState } from "react";
import { createSession } from "../lib/eliza.mjs";
import { reasoning as steps, references } from "../lib/notes.mjs";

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
                {step.slots.map((text, index) => step.template.split(/[() ]/).includes(String(index + 1)) &&
                  <dd key={index}>Part {index + 1} → {text || "(empty)"}</dd>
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
  const transcript = detail.closest("#transcript");
  const item = detail.getBoundingClientRect();
  const view = transcript.getBoundingClientRect();
  const offset = Math.min(item.bottom - view.bottom, item.top - view.top);
  if (offset > 0) transcript.scrollTop += offset;
}

export default function Exchange({ turn, earlier, openingScript, showScript }) {
  const [variation, setVariation] = useState(null);
  const reasoning = useRef(null);
  useEffect(() => {
    if (openingScript && !matchMedia("(max-height: 640px), (max-width: 840px) and (max-height: 790px)").matches) {
      reasoning.current.open = true;
    }
  }, [openingScript]);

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
      <div className="notes">
        <details className="reasoning" ref={reasoning} onToggle={showNote}>
          <summary>Reasoning</summary>
          <div className="annotation">
            <ol className="steps">
              {steps(exchange, variation ? [] : earlier).map(step => <li key={step}>{step}</li>)}
            </ol>
            {openingScript && <p>{variation
              ? "The question stayed the same. Only “Computers” mattered to this rule."
              : "Would the question change if you replaced “nervous” with “happy”?"}</p>}
            {openingScript && (
              <button className="variation" type="button" onClick={toggleVariation}>
                {variation ? "Restore the original line" : `Try “${alternatePrompt}”`}
              </button>
            )}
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
