# Next

Updated: 2026-12-20

## Where it stands

[Production](https://eliza.aroughidea.com/) runs the browser recreation of the 1966 DOCTOR script. GitHub shows that [PR #7](https://github.com/tj60647/eliza-recreation/pull/7) merged on December 19, Pacific time. At the start of this audit, `main` matched `origin/main` at `ac13dc2` and no PR was open. The [review and page audit](docs/page-audit.md) explains why the earlier explanations still needed changes despite passing the checks.

TJ prioritized the main page on December 20 and confirmed a beginner walkthrough and historical context. **[PR #8](https://github.com/tj60647/eliza-recreation/pull/8) is open for TJ’s review.** The branch is `audit/eliza-explanations`. Its walkthrough, script guide and history are preview changes. The published [DOCTOR transcription](public/DOCTOR.txt) and reply selection are unchanged. The [interpreter](lib/eliza.mjs) records more of each turn so the page can explain it without running the conversation again.

## Next step

Try the PR preview with a first-time reader. Start with the opening question and ask what prompted “worry”. Can they find **Why this reply?**, predict what changing “nervous” to “happy” will do, and explain where YOUR FIRST DAY came from in the second example? Ask separately what made ELIZA seem attentive. The [audit](docs/page-audit.md#next-check-with-a-first-time-reader) gives a short protocol. We have checked the software, but have yet to observe a reader using it.

## After that

- The explorables mention is deferred until the page is in a good spot. TJ may then add [this recreation](https://eliza.aroughidea.com/) as one of the many ELIZA clones in the explorables instructions. The December 18 search found only the existing projects gallery link in `aroughidea-platform/src/data/projects.ts`. No new search or cross-repo edits were made for this PR.
- ELIZA has a relationship with [SNARC](https://github.com/tj60647/snarc), the neural-net physical machine demo: both are historical machines that TJ has recreated (TJ, 2026-12-19). Musicolour might belong with them too, but stays out for now (TJ, 2026-12-19). What the relationship becomes is open: a grouping in the Project Register (TJ makes those on the register's page), links between the two sites, or both.
- Refresh the gallery entry's description in `aroughidea-platform` (still “A clone of Weizenbaum's DOCTOR script with reasoning traces and academic references.”) to match the rebuild: the 1966 DOCTOR script running in the browser, explaining the rule behind each reply.
- If the page gets embedded in an A Rough Idea host, check it inside that host. The [README](README.md) shows the iframe setup. Measure the room left for the transcript and composer while the host's own navigation shows.

## Blocked or waiting

- TJ’s review of the walkthrough and research context. Leave the PR unmerged.

## Open questions

- How should ELIZA and SNARC be tied together as recreated historical machines? Musicolour stays out for now.

## Checks for the standalone page and embed

1. Select **Why this reply?** under the opening. Try “Computers make me happy.” Both sentences run as separate first turns. Send it in the conversation to get the next question. Replay a step with a draft in the composer and check that the draft survives.
2. Send “I remember my first day.” Open **Why this reply?** and **Step through the code**. Check line 53, the empty first part, and the fourth part YOUR FIRST DAY. The 4 on line 54 copies that phrase. Try **How to read this script**, **Rule details** and **References**.
3. Choose **Start over**. Send “My bicycle.”, “Clouds.” and “Rain.” The third reply recalls a line saved on the first turn. Reload to restore the opening example with annotations off.
4. Click the **DOCTOR script** strip at the right edge or use the script control beside the conversation heading on a narrow screen. Try **Jump to a rule**, a **View line** button in the rule details, and **Plain text** inside the script pane. On a wide screen, leave the script open and send a line to follow the next reply.
5. Resize the introduction, jump to a rule, then choose **Fold** in each heading. Click the labeled strips to reopen both panes. The divider, script selection and draft should be where you left them. With the script folded, choose **View line** for a different rule and check that it opens on the requested line.
6. Turn **Show reasoning and references** off, send a line, then turn it on again. Both replies should have annotations and any previously opened references should still be open.
7. Open **Why a therapist?** or **About ELIZA**. Check the distinction between Weizenbaum’s observations, the hospital team’s modified program and later teaching scripts. **Which version is this?** links to the JavaScript interpreter, transcription and restored program.

## Design decisions

On 2026-12-18 TJ asked for a small pedagogical explorable that works in A Rough Idea and on its own. He chose the structure from the March 2025 Google Doc *Embedding an Agent in a website*. No ChatGPT comparison.

1. **Response** comes from DOCTOR in capitals. The opening example is “Computers make me nervous.” → “DO COMPUTERS WORRY YOU”.
2. **Why this reply?** gives a short answer about this particular turn and enables **Show reasoning and references**. The optional walkthrough pairs the reader’s words with script lines and numbered parts. It is self-contained so someone can learn the notation on any turn. **Rule details** keeps the full record available.
3. **References** links to the rules used on that turn. The single link to [the complete 1966 paper](https://courses.cs.umbc.edu/undergraduate/CMSC471/papers/weizenbaum.eliza.1966.pdf) is in About alongside the historical context. The previous HTML excerpt lacked the appendix.

The full-window workbench has a resizable introduction, a scrolling transcript and a folding script pane. The switch starts off. With notes enabled, the opening explanation expands when space allows. Later explanations and all references start folded. An iframe hides the site header. The footer carries only the privacy note. To work locally, run `npm run dev` and visit [localhost:3000](http://localhost:3000/).

## Historical target and checks

TJ approved using the January 1966 appendix with a browser interpreter. [Anthony Hay’s transcription](https://github.com/anthay/ELIZA/blob/8c8a4e96cf7d6159fef66d4ab37ded6a1755d778/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt) preserves the spelling and comments out duplicated print lines. The greeting uses “TELL ME” where the March 2025 demo said “STATE”.

- On December 20, `npm test` passed 15 tests, `npm run build` produced the static page and `npm run test:layout` passed. The browser checks cover the walkthrough, source jumps, comparison, draft preservation, history, phone layouts and a 600 × 400 iframe.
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
