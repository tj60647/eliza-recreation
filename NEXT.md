# Next

Updated 2026-12-18

## Where it stands

[PR #5](https://github.com/tj60647/eliza-recreation/pull/5) on `docs/eliza-rebuild-plan` replaces the placeholder with the working explorable at `/`. The PR is open for TJ to review. Leave it unmerged. The working page replaces the earlier five-rule mock-up at `/mockup.html`. Use the preview linked in the PR or run `npm run dev` and visit [localhost:3000](http://localhost:3000/).

The branch runs [the published DOCTOR script](public/DOCTOR.txt) in the browser. The [interpreter](lib/eliza.mjs) records the rules behind each reply. The conversation stays in tab memory. The old proxy, user and session identifiers, configuration file and unused dependencies are gone from this branch. No keys are needed. No changes have been made to the host platform.

TJ’s layout review on 2026-12-18 led to a full-window v2 workbench. Keep the large ELIZA title, drawing and examples on the left. The divider can be dragged or moved with the keyboard. The transcript scrolls independently, leaving the composer visible. The script can sit beside the conversation or take its place in a narrow pane.

TJ shared the MDes Thesis Season exhibition planner as the reference for folding panes. Use **‹ Fold** in the ELIZA heading and **Fold ›** in the DOCTOR script heading. Each folded pane leaves a thin, labeled strip that opens it again. The introduction starts open and the script starts folded. On phones, the controls stay in the headings and the introduction folds upward.

TJ chose “Computers make me nervous.” as the opening example. It was written for the demo. DOCTOR replies “DO COMPUTERS WORRY YOU”. The 1966 paper’s “Men are all alike.” is available under **Try a line**. After **Start over**, the computer example returns to the list.

**Show reasoning and references** beside **Start over** starts off. It switches annotations and keyword highlighting on or off for the whole conversation, including future replies. Turning it back on restores individual folds. Starting over keeps the setting and reloading resets it.

[Production](https://eliza.aroughidea.com/) still runs `main` at `0f27c46` from [PR #4](https://github.com/tj60647/eliza-recreation/pull/4). Its greeting claims DOCTOR is running, but the proxy returns a fixed rebuilding notice. Checked 2026-12-18. The repo and Vercel project were renamed `eliza-recreation` on 2026-12-02. The Vercel project has no environment variables and its only configured custom domain is `eliza.aroughidea.com`.

## Next step

Review the [PR preview](https://github.com/tj60647/eliza-recreation/pull/5) and its two folding panes with TJ from `F:\repos\eliza-recreation\`. TJ owns the merge decision. After approval and a merge, check the production page and the embed in the intended host. The host integration is still ahead.

1. Turn on **Show reasoning and references**. Under **Reasoning**, try “Computers make me happy.” Both sentences run as first turns. The COMPUTERS keyword leads to COMPUTER and the same question. Send the line in the conversation to get the next question.
2. Send “I remember my first day.” Open **Reasoning**, **Rule details** and **References** to see why REMEMBER won, which words changed and the matching script lines.
3. Choose **Start over**. Send “My bicycle.”, “Clouds.” and “Rain.” The third reply recalls a line saved on the first turn. Reload to restore the opening example with annotations off.
4. Click the **DOCTOR script** strip at the right edge or use the script control beside the conversation heading on a narrow screen. Try **Jump to a rule**, a **View line** button in the rule details, and **Plain text** inside the script pane. On a wide screen, leave the script open and send a line to follow the next reply.
5. Resize the introduction, jump to a rule, then choose **Fold** in each heading. Click the labeled strips to reopen both panes. The divider, script selection and draft should be where you left them. With the script folded, choose **View line** for a different rule and check that it opens on the requested line.
6. Turn **Show reasoning and references** off, send a line, then turn it on again. Both replies should have annotations and any previously opened references should still be open.

## Design decisions

On 2026-12-18 TJ asked for a small pedagogical explorable that works in A Rough Idea and on its own. He chose the structure from the March 2025 Google Doc *Embedding an Agent in a website*. No ChatGPT comparison.

1. **Response** comes from DOCTOR in capitals.
2. **Reasoning** explains the actual rule and invites a change of wording. Expand **Rule details** to inspect keyword priorities, substitutions, patterns, reply selection, redirects and memory.
3. **References** links to Weizenbaum’s paper and the lines used on that turn.

When annotations are enabled, the first explanation opens if there is room. Later explanations and all references start folded. **About ELIZA** explains how “computers” triggered the opening reply and invites the reader to change “nervous” to “happy”. **Which version is this?** keeps the technical history optional. It links to the interpreter and the six questions in DOCTOR, then explains how the restored program answered the same sentence in a separate emulator test. **View DOCTOR script** opens the script inside the page. The footer carries only the privacy note. An iframe hides the site header. The drawing is an illustration of a printing terminal. [Weizenbaum’s paper](https://courses.cs.umbc.edu/331/papers/eliza.january1966.html) describes a remotely connected typewriter.

## Historical target and checks

TJ approved using the January 1966 appendix with a browser interpreter. [Anthony Hay’s transcription](https://github.com/anthay/ELIZA/blob/8c8a4e96cf7d6159fef66d4ab37ded6a1755d778/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt) preserves the spelling and comments out duplicated print lines. The greeting uses “TELL ME” where the March 2025 demo said “STATE”.

- `npm test` covers all 15 published exchanges, including the memory from turn 3 recalled on turn 15. `npm run build` produces the static page. See the [README](README.md) for setup, source credits and limits.
- During development, 358 inputs in one conversation matched Hay’s C++ interpreter using the same script. This separate comparison included keyword entries, different wordings, repeats and fallback behavior.
- Ran the [restored MAD-SLIP program on CTSS](https://github.com/rupertl/eliza-ctss) separately with tapes 100 and 200. [The surviving versions differ](https://arxiv.org/html/2501.06707v1#S7). Tape 100 answered “Men are all alike.” through ARE. Tape 200 gave “IN WHAT WAY” but missed the plural in “Computers make me nervous.” The printed COMPUTERS alias determines the answer here.
- Checked the built page in Chromium at phone, tablet, landscape and desktop sizes and inside a 600 × 400 iframe. Verified the published conversation, the opening example and its variation, draft preservation, reset, theme, source links and absence of chat requests.
- The [PR checks](.github/workflows/checks.yml) include `npm run test:layout`. They measure the workbench and the margins around its contents. The check rejected the old 1,128 px cap when it was reintroduced for a test. Both ELIZA and the design system’s workbench demo passed the frame measurements at 1280, 1440 and 1920 px. The [README](README.md) explains how to run the frame check against other workbenches.

## Project history

The page began on 1 March 2025 as a course demo for Union College’s History and Future of Technology Innovation in the Bay Area (Winter 2025). A ZeroWidth agent supplied the replies. The March Google Doc contains one response with reasoning and references to Weizenbaum (1976), Turkle (2011) and Carr (2010). Neither its revisions nor the course materials yielded the agent instructions or knowledge base. The published script stands on its own. Drive also has 21 February 2025 exhibit photos of the transcript, Norbert Landsteiner’s implementation and a Weizenbaum quote. The couch favicon came from PR #3.

### In TJ’s words (2026-12-02)

> ELIZA was just a demo for embedding the ZeroWidth agent. But since we're no longer doing the ZeroWidth agent embedding, I can say, well, forget that. But recreating ELIZA was kind of interesting. Trivial, but interesting. And let's focus on that: recreating ELIZA, and it being able to discuss its context. Why it's interesting, and what's different about how you would do it today. And I'm sure there's lots of examples of people just doing exactly the same thing of copying ELIZA. But so what?

A separate health route and heartbeat can wait until there is a backend to monitor.
