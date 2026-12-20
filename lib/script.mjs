// Read the lists in the 1966 DOCTOR script. Keep source lines for the
// explorable so a visitor can check a template against the transcription.
function readLists(source) {
  const root = { items: [] };
  const stack = [root];
  for (const [index, line] of source.split("\n").entries()) {
    const code = line.split(";", 1)[0];
    for (const token of code.match(/[()=/*]|[^()=/*\s]+/g) || []) {
      const parent = stack.at(-1);
      if (token === "(") {
        const list = { line: index + 1, items: [] };
        parent.items.push(list);
        stack.push(list);
      } else if (token === ")") {
        if (stack.length === 1) throw new Error(`Unexpected ) on line ${index + 1}`);
        stack.pop();
      } else {
        parent.items.push(token);
      }
    }
  }
  if (stack.length !== 1) throw new Error(`Unclosed list on line ${stack.at(-1).line}`);
  return root.items;
}

function readRule({ items, line }) {
  const [name, ...parts] = items;
  const rule = { name, line, rank: 0, replace: name, tags: [], patterns: [] };
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part === "=") rule.replace = parts[++i];
    else if (part === "DLIST") rule.tags = parts[++i].items.slice(1);
    else if (typeof part === "string" && /^\d+$/.test(part)) rule.rank = Number(part);
    else if (part.items?.[0] === "=") {
      rule.link = part.items[1];
      rule.linkLine = part.line;
    }
    else if (part.items?.[0]?.items) {
      const [pattern, ...replies] = part.items;
      rule.patterns.push({ pattern, replies });
    } else throw new Error(`Unknown form in ${name} on line ${line}`);
  }
  return rule;
}

export function parseScript(source) {
  const [greeting, start, ...forms] = readLists(source);
  if (!greeting?.items?.length || start !== "START" || forms.at(-1)?.items?.length !== 0) {
    throw new Error("Expected DOCTOR greeting, START, rules and final ()");
  }
  const rules = new Map();
  let memory;
  for (const form of forms.slice(0, -1)) {
    if (form.items[0] === "MEMORY") {
      const [, keyword, ...choices] = form.items;
      memory = {
        keyword, line: form.line,
        choices: choices.map(({ line, items }) => {
          const split = items.indexOf("=");
          if (split < 1) throw new Error(`Missing MEMORY separator on line ${line}`);
          return { line, pattern: items.slice(0, split), template: items.slice(split + 1) };
        }),
      };
    } else {
      const rule = readRule(form);
      rules.set(rule.name, rule);
    }
  }
  if (!rules.has("NONE") || memory?.choices.length !== 4) {
    throw new Error("Missing NONE or incomplete MEMORY in DOCTOR");
  }
  return { greeting: greeting.items.join(" "), rules, memory };
}

export function notation(items) {
  const terms = items.map(item => typeof item === "string" ? item : `(${notation(item.items)})`);
  if (terms[0] === "/" || terms[0] === "=") return terms[0] + terms.slice(1).join(" ");
  return terms.join(" ");
}
