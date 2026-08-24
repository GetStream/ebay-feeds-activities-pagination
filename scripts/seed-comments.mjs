/**
 * Seeds product feeds with discussion of a known size, and empties others.
 *
 * Stream caches a feed read differently depending on how much is behind it, so
 * the demo needs feeds whose activity counts straddle those boundaries as well
 * as listings with nothing on them at all.
 *
 * `activities` is what drives that caching: each one is a top level comment on
 * the product feed. `comments` is the lighter layer underneath - replies and
 * replies to replies - which exists so threads render with nesting rather than
 * as a flat wall. The feed counts endpoint reports them separately and adds
 * them up as `total_count`, which is what the page header shows.
 *
 *   node scripts/seed-comments.mjs            # seed + clear, as configured
 *   node scripts/seed-comments.mjs --report   # print the counts, change nothing
 */
import { readFileSync } from "node:fs";
import { StreamClient } from "@stream-io/node-sdk";

const PRODUCT_FEED_GROUP = "product";
const COMMENT_ACTIVITY_TYPE = "comment";
/** Owner of the product feeds - server side reads still need a user. */
const CATALOG_USER_ID = "ebay-catalog";
const HEART = "heart";

/**
 * Products to fill: `activities` top level comments, plus `comments` replies
 * spread over them (about a third of those nested a second level deep).
 */
const SEED = [
  { itemNumber: "195773401882", label: "dive watch", activities: 50, comments: 15 },
  { itemNumber: "166204889301", label: "macbook pro", activities: 100, comments: 15 },
  { itemNumber: "126442901775", label: "electric guitar", activities: 150, comments: 20 },
];

/** Products that must show the empty state. */
const EMPTY = [
  { itemNumber: "145820117744", label: "dslr camera" },
  { itemNumber: "204719338025", label: "headphones" },
  { itemNumber: "315662004813", label: "camera drone" },
];

// Deterministic, so a re-run produces the same thread rather than a new shape.
let seed = 20260821;
const random = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const pick = (list) => list[Math.floor(random() * list.length)];

const AUTHORS = [
  { id: "collector_jane", name: "Jane Rivera" },
  { id: "mikeonwheels", name: "Mike Tanaka" },
  { id: "bargain_bob", name: "Bob Ellison" },
  { id: "retro_gamer_kay", name: "Kay Nguyen" },
  { id: "drone_dan", name: "Dan Mercer" },
  { id: "guitar_sam", name: "Sam Whitfield" },
  { id: "audio_amy", name: "Amy Lindqvist" },
  { id: "photo_pete", name: "Pete Kowalski" },
  { id: "watchguy_77", name: "Marco Bellini" },
  { id: "sneakerhead_dee", name: "Dee Okafor" },
  // Extra voices so a 150 comment thread doesn't read like ten people
  // talking to themselves.
  { id: "tess_buys_things", name: "Tess Okonjo" },
  { id: "quietmachinist", name: "Ivan Petrov" },
  { id: "lena_from_lisbon", name: "Lena Costa" },
  { id: "shipping_skeptic", name: "Ray Dunlop" },
  { id: "first_time_bidder", name: "Priya Raman" },
  { id: "weekend_tinkerer", name: "Tom Halvorsen" },
  { id: "gradeAcollector", name: "Nina Brandt" },
  { id: "budget_hunter", name: "Omar Haddad" },
];

/** Openers, per listing - the questions people actually ask about the thing. */
const OPENERS = {
  "195773401882": [
    "Has this been pressure tested recently, or is the 200m rating just from the spec sheet?",
    "Any idea how much life is left on the original bracelet pins?",
    "Does it come with the box and papers, or watch only?",
    "How does the bezel action feel - any play in it?",
    "Is the crystal original or has it been swapped for sapphire?",
    "Seller, would you take an offer if I collect in person?",
    "Movement serviced at any point? Last service date would help.",
    "Lume still strong or has it gone dull with age?",
    "Any scratches on the caseback worth mentioning?",
    "What's the lug width? Want to know before I order a strap.",
    "Does the date change cleanly at midnight?",
    "Wondering if this is the earlier reference or the later one.",
    "How accurate is it running - seconds per day?",
    "Is the crown screwing down properly?",
    "Would this fit a 6.5 inch wrist without removing links?",
    "Is the helium escape valve functional?",
    "Does the bracelet have the original clasp?",
    "How many links are included with it?",
    "Have the case gaskets been replaced at any point?",
    "Is the bezel insert aluminium or ceramic?",
    "Any fading on the insert?",
    "Does it ship on the original bracelet or on a strap?",
    "Is the caseback screw-down or press fit?",
    "Is the power reserve still holding overnight?",
    "Does it hack, or does the seconds hand keep running when you pull the crown?",
    "Any history of moisture getting in?",
    "Is the dial original or is it a service dial?",
    "Have the hands been relumed?",
    "Is the crystal double domed?",
    "Any deep scratches on the polished case sides?",
  ],
  "166204889301": [
    "Does it still hold a charge, and what's the cycle count?",
    "Any keyboard issues? The butterfly ones were rough.",
    "Is the battery the original one or a replacement?",
    "Does it come with the original charger and the right wattage?",
    "How's the screen - any staingate or delamination?",
    "Can this be upgraded, or is the RAM soldered?",
    "Has it been opened up at all? Warranty seal intact?",
    "Any dents on the chassis or is it clean all round?",
    "Which macOS version is it on right now?",
    "Does the fan get loud under load?",
    "Is Activation Lock cleared? Don't want a paperweight.",
    "Any dead pixels I should know about?",
    "Does the trackpad click evenly across the whole surface?",
    "What's the SSD health reading like?",
    "Would you ship internationally with insurance?",
    "Does it throttle badly or has the paste been redone?",
    "Any chance of a photo of the ports close up?",
    "Is this the two port or the four port model?",
    "What year is this exactly?",
    "Does it wake reliably from sleep?",
    "Any kernel panics you've run into?",
    "Do all the Thunderbolt ports work?",
    "Does the webcam still work properly?",
    "Any rattle from the speakers at volume?",
    "Is the display hinge still tight?",
    "Has the top case been replaced at any point?",
    "Does it stay cool enough for long video exports?",
    "Will the disk be wiped and FileVault turned off before shipping?",
    "Any AppleCare history on this one?",
    "Does it charge from both sides?",
  ],
  "126442901775": [
    "Are the frets original or has it been refretted?",
    "Any neck relief issues? Curious how the action sits.",
    "Are the pickups stock, and if not what's in there now?",
    "Does it come with the original hard case?",
    "How's the truss rod - does it still have room to move?",
    "Any buckle rash on the back you haven't photographed?",
    "Is the nut bone or plastic?",
    "Does it stay in tune after a decent bend?",
    "Any finish checking on the headstock?",
    "What's the weight? Some of these came out surprisingly heavy.",
    "Have the pots been replaced or are they date coded originals?",
    "Serial number would help pin down the year.",
    "Any hum from the electronics when you touch the strings?",
    "Is the neck a C shape or more of a V?",
    "Would you split the case out of the sale for a lower price?",
    "Are the tuners smooth or do they slip?",
    "Any repairs to the headstock at any point?",
    "How's the fretboard - dried out or well conditioned?",
    "Is the neck bolt-on or set?",
    "Any rust on the bridge saddles?",
    "What string gauge is it currently set up for?",
    "Does the tremolo return to pitch after use?",
    "Is the input jack solid or does it crackle?",
    "Any sharp fret ends along the edges?",
    "Has it had a professional setup recently?",
    "Is the finish nitro or poly?",
    "Is there a belly cut on the back of the body?",
    "Does the pickup selector work cleanly through every position?",
    "Are the original knobs still on it?",
    "How's the action at the twelfth fret?",
  ],
};

/** Top level comments that fit any listing - price, postage, condition, trust. */
const GENERIC = [
  "Is the price negotiable or is it firm?",
  "Would you do a bundle discount if I take two of your listings?",
  "How soon would this ship once payment clears?",
  "Do you ship to Canada, and what would that run to?",
  "Is tracking included in the postage price?",
  "What's the return policy if it turns up not as described?",
  "Can you double box this? The last one I ordered arrived dented.",
  "Any chance of local pickup to save on postage?",
  "Would you hold this until Friday if I commit now?",
  "Is the condition grade yours or a third party's assessment?",
  "Can you confirm the item in the photos is the actual item shipping?",
  "Are those stock photos or the real thing?",
  "How long have you had this?",
  "Original owner, or did you pick it up secondhand?",
  "Any smoke or pet exposure where this was stored?",
  "Has it been kept somewhere climate controlled?",
  "Would you take a best offer a little under asking?",
  "Any reason for the price drop from the previous listing?",
  "Is this the same one you had listed last month?",
  "Any paperwork or receipts included?",
  "Does it come with everything shown in the photos?",
  "Anything not included that I might reasonably assume is?",
  "Any damage worth disclosing that isn't in the description?",
  "Could you add a photo of the serial number?",
  "Would you be up for a video call to show it working?",
  "Has this been tested recently?",
  "How was it packed the last time it shipped?",
  "Do you still have the original packaging?",
  "Any warranty left on it?",
  "Is it still under manufacturer coverage?",
  "What made you decide to sell?",
  "Are you open to trades?",
  "How firm is the shipping quote?",
  "Could you combine shipping with your other listing?",
  "Any chance you'd ship it in a plain box?",
  "Do you insure the shipment for the full value?",
  "Which courier do you normally use?",
  "Would signature on delivery be an option?",
  "Has anyone asked to view it in person yet?",
  "Is there a reserve on this?",
  "Will you relist if it doesn't hit your price?",
  "Any known issues at all, even minor ones?",
  "Would you call the wear light or moderate?",
  "How does this compare to the one you sold previously?",
  "Is the weight in the listing accurate?",
  "Are the listed dimensions correct?",
  "Any modifications from stock?",
  "Has anything been replaced on it?",
  "Are replacement parts still easy to find for these?",
  "Is servicing one of these expensive?",
  "Would you recommend it for daily use?",
  "First time buying one of these - anything I should watch out for?",
  "Long time watcher, finally asking: is this still available?",
  "Been hunting for one of these for months.",
  "Bookmarked this one, hoping the price holds.",
  "Fair price for the condition, for what it's worth.",
  "This looks well under market - am I missing something?",
  "Bit above what I've seen these go for, but the condition looks better.",
  "Watching this one closely.",
  "Good luck with the sale, tempted myself.",
];

/**
 * Once the pools run out, questions come back with a natural lead-in rather
 * than as an exact duplicate - a 150 comment thread repeats itself otherwise.
 * All of these end in a colon or dash so the sentence after them still reads
 * correctly capitalised.
 */
const LEADINS = [
  "Quick one before I bid: ",
  "One more question: ",
  "Following up: ",
  "Asking again since I didn't see an answer: ",
  "Apologies if this is a repeat: ",
  "For anyone still watching this listing: ",
  "Last thing from me: ",
  "Sorry to pile on: ",
];

/** Replies work on any listing - they answer, hedge, or pile on. */
const REPLIES = [
  "Seller answered this on a similar listing of theirs, said everything checks out.",
  "I asked the same thing last week and got a reply within a day, they're responsive.",
  "Bought one of these from the same seller, arrived exactly as described.",
  "Worth asking for more photos before you commit.",
  "Same question here, following for the answer.",
  "For what it's worth, the going rate elsewhere is a bit higher than this.",
  "Had one of these for years, never gave me trouble.",
  "Check the returns window before bidding, that's what saved me last time.",
  "Their feedback score is solid, I wouldn't worry too much.",
  "I'd budget for a service on top of the price, just in case.",
  "Mine needed a small adjustment out of the box, nothing serious.",
  "Packaging was excellent when mine shipped, double boxed.",
  "That matches what the manual says, so it sounds right.",
  "Don't take my word for it, but I think that's the later revision.",
  "Ended up passing on a similar one, the shipping cost killed it.",
  "Answered above, but happy to send photos if that helps.",
  "This is the exact question I came here to ask.",
  "Seems fair for the condition described.",
  "Got mine two weeks ago, holding up fine so far.",
  "Might be worth comparing against the completed listings.",
];

const NESTED = [
  "Thanks, that's exactly what I needed to know.",
  "Appreciate the detail, that settles it for me.",
  "Good to hear, I'll put a bid in tonight.",
  "Fair enough, I'll ask the seller directly then.",
  "That's reassuring, cheers.",
  "Makes sense, thanks for taking the time.",
  "Same experience here, can confirm.",
  "Hadn't thought of that, good shout.",
  "Noted, I'll factor that into my offer.",
  "Helpful, thank you.",
];

/** `count` distinct top level comments for a listing. */
function topLevelTexts(itemNumber, count) {
  const pool = [...(OPENERS[itemNumber] ?? []), ...GENERIC];
  return Array.from({ length: count }, (_, i) => {
    const base = pool[i % pool.length];
    const lap = Math.floor(i / pool.length);
    return lap === 0 ? base : `${LEADINS[(lap - 1) % LEADINS.length]}${base}`;
  });
}

function env() {
  const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  const values = Object.fromEntries(
    raw
      .split("\n")
      .filter((line) => line.includes("=") && !line.trimStart().startsWith("#"))
      .map((line) => {
        const at = line.indexOf("=");
        return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
      }),
  );
  const apiKey = values.NEXT_PUBLIC_STREAM_API_KEY;
  const secret = values.STREAM_API_SECRET;
  if (!apiKey || !secret) {
    throw new Error("NEXT_PUBLIC_STREAM_API_KEY / STREAM_API_SECRET missing from .env.local");
  }
  return { apiKey, secret };
}

const { apiKey, secret } = env();
const stream = new StreamClient(apiKey, secret);

/** Feed wide totals, counted by Stream. */
async function counts(itemNumber) {
  return stream.feeds.getFeedCounts({
    feed_group_id: PRODUCT_FEED_GROUP,
    feed_id: itemNumber,
  });
}

/** Run `work` over `items`, a few at a time - the API doesn't need a stampede. */
async function inBatches(items, size, work) {
  const done = [];
  for (let i = 0; i < items.length; i += size) {
    done.push(...(await Promise.all(items.slice(i, i + size).map(work))));
  }
  return done;
}

async function readAllActivityIds(itemNumber) {
  const ids = [];
  let cursor;
  do {
    const page = await stream.feeds.getOrCreateFeed({
      feed_group_id: PRODUCT_FEED_GROUP,
      feed_id: itemNumber,
      user_id: CATALOG_USER_ID,
      limit: 100,
      ...(cursor ? { next: cursor } : {}),
    });
    ids.push(...page.activities.map((a) => a.id));
    cursor = page.next;
  } while (cursor);
  return ids;
}

async function deleteActivities(ids) {
  for (let i = 0; i < ids.length; i += 25) {
    await stream.feeds.deleteActivities({
      ids: ids.slice(i, i + 25),
      hard_delete: true,
    });
  }
}

/** Remove every activity on the feed; its comments go with it. */
async function clearFeed({ itemNumber, label }) {
  const ids = await readAllActivityIds(itemNumber);
  if (ids.length === 0) {
    console.log(`  ${label} (${itemNumber}): already empty`);
    return;
  }
  await deleteActivities(ids);
  const after = await counts(itemNumber);
  console.log(
    `  ${label} (${itemNumber}): cleared ${ids.length} activities -> total ${after.total_count}`,
  );
}

/**
 * Build a feed to exactly `activities` top level comments with `comments`
 * replies under them.
 *
 * The replies are spread from the newest activity backwards, so threads with
 * nesting show up on the first page as well as deeper in the feed rather than
 * all clustering at one end.
 */
async function seedFeed({ itemNumber, label, activities, comments }) {
  // Wipe first: the feed is built to a fixed size, so re-running the script has
  // to land on the same numbers rather than pile another round on top.
  await deleteActivities(await readAllActivityIds(itemNumber));

  const texts = topLevelTexts(itemNumber, activities);
  const activityIds = [];
  // Written in chunks rather than one call so the timestamps spread out and the
  // newest-first / oldest-first views have something real to order by.
  for (let i = 0; i < texts.length; i += 25) {
    const chunk = texts.slice(i, i + 25);
    const result = await stream.feeds.upsertActivities({
      activities: chunk.map((text, j) => ({
        type: COMMENT_ACTIVITY_TYPE,
        feeds: [`${PRODUCT_FEED_GROUP}:${itemNumber}`],
        user_id: AUTHORS[(i + j) % AUTHORS.length].id,
        text,
      })),
    });
    activityIds.push(...result.activities.map((a) => a.id));
  }

  const nested = Math.floor(comments / 3);
  const direct = comments - nested;

  // Walk back from the newest activity in even steps so the replies are spread
  // across the feed instead of landing on consecutive activities.
  const stride = Math.max(1, Math.floor(activityIds.length / direct));
  const parents = Array.from({ length: direct }, (_, i) => {
    const index = activityIds.length - 1 - i * stride;
    return activityIds[index >= 0 ? index : (i % activityIds.length)];
  });

  const directComments = [];
  for (let i = 0; i < parents.length; i += 20) {
    const result = await stream.feeds.addCommentsBatch({
      comments: parents.slice(i, i + 20).map((activityId) => ({
        object_id: activityId,
        object_type: "activity",
        comment: pick(REPLIES),
        user_id: pick(AUTHORS).id,
      })),
    });
    directComments.push(...result.comments);
  }

  // Replies to those replies. `addComment` infers the object from the parent,
  // but the batch endpoint wants it spelled out, so it is carried over.
  const nestedRequests = directComments.slice(0, nested).map((parent) => ({
    parent_id: parent.id,
    object_id: parent.object_id,
    object_type: parent.object_type,
    comment: pick(NESTED),
    user_id: pick(AUTHORS).id,
  }));
  for (let i = 0; i < nestedRequests.length; i += 20) {
    await stream.feeds.addCommentsBatch({ comments: nestedRequests.slice(i, i + 20) });
  }

  // Uneven hearts on a slice of the feed, so the ranked views have something to
  // sort on beyond recency.
  const hearted = activityIds.filter((_, i) => i % 7 === 0).slice(0, 20);
  await inBatches(hearted, 5, async (activityId) => {
    const voters = AUTHORS.filter(() => random() < 0.2).slice(0, 4);
    for (const voter of voters) {
      await stream.feeds
        .addActivityReaction({ activity_id: activityId, type: HEART, user_id: voter.id })
        .catch(() => undefined);
    }
  });

  const after = await counts(itemNumber);
  console.log(
    `  ${label} (${itemNumber}): ${activityIds.length} activities, ` +
      `${directComments.length} replies + ${nestedRequests.length} nested -> ` +
      `activities ${after.activity_count}, comments ${after.comment_count}, total ${after.total_count}`,
  );
}

async function report() {
  console.log("Feed counts (GetFeedCounts):");
  for (const target of [...SEED, ...EMPTY]) {
    const c = await counts(target.itemNumber);
    console.log(
      `  ${target.label.padEnd(16)} ${target.itemNumber}  activities=${String(c.activity_count).padStart(3)}` +
        ` comments=${String(c.comment_count).padStart(3)} total=${String(c.total_count).padStart(3)}`,
    );
  }
}

if (process.argv.includes("--report")) {
  await report();
} else {
  console.log("Making sure the seed authors exist...");
  await stream.upsertUsers(AUTHORS.map((a) => ({ id: a.id, name: a.name, role: "user" })));

  console.log("Emptying listings that should show no comments:");
  for (const target of EMPTY) await clearFeed(target);

  console.log("Seeding listings:");
  for (const target of SEED) await seedFeed(target);

  console.log();
  await report();
}
