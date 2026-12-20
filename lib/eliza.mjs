import { notation } from "./script.mjs";

// CTSS ended a clause at a comma, period or BUT. Accept contemporary
// punctuation too, preserving offsets into the original sentence for <mark>.
function scan(text, rules) {
  const words = [], keywords = [], changes = [];
  let start, end;
  const tokens = text.matchAll(/[\p{L}\p{N}]+(?:['’‘-][\p{L}\p{N}]+)*|[.,!?;:…—]/gu);
  for (const token of tokens) {
    const word = token[0].replace(/[’‘]/g, "'").toUpperCase();
    if (word === "BUT" || /^[.,!?;:…—]$/.test(word)) {
      if (keywords.length) break;
      words.length = changes.length = 0;
      start = undefined;
      continue;
    }
    start ??= token.index;
    end = token.index + token[0].length;
    const rule = word === "NONE" ? undefined : rules.get(word);
    // Build Weizenbaum's keyword stack before substituting pronouns.
    // Only a new highest rank goes to the front. All other words join the tail.
    if (rule?.patterns.length || rule?.link) {
      const hit = { word, rank: rule.rank, start: token.index, end: token.index + token[0].length };
      if (rule.rank > (keywords[0]?.rank ?? 0)) keywords.unshift(hit);
      else keywords.push(hit);
    }
    const replacement = rule?.replace ?? word;
    if (replacement !== word) changes.push([word, replacement]);
    words.push(replacement);
  }
  return { words, keywords, changes, original: start == null ? "" : text.slice(start, end) };
}

function accepts(term, word, rules) {
  if (typeof term === "string") return term === word;
  const [kind, ...values] = term.items;
  if (kind === "*") return values.includes(word);
  if (kind === "/") return values.some(tag => rules.get(word)?.tags.includes(tag));
  return false;
}

// Every term, including a literal and an empty wildcard, occupies one
// numbered slot. A zero takes the shortest span that lets the rest match.
function decompose(pattern, words, rules) {
  const slots = [];
  const failed = new Set();
  function match(p, w) {
    if (p === pattern.length) return w === words.length;
    const state = p * (words.length + 1) + w;
    if (failed.has(state)) return false;
    const term = pattern[p];
    if (term === "0") {
      for (let end = w; end <= words.length; end++) {
        if (match(p + 1, end)) {
          slots[p] = words.slice(w, end);
          return true;
        }
      }
    } else {
      const width = typeof term === "string" && /^\d+$/.test(term) ? Number(term) : 0;
      const end = w + (width || 1);
      if (end <= words.length && (width || accepts(term, words[w], rules)) && match(p + 1, end)) {
        slots[p] = words.slice(w, end);
        return true;
      }
    }
    failed.add(state);
    return false;
  }
  return match(0, 0) ? slots : null;
}

function assemble(template, slots) {
  return template.flatMap(term => /^\d+$/.test(term) ? slots[Number(term) - 1] : [term]);
}

// The restored SLIP routine chooses one of four MEMORY rules using the
// last six-character machine word (IBM 7094 BCD, blank padded). See the
// last_chunk_as_bcd and HASH notes in Anthony Hay's src/eliza.cpp.
const bcd = "0123456789_='___" + "+ABCDEFGHI_.)___" + "-JKLMNOPQR_$*___" + " /STUVWXYZ_,(___";

// These four prompts are in ELIZA itself. A keyword with no applicable
// pattern is different from a sentence without a keyword (DOCTOR's NONE).
const noMatch = ["PLEASE CONTINUE", "HMMM", "GO ON , PLEASE", "I SEE"];

export function memoryChoice(word) {
  const chunk = word.slice(Math.floor((word.length - 1) / 6) * 6).padEnd(6);
  let value = 0n;
  for (const char of chunk) {
    const code = bcd.indexOf(char);
    value = (value << 6n) | BigInt(code < 0 ? char.charCodeAt(0) & 63 : code);
  }
  // The high bit was the sign. Select the middle two bits of the square.
  const magnitude = BigInt.asUintN(35, value);
  return Number(((magnitude * magnitude) >> 34n) & 3n);
}

// Conversation state belongs to a single reader. The parsed script can be
// shared, including when the server renders the opening for a static page.
export function createSession(script) {
  const { rules, memory } = script;
  const cursors = new Map();
  const memories = [];
  let turn = 0;

  function respond(input) {
    turn++;
    const limit = turn % 4 + 1;
    const { words, keywords, changes, original } = scan(input, rules);
    const trace = {
      turn, limit, keywords, changes, original, clause: words.join(" "), steps: [],
      waitingTurn: memories[0]?.turn,
    };
    if (!keywords.length && limit === 4 && memories.length) {
      trace.recalled = memories.shift();
      return { input, response: trace.recalled.response, trace };
    }

    for (const hit of [...keywords, { word: "NONE" }]) {
      let key = hit.word;
      let sentence = words;
      // Follow links in the script, including PRE which rewrites the input
      // before handing it to another keyword. NEWKEY resumes the outer loop.
      while (key) {
        const rule = rules.get(key);
        const step = { key, line: rule.line, patterns: rule.patterns.length, linkLine: rule.linkLine };
        trace.steps.push(step);
        if (key === memory.keyword) {
          const choice = memoryChoice(sentence.at(-1));
          const { pattern, template, line } = memory.choices[choice];
          const slots = decompose(pattern, sentence, rules);
          if (slots) {
            trace.stored = {
              turn, input, choice, line, template: notation(template), slots: slots.map(slot => slot.join(" ")),
              response: assemble(template, slots).join(" "),
            };
            memories.push(trace.stored);
          }
        }

        key = rule.link;
        for (const [position, { pattern, replies }] of rule.patterns.entries()) {
          const slots = decompose(pattern.items, sentence, rules);
          if (!slots) continue;
          const index = cursors.get(pattern) ?? 0;
          const { items, line } = replies[index];
          cursors.set(pattern, (index + 1) % replies.length);
          Object.assign(step, {
            position, patternLine: pattern.line,
            parts: pattern.items.map(item => notation([item])),
            pattern: notation(pattern.items), slots: slots.map(slot => slot.join(" ")),
            template: notation(items), index, count: replies.length, templateLine: line,
          });
          if (items[0] === "NEWKEY") {
            key = null;
          } else if (items[0] === "=") {
            key = items[1];
          } else if (items[0] === "PRE") {
            sentence = assemble(items[1].items, slots);
            step.prepared = sentence.join(" ");
            key = items[2].items[1];
          } else {
            trace.selected = hit;
            return { input, response: assemble(items, slots).join(" "), trace };
          }
          break;
        }
        if (!key && !step.pattern) {
          trace.selected = hit;
          trace.unmatched = true;
          return { input, response: noMatch[limit - 1], trace };
        }
      }
    }
    throw new Error("Missing DOCTOR fallback");
  }

  return { greeting: script.greeting, respond };
}
