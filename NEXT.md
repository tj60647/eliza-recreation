# Next

Updated: 2026-12-19

## Where it stands

The [ELIZA explorable](https://eliza.aroughidea.com/) is live; TJ called 2026-12-18 a good stopping point. On 2026-12-19 TJ found the reasoning shallow and repetitive across replies, and the 1966 paper cited on every reply. [PR #7](https://github.com/tj60647/eliza-recreation/pull/7) is open with the fix. Reasoning is now a numbered list of the steps the program took on that turn, each general idea is explained once per conversation, and the paper is linked once, under the title. Tests and the layout checks pass.

The page runs [the published DOCTOR script](public/DOCTOR.txt) in the browser, with no server and no keys. The [interpreter](lib/eliza.mjs) records the rules behind each reply, and **Show reasoning and references** explains them. The layout is a full-window v2 workbench: an introduction you can resize and fold, a conversation that scrolls on its own, and the DOCTOR script in a pane you can fold. The opening example is “Computers make me nervous.” → “DO COMPUTERS WORRY YOU”. To work locally, run `npm run dev` and visit [localhost:3000](http://localhost:3000/).

## Next step

TJ checks [PR #7](https://github.com/tj60647/eliza-recreation/pull/7)'s preview with **Show reasoning and references** on (the opening, then “I am sad.” twice), and merges it or asks for changes.

## After that

- TJ adds an ELIZA mention to the explorables instructions, linking to eliza.aroughidea.com as one of the many ELIZA clones. The mention probably doesn't exist yet (TJ, 2026-12-19). A search on 2026-12-18 found none in `llm-explorables` (main, every branch, GitHub code search), in the design system, or in Claude's notes and skills. The only page found that mentions ELIZA is the A Rough Idea projects gallery, `aroughidea-platform/src/data/projects.ts`, whose `eliza` entry already links to eliza.aroughidea.com.
- ELIZA has a relationship with [SNARC](https://github.com/tj60647/snarc), the neural-net physical machine demo: both are historical machines that TJ has recreated (TJ, 2026-12-19). Musicolour might belong with them too, but stays out for now (TJ, 2026-12-19). What the relationship becomes is open: a grouping in the Project Register (TJ makes those on the register's page), links between the two sites, or both.
- Refresh the gallery entry's description in `aroughidea-platform` (still “A clone of Weizenbaum's DOCTOR script with reasoning traces and academic references.”) to match the rebuild: the 1966 DOCTOR script running in the browser, explaining the rule behind each reply.
- If the page gets embedded in an A Rough Idea host, check it inside that host. The [README](README.md) shows the iframe setup. Measure the room left for the transcript and composer while the host's own navigation shows.
- Optional tidy-up: the merged branches `docs/eliza-rebuild-plan`, `update/neutral-eliza-example` and `remove-zerowidth` still exist locally and on GitHub, along with `ccr-d0e52714-6x32qi`.

## Blocked or waiting

- PR #7 waits on TJ's review.
- The explorables mention waits on TJ writing it.

## Open questions

- How should ELIZA and SNARC be tied together as recreated historical machines: a Project Register grouping, links between the sites, or both? Musicolour stays out for now.

## Checks for the standalone page and embed

1. Turn on **Show reasoning and references**. Under **Reasoning**, try “Computers make me happy.” Both sentences run as first turns. The COMPUTERS keyword leads to COMPUTER and the same question. Send the line in the conversation to get the next question.
2. Send “I remember my first day.” Open **Reasoning**, **Rule details** and **References** to see why REMEMBER won, which words changed and the matching script lines.
3. Choose **Start over**. Send “My bicycle.”, “Clouds.” and “Rain.” The third reply recalls a line saved on the first turn. Reload to restore the opening example with annotations off.
4. Click the **DOCTOR script** strip at the right edge or use the script control beside the conversation heading on a narrow screen. Try **Jump to a rule**, a **View line** button in the rule details, and **Plain text** inside the script pane. On a wide screen, leave the script open and send a line to follow the next reply.
5. Resize the introduction, jump to a rule, then choose **Fold** in each heading. Click the labeled strips to reopen both panes. The divider, script selection and draft should be where you left them. With the script folded, choose **View line** for a different rule and check that it opens on the requested line.
6. Turn **Show reasoning and references** off, send a line, then turn it on again. Both replies should have annotations and any previously opened references should still be open.

## Design decisions

On 2026-12-18 TJ asked for a small pedagogical explorable that works in A Rough Idea and on its own. He chose the structure from the March 2025 Google Doc *Embedding an Agent in a website*. No ChatGPT comparison.

1. **Response** comes from DOCTOR in capitals.
2. **Reasoning** lists the steps the program took on that turn: the winning keyword and why, the pronoun swap, which of the rule's patterns fit, which reply in the rotation it gave and which comes next, and which of the reader's words were copied in. Each general idea is explained the first time it comes up in a conversation and shortened after that (TJ, 2026-12-19: the explanations were shallow and repeated across replies). The opening also invites a change of wording. Expand **Rule details** to inspect keyword priorities, substitutions, patterns, reply selection, redirects and memory.
3. **References** links to the script lines used on that turn. Weizenbaum’s paper is linked once, from the introduction under the title, not on every reply (TJ, 2026-12-19).

When annotations are enabled, the first explanation opens if there is room. Later explanations and all references start folded. **About ELIZA** explains how “computers” triggered the opening reply and invites the reader to change “nervous” to “happy”. **Which version is this?** keeps the technical history optional. It links to the interpreter and the six questions in DOCTOR, then explains how the restored program answered the same sentence in a separate emulator test. **View DOCTOR script** opens the script inside the page. The footer carries only the privacy note. An iframe hides the site header. The drawing is an illustration of a printing terminal. [Weizenbaum’s paper](https://courses.cs.umbc.edu/331/papers/eliza.january1966.html) describes a remotely connected typewriter.

## Historical target and checks

TJ approved using the January 1966 appendix with a browser interpreter. [Anthony Hay’s transcription](https://github.com/anthay/ELIZA/blob/8c8a4e96cf7d6159fef66d4ab37ded6a1755d778/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt) preserves the spelling and comments out duplicated print lines. The greeting uses “TELL ME” where the March 2025 demo said “STATE”.

- `npm test` covers all 15 published exchanges, including the memory from turn 3 recalled on turn 15. `npm run build` produces the static page. See the [README](README.md) for setup, source credits and limits.
- During development, 358 inputs in one conversation matched Hay’s C++ interpreter using the same script. This separate comparison included keyword entries, different wordings, repeats and fallback behavior.
- Ran the [restored MAD-SLIP program on CTSS](https://github.com/rupertl/eliza-ctss) separately with tapes 100 and 200. [The surviving versions differ](https://arxiv.org/html/2501.06707v1#S7). Tape 100 answered the first line of the published conversation through ARE. Tape 200 gave “IN WHAT WAY” but missed the plural in “Computers make me nervous.” The printed COMPUTERS alias determines the answer here.
- Checked the built page in Chromium at phone, tablet, landscape and desktop sizes and inside a 600 × 400 iframe. Verified the published conversation, the opening example and its variation, draft preservation, reset, theme, source links and absence of chat requests.
- The [PR checks](.github/workflows/checks.yml) include `npm run test:layout`. They measure the workbench and the margins around its contents. The check rejected the old 1,128 px cap when it was reintroduced for a test. Both ELIZA and the design system’s workbench demo passed the frame measurements at 1280, 1440 and 1920 px. The [README](README.md) explains how to run the frame check against other workbenches.

## Project history

The page began on 1 March 2025 as a course demo for Union College’s History and Future of Technology Innovation in the Bay Area (Winter 2025). A ZeroWidth agent supplied the replies. The March Google Doc contains one response with reasoning and references to Weizenbaum (1976), Turkle (2011) and Carr (2010). Neither its revisions nor the course materials yielded the agent instructions or knowledge base. The published script stands on its own. Drive also has 21 February 2025 exhibit photos of the transcript, Norbert Landsteiner’s implementation and a Weizenbaum quote. The couch favicon came from PR #3. ZeroWidth came out in [PR #4](https://github.com/tj60647/eliza-recreation/pull/4); the repo and Vercel project were renamed `eliza-recreation` on 2026-12-02; the rebuild merged in [PR #5](https://github.com/tj60647/eliza-recreation/pull/5) on 2026-12-18. TJ shared the MDes Thesis Season exhibition planner as the reference for the folding panes.

### In TJ’s words (2026-12-02)

> ELIZA was just a demo for embedding the ZeroWidth agent. But since we're no longer doing the ZeroWidth agent embedding, I can say, well, forget that. But recreating ELIZA was kind of interesting. Trivial, but interesting. And let's focus on that: recreating ELIZA, and it being able to discuss its context. Why it's interesting, and what's different about how you would do it today. And I'm sure there's lots of examples of people just doing exactly the same thing of copying ELIZA. But so what?

A separate health route and heartbeat can wait until there is a backend to monitor.
