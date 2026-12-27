# Last Seat

[Open the app](https://last-seat-interviews.courteouswalrus2.chatgpt.site) · [Run the test](test.mjs) · [API and interface](worker/index.js) · [Schema](db/schema.js)

A lightweight, anonymous interview scheduler and live demonstration of a race condition. The host creates a block of 1–12 consecutive slots and shares a link. Candidates see local times, reserve a slot, download an iCalendar event or cancel in the same browser before the start. Meeting details and candidate contact happen separately.

## Try it

1. Run the booking race. Two independent client keys contend for a fresh slot through the live API. One request should return 201 and the other 409.
2. Create a schedule for tomorrow. Open its link in a second browser profile. Book a slot in the first and try the same time in the second. Refresh to see current availability.
3. Cancel from the winning browser. Refresh the other browser and reserve the released time.

## Engineering decision

A check followed by an unconditional insert can let two requests act on the same stale result. The browser is advisory. A Cloudflare Worker checks input and schedule bounds, then inserts into D1 with ON CONFLICT DO NOTHING RETURNING slot. The composite primary key (room, slot) limits each slot to one row. A separate unique index on (room, owner) limits each browser key to one active booking in a block. Only a conflicting insert needs a second query to distinguish a retry from another reservation.

## HTTP contract

Send JSON with POST. Times are Unix milliseconds. The server generates schedule IDs. The client generates a random UUID per browser profile as a bearer key. Availability responses omit keys.

| Route | Input | Response |
| --- | --- | --- |
| /api/create | start, count, duration in minutes (15, 30, 45 or 60), or demo true | 201 and id |
| /api/list | id, owner | 200 with timing and booked slot indexes plus a mine flag |
| /api/book | id, owner, slot (zero based) | 201 created, 200 same reservation, 409 conflicting booking |
| /api/cancel | id, owner, slot | 200 cancelled or 404 no matching booking |

Invalid inputs return 400. Expired links return 404. Schedule creation removes up to 50 expired sessions with cascading deletion.

## Reproduce the local test

Use Node 24. Run node test.mjs from this folder. No install is needed for tests. Twenty worker threads each open an independent SQLite connection, wait on a shared gate and call the actual Worker handler through a small D1-compatible adapter. The test applies the committed migration to a temporary database, checks status codes and counts persisted rows. It also checks repeat requests, slot bounds, cancellation ownership, rebooking and expiry.

Observed locally on 27 December 2026 — one 201, nineteen 409s and one stored booking before cancellation. This test measures correctness for one contended slot. It does not measure network throughput or production capacity.

## Deployment and limitations

The host runs a Worker ES module with a D1 binding named DB. Apply the SQL in drizzle/ before serving worker/index.js. The managed deployment bundles migrations. Run bash scripts/build.sh and node scripts/validate-artifact.mjs to validate the bundle. For schema changes use npm ci and npm run db:generate. Review new migrations before deployment.

The schedule link grants booking access. A device key proves control of a reservation only. Separate browsers can claim separate slots, and schedules can overlap. No email, identity verification, calendar synchronization, rate limiting or host administration is included. Clearing browser storage loses cancellation access. An expired schedule becomes inaccessible immediately and is removed on later creations. Use for demonstrations or low-stakes coordination. Add authentication, abuse controls, host recovery and scheduled cleanup before real recruiting use.


## Hosted checks

On 27 December 2026 the public race returned one 201 and one 409. A four-slot schedule retained a booking across reload and showed four available times after cancellation. For a standalone checkout create .openai/hosting.json with your own project ID and DB binding before running the packaging scripts. The hosting manifest is omitted from this public copy.
