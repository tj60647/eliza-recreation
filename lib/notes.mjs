// Notes describe the recorded execution. They never select or change a reply.
const revision = "8c8a4e96cf7d6159fef66d4ab37ded6a1755d778";
const repository = `https://github.com/anthay/ELIZA/blob/${revision}`;
export const doctorSource = `${repository}/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt`;
export const paper = "https://courses.cs.umbc.edu/331/papers/eliza.january1966.html";

// The paper is cited once, under the title. Each reply lists only the lines it used.
export function references(trace) {
  const links = new Map();
  for (const step of trace.steps) {
    const end = step.templateLine ? `-L${step.templateLine}` : "";
    links.set(`${doctorSource}#L${step.line}${end}`, `DOCTOR script, ${step.key} rule`);
  }
  const memory = trace.stored || trace.recalled;
  if (memory) links.set(`${doctorSource}#L${memory.line}`, "DOCTOR script, memory template");
  if (trace.unmatched) links.set(`${repository}/src/eliza.cpp#L3772-L3777`, "ELIZA’s built-in prompts");
  if (trace.selected?.word === "ALIKE") {
    links.set("https://findingeliza.org/doctor.html", "ELIZA Archaeology Project, how ALIKE works");
  }
  return [...links];
}

function ordinal(n) {
  const tens = n % 100;
  const suffix = tens > 10 && tens < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${suffix}`;
}

function list(words) {
  return words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`;
}

// Read a decomposition pattern aloud: 0 is a gap of any length, a starred
// list accepts any of its words, a slashed tag accepts a group from DLIST.
function readable(pattern) {
  return pattern.match(/\([*/][^)]*\)|\S+/g).map(term => {
    if (term === "0") return "…";
    if (term.startsWith("(*")) return `(${list(term.slice(2, -1).trim().split(" "))})`;
    if (term.startsWith("(/")) return `(a ${term.slice(2, -1).trim()} word)`;
    if (/^\d+$/.test(term)) return term === "1" ? "[one word]" : `[${term} words]`;
    return term;
  }).join(" ");
}

// Why the script's author wrote a rule this way. Said once per conversation.
const authorNotes = {
  COMPUTER: "DOCTOR sends “computer”, “computers”, “machine” and “machines” to the same list of prepared questions.",
  DIT: "DIT is the script’s list of questions about similarity. ALIKE, SAME, LIKE and “you remind me of” all lead to it.",
  ALWAYS: "This list challenges a generalization. Only the keyword matters, so you have to supply the details.",
  REMEMBER: "The question hands your own memory back to you. Who supplied it?",
};

function authorNote(step) {
  if (step.pattern?.includes("/FAMILY")) {
    return ["FAMILY", "The script groups several relatives under FAMILY, so it can ask about your family without knowing anything about them."];
  }
  if (step.pattern?.includes("/BELIEF")) {
    return ["BELIEF", "The pattern treats “think”, “believe”, “wish” and “feel” as members of the same group."];
  }
  return authorNotes[step.key] && [step.key, authorNotes[step.key]];
}

// The steps ELIZA took on this turn, in the order it took them. General ideas
// (swaps, rotation, copied parts, saved replies) are explained the first time
// they come up in a conversation; `earlier` holds the conversation's previous turns.
// Did an earlier turn settle a tie between keywords of equal rank?
function tie(trace) {
  const { selected, keywords = [] } = trace;
  return selected && !trace.steps.some(step => step.template === "NEWKEY")
    && keywords.some(hit => hit !== selected && hit.rank === selected.rank)
    && !keywords.some(hit => hit.rank > selected.rank);
}

export function reasoning({ input, trace }, earlier = []) {
  const before = earlier.map(turn => turn.trace);
  const first = test => !before.some(test);
  const notes = [];
  const final = trace.steps.at(-1);

  // Replies saved by MY that are still waiting.
  const saved = before.filter(t => t.stored).map(t => t.stored);
  const used = new Set(before.filter(t => t.recalled).map(t => t.recalled));
  const waiting = saved.filter(memory => !used.has(memory));

  if (trace.recalled) {
    const { turn, input: said } = trace.recalled;
    notes.push("No word here is a keyword in the DOCTOR script.");
    notes.push(`ELIZA counts 1, 2, 3, 4 as you send lines. At 4, with no keyword, it brings back the oldest reply it saved. This one was saved on turn ${turn}, when you wrote “${said}”${/[.!?]$/.test(said) ? "" : "."}`);
    if (first(t => t.recalled)) {
      notes.push("It saved that reply because the sentence used “my”. The connection to what you just said is yours to make.");
    }
    return notes;
  }

  if (final.key === "NONE") {
    notes.push(trace.keywords.length
      ? "Each keyword’s rule passed with NEWKEY, “try the next keyword”, and none were left."
      : "No word here is a keyword in the DOCTOR script.");
    notes.push(`It used the next of the NONE list’s ${final.count} general prompts, which it takes in turn. This is prompt ${final.index + 1}. You supply the connection to what you just said.`);
    if (waiting.length) {
      notes.push(`A reply saved on turn ${waiting[0].turn} is waiting, but ELIZA only brings one back when its count of 1 to 4 reaches 4. It is at ${trace.limit}.`);
    }
    return notes;
  }

  // 1. The keyword.
  const { start, end, rank } = trace.selected;
  const keyword = `“${input.slice(start, end)}”`;
  const skipped = trace.steps.find(step => step.template === "NEWKEY");
  const others = trace.keywords.filter(hit => hit !== trace.selected);
  const rival = [...others].sort((a, b) => b.rank - a.rank)[0];
  const rivalWord = rival && `“${input.slice(rival.start, rival.end)}”`;
  if (skipped) {
    notes.push(`The ${skipped.key} rule fit, but its reply was NEWKEY: try the next keyword. ELIZA moved on to ${keyword}.`);
  } else if (!rival) {
    notes.push(`${keyword} is the only keyword here.`);
  } else if (rival.rank < rank) {
    notes.push(`${keyword} outranks ${rivalWord}, ${rank} to ${rival.rank}.${first(t => t.keywords.length > 1)
      ? " Every keyword in the script has a priority, and the highest one in your sentence chooses the rule." : ""}`);
  } else {
    notes.push(first(t => tie(t))
      ? `${keyword} and ${rivalWord} are both keywords ranked ${rank}. In a tie, the earlier word wins.`
      : `${keyword} and ${rivalWord} tie at ${rank}, so the earlier word wins.`);
  }

  // 2. Swapping the point of view.
  if (trace.changes.length) {
    const swaps = trace.changes.map(([from, to]) => `${from} → ${to}`).join(", ");
    notes.push(first(t => t.changes?.length)
      ? `Before matching, ELIZA swaps first and second person, so your words can come back as its own: ${swaps}. The sentence becomes “${trace.clause}”.`
      : `Swaps: ${swaps}, giving “${trace.clause}”.`);
  }

  // 3. Rules that hand the sentence on.
  trace.steps.forEach((step, i) => {
    const next = trace.steps[i + 1];
    if (!next || step.template === "NEWKEY") return;
    if (!step.pattern) notes.push(`The ${step.key} rule has no replies of its own. It sends ELIZA to ${next.key}.`);
    else if (step.prepared) notes.push(`The ${step.key} pattern “${readable(step.pattern)}” fits. It rewrites the sentence as “${step.prepared}” and passes it to ${next.key}.`);
    else notes.push(`The ${step.key} pattern “${readable(step.pattern)}” fits, and its reply sends ELIZA to ${next.key}.`);
  });

  if (trace.unmatched) {
    const rule = final.key;
    notes.push(`None of the ${rule} rule’s patterns fit this sentence. ELIZA fell back on one of four built-in prompts, chosen by its count of 1 to 4. It is at ${trace.limit}.`);
    return notes;
  }

  // 4. The pattern and the reply it chose.
  const following = (final.index + 1) % final.count + 1;
  const rotation = final.count === 1 ? " It has one reply."
    : first(t => t.steps.some(s => s.count > 1))
      ? ` It has ${final.count} replies, used in turn. This is reply ${final.index + 1}; the next time it fits, ELIZA gives reply ${following}. That is why repeating yourself gets a different answer.`
      : ` This is reply ${final.index + 1} of ${final.count}; next time, reply ${following}.`;
  if (final.pattern === "0" && final.patterns === 1) {
    notes.push(`The ${final.key} rule’s only pattern fits any sentence.${rotation}`);
  } else if (final.pattern === "0") {
    notes.push(`None of the ${final.key} rule’s first ${final.position} patterns fit. The ${ordinal(final.position + 1)}, “…”, catches any sentence.${rotation}`);
  } else if (final.patterns === 1) {
    notes.push(`The ${final.key} rule’s one pattern fits: “${readable(final.pattern)}”.${rotation}`);
  } else {
    notes.push(`The ${final.key} rule tries its ${final.patterns} patterns in order, and the ${ordinal(final.position + 1)} fits: “${readable(final.pattern)}”.${rotation}`);
  }

  // 5. Which of your words come back.
  const copies = final.template.split(" ").filter(word => /^\d+$/.test(word))
    .map(n => [n, final.slots[n - 1]]).filter(([, text]) => text);
  if (copies.length) {
    const parts = copies.map(([n, text]) => `${n} is “${text}”`).join(" and ");
    notes.push(`In the reply “${final.template}”, ${parts}.${first(t => /\b\d+\b/.test(t.steps.at(-1)?.template ?? ""))
      ? " A number copies that piece of the pattern, counting every piece from 1, words and gaps alike." : ""}`);
  } else {
    notes.push(first(t => t.steps.at(-1)?.template && !/\b\d+\b/.test(t.steps.at(-1).template) && !t.unmatched)
      ? "The reply is fixed text. None of your words come back."
      : "The reply is fixed text.");
  }

  // 6. The author's intent, once per conversation.
  const note = authorNote(final);
  if (note && first(t => t.steps?.some(s => authorNote(s)?.[0] === note[0]))) notes.push(note[1]);

  // 7. A reply saved for later.
  if (trace.stored) {
    notes.push(first(t => t.stored)
      ? `Because the keyword was MY, ELIZA also saved “${trace.stored.response}” to bring back on a later turn with no keyword.`
      : `It also saved “${trace.stored.response}” for later.`);
  }
  return notes;
}

export function explain(exchange, earlier) {
  return reasoning(exchange, earlier).join(" ");
}
