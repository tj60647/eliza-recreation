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

Design the rebuild with the owner, in a session opened from `F:\repos\eliza-recreation`. What he wants (2026-12-02): "ELIZA was just a demo for embedding the ZeroWidth agent. But since we're no longer doing the ZeroWidth agent embedding, I can say, well, forget that. But recreating ELIZA was kind of interesting. Trivial, but interesting. And let's focus on that: recreating ELIZA, and it being able to discuss its context. Why it's interesting, and what's different about how you would do it today. And I'm sure there's lots of examples of people just doing exactly the same thing of copying ELIZA. But so what?" So the rebuild is two things: ELIZA itself, and a way to talk about it. Start by asking him how the two meet on the page, before building anything.

## After that

- Build the design he approves, so eliza.aroughidea.com answers again.
- Rewrite the README around the rebuilt ELIZA: what ELIZA was, why it is interesting, and what is different about building it today. Until then it says the page is being rebuilt, with one line on ZeroWidth as history.
- Its own health route and heartbeat, once something behind it can fail.

## Blocked or waiting

- The owner may find his notes: the original system instructions and knowledge base. The rebuild does not wait for them.

## Open questions

- How ELIZA and the talk about its context fit together. Claude's reading of his words, for him to decide: ELIZA itself as Weizenbaum published the DOCTOR script in 1966 (keywords, decomposition and reassembly rules), and the discussion of its context from a language model, which can explain why ELIZA mattered and how it would be built today. In one chat, or side by side?
- Whether to keep the old reply shape (`response`, `reasoning`, `references`) for the discussion, so each answer cites its sources.
