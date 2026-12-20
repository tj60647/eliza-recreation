# What made ELIZA sound attentive?

Main page audit · 20 December 2026 · [Reviewed revision](https://github.com/tj60647/eliza-recreation/tree/ac13dc2) · [PR #7](https://github.com/tj60647/eliza-recreation/pull/7)

**Keep the conversation. Change the explanation.** A reader can type a sentence, see an immediate reply, then check it against a historical script. That is a strong basis for an experiment. The old opening gave six statements about the process but left the most important question unanswered. Did the word “nervous” make ELIZA ask about worry?

## Review of #7

**I would have requested changes.** GitHub records the merge on December 19 Pacific time, at `fa5b9c2`. The checks passed. The [interpreter change](https://github.com/tj60647/eliza-recreation/pull/7/files) added the position and count of patterns to the record of each turn. I found no change in reply selection. The teaching claims were the problem.

| Priority | Reproduce on the reviewed page | What the code does |
| --- | --- | --- |
| High | The opening says “None of your words come back.” The word COMPUTERS is visible twice. | [Line 161](../public/DOCTOR.txt#L161) sends COMPUTERS to COMPUTER. [Line 152](../public/DOCTOR.txt#L152) contains the whole question, including WORRY and COMPUTERS. The substitution ME → YOU has no effect on this reply. |
| High | Start over and send “I remember.” The explanation calls the reply fixed text. | [Lines 52–54](../public/DOCTOR.txt#L52-L54) still ask for part 4. It happens to be empty. The dangling OF is evidence of how the rule works. |
| High | Compare “Why?” with “Why can't I sleep?” The first explanation says WHY has no replies of its own. | [WHY has two patterns](../public/DOCTOR.txt#L377-L391). Both miss the first input, so the program follows the link to WHAT. The second input matches a WHY pattern. |
| Medium | Send “I need tea, but computers scare me.” The explanation says I is the only keyword. | [The scanner](../lib/eliza.mjs) stops at the end of the first clause containing a keyword. The higher priority of COMPUTERS never enters this decision. |
| Medium | Start over, then send “My bicycle.”, “Clouds.” and “Remember this.” The explanation says the program is waiting for 4 while already at 4. | Recall requires an empty keyword list **before** any rule runs. REMEMBER blocks recall, even though it later passes with NEWKEY. |
| Medium | Open the introduction and About. Inspect the links to the paper. | #7 removed the per-turn paper links. [Two page links remained](https://github.com/tj60647/eliza-recreation/blob/ac13dc2/pages/index.js#L84), both to an [excerpt](https://courses.cs.umbc.edu/331/papers/eliza.january1966.html) without the script appendix. |

I reviewed the published page text, source, recorded turns and local production build. These are inspection findings. No reader participated in this audit.

## What the revised page lets a reader test

**1. Change a feeling.** Predict what will happen if “happy” replaces “nervous”. Compare two first turns. The question stays the same. Then send the changed sentence in the conversation. This time the question changes because the list advanced. A comparison within one chat would have changed two things at once.

**2. Watch a phrase come back.** Send “I remember my first day.” Select **Why this reply?** and **Step through the code**. REMEMBER has priority 5, ahead of MY at 2 and I at 0. The program changes I to YOU and MY to YOUR. In `(0 YOU REMEMBER 0)`, each zero can stand for any number of words.

| Part | Rule | Words matched |
| --- | --- | --- |
| 1 | `0` | Empty |
| 2 | `YOU` | YOU |
| 3 | `REMEMBER` | REMEMBER |
| 4 | `0` | YOUR FIRST DAY |

The reply `(DO YOU OFTEN THINK OF 4)` copies part 4. Now try a different ending. Which words did the script supply? Which came from the speaker? Readers can check the actual source at each step, even on a phone where the script replaces the conversation.

**3. Compare what a person heard with what the program did.** In [1966, pp. 42–43](https://courses.cs.umbc.edu/undergraduate/CMSC471/papers/weizenbaum.eliza.1966.pdf#page=7), Weizenbaum explained why a therapist’s question can sound purposeful with little knowledge of the subject. Authors could revise a small script and resume the conversation. His [1967 account, pp. 477–480](https://www.cs.mun.ca/~harold/Courses/Old/AI6001.W23/Assign/Wei67.pdf#page=4) includes a request for privacy, a later program that lets a person correct a geometric assumption, and Edwin Taylor’s clock lesson. These examples serve different purposes. Only DOCTOR runs here.

The [Massachusetts General Hospital study, p. 168](https://bitsavers.org/pdf/mit/lcs/progress_reports/DTIC_AD0648346_Project_MAC_Progress_Report_03_196507-196607.pdf#page=189) separately asked who seemed to be typing and rated how well replies fit. Its findings concern a modified program and script. They give us two distinct questions to ask about this recreation.

## Next check with a first-time reader

Before showing any rules, ask which word they think led to WORRY and what they would expect from “happy”. Let them find the explanation unaided. Then ask them to predict the copied phrase for “I remember my red kite.” and point to the part that supplies it. Finally ask whether the reply felt attentive and what gave them that impression.

Record where the reader got stuck and which prediction changed. A correct prediction and a feeling of being heard are different observations. Use invented sentences and keep personal conversation text out of the notes.
