# ELIZA Recreation

A recreation of Joseph Weizenbaum's ELIZA (1966), running the DOCTOR script, as a chat page at
https://eliza.aroughidea.com.

It was first built in March 2025 as a course's sample agent, answering through a ZeroWidth agent.
ZeroWidth is gone, so for now the page answers only that ELIZA is being rebuilt. The plan for the
rebuild is in [NEXT.md](NEXT.md): ELIZA itself, and the ability to talk about its own context, why
it still matters and what is different about building it today.

## Run It

1. `npm install`
2. `npm run dev`
3. Open http://localhost:3000

No keys or settings are needed.

## What's Here

- `pages/index.js`: the chat page.
- `pages/api/proxy.js`: the route the page sends each message to. It answers by itself and calls
  no outside service.
- `config/config.js`: the title, ELIZA's opening line and the suggested prompts.

The page can be embedded in another site with an iframe:

```html
<iframe src="https://eliza.aroughidea.com" width="600" height="400"></iframe>
```

## License

MIT License

Copyright (c) 2025 Thomas J McLeish

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Author

Thomas J McLeish
