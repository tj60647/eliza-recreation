import { readFileSync } from "node:fs";
import { join } from "node:path";
import Head from "next/head";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import Exchange, { Reply } from "../components/Exchange";
import Fold from "../components/Fold";
import ScriptPane, { replyLine } from "../components/ScriptPane";
import { parseScript } from "../lib/script.mjs";
import { createSession } from "../lib/eliza.mjs";
import { doctorSource, paper } from "../lib/notes.mjs";

const openingPrompt = "Computers make me nervous.";

export function getStaticProps() {
  const source = readFileSync(join(process.cwd(), "public", "DOCTOR.txt"), "utf8");
  return { props: { source } };
}

function ThemeButton() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    function sync() {
      const theme = document.documentElement.dataset.theme;
      setDark(theme ? theme === "dark" : system.matches);
    }
    sync();
    system.addEventListener("change", sync);
    return () => system.removeEventListener("change", sync);
  }, []);

  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try { localStorage.setItem("ds.theme", theme); } catch {}
  }
  return (
    <button className="ds-icon-button" type="button" data-ds-theme-toggle onClick={toggle}
      aria-label={dark ? "Switch to light" : "Switch to dark"}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {dark ? <>
          <circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
        </> : <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />}
      </svg>
    </button>
  );
}

function Header({ showScript }) {
  const about = useRef(null);
  const aboutButton = useRef(null);
  return (
    <header className="ds-topbar">
      <a className="ds-brand" href="https://aroughidea.com/" aria-label="A Rough Idea">
        <svg className="ds-mark" viewBox="0 0 64 64" aria-hidden="true">
          <rect className="ds-mark-paper" x="3" y="3" width="58" height="58" strokeWidth="4" />
          <path className="ds-mark-ink" d="M14 48L32 12L50 48H42L32 28L22 48H14Z M28 31H36V48H28Z" />
        </svg>
        <span className="ds-brand-name">A Rough Idea</span>
      </a>
      <span className="ds-crumb-sep" aria-hidden="true">/</span>
      <a className="ds-crumb" href="https://llmexplorables.aroughidea.com/">Explorables</a>
      <span className="ds-crumb-sep" aria-hidden="true">/</span>
      <span className="ds-crumb" aria-current="page">ELIZA</span>
      <div className="ds-tools">
        <button ref={aboutButton} className="ds-button ds-button--ghost" type="button" aria-label="About ELIZA" onClick={() => about.current.showModal()}>
          About<span> ELIZA</span>
        </button>
        <ThemeButton />
      </div>
      <dialog className="ds-dialog" ref={about} aria-labelledby="about-title">
        <h2 id="about-title">ELIZA and DOCTOR</h2>
        <p>Joseph Weizenbaum created ELIZA at MIT in the 1960s. A set of written rules called DOCTOR
          let the program play the role of a therapist.</p>
        <p>When you say “Computers make me nervous,” ELIZA asks “DO COMPUTERS WORRY YOU”.
          It sounds as though ELIZA noticed how you felt. But the word that triggered the question was “computers”.</p>
        <p>Turn on <strong>Show reasoning and references</strong>. Under <strong>Reasoning</strong>,
          try changing “nervous” to “happy”. Does the question still fit?</p>
        <details className="about-version">
          <summary>Which version is this?</summary>
          <p>This page follows the rules in{" "}
            <a href={paper} target="_blank" rel="noreferrer">Weizenbaum’s 1966 paper</a>.
            A <a href="https://github.com/tj60647/eliza-recreation/blob/60f13330bd90046f0a946287d5dd5665190ca287/lib/eliza.mjs" target="_blank" rel="noreferrer">JavaScript interpreter</a>{" "}
            in your browser runs <a href={doctorSource} target="_blank" rel="noreferrer">Anthony Hay’s transcription of DOCTOR</a>.</p>
          <p>The <a href={`${doctorSource}#L150-L161`} target="_blank" rel="noreferrer">rule for “computers”</a>{" "}
            points to six questions listed under “computer”. The first is “DO COMPUTERS WORRY YOU”.</p>
          <p>A separate project runs the <a href="https://github.com/rupertl/eliza-ctss" target="_blank" rel="noreferrer">restored ELIZA program</a>{" "}
            on an emulator, a virtual copy of MIT’s computer. In our test with the same opening sentence,
            that version gave a general reply without mentioning computers.</p>
          <p>The drawing illustrates a printing terminal like the one Weizenbaum described. You typed a message
            and read the reply on paper.</p>
        </details>
        <form method="dialog" className="ds-dialog-actions">
          <button className="ds-button ds-button--ghost">Close</button>
          <button type="button" className="ds-button ds-button--primary" onClick={() => {
            about.current.close();
            showScript(aboutButton.current);
          }}>View DOCTOR script</button>
        </form>
      </dialog>
    </header>
  );
}

export default function Home({ source }) {
  const [script] = useState(() => parseScript(source));
  const [{ session, opening }, setConversation] = useState(() => {
    const session = createSession(script);
    return { session, opening: session.respond(openingPrompt) };
  });
  const [turns, setTurns] = useState([opening]);
  const [showNotes, setShowNotes] = useState(false);
  const examples = [opening ? "Professors are all alike." : openingPrompt, "They always interrupt me.", "I remember my first day."];
  const transcript = useRef(null);
  const input = useRef(null);
  const [introOpen, setIntroOpen] = useState(true);
  const [view, setView] = useState(null);
  const [scriptOpen, setScriptOpen] = useState(false);
  const trigger = useRef(null);

  function showScript(button, line) {
    trigger.current = button;
    if (line || !view) setView({ line: line ?? replyLine(turns.at(-1)?.trace) });
    setScriptOpen(true);
  }

  function hideScript() {
    setScriptOpen(false);
    requestAnimationFrame(() => {
      const target = trigger.current?.isConnected ? trigger.current : input.current;
      target.focus({ preventScroll: true });
    });
  }

  useEffect(() => {
    if (turns.at(-1) !== opening) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [turns, opening]);

  function tryLine(line) {
    input.current.value = line;
    // In a narrow split the script occupies the conversation's place.
    if (scriptOpen && !input.current.getClientRects().length) {
      setScriptOpen(false);
      requestAnimationFrame(() => input.current.focus());
    } else input.current.focus();
  }

  function send(event) {
    event.preventDefault();
    const text = input.current.value.trim();
    if (text) {
      const reply = session.respond(text);
      setTurns(previous => [...previous, reply]);
      if (view) setView({ line: replyLine(reply.trace), follow: scriptOpen });
    }
    tryLine("");
  }

  function restart() {
    setConversation({ session: createSession(script) });
    setTurns([]);
    if (view) setView({ line: 1, follow: scriptOpen });
    tryLine("");
  }

  function toggleNotes() {
    const log = transcript.current;
    const atEnd = log.scrollTop + log.clientHeight >= log.scrollHeight - 1;
    setShowNotes(shown => !shown);
    if (atEnd && turns.length > 1) {
      requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
    }
  }

  const openScript = {
    side: "right", open: false, label: "DOCTOR script", hidden: scriptOpen,
    controls: view ? "doctor-script" : undefined,
    onClick: event => showScript(event.currentTarget),
  };

  return (
    <>
      <Head>
        <title>ELIZA — A Rough Idea Explorables</title>
        <meta name="description" content="Talk to ELIZA and inspect the rules behind each reply from the 1966 DOCTOR script." />
        <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content" />
      </Head>
      <Script src="https://design-system.aroughidea.com/v2/split.js" />
      <Header showScript={showScript} />
      <main className="ds-split" data-intro={introOpen ? "open" : "folded"}>
        <aside id="introduction" className="ds-dock" aria-label="About the program">
          <div className="intro-heading">
            <h1>ELIZA</h1>
            <Fold side="left" open={introOpen} controls="introduction-content" label="ELIZA introduction"
              onClick={() => setIntroOpen(open => !open)}>
              <span className="full-name">ELIZA</span><span className="short-name">Open</span>
            </Fold>
          </div>
          <div id="introduction-content" hidden={!introOpen}>
            <p>In 1966, Joseph Weizenbaum <a href={paper} target="_blank" rel="noreferrer">described a program</a> that could play the part of a therapist. Which of your words does it actually use?</p>
            <img className="terminal" src="/terminal.svg" alt="Illustration of a printing terminal" width="340" height="224" />
            <div className="examples">
              <h2>Try a line</h2>
              {examples.map(line => <button type="button" key={line} onClick={() => tryLine(line)}>{line}</button>)}
            </div>
          </div>
        </aside>
        <div role="separator" tabIndex={0} aria-label="Width of introduction" aria-controls="introduction"
          aria-orientation="vertical" aria-valuemin="20" aria-valuemax="45" aria-valuenow="26" />
        <div className="workspace">
          <section className="chat ds-chat" aria-labelledby="heading">
            <div className="chat-head">
              <h2 id="heading">Conversation</h2>
              <select id="sample-picker" aria-label="Try a line" value="" onChange={e => tryLine(e.target.value)}>
                <option value="">Try a line</option>
                {examples.map(line => <option key={line} value={line}>{line}</option>)}
              </select>
              <Fold {...openScript}>
                <span className="full-name">DOCTOR script</span><span className="short-name">Script</span>
              </Fold>
              <div className="chat-actions">
                <div className="notes-setting">
                  <button id="show-notes" className="ds-switch" type="button" role="switch"
                    aria-checked={showNotes} aria-labelledby="show-notes-label" onClick={toggleNotes} />
                  <label id="show-notes-label" htmlFor="show-notes">Show reasoning and references</label>
                </div>
                <button className="ds-button ds-button--ghost" id="restart" type="button" onClick={restart}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5v6h6M4 11a8 8 0 1 1 2 7" /></svg>
                  Start over
                </button>
              </div>
            </div>
            <div ref={transcript} id="transcript" className="ds-chat-log" role="log" aria-label="Conversation with ELIZA" aria-live="polite" tabIndex="0">
              <Reply>{script.greeting}</Reply>
              <div id="turns" data-show-notes={showNotes}>
                {turns.map((turn, i) => <Exchange key={turn.trace.turn} turn={turn} earlier={turns.slice(0, i)} openingScript={turn === opening ? script : null} showScript={showScript} />)}
              </div>
            </div>
            <form id="composer" onSubmit={send}>
              <div className="entry ds-chat-composer">
                <input ref={input} id="message" aria-label="Message to ELIZA" placeholder="Write to ELIZA…" autoComplete="off" spellCheck={false} maxLength="300" required />
                <button className="ds-button ds-button--primary" type="submit">
                  Send
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
                </button>
              </div>
            </form>
          </section>
          <Fold {...openScript}><span>DOCTOR script</span></Fold>
          {view && <ScriptPane source={source} script={script} open={scriptOpen} selection={view} select={setView}
            close={hideScript} />}
        </div>
      </main>
      <footer className="ds-statusbar">
        <p>Your words stay in this tab.</p>
      </footer>
    </>
  );
}
