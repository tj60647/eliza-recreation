// Notes describe the recorded execution. They never select or change a reply.
const revision = "8c8a4e96cf7d6159fef66d4ab37ded6a1755d778";
const repository = `https://github.com/anthay/ELIZA/blob/${revision}`;
export const doctorSource = `${repository}/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt`;
export const paper = "https://courses.cs.umbc.edu/undergraduate/CMSC471/papers/weizenbaum.eliza.1966.pdf";

// The paper is cited once, in About ELIZA. Each reply lists only the lines it used.
export function references(trace) {
  const links = new Map();
  for (const step of trace.steps) {
    const last = step.templateLine ?? step.linkLine;
    const end = last && last !== step.line ? `-L${last}` : "";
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

function quoted(input, hit) {
  return `“${input.slice(hit.start, hit.end)}”`;
}

function ruleChoice(input, trace, rule) {
  const first = trace.keywords[0];
  const keyword = quoted(input, trace.selected);
  if (first.start !== trace.selected.start) {
    return `ELIZA tried ${quoted(input, first)} first. It moved on to ${keyword} after a rule asked for the next keyword.`;
  }
  if (rule === "DIT") return `${keyword} led to a list of questions about similarity.`;
  if (rule === "ALWAYS") return `${keyword} led to a list of questions that challenge a generalization.`;
  return trace.selected.word === rule
    ? `ELIZA used the rule for ${keyword}.`
    : `${keyword} led to the ${rule} rule.`;
}

export function copiedParts(step) {
  return step.template.split(/[() ]/).filter(word => /^\d+$/.test(word)).map(Number);
}

// Lead with the cause of this particular reply. The reader can replay the
// individual instructions below, even if they skipped every previous turn.
export function explain({ input, trace }) {
  const last = trace.steps.at(-1);
  if (trace.recalled) {
    return `ELIZA saved this reply on turn ${trace.recalled.turn}. This time it found no keyword and its counter reached 4, so it used the oldest saved reply.`;
  }
  if (last.key === "NONE") {
    const why = trace.keywords.length
      ? "Every rule ELIZA tried sent it on to the next keyword. It ran out of keywords."
      : "ELIZA found no word that starts a rule in DOCTOR.";
    return `${why} It took prompt ${last.index + 1} of ${last.count} from a list of general replies.`;
  }
  const keyword = quoted(input, trace.selected);
  if (trace.unmatched) {
    return `${keyword} led to ${last.key}, but the words didn’t fit any of its patterns. ELIZA used a built-in prompt.`;
  }
  const choice = last.count > 1 ? ` ELIZA used choice ${last.index + 1} of ${last.count}.` : "";
  if (last.key === "COMPUTER") {
    const why = last.template.includes("WORRY")
      ? `The word “worry” was already in question ${last.index + 1}.`
      : `ELIZA printed question ${last.index + 1} word for word.`;
    return `${keyword} led to a list of ${last.count} prepared questions. ${why} The rest of the sentence didn’t affect the choice.`;
  }
  const parts = copiedParts(last);
  if (last.pattern === "0 YOU REMEMBER 0" && parts.includes(4) && last.slots[3]) {
    return `ELIZA turned the words after ${keyword} into a question. The 4 in the script means “copy the fourth part.” Here that’s “${last.slots[3]}”.${choice}`;
  }
  const cause = ruleChoice(input, trace, last.key);
  const result = parts.length
    ? parts.map(n => last.slots[n - 1]
      ? `It copied “${last.slots[n - 1]}” into the blank marked ${n}.`
      : `Part ${n} was empty, so the reply has a gap there.`).join(" ")
    : "The whole reply was already written in the script.";
  const saved = trace.stored ? " ELIZA also saved a different reply for later." : "";
  return `${cause} ${result}${choice}${saved}`;
}

function keywordStep(input, trace) {
  const [first, ...others] = trace.keywords;
  const keyword = quoted(input, first);
  const rival = others.sort((a, b) => b.rank - a.rank)[0];
  const sentence = trace.original;
  const extra = input.replace(sentence, "").match(/[\p{L}\p{N}]/u);
  const lead = extra
    ? `ELIZA used “${sentence}”, the first part of your message with a keyword. `
    : "";
  let text = `${keyword} is the only word here that starts a rule. The number beside a keyword gives its priority. A missing number means 0.`;
  if (rival) {
    const word = quoted(input, rival);
    text = first.rank === rival.rank
      ? `${keyword} and ${word} tie at ${first.rank}. ELIZA starts with ${keyword} because it came first.`
      : `The numbers give each keyword a priority. ${keyword} outranks ${word}, ${first.rank} to ${rival.rank}, so ELIZA tries it first.`;
  }
  return {
    title: "Find a keyword", line: trace.steps[0].line, text: lead + text,
    detail: trace.keywords.map(hit => `${hit.word} (${hit.rank})`).join(" · "),
  };
}

function patternText(step) {
  const lead = step.patterns > 1
    ? `Of ${step.patterns} patterns, number ${step.position + 1} was the first to fit. `
    : "";
  if (step.pattern === "0") return lead + "The single 0 accepts the entire line, whatever it says.";
  const list = step.parts.find(term => term.startsWith("(*"));
  const tag = step.parts.find(term => term.startsWith("(/"));
  let note = "";
  if (list) note = " The star accepts any one of the words in its list.";
  if (tag) {
    const group = tag.slice(2, -1);
    const member = step.slots[step.parts.indexOf(tag)];
    note = ` The slash asks for a word from the ${group} group. ${member} belongs to it.`;
  }
  return lead + "Each 0 fits any number of words, even none. Empty parts still count." + note;
}

function replyStep(step, response) {
  const numbers = copiedParts(step);
  const next = (step.index + 1) % step.count + 1;
  const rotation = step.count > 1
    ? `ELIZA takes the ${step.count} choices in order. It used ${step.index + 1} this time. Next time this pattern fits, it will try ${next}. `
    : "";
  const text = numbers.length
    ? numbers.map(n => step.slots[n - 1]
      ? `The ${n} copies “${step.slots[n - 1]}” from part ${n}.`
      : `Part ${n} is empty. The ${n} adds no words.`).join(" ")
    : "There’s no number in this reply. All its words come from the script.";
  return {
    title: numbers.length ? "Fill in the reply" : "Print the reply",
    line: step.templateLine, text: rotation + text, detail: response,
  };
}

// Every screen in the walkthrough comes from this turn's recorded path.
// Following a link or playing a step never advances a conversation.
export function reasoning({ input, trace, response }) {
  const pages = [];
  if (trace.keywords.length) {
    pages.push(keywordStep(input, trace));
  } else {
    pages.push({
      title: "Look for a keyword",
      text: "No word in your message starts a DOCTOR rule. ELIZA checks for a saved reply before using a general prompt.",
      detail: input,
    });
  }
  if (trace.recalled) {
    const { turn, input: original, line } = trace.recalled;
    pages.push({
      title: "Bring back a saved reply", line,
      text: `The counter starts at 1 and advances before each reply. On turn ${trace.turn} it reached 4. ELIZA took the reply saved for “${original}” on turn ${turn}.`,
      detail: response,
    });
    return pages;
  }
  if (trace.changes.length && trace.keywords.length) {
    const swaps = trace.changes.map(pair => pair.join(" → ")).join(", ");
    const personal = trace.changes.some(([from]) => ["I", "ME", "MY", "YOU", "YOUR", "I'M", "YOU'RE"].includes(from));
    pages.push({
      title: "Replace words",
      text: `The script gives ELIZA replacements to make before it looks for a pattern. ${swaps}.${personal
        ? " Switching point of view lets ELIZA ask you about your own words." : ""}`,
      detail: trace.clause,
    });
  }

  for (const [i, step] of trace.steps.entries()) {
    const next = trace.steps[i + 1];
    if (step.key === "NONE") {
      let why = "NONE is a list of general prompts.";
      if (trace.waitingTurn) {
        why += trace.keywords.length
          ? ` A keyword was present at the start, so the reply saved on turn ${trace.waitingTurn} has to wait, even if all the rules pass.`
          : ` The reply saved on turn ${trace.waitingTurn} has to wait. The counter is at ${trace.limit} and recall requires 4.`;
      }
      pages.push({ title: "Use a general prompt", line: step.line, text: why });
      pages.push(replyStep(step, response));
      continue;
    }
    if (step.key === "MY" && trace.stored) {
      const memory = trace.stored;
      pages.push({
        title: "Save a reply for later", line: memory.line,
        text: `MY also runs the MEMORY rule. The last word selects one of four replies. The 3 copies what follows YOUR${memory.slots[2] ? `, “${memory.slots[2]}”` : " (empty here)"}. ELIZA saves the result for a future turn with no keyword.`,
        detail: memory.response,
      });
    }
    if (!step.pattern) {
      if (next) {
        const why = step.patterns ? `None of the ${step.key} patterns fit. ` : "";
        pages.push({
          title: "Follow a link", line: step.linkLine,
          text: `${why}(=${next.key}) tells ELIZA to continue at the ${next.key} rule. The parentheses group that instruction together.`,
        });
      } else {
        pages.push({
          title: "Use a built-in prompt", line: step.line,
          text: `No ${step.key} pattern fit and there’s no link to follow. The counter is at ${trace.limit}, so ELIZA used built-in prompt ${trace.limit} of 4.`,
          detail: response,
        });
      }
      continue;
    }

    const copies = copiedParts(step);
    pages.push({
      title: `Match the ${step.key} pattern`, line: step.patternLine, text: patternText(step),
      parts: step.parts.map((term, j) => ({ term, words: step.slots[j], copied: copies.includes(j + 1) })),
    });
    if (!next) {
      pages.push(replyStep(step, response));
    } else if (step.template === "NEWKEY") {
      pages.push({
        title: "Try the next keyword", line: step.templateLine,
        text: next.key === "NONE"
          ? "NEWKEY means to try the next keyword. There are none left."
          : `NEWKEY means to try the next keyword. ELIZA moves on to ${next.key}.`,
      });
    } else {
      pages.push({
        title: step.prepared ? "Rewrite the line" : "Follow a link", line: step.templateLine,
        text: step.prepared
          ? `PRE builds a new line before continuing at ${next.key}. The 3 copies the words in part 3.`
          : `The selected instruction (=${next.key}) sends ELIZA to the ${next.key} rule.`,
        detail: step.prepared,
      });
    }
  }
  return pages;
}
