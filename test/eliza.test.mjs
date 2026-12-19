import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createSession, memoryChoice } from "../lib/eliza.mjs";
import { explain, references } from "../lib/notes.mjs";
import { parseScript } from "../lib/script.mjs";

const source = readFileSync(new URL("../public/DOCTOR.txt", import.meta.url), "utf8");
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
    assert.ok(references(result.trace).length >= 2);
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
  assert.match(explain(result), /“my”/);
  assert.match(references(result.trace)[1][0], /#L52-L54$/);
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
  assert.equal(fresh("Nobody listens.").response, "REALLY, NOBODY");
  assert.match(explain(fresh("I believe I can.")), /same group/);
  const mom = fresh("My mom worries about me.");
  assert.equal(mom.response, "TELL ME MORE ABOUT YOUR FAMILY");
  assert.match(explain(mom), /FAMILY/);
});

test("NEWKEY can pass to another keyword or exhaust the list", () => {
  const like = fresh("I like music.");
  assert.equal(like.trace.steps[0].template, "NEWKEY");
  assert.equal(like.trace.selected.word, "I");
  assert.equal(like.response, "YOU SAY YOU LIKE MUSIC");
  assert.equal(fresh("Remember this.").trace.selected.word, "NONE");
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
