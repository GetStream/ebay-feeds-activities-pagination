This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Numbered pagination on a ranked feed

A ranked feed pages by **offset**, not by keyset. The `next` cursor Stream
returns is base64'd JSON of the pager fields:

```json
[
  { "name": "limit",    "value": 8,                            "direction": 0 },
  { "name": "version",  "value": "3:1724500000",               "direction": 0 },
  { "name": "scope_id", "value": "product:ebay_comments_best", "direction": 0 }
]
```

So **page N's cursor is any cursor of the same feed and sort with `offset` set
to `N * limit`** — no walking pages 1…N-1, one read lands on page 50.

Two fields are carried over rather than invented:

- **`version`** (`"<ranking version>:<generation>"`) pins one immutable ranked
  snapshot, and is what makes the offset mean anything. A cursor with no version
  is not reliably honoured — the reader can take it for a fresh first-page
  request and serve page 1's window whatever offset it carries. Minting is only
  safe off a cursor the API itself produced.
- **`scope_id`** (`"<feed group>:<view>"`) is validated against the feed being
  read; a cursor carrying the wrong one is rejected outright.

`limit` is written for parity with the cursors the API mints, but the limit that
actually applies is the one on the request — so the request has to carry the
same page size the offset was computed with.

### Example: jump straight to page 4 (zero based), 8 per page

```js
const fields = JSON.parse(Buffer.from(templateCursor, "base64").toString("utf8"));
const rewritten = fields.map((f) =>
  f.name === "offset" ? { ...f, value: 4 * 8 }
  : f.name === "limit" ? { ...f, value: 8 }
  : f,
);
// A cursor minted for the first page carries no offset field of its own.
if (!rewritten.some((f) => f.name === "offset")) {
  rewritten.unshift({ name: "offset", value: 32, direction: 0 });
}
const next = Buffer.from(JSON.stringify(rewritten), "utf8").toString("base64");

await client.feeds.getOrCreateFeed({
  feed_group_id: "product",
  feed_id: itemNumber,
  view: "ebay_comments_best", // the same view the template cursor came from
  limit: 8,                   // the same limit the offset was computed with
  next,
});
```

### Where this lives

- `cursorForOffset()` / `pinsSnapshot()` — `src/lib/feed-cursor.ts`
- `readCommentPage()`, which remembers a template cursor per feed and sort so a
  deep page costs one read — `src/lib/stream-server.ts`
- `GET /api/comments?productId=…&sort=…&page=…` — the client asks for a page
  number and never handles a cursor.

### Three things to know in practice

- **Page count is free.** `feed.activity_count` rides along on every feed read,
  so the number of pages costs nothing beyond the page itself (`pageCount()` in
  `src/lib/comments.ts`).
- **A new top level comment re-ranks the feed**, so the snapshot the stored
  cursors pin no longer holds it. `forgetPageTemplates()` drops them and the next
  deep page pins a fresh one.
- **No version means not pageable.** If the feed view is unavailable and the feed
  is read in its default chronological order, its cursors carry no snapshot;
  `NotPageableError` is thrown and the route answers 409.
