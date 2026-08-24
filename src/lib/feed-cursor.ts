/**
 * Stream's ranked feed cursor, and how to mint one for an arbitrary page.
 *
 * A ranked read pages by offset, not by keyset: the cursor is base64'd JSON of
 * MQ pager fields - `{limit, offset, version, scope_id}` - and the server slices
 * the ranked list with `SelectOffsetPage(items, offset, limit)`. See
 * `lib/feeds/feedreader/ranked_feed_pagination.go` in the API.
 *
 * So page N doesn't have to be walked to: its cursor is the cursor of any other
 * page of the same feed and sort, with `offset` set to `N * limit`.
 *
 * Everything but the offset is carried over rather than invented:
 * - `version` is `"<ranking version>:<generation>"` and pins the read to one
 *   immutable ranked snapshot. It is what makes the offset mean anything: a
 *   cursor with no version is not reliably honoured - the reader can take it
 *   for a fresh first-page request and serve page 1's window whatever offset it
 *   carries. Minting is only safe off a cursor the API itself produced, which
 *   is why `cursorForOffset` refuses a template without one.
 * - `scope_id` (`"<feed group>:<view>"`) is validated against the feed being
 *   read; a cursor carrying the wrong one is rejected outright.
 *
 * `limit` is written for parity with the cursors the API mints, but the limit
 * that actually applies is the one on the request (`pager.GetLimit`), so the
 * request has to carry the same page size the offset was computed with.
 */
type PagerField = { name: string; value: unknown; direction: number };

const OFFSET = "offset";
const VERSION = "version";
const LIMIT = "limit";

/** `base64.StdEncoding` of `json.Marshal(PagerFields)`, decoded. */
function decode(cursor: string): PagerField[] | null {
  try {
    const fields = JSON.parse(Buffer.from(cursor, "base64").toString("utf8"));
    if (!Array.isArray(fields)) return null;
    return fields.every((field) => typeof field?.name === "string") ? fields : null;
  } catch {
    return null;
  }
}

const encode = (fields: PagerField[]) =>
  Buffer.from(JSON.stringify(fields), "utf8").toString("base64");

const versionOf = (fields: PagerField[]) => {
  const field = fields.find((f) => f.name === VERSION);
  return typeof field?.value === "string" ? field.value : "";
};

/** Whether this cursor pins a ranked snapshot, and so can be re-offset. */
export function pinsSnapshot(cursor: string | null | undefined): boolean {
  if (!cursor) return false;
  const fields = decode(cursor);
  return !!fields && versionOf(fields) !== "";
}

/**
 * A cursor that opens the page starting at `offset`, reading the same ranked
 * snapshot as `template`. Null when `template` can't carry a page: the caller
 * has to get a cursor from the feed itself rather than mint a version-less one.
 */
export function cursorForOffset({
  template,
  offset,
  limit,
}: {
  template: string | null | undefined;
  offset: number;
  limit: number;
}): string | null {
  if (!template) return null;
  const fields = decode(template);
  if (!fields || versionOf(fields) === "") return null;

  const rewritten = fields.map((field) =>
    field.name === OFFSET
      ? { ...field, value: offset }
      : field.name === LIMIT
        ? { ...field, value: limit }
        : field,
  );

  // A cursor minted for the first page carries no offset field of its own.
  if (!rewritten.some((field) => field.name === OFFSET)) {
    rewritten.unshift({ name: OFFSET, value: offset, direction: 0 });
  }

  return encode(rewritten);
}
