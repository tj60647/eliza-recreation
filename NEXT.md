# Next

Updated: 2026-12-18

## Where it stands

The [chat page](https://eliza.aroughidea.com) still shows three suggested prompts and a greeting that says ELIZA is running the DOCTOR script. The repo has yet to implement DOCTOR or a way to discuss ELIZA's history. Since [PR #4](https://github.com/tj60647/eliza-recreation/pull/4), `pages/api/proxy.js` answers every POST itself, without calling an outside service. A live check on 2026-12-18 returned "I AM BEING REBUILT AND CANNOT ANSWER YET. PLEASE COME BACK SOON."

The repository and Vercel project were renamed `eliza-recreation` on 2026-12-02. As of 2026-12-18, `eliza.aroughidea.com` is the only domain configured on the Vercel project and the homepage listed on GitHub. The project has no environment variables.

The chat page began on 1 March 2025. From 2 to 6 March it became a demonstration of Joseph Weizenbaum's ELIZA for the Union College course History and Future of Technology Innovation in the Bay Area (Winter 2025). A ZeroWidth agent supplied the replies. The page still sends user and session IDs with each message, but the current route ignores them.

What survives of the old agent:
- `config/config.js`: the opening line ("HOW DO YOU DO. PLEASE STATE YOUR PROBLEM.") and the suggested prompts.
- The Google Doc "Embedding an Agent in a website" (March 2025): the request and reply shape. Each reply was JSON with `response` (in capitals), `reasoning` and `references`; the recorded reply cited Weizenbaum 1976, Turkle 2011 and Carr 2010.
- Photos of the ELIZA exhibit, 21 February 2025, in Drive: the 1966 transcript, Norbert Landsteiner's 2005 implementation, and a Weizenbaum quote.
- The tab icon, the analyst's couch with the DOCTOR's question (pull request #3).

## Next step

TJ confirmed the status on 2026-12-18 and asked to begin the design discussion. We're waiting for his answer to the first question before building anything. How should visitors move from talking to ELIZA to asking about it?

Continue the discussion from `F:\repos\eliza-recreation`. In TJ's words (2026-12-02):

> ELIZA was just a demo for embedding the ZeroWidth agent. But since we're no longer doing the ZeroWidth agent embedding, I can say, well, forget that. But recreating ELIZA was kind of interesting. Trivial, but interesting. And let's focus on that: recreating ELIZA, and it being able to discuss its context. Why it's interesting, and what's different about how you would do it today. And I'm sure there's lots of examples of people just doing exactly the same thing of copying ELIZA. But so what?

In [Weizenbaum's 1966 paper](https://doi.org/10.1145/365153.365168), ELIZA answers "Men are all alike" with "IN WHAT WAY". Starting a fresh conversation with "These chairs are all alike" would trigger the [same DOCTOR rule](https://findingeliza.org/doctor.html). What might a visitor hear in the first reply that the program never had to know?

## After that

- Build the design he approves, so eliza.aroughidea.com answers again.
- Rewrite the README around the rebuilt ELIZA: what ELIZA was, why it is interesting, and what is different about building it today. Until then it says the page is being rebuilt, with one line on ZeroWidth as history.
- Its own health route and heartbeat, once something behind it can fail.

## Blocked or waiting

- The owner may find his notes: the original system instructions and knowledge base. The rebuild does not wait for them.

## Open questions

- Should the discussion open from a particular reply, sit beside ELIZA from the start, or share the transcript with a switch between speakers?
- Should the recreation follow the published DOCTOR rules, and what should answer questions about ELIZA's history and how a modern system would work? A language model is one option.
- Whether to keep the old reply shape (`response`, `reasoning`, `references`) for the discussion, so each answer cites its sources.
