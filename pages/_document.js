import { Html, Head, Main, NextScript } from "next/document";

// Set both before paint, including when storage is blocked by the iframe host.
const initialize = `
  if (self !== top) document.documentElement.classList.add('embedded');
  try {
    const theme = localStorage.getItem('ds.theme');
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  } catch {}
`;

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <script dangerouslySetInnerHTML={{ __html: initialize }} />
        <link rel="stylesheet" href="https://design-system.aroughidea.com/v2/index.css" />
        <link rel="stylesheet" href="/eliza.css" />
      </Head>
      <body data-ds-page="tool">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
