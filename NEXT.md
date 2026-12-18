# Next

Updated: 2026-12-18

## Where it stands

[PR #5](https://github.com/tj60647/eliza-recreation/pull/5) contains an interactive mock-up at `/mockup.html`. To review locally, open [public/mockup.html](public/mockup.html) in a browser or use `npm run dev` and visit [the local mock-up](http://localhost:3000/mockup.html). It uses A Rough Idea's v2 stylesheet and theme control. Five sample rules and a fallback run in the browser. Messages stay in the tab. The full DOCTOR interpreter is still ahead.

The [production chat page](https://eliza.aroughidea.com) still shows three suggested prompts and a greeting that says ELIZA is running the DOCTOR script. Since [PR #4](https://github.com/tj60647/eliza-recreation/pull/4), `pages/api/proxy.js` answers every POST itself, without calling an outside service. A live check on 2026-12-18 returned "I AM BEING REBUILT AND CANNOT ANSWER YET. PLEASE COME BACK SOON."

The repository and Vercel project were renamed `eliza-recreation` on 2026-12-02. As of 2026-12-18, `eliza.aroughidea.com` is the only domain configured on the Vercel project and the homepage listed on GitHub. The project has no environment variables.

The chat page began on 1 March 2025. From 2 to 6 March it became a demonstration of Joseph Weizenbaum's ELIZA for the Union College course History and Future of Technology Innovation in the Bay Area (Winter 2025). A ZeroWidth agent supplied the replies. The page still sends user and session IDs with each message, but the current route ignores them.

What survives of the old agent:
- `config/config.js`: the opening line ("HOW DO YOU DO. PLEASE STATE YOUR PROBLEM.") and the suggested prompts.
- The Google Doc "Embedding an Agent in a website" (March 2025) describes the web component and includes one sample reply with `response`, `reasoning` and `references`. The explanation describes the intent of a question about computer use. The sample cites Weizenbaum (1976), Turkle (2011) and Carr (2010). It gives no original system prompt or record of a DOCTOR rule firing.
- Photos of the ELIZA exhibit, 21 February 2025, in Drive: the 1966 transcript, Norbert Landsteiner's 2005 implementation, and a Weizenbaum quote.
- The tab icon, the analyst's couch with the DOCTOR's question (pull request #3).

## Design direction

On 2026-12-18, TJ described an example he can open whenever ELIZA comes up in conversation. It belongs in Explorables. Recreate ELIZA running DOCTOR and let visitors discover how it worked through their own exchanges. Keep the additions small. The same example should work inside the A Rough Idea platform and on its own at eliza.aroughidea.com.

### In TJ's words (2026-12-02)

> ELIZA was just a demo for embedding the ZeroWidth agent. But since we're no longer doing the ZeroWidth agent embedding, I can say, well, forget that. But recreating ELIZA was kind of interesting. Trivial, but interesting. And let's focus on that: recreating ELIZA, and it being able to discuss its context. Why it's interesting, and what's different about how you would do it today. And I'm sure there's lots of examples of people just doing exactly the same thing of copying ELIZA. But so what?

### How the two parts meet

On 2026-12-18, TJ chose the structure in "Embedding an Agent in a website". Keep the conversation at the center. Each ELIZA turn carries its own explanation and sources in the order used in the March 2025 example.

1. **Response** (`response`). ELIZA speaks in capitals, using DOCTOR.
2. **Reasoning** (`reasoning`). Explain how the program arrived at this reply and what it invites the visitor to do. Keep the rule the program used distinct from our interpretation of its effect.
3. **References** (`references`). Link to the material that supports this particular explanation. The books cited in the 2025 sample belong to that example.

TJ ruled out comparing ELIZA's replies with ChatGPT's. The experiment is to change what you say to ELIZA and discover which words matter to DOCTOR.

### What to try in the mock-up

The first exchange comes from [Weizenbaum's paper](https://doi.org/10.1145/365153.365168). The greeting follows the [published DOCTOR script](https://github.com/anthay/ELIZA/blob/master/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt), which says "TELL ME" where the 2025 page says "STATE".

1. Open **Reasoning** under "IN WHAT WAY" if it is folded. Choose "Chairs are all alike." Only the subject changes. The [ALIKE rule](https://findingeliza.org/doctor.html) still picks the same question. This experiment leaves later turns and any draft intact.
2. Choose "I remember my first day." Edit it and send. Inspect the highlighted word and how ELIZA reuses the rest of the sentence. Open **References** for the sources behind the explanation.
3. Try **Start over** to clear the transcript and the reply counters. Reload to restore the published exchange.

The mock-up opens the first explanation when there is room. It folds later explanations and all references. In a short embed the first explanation also starts folded. An iframe hides the platform header. We tested the standalone page at phone, tablet and desktop sizes and the embedded page at 600 × 400.

## Next step

Review the working mock-up with TJ from `F:\repos\eliza-recreation`. Decide whether to keep the opening exchange and its first explanation visible by default. The main site and the A Rough Idea platform are unchanged. Leave PR #5 for TJ to merge.

## After that

- Implement the published DOCTOR rules for the design TJ approves. Derive the explanation from the actual rule used on each turn. Check the published conversation and test changes of wording, repeated keywords and memory.
- Rewrite the README to explain what ELIZA was, why it is interesting, and how we recreated it for the web. Until then it says the page is being rebuilt, with one line on ZeroWidth as history.
- Its own health route and heartbeat, once something behind it can fail.

## Blocked or waiting

- We checked the embedding document, its earlier revisions and the course material. We haven't found the original ZeroWidth instructions or knowledge base. The rebuild can proceed without them.

## Open questions

- Should the annotations start open for teaching or closed for an uninterrupted first encounter?
- Where would a short historical note help visitors understand why an exchange mattered?
