// A few examples for reviewing the page. This is not a DOCTOR interpreter.
// The order here gives the sample rules priority, highest first.
const script = "https://github.com/anthay/ELIZA/blob/master/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt";
const samples = [
  {
    match: /\b(computers?|machines?)\b/i,
    replies: ["DO COMPUTERS WORRY YOU", "WHY DO YOU MENTION COMPUTERS"],
    reasoning: "DOCTOR gives computer words a high priority. Try putting “machines” and “alike” in the same sentence. The computer rule wins, even if you were talking about a resemblance.",
    source: "DOCTOR script, COMPUTER and MACHINE",
  },
  {
    match: /\b(alike|same)\b/i,
    replies: ["IN WHAT WAY", "WHAT RESEMBLANCE DO YOU SEE"],
    reasoning: "The highlighted word directs ELIZA to a list of questions about similarity. Each time you use the rule, ELIZA moves to the next question. This mock-up cycles through the first two.",
    source: "ELIZA Archaeology Project, how ALIKE works",
    url: "https://findingeliza.org/doctor.html",
  },
  {
    match: /\bI (remember)\s+(.+?)[.?!]*$/i,
    replies: ["DO YOU OFTEN THINK OF *"],
    reasoning: "ELIZA takes the words after “I remember” and fits them into a ready-made question. It can turn “my” into “your” along the way. Whose words give the question its detail?",
    source: "DOCTOR script, REMEMBER",
  },
  {
    match: /\b(always)\b/i,
    replies: ["CAN YOU THINK OF A SPECIFIC EXAMPLE", "WHEN"],
    reasoning: "The word “always” triggers a request for an example. You supply the details. Weizenbaum used this exchange near the start of his published conversation.",
    source: "Weizenbaum’s opening conversation, second exchange",
    url: "https://courses.cs.umbc.edu/331/papers/eliza.january1966.html",
  },
  {
    match: /\bI (want|need)\s+(.+?)[.?!]*$/i,
    replies: ["WHAT WOULD IT MEAN TO YOU IF YOU GOT *"],
    reasoning: "ELIZA keeps what follows “I want” or “I need” and uses it to finish a question. The same sentence pattern works whether you want a bicycle or a little more time.",
    source: "DOCTOR script, WANT and NEED",
  },
];

const fallback = {
  replies: ["PLEASE GO ON", "I AM NOT SURE I UNDERSTAND YOU FULLY"],
  reasoning: "None of the sample rules matched, so this mock-up used a general prompt. DOCTOR had a set of replies for just this situation. Try a sentence with “always” or “I remember” to see a match.",
  source: "DOCTOR script, NONE",
};

const transcript = document.querySelector("#transcript");
const turns = document.querySelector("#turns");
const input = document.querySelector("#message");
const counts = new Map();

function reflect(phrase) {
  const swaps = { MY: "YOUR", YOUR: "MY", ME: "YOU", I: "YOU", YOU: "I", AM: "ARE", ARE: "AM" };
  return phrase.toUpperCase().replace(/\b(MY|YOUR|ME|I|YOU|AM|ARE)\b/g, word => swaps[word]);
}

function addTurn(text, opening = false) {
  const rule = samples.find(sample => sample.match.test(text)) || fallback;
  const match = rule.match?.exec(text);
  const count = counts.get(rule) || 0;
  counts.set(rule, count + 1);
  const reply = rule.replies[count % rule.replies.length];
  const turn = document.querySelector("#turn").content.cloneNode(true);
  const sentence = turn.querySelector(".human p");
  const note = turn.querySelector(".annotation p");

  if (match) {
    const mark = document.createElement("mark");
    mark.textContent = match[1];
    const at = match.index + match[0].indexOf(match[1]);
    sentence.append(text.slice(0, at), mark, text.slice(at + mark.textContent.length));
  } else {
    sentence.textContent = text;
  }
  turn.querySelector("samp").textContent = match?.[2] ? reply.replace("*", () => reflect(match[2])) : reply;
  note.textContent = rule.reasoning;
  const source = turn.querySelector(".source");
  source.href = rule.url || script;
  source.textContent = rule.source;

  for (const detail of turn.querySelectorAll("details")) {
    detail.addEventListener("toggle", () => {
      if (!detail.open) return;
      const item = detail.getBoundingClientRect();
      const view = transcript.getBoundingClientRect();
      // Keep the opened note in sight without moving the embedding page.
      const offset = Math.min(item.bottom - view.bottom, item.top - view.top);
      if (offset > 0) transcript.scrollTop += offset;
    });
  }

  // Vary only the subject of the published example, without advancing the
  // reply cycle, changing any later turns or consuming a draft in the input.
  if (opening) {
    const variation = turn.querySelector(".variation");
    variation.hidden = false;
    // A short embed needs room for the opening exchange itself.
    turn.querySelector(".reasoning").open = !matchMedia("(max-height: 640px), (max-width: 840px) and (max-height: 790px)").matches;
    function showSubject(subject) {
      sentence.firstChild.textContent = subject + " are all ";
      const original = subject === "Men";
      note.textContent = original
        ? "ELIZA picked out “alike” and chose the first question in a list about similarity. It sounds as if ELIZA is questioning a claim about men. Would it ask the same thing about furniture?"
        : "The reply stayed the same. “Chairs” replaced “Men”, but “alike” still selected the same rule. How much of the meaning did you bring to that question?";
      variation.textContent = original ? "Try “Chairs are all alike.”" : "Restore the original line";
      variation.onclick = () => showSubject(original ? "Chairs" : "Men");
    }
    showSubject("Men");
  }
  turns.append(turn);
  if (!opening) transcript.scrollTop = transcript.scrollHeight;
}

document.querySelector("#composer").addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  if (text) {
    addTurn(text);
    input.value = "";
  }
  input.focus();
});

document.querySelector("#restart").addEventListener("click", () => {
  turns.replaceChildren();
  counts.clear();
  input.value = "";
  input.focus();
});

function tryLine(line) {
  input.value = line;
  input.focus();
}

const picker = document.querySelector("#sample-picker");
for (const button of document.querySelectorAll(".examples button")) {
  picker.add(new Option(button.textContent));
  button.addEventListener("click", () => tryLine(button.textContent));
}
picker.addEventListener("change", () => {
  if (picker.value) tryLine(picker.value);
  picker.selectedIndex = 0;
});

addTurn("Men are all alike.", true);
