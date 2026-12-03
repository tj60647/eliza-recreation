# Next

Updated: 2026-12-02

## Where it stands

ELIZA, a recreation of Joseph Weizenbaum's 1960s ELIZA running the DOCTOR script, at eliza.aroughidea.com. Built 2 to 6 March 2025 as the sample agent for the Union College course History and Future of Technology Innovation in the Bay Area (Winter 2025), answering through a ZeroWidth agent. ZeroWidth is gone, so the page has not answered since.

On 2026-12-02, at the owner's word, the repository was renamed from `v0-embed-zerowidth-agent` to `eliza-recreation` (GitHub forwards the old address), GitHub's homepage for it now reads eliza.aroughidea.com, and the site on Vercel is renamed `eliza-recreation` too; it still answers at eliza.aroughidea.com and at the old `v0-embed-zerowidth-agent.vercel.app`. ZeroWidth is gone from it: pull request #4, merged at his word and published the same day, makes the chat route answer by itself, in capitals, that ELIZA is being rebuilt, calling no outside service. Checked live: a message sent to eliza.aroughidea.com and to the old address gets that reply (200). The dead `ZEROWIDTH_API_KEY` setting was then deleted on Vercel, which now holds no settings for this site, along with the local `.env` that held only that key.

What survives of the old agent:
- `config/config.js`: the opening line ("HOW DO YOU DO. PLEASE STATE YOUR PROBLEM.") and the suggested prompts.
- The Google Doc "Embedding an Agent in a website" (March 2025): the request and reply shape. Each reply was JSON with `response` (in capitals), `reasoning` and `references`; the recorded reply cited Weizenbaum 1976, Turkle 2011 and Carr 2010.
- Photos of the ELIZA exhibit, 21 February 2025, in Drive: the 1966 transcript, Norbert Landsteiner's 2005 implementation, and a Weizenbaum quote.
- The tab icon, the analyst's couch with the DOCTOR's question (pull request #3).

## Next step

Design the rebuild with the owner, in a session opened from `F:\repos\eliza-recreation`. What he wants (2026-12-02): "ELIZA was just a demo for embedding the ZeroWidth agent. But since we're no longer doing the ZeroWidth agent embedding, I can say, well, forget that. But recreating ELIZA was kind of interesting. Trivial, but interesting. And let's focus on that: recreating ELIZA, and it being able to discuss its context. Why it's interesting, and what's different about how you would do it today. And I'm sure there's lots of examples of people just doing exactly the same thing of copying ELIZA. But so what?" So the rebuild is two things: ELIZA itself, and a way to talk about it. Start by asking him how the two meet on the page, before building anything.

## After that

- Build the design he approves, so eliza.aroughidea.com answers again.
- Its own health route and heartbeat, once something behind it can fail.

## Blocked or waiting

- The owner may find his notes: the original system instructions and knowledge base. The rebuild does not wait for them.

## Open questions

- How ELIZA and the talk about its context fit together. Claude's reading of his words, for him to decide: ELIZA itself as Weizenbaum published the DOCTOR script in 1966 (keywords, decomposition and reassembly rules), and the discussion of its context from a language model, which can explain why ELIZA mattered and how it would be built today. In one chat, or side by side?
- Whether to keep the old reply shape (`response`, `reasoning`, `references`) for the discussion, so each answer cites its sources.
