// pages/api/proxy.js
// =============================================================================
// The route the chat page sends each message to. It runs on Vercel.
//
// ELIZA used to answer through a ZeroWidth agent, and this route forwarded each
// message there. ZeroWidth is gone. Until ELIZA is rebuilt (see NEXT.md), this
// route answers by itself: it calls no outside service and needs no key.
//
// The reply keeps the shape the page reads: { output_data: { content } }.
// =============================================================================

// ELIZA printed in capitals, so this reply does too.
const REBUILDING_REPLY =
  "I AM BEING REBUILT AND CANNOT ANSWER YET. PLEASE COME BACK SOON.";

export default function handler(req, res) {
  // Let the page be embedded and called from another site, as before.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  // Answer the browser's preflight check.
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Only accept messages sent with POST.
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  return res.status(200).json({ output_data: { content: REBUILDING_REPLY } });
}
