// Notes describe the recorded execution. They never select or change a reply.
const revision = "8c8a4e96cf7d6159fef66d4ab37ded6a1755d778";
const repository = `https://github.com/anthay/ELIZA/blob/${revision}`;
export const doctorSource = `${repository}/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt`;

export function references(trace) {
  const links = new Map();
  links.set("https://doi.org/10.1145/365153.365168", "Joseph Weizenbaum, ELIZA (1966)");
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

export function explain({ input, trace }) {
  if (trace.recalled) {
    return `ELIZA found no keyword here. Its four-step counter reached 4, so it brought back the oldest saved reply, from turn ${trace.recalled.turn}. An earlier “my” made that possible.`;
  }
  const last = trace.steps.at(-1);
  if (last.key === "NONE") {
    const why = trace.keywords.length ? "The rules passed over all the keywords." : "No word called up a rule.";
    return `${why} ELIZA used the next general prompt in the NONE list. You supply the connection to what you just said.`;
  }
  const { start, end, rank } = trace.selected;
  const keyword = input.slice(start, end);
  if (trace.unmatched) {
    return `ELIZA picked “${keyword}”, but none of the ${last.key} patterns fit. The program’s counter chose a built-in prompt.`;
  }
  const parts = [`ELIZA picked “${keyword}”.`];
  const skipped = trace.steps.find(step => step.template === "NEWKEY");
  const runnerUp = trace.keywords.filter(hit => hit.rank < rank).sort((a, b) => b.rank - a.rank)[0];
  if (skipped) {
    parts[0] = `The ${skipped.key} rule said to try the next keyword. ELIZA used “${keyword}”.`;
  } else if (runnerUp) {
    parts[0] = `ELIZA gave “${keyword}” priority over “${input.slice(runnerUp.start, runnerUp.end)}” (${rank} versus ${runnerUp.rank}).`;
  }
  if (last.key === "DIT") {
    parts.push(`That led to DIT, a list of questions about similarity. This is question ${last.index + 1} of ${last.count}.`);
  } else if (last.pattern.includes("/FAMILY")) {
    parts.push("The script groups several relatives under FAMILY, so it can ask about your family without knowing anything about them.");
  } else if (last.pattern.includes("/BELIEF")) {
    parts.push("The pattern treats “think”, “believe”, “wish” and “feel” as members of the same group.");
  } else if (last.key === "COMPUTER") {
    parts.push("DOCTOR sends both “machine” and “computer”, singular or plural, to the same list of prepared questions.");
  } else if (last.key === "ALWAYS") {
    parts.push("This list challenges a generalization. Only the keyword matters, so you have to supply the details.");
  }
  const reused = last.template.split(" ").filter(word => /^\d+$/.test(word))
    .map(n => last.slots[n - 1]).filter(Boolean);
  if (last.key === "REMEMBER" && reused.length) {
    parts.push(`It turned the words after “${keyword}” into “${reused[0]}” and put them in a question. Who supplied the memory?`);
  } else if (reused.length) {
    parts.push(`ELIZA takes “${reused.join("” and “")}” from the transformed sentence. Your own words give the reply its detail.`);
  } else if (parts.length === 1) {
    parts.push("The sentence fits a pattern with a ready-made reply. ELIZA uses the pattern to choose what to say without repeating your words.");
  }
  if (trace.stored) parts.push("The MY rule also saved a possible reply for later.");
  return parts.join(" ");
}
