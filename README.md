# ELIZA

In 1966 Joseph Weizenbaum described a program that could carry on a typed conversation. ELIZA read a script of rules. DOCTOR was the script that gave it the role of a therapist.

Try “Men are all alike.” ELIZA asks “IN WHAT WAY”. Change the subject to chairs and the question still seems to fit. How much of its meaning did you supply?

This A Rough Idea explorable lets you talk to ELIZA and inspect what happened. It began in March 2025 as a Union College course demonstration using a ZeroWidth agent.

## Try it

Run `npm ci`, then `npm run dev` and open [localhost:3000](http://localhost:3000/). No keys or environment variables are needed.

- The opening exchange comes from [Weizenbaum’s paper](https://doi.org/10.1145/365153.365168). Under **Reasoning**, try the chairs variation. It runs the changed sentence as a separate first turn. Sending the same line in the conversation advances the list of questions.
- Select “I remember my first day.” Edit it and send. Open **Rule details** to see the keyword priorities, substitutions and the part of your sentence that filled a numbered slot. **References** links to the lines in the script.
- Switch off **Show reasoning and references** beside **Start over** for a conversation without annotations. Switch it back on to see the notes for every reply. Your open sections and draft are preserved.
- Click **View DOCTOR script** in the top bar or the **About ELIZA** dialog. In an embed, use the button at the bottom left. The source opens at the line behind the latest reply. Choose **Jump to a rule** to browse, or **Plain text** to open the whole file. Each **View line** button in the rule details takes you straight to that line.
- **Hide introduction** and **Hide DOCTOR script** fold the panes independently. Reopen a pane to return to the same divider width or script position. Sending another message moves the script to the new reply. On a phone the introduction control sits beside the ELIZA title.
- Choose **Start over** for a fresh session with only the greeting. Try “My bicycle.”, “Clouds.” and “Rain.” The third reply brings back the bicycle. Reload to restore the opening example.

For an embed, use the same page. The header hides in an iframe and the notes start folded in short windows. This example uses a local server. The production address is [eliza.aroughidea.com](https://eliza.aroughidea.com/).

```html
<iframe src="http://localhost:3000/" title="ELIZA" width="600" height="400"></iframe>
```

## What runs

[The page](pages/index.js) includes [DOCTOR.txt](public/DOCTOR.txt) at build time. The browser [reads its lists](lib/script.mjs) and [runs the rules](lib/eliza.mjs). Each session has its own reply counters and queue of possible future replies. The [annotations](lib/notes.mjs) use the resulting execution record. The site keeps the conversation in tab memory and sends no messages to a server. It loads A Rough Idea’s v2 stylesheet and web fonts, and can save the theme preference.

The target is the script printed in the January 1966 *Communications of the ACM* appendix. The file is an unmodified copy of [Anthony Hay’s transcription](https://github.com/anthay/ELIZA/blob/8c8a4e96cf7d6159fef66d4ab37ded6a1755d778/scripts/ELIZA-script-DOCTOR-original-1966-CACM-appendix.txt). His header explains six duplicated lines in the printing, preserved as comments. The script retains the published spelling, including “APOLIGIZE”.

The interpreter is a JavaScript recreation. It accepts modern punctuation and curly apostrophes and limits a message to 300 characters. The terminal illustration is original artwork. Weizenbaum [described a remotely connected typewriter](https://courses.cs.umbc.edu/331/papers/eliza.january1966.html).

## Verification

Run `npm test` for the interpreter tests and `npm run build` for a production build. [The conversation fixture](test/conversation.json) contains all 15 exchanges from the paper, as [transcribed by Hay](https://github.com/anthay/ELIZA/blob/8c8a4e96cf7d6159fef66d4ab37ded6a1755d778/src/eliza.cpp#L5009-L5066). The last exchange depends on a reply saved twelve turns earlier.

### Check the workbench

ELIZA uses the [v2 workbench](https://design-system.aroughidea.com/patterns/workbench/). The two panes reach the edges of the window. Only their contents scroll. Keep reading widths on individual paragraphs. Next.js inserts `#__next` inside the body, so the three rows of the frame are defined on that wrapper in [eliza.css](public/eliza.css).

After a production build, run `npx playwright install chromium` once and `npm run test:layout`. The [browser check](scripts/check-workbench.mjs) measures the frame at 1280, 1440 and 1920 pixels wide. It checks the actual title and message field against the design system margin, then tests the script viewer and its phone layout. The [PR workflow](.github/workflows/checks.yml) runs these checks automatically.

To check another accessible v2 workbench, pass its URL with `npm run test:layout -- <url>`. This runs only the shared frame measurements.

The [restored MAD-SLIP program on CTSS](https://github.com/rupertl/eliza-ctss) is a separate historical reference. The [surviving versions differ](https://arxiv.org/html/2501.06707v1#S7). For example, in a test with tape 200, “Computers make me nervous.” drew a general prompt. The printed appendix explicitly routes COMPUTERS to COMPUTER, so a fresh session here answers “DO COMPUTERS WORRY YOU”.

## Credits

Thomas J McLeish. The application uses the [MIT license](LICENSE). The script transcription and conversation fixture come from [Anthony Hay’s ELIZA repository](https://github.com/anthay/ELIZA/tree/8c8a4e96cf7d6159fef66d4ab37ded6a1755d778), which includes a [CC0 dedication](https://github.com/anthay/ELIZA/blob/8c8a4e96cf7d6159fef66d4ab37ded6a1755d778/LICENSE). See [NEXT.md](NEXT.md) for project status and review notes.
