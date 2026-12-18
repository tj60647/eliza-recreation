# Next

Updated: 2026-12-18

## Where it stands

The [chat page](https://eliza.aroughidea.com) still shows three suggested prompts and a greeting that says ELIZA is running the DOCTOR script. The repo has yet to implement DOCTOR or a way to discuss ELIZA's history. Since [PR #4](https://github.com/tj60647/eliza-recreation/pull/4), `pages/api/proxy.js` answers every POST itself, without calling an outside service. A live check on 2026-12-18 returned "I AM BEING REBUILT AND CANNOT ANSWER YET. PLEASE COME BACK SOON."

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

### Sketch of one turn

The exchange comes from Weizenbaum's paper. The annotation is proposed copy for the explorable.

> **You**<br>
> Men are all alike.
>
> **Response**<br>
> IN WHAT WAY
>
> **Reasoning**<br>
> ELIZA picked out **alike**. That word points to a list of questions about similarity. This is the first one. It sounds as if ELIZA wants you to back up a generalization about men. Would it ask the same question about furniture? Try starting over with "Chairs are all alike."
>
> **References**<br>
> [Joseph Weizenbaum, 1966, opening conversation and script appendix](https://doi.org/10.1145/365153.365168)<br>
> [ELIZA Archaeology Project, the ALIKE rule](https://findingeliza.org/doctor.html)

## Next step

Review the sketch with TJ in `F:\repos\eliza-recreation`. One proposal is to show the response immediately and let visitors expand Reasoning and References beneath it. They can return to an earlier reply without interrupting the conversation. Before building, decide how to handle questions about ELIZA's history and comparisons with a modern language model.

## After that

- Build the design TJ approves. Check that the same interaction works on its own and embedded in an iframe.
- Rewrite the README around the rebuilt ELIZA: what ELIZA was, why it is interesting, and what is different about building it today. Until then it says the page is being rebuilt, with one line on ZeroWidth as history.
- Its own health route and heartbeat, once something behind it can fail.

## Blocked or waiting

- We checked the embedding document, its earlier revisions and the course material. We haven't found the original ZeroWidth instructions or knowledge base. The rebuild can proceed without them.

## Open questions

- Should the annotations start open for teaching or closed for an uninterrupted first encounter?
- Would short, sourced notes cover the historical and modern context, or should a visitor be able to ask a question from a particular reply?
