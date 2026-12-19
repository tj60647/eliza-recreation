# Next

Updated 2026-12-18

## Where it stands

[PR #5](https://github.com/tj60647/eliza-recreation/pull/5) on `docs/eliza-rebuild-plan` replaces the placeholder with the working explorable at `/`. The PR is open for TJ to review. Leave it unmerged. The working page replaces the earlier five-rule mock-up at `/mockup.html`. Use the preview linked in the PR or run `npm run dev` and visit [localhost:3000](http://localhost:3000/).

The branch runs [the published DOCTOR script](public/DOCTOR.txt) in the browser. The [interpreter](lib/eliza.mjs) records the rules behind each reply. The conversation stays in tab memory. The old proxy, user and session identifiers, configuration file and unused dependencies are gone from this branch. No keys are needed. No changes have been made to the host platform.

[Production](https://eliza.aroughidea.com/) still runs `main` at `0f27c46` from [PR #4](https://github.com/tj60647/eliza-recreation/pull/4). Its greeting claims DOCTOR is running, but the proxy returns a fixed rebuilding notice. Checked 2026-12-18. The repo and Vercel project were renamed `eliza-recreation` on 2026-12-02. The Vercel project has no environment variables and its only configured custom domain is `eliza.aroughidea.com`.

## Next step

Review the [PR preview](https://github.com/tj60647/eliza-recreation/pull/5) with TJ from `F:\repos\eliza-recreation\`. Check whether the first explanation should stay open by default and how the example fits in Explorables. TJ owns the merge decision. After approval and a merge, check the production page and the embed in the intended host. The host integration is still ahead.

1. Try “Chairs are all alike.” under the opening reply. Both sentences run as first turns. The same ALIKE rule leads to DIT and “IN WHAT WAY”. Type the line into the conversation instead to get the next question.
2. Send “I remember my first day.” Open **Reasoning**, **Rule details** and **References** to see why REMEMBER won, which words changed and the matching script lines.
3. Choose **Start over**. Send “My bicycle.”, “Clouds.” and “Rain.” The third reply recalls a line saved on the first turn. Reload to restore the published opening.

## Design decisions

On 2026-12-18 TJ asked for a small pedagogical explorable that works in A Rough Idea and on its own. He chose the structure from the March 2025 Google Doc *Embedding an Agent in a website*. No ChatGPT comparison.

1. **Response** comes from DOCTOR in capitals.
2. **Reasoning** explains the actual rule and invites a change of wording. Expand **Rule details** to inspect keyword priorities, substitutions, patterns, reply selection, redirects and memory.
3. **References** links to Weizenbaum’s paper and the lines used on that turn.

The first explanation opens when there is room. Later explanations and all references start folded. An iframe hides the site header. **About ELIZA** gives historical context and links to the script. The drawing is an illustration of a printing terminal. [Weizenbaum’s paper](https://courses.cs.umbc.edu/331/papers/eliza.january1966.html) describes a remotely connected typewriter.

## Historical target and checks

TJ approved using the January 1966 appendix with a browser interpreter. [Anthony Hay’s transcription](https://github.com/anthay/ELIZA/blob/8c8a4e96cf7d6159fef66d4ab37ded6a1755d778/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt) preserves the spelling and comments out duplicated print lines. The greeting uses “TELL ME” where the March 2025 demo said “STATE”.

- `npm test` covers all 15 published exchanges, including the memory from turn 3 recalled on turn 15. `npm run build` produces the static page. See the [README](README.md) for setup, source credits and limits.
- During development, 358 inputs in one conversation matched Hay’s C++ interpreter using the same script. This separate comparison included keyword entries, different wordings, repeats and fallback behavior.
- Ran the [restored MAD-SLIP program on CTSS](https://github.com/rupertl/eliza-ctss) separately with tapes 100 and 200. [The surviving versions differ](https://arxiv.org/html/2501.06707v1#S7). Tape 100 answered the opening through ARE. Tape 200 gave “IN WHAT WAY” but missed the plural in “Computers make me nervous.” The printed COMPUTERS alias determines the answer here.
- Checked the built page in Chromium at phone, tablet, landscape and desktop sizes and inside a 600 × 400 iframe. Verified the published conversation, isolated chairs variation, draft preservation, reset, theme, source links and absence of chat requests.

## Project history

The page began on 1 March 2025 as a course demo for Union College’s History and Future of Technology Innovation in the Bay Area (Winter 2025). A ZeroWidth agent supplied the replies. The March Google Doc contains one response with reasoning and references to Weizenbaum (1976), Turkle (2011) and Carr (2010). Neither its revisions nor the course materials yielded the agent instructions or knowledge base. The published script stands on its own. Drive also has 21 February 2025 exhibit photos of the transcript, Norbert Landsteiner’s implementation and a Weizenbaum quote. The couch favicon came from PR #3.

### In TJ’s words (2026-12-02)

> ELIZA was just a demo for embedding the ZeroWidth agent. But since we're no longer doing the ZeroWidth agent embedding, I can say, well, forget that. But recreating ELIZA was kind of interesting. Trivial, but interesting. And let's focus on that: recreating ELIZA, and it being able to discuss its context. Why it's interesting, and what's different about how you would do it today. And I'm sure there's lots of examples of people just doing exactly the same thing of copying ELIZA. But so what?

A separate health route and heartbeat can wait until there is a backend to monitor.
