import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createSession, memoryChoice } from "../lib/eliza.mjs";
import { explain, paper, reasoning, references } from "../lib/notes.mjs";
import { parseScript } from "../lib/script.mjs";

const source = readFileSync(new URL("../public/DOCTOR.txt", import.meta.url), "utf8");
const lines = source.split(/\r?\n/);
const script = parseScript(source);
const fresh = text => createSession(script).respond(text);

test("the published script supplies the greeting, vocabulary and replies", () => {
  assert.equal(script.greeting, "HOW DO YOU DO. PLEASE TELL ME YOUR PROBLEM");
  assert.equal(script.rules.size, 67);
  const changed = parseScript(source.replace("(IN WHAT WAY)", "(HOW SO)"));
  assert.equal(createSession(changed).respond("Men are all alike.").response, "HOW SO");
  assert.throws(() => parseScript(source + ")"), /Unexpected/);
  assert.throws(() => parseScript(source.replace("(NONE", "(MISSING")), /Missing NONE/);
});

test("Weizenbaum's full 1966 conversation, including recall of turn 3 on turn 15", () => {
  // Transcribed in Anthony Hay's src/eliza.cpp, weizenbaum_1966_cacm_conversation.
  const conversation = JSON.parse(readFileSync(new URL("conversation.json", import.meta.url)));
  const session = createSession(script);
  const turns = conversation.map(([input, expected]) => {
    const result = session.respond(input);
    assert.equal(result.response, expected, input);
    assert.ok(explain(result).length > 0);
    const pages = reasoning(result);
    assert.equal(pages.at(-1).detail, expected, input);
    for (const page of pages) {
      assert.ok(page.title && page.text, input);
      if (page.line != null) assert.ok(lines[page.line - 1]?.trim().startsWith("("), input);
    }
    const links = references(result.trace);
    assert.ok(links.length >= 1);
    assert.ok(!links.some(([url]) => url === paper));
    return result;
  });
  assert.equal(turns.length, 15);
  assert.equal(turns[14].trace.recalled, turns[2].trace.stored);
  assert.match(explain(turns[14]), /turn 3/);
  assert.equal(turns[10].trace.clause, "I ARE NOT VERY AGGRESSIVE");
});

test("the first clause with keywords wins, then priority and pronoun changes apply", () => {
  const input = "Well, I remember my first day. Computers make me nervous.";
  const result = fresh(input);
  const { keywords, selected, steps, clause } = result.trace;
  assert.equal(input.slice(selected.start, selected.end), "remember");
  assert.deepEqual(keywords.map(hit => hit.word), ["REMEMBER", "I", "MY"]);
  assert.equal(clause, "YOU REMEMBER YOUR FIRST DAY");
  assert.equal(steps[0].pattern, "0 YOU REMEMBER 0");
  assert.deepEqual(steps[0].slots, ["", "YOU", "REMEMBER", "YOUR FIRST DAY"]);
  assert.equal(result.response, "DO YOU OFTEN THINK OF YOUR FIRST DAY");
  assert.ok(!result.trace.stored);
  assert.equal(result.trace.original, "I remember my first day");
  const [keyword, substitution, match, reply] = reasoning(result);
  assert.ok(keyword.text.includes(result.trace.original));
  assert.match(keyword.detail, /REMEMBER \(5\).*MY \(2\)/);
  assert.doesNotMatch(keyword.detail, /COMPUTERS/);
  assert.equal(substitution.detail, clause);
  assert.deepEqual([keyword.line, match.line, reply.line], [52, 53, 54]);
  assert.deepEqual(match.parts.map(part => part.term), ["0", "YOU", "REMEMBER", "0"]);
  assert.deepEqual(match.parts.map(part => part.words), steps[0].slots);
  assert.deepEqual(match.parts.map(part => part.copied), [false, false, false, true]);
  assert.ok(lines[reply.line - 1].includes("(DO YOU OFTEN THINK OF 4)"));
  assert.match(explain(result), /4.*YOUR FIRST DAY/);
  assert.match(references(result.trace)[0][0], /#L52-L54$/);
});

test("a numbered part can copy no words, unlike a reply with no numbers", () => {
  const result = fresh("I remember.");
  assert.equal(result.response, "DO YOU OFTEN THINK OF");
  assert.deepEqual(reasoning(result).at(-2).parts[3], { term: "0", words: "", copied: true });
  assert.match(explain(result), /4.*empty/i);
  assert.match(reasoning(result).at(-1).text, /4.*empty/i);
});

test("a redirect shares a reply cycle across different keywords within one session", () => {
  const session = createSession(script);
  const first = session.respond("Men are all alike.");
  assert.deepEqual(first.trace.steps.map(step => step.key), ["ALIKE", "DIT"]);
  assert.equal(first.response, "IN WHAT WAY");
  assert.equal(fresh("Professors are all alike.").response, first.response);
  assert.equal(session.respond("The same.").response, "WHAT RESEMBLANCE DO YOU SEE");
  for (let i = 2; i < 8; i++) assert.equal(session.respond("Alike").trace.steps[1].index, i);
  assert.equal(session.respond("Alike").response, first.response);
});

test("PRE expands contractions, star lists accept alternatives and slash lists match tags", () => {
  const depressed = fresh("I’m depressed.");
  assert.equal(depressed.trace.steps[0].prepared, "YOU ARE DEPRESSED");
  assert.equal(depressed.response, "I AM SORRY TO HEAR YOU ARE DEPRESSED");
  const pages = reasoning(depressed);
  const matches = pages.filter(page => page.parts);
  assert.deepEqual(matches.map(page => page.line), [224, 247]);
  assert.deepEqual(matches[0].parts[2], { term: "0", words: "DEPRESSED", copied: true });
  assert.equal(pages.find(page => page.line === 225).detail, "YOU ARE DEPRESSED");
  assert.deepEqual(matches[1].parts[4], {
    term: "(* SAD UNHAPPY DEPRESSED SICK)", words: "DEPRESSED", copied: true,
  });
  assert.equal(fresh("Nobody listens.").response, "REALLY, NOBODY");
  const belief = reasoning(fresh("I believe I can.")).at(-2);
  assert.match(belief.text, /BELIEF/);
  assert.deepEqual(belief.parts[2], { term: "(/BELIEF)", words: "BELIEVE", copied: false });
  const mom = fresh("My mom worries about me.");
  assert.equal(mom.response, "TELL ME MORE ABOUT YOUR FAMILY");
  assert.match(reasoning(mom).at(-2).text, /FAMILY.*MOTHER/);
});

test("NEWKEY can pass to another keyword or exhaust the list", () => {
  const like = fresh("I like music.");
  assert.equal(like.trace.steps[0].template, "NEWKEY");
  assert.equal(like.trace.selected.word, "I");
  assert.equal(like.response, "YOU SAY YOU LIKE MUSIC");
  assert.match(explain(like), /“like” first.*“I”/);
  const pages = reasoning(like);
  assert.deepEqual(pages.map(page => page.line).filter(Boolean), [416, 419, 420, 291, 292]);
  assert.match(pages.find(page => page.line === 420).text, /NEWKEY/);
  assert.equal(fresh("Remember this.").trace.selected.word, "NONE");
});

test("WHY has its own replies and a separate link when neither pattern fits", () => {
  const fallback = fresh("Why?");
  const pages = reasoning(fallback);
  assert.deepEqual(pages.map(page => page.line), [377, 391, 359, 360]);
  assert.match(pages[1].text, /WHY.*WHAT/);
  assert.match(references(fallback.trace)[0][0], /#L377-L391$/);
  const direct = reasoning(fresh("Why can't I sleep?"));
  assert.deepEqual(direct.slice(-2).map(page => page.line), [385, 386]);
  assert.equal(direct.at(-2).parts[4].words, "SLEEP");
});

test("an unmatched keyword uses the built-in prompts independently of NONE", () => {
  const session = createSession(script);
  for (const prompt of ["HMMM", "GO ON , PLEASE", "I SEE", "PLEASE CONTINUE"]) {
    const result = session.respond("Dreamt.");
    assert.equal(result.response, prompt);
    assert.equal(result.trace.unmatched, true);
    assert.match(explain(result), /built-in/);
  }
  assert.equal(session.respond("Clouds.").response, "I AM NOT SURE I UNDERSTAND YOU FULLY");
  assert.equal(session.respond("Clouds.").response, "PLEASE GO ON");
});

test("a spelling substitution can precede a redirect and a built-in prompt", () => {
  const pages = reasoning(fresh("Dreamed."));
  const substitution = pages.find(page => page.detail === "DREAMT");
  assert.match(substitution.text, /DREAMED.*DREAMT/);
  assert.doesNotMatch(substitution.text, /first and second person|pronoun/i);
  assert.equal(pages.at(-1).line, 77);
  assert.equal(pages.at(-1).detail, "HMMM");
});

test("the 7094 memory selector uses the last six-character chunk, including padding", () => {
  const words = ["HERE", "PURPOSE", "DEVONSHIRE", "PREDICAMENT", "EXECUTIONERS", "GLOUCESTERSHIRE"];
  assert.deepEqual(words.map(memoryChoice), [3, 1, 0, 3, 3, 2]);
});

test("MY queues replies in order, retrieved only without a keyword on counter 4", () => {
  const session = createSession(script);
  const first = session.respond("I need my bicycle.");
  assert.equal(first.response, "YOUR BICYCLE");
  const second = session.respond("My other hobby.");
  assert.equal(session.respond("Hello").trace.recalled, undefined);
  for (let turn = 4; turn <= 11; turn++) {
    const { trace } = session.respond("Clouds.");
    const expected = turn === 7 ? first.trace.stored : turn === 11 ? second.trace.stored : undefined;
    assert.equal(trace.recalled, expected);
  }
  assert.equal(fresh("Clouds.").trace.recalled, undefined);
});

test("the published COMPUTERS alias takes priority, even over ALIKE", () => {
  const result = fresh("My computers are all alike.");
  assert.equal(result.response, "DO COMPUTERS WORRY YOU");
  assert.deepEqual(result.trace.steps.map(step => step.key), ["COMPUTERS", "COMPUTER"]);
  assert.equal(result.trace.selected.rank, 50);
});

test("the walkthrough distinguishes saved replies, a blocked recall and a later recall", () => {
  const session = createSession(script);
  const first = session.respond("My bicycle.");
  const saved = reasoning(first).find(page => page.line === 110);
  assert.equal(saved.detail, "EARLIER YOU SAID YOUR BICYCLE");
  assert.notEqual(saved.detail, first.response);
  const waiting = session.respond("Clouds.");
  assert.equal(waiting.trace.limit, 3);
  assert.match(reasoning(waiting).find(page => page.line === 114).text, /turn 1.*3.*4/);
  const blocked = session.respond("Remember this.");
  assert.equal(blocked.trace.limit, 4);
  assert.equal(blocked.trace.recalled, undefined);
  assert.match(reasoning(blocked).find(page => page.line === 114).text, /keyword.*turn 1/i);
  for (let i = 4; i <= 6; i++) session.respond("Clouds.");
  const recall = session.respond("Rain.");
  const last = reasoning(recall).at(-1);
  assert.equal(last.line, saved.line);
  assert.equal(last.detail, saved.detail);
  assert.match(explain(recall), /turn 1/);
  assert.ok(last.text.includes(first.input));
  assert.match(references(recall.trace)[0][0], /#L110$/);
});

test("the opening prints a script line verbatim and replay leaves the reply cycle alone", () => {
  const session = createSession(script);
  const first = session.respond("Computers make me nervous.");
  const pages = reasoning(first);
  assert.deepEqual(pages.map(page => page.line).filter(Boolean), [161, 161, 151, 152]);
  assert.deepEqual(pages.at(-2).parts, [{ term: "0", words: "COMPUTERS MAKE YOU NERVOUS", copied: false }]);
  assert.equal(lines[pages.at(-1).line - 1].trim(), "(" + first.response + ")");
  assert.match(explain(first), /Computers.*6.*1/);
  assert.equal(fresh("Computers make me happy.").response, first.response);
  assert.deepEqual(reasoning(first), pages);
  for (const line of [153, 154, 155, 156, 157, 152]) {
    const turn = session.respond("Machines.");
    const reply = reasoning(turn).at(-1);
    assert.equal(reply.line, line);
    assert.equal(reply.detail, turn.response);
    assert.ok(lines[line - 1].includes("(" + turn.response + ")"));
    if (line === 157) assert.match(reply.text, /6.*next.*1\b/i);
  }
  assert.deepEqual(reasoning(first), pages);
});
