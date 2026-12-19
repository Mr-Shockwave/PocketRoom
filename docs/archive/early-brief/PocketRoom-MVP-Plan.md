> **Archived design exploration.** This predates the two-feature scope and OpenAI integration. [Current decisions](../../../CODEX-HANDOFF.md) take precedence.

# PocketRoom | 18-hour MVP implementation plan

**Japan by Choice · Topic 3 · The Next Billion Global Citizens**
**Build window** Saturday, Dec 19, 15:15 to Sunday, Dec 20, 09:30 JST. Target submission at 09:15.
**Working assumption** Four contributors, at least two comfortable writing web applications, two internet-connected phones and a laptop. All example prices and listings are fictional demo data.

## 1. Define a successful demo

Mina moves from Seoul to a private apartment in Beppu. She wants to study on Sunday night. She has 90 cm of wall space, ¥6,000 and her favorite orange lamp. Her old desk is 120 cm wide. Her old chair would cost more to ship than to replace. By the end of the demo she has packed the lamp, reserved replacements, scheduled pickups and kept ¥2,500 of her budget.

The core interaction is a two-person exchange. A resident opens a bilingual link, offers an 80 cm table and sees a confirmation. Mina accepts it on another device. A missing desk appears in her digital room and her pickup list updates. Keep the same inventory when previewing another destination. This is the cross-border value of a reusable home profile.

### Priority order

1. **P0, prove the exchange.** A deployed owner page, an isolated public offer page, one valid and two invalid offers, server-side checks, a reservation, a visibly changing room and a reliable reset. Start with a saved example inventory.
2. **P0, deliver the promise.** Add one live photo scan, editable results, destination constraints, decisions for three items, a cost breakdown and a basic packing list derived from the same data. Include a manual path.
3. **P1, improve usability.** Add a generated bilingual request, optional pickup notes, a shareable summary and a second saved destination to demonstrate portability. A short “Why this choice?” explanation per item covers the most useful room-manager questions.
4. **Only after three successful demo runs.** Add a seller listing draft, currency display with a labeled example rate, or a short room animation. Pick one.
5. **Defer.** General chat, automatic purchasing or posting, global product search, price alerts, exact 3D room reconstruction, autonomous negotiation, bank connections and payment processing. A reservation schedules a handoff. It never charges anyone.

## 2. User workflow and screen behavior

### A. Scan and confirm

Mina taps “Scan my room” and chooses a camera photo or a pre-approved example. Resize the image in the browser to a maximum long edge of 1,280 px, convert to JPEG and aim for under 1 MB. Send it once to the app server for recognition. Explain that an external AI service processes the image. Do not save photos in the database, logs or public request. Avoid faces and documents in demo photos.

Have the model identify only desk/table, chair and desk lamp. Ask for a short label and optional approximate bounding box for each. Show suggested items as editable checkboxes. Allow add, remove and rename. If boxes are missing or misplaced, show a plain list. Ask the owner to enter or confirm dimensions, prices and location. Never infer exact sizes or costs from the photo. After eight seconds, offer manual entry or a clearly labeled example inventory.

### B. Copy the setup

Save the confirmed inventory separately from the move. Collect destination, move-in deadline, available width, budget, existing furnishings and must-bring objects. For the demo, prefill Beppu, a fixed Sunday deadline, 90 cm, ¥6,000 and no provided furniture. Pin the lamp. Make at least width and budget editable so the audience can see a recommendation change.

Use a fixed demo date, Sunday Dec 27, 2026 in Japan time, rather than a rolling “next Sunday.” Show the date on the pickup page. Use a fixed 2D composition and swap item layers. No floor-plan editor is needed.

### C. Build the plan

Use a small TypeScript function that runs the same way on every request. AI extracts labels. Application code handles cost, fit and deadlines.

- First account for items the destination already provides. Ask before overriding a personal must-bring choice.
- Check fit and availability first. An unknown measurement gets “Confirm size.” A failed hard constraint gets a visible reason. An item that cannot fit stays ineligible even if it is free.
- Compare the incremental cost to bring an item with the local price plus pickup or delivery cost. Show potential resale proceeds separately until a sale is confirmed. Do not count them as money available today.
- For the three-item demo, enumerate feasible combinations and prefer the lowest-cost one meeting the whole budget and all requirements. Resolve ties by earlier pickup. If none works, show the blocker and required extra funds or missing item. Never silently change the user's limits.
- Fill gaps with editable estimates. Replace an estimate with the accepted price exactly once. Show “Estimated”, “Reserved” and “Collected” separately.

Example data in yen, with zero pickup charges. Lamp costs 0 to carry. Desk is too wide to bring. Chair costs 4,000 to ship. A folding table is estimated at 2,500 and a chair at 1,000. A free 110 cm desk fails width. An 85 cm desk for 1,500 offered Tuesday fails timing. An 80 cm folding table for 2,500 on Sunday passes. The estimate is 3,500, leaving 2,500. With only the table reserved, confirmed pickup cost is 2,500 and the projected total remains 3,500. If the live offer is 2,200 instead, the projected total falls to 3,200.

### D. Ask the community

Publish only the chosen item requests, an alias, city, width limit, deadline and optional pickup area. Generate a short link and QR code. Offer a Japanese/English switch using a tiny dictionary for labels and structured pickup slots. This works even if the AI service is unavailable.

The resident scans the code, selects Desk, enters a price, width, condition and pickup slot, then submits. Display obvious reasons for conflicts before submission. Keep sample invalid offers visible and disabled on the owner screen for the demo. Only Mina can reserve. The share page must not expose the inventory photo, owner controls, private notes, other offers or exact address.

### E. Complete the room and packing list

After Mina accepts an offer, show a solid item with a Reserved badge. A missing item uses a dotted outline. A packed item has a checkmark. Display the number secured, defined as provided, packed, reserved or collected. A separate pickup tracker represents physical completion. If an offer is cancelled, reopen the slot and reinstate the estimate.

Generate five tasks automatically for this scenario. Pack the lamp, reserve the table, reserve the chair, collect the table and collect the chair. Reservation tasks follow the database. A pickup cannot complete before reservation. The demo ends at three of five tasks, with both pickups still ahead.

## 3. Recommended stack and integration contract

Use the team's familiar equivalents if they already have a deployed starter. Avoid spending the evening migrating frameworks.

- **Client and API.** Next.js App Router, React, TypeScript and Tailwind CSS. Use Route Handlers in the same project for the AI call, CRUD operations and reservation checks. Mobile-first layout, large tap targets and a centered column suitable for projection. No native build.
- **Visual room.** One fixed background plus three positioned image layers in React. Use plain CSS silhouettes and transitions until artwork is ready. A colored outline and text badge should always convey the state. The supplied screen concepts are design references, not separate production image layers.
- **Recognition.** Gemini image input through the Google Gen AI JavaScript SDK, with a model already enabled in the team's account that supports images and structured JSON. Validate output with Zod. Test one image immediately. Switch to an available provider if access is blocked. Never block the team on a new account.
- **Shared data.** Supabase Postgres. Server-only database access, deny direct anonymous access to tables, validate ownership in every handler and keep secret credentials out of browser code. Read new offers every two seconds while the owner is viewing the exchange. Stop polling when the screen is hidden. Skip sockets for this build.
- **Delivery.** GitHub repository, one Vercel deployment, browser camera or file input, QR generated in the browser from the deployed HTTPS URL. Verify public access in a signed-out browser on mobile data. Keep secrets in deployment settings and an ignored local environment file. Commit a sample environment file with empty values.
- **Testing.** Unit-test the pure matching and budget function with an existing test runner. Prioritize two real phones over building an automated browser suite.

### Minimal data model

Maintain a single source of truth. Compute totals, task counts and room progress from items and accepted offers.

- **Inventory items** store owner session, category, label, room, confirmed dimensions and must-bring flag. A new move reuses these records.
- **Moves** store owner session, alias, destination, deadline, budget in integer yen, space limit and a random expiring share identifier.
- **Move items** store move ID, inventory item ID, decision, estimate, packed flag, shared flag, accepted offer ID and collected timestamp.
- **Offers** store move item ID, contributor alias, dimensions, price, pickup window, pickup fee, condition and sample-data flag. A reservation is an atomic update of the move item only when no offer is already accepted. Validate membership, fit, timing and budget on the server. Return a conflict if a second phone tries to reserve the same slot.

### Minimal endpoints

- `POST /api/scan` accepts an image and returns editable item candidates. Check file size and type. Restrict model calls to the demo owner.
- `POST /api/moves` accepts confirmed inventory and constraints and returns a move ID, item decisions, estimated total and remaining budget.
- `GET /api/moves/[id]` returns the owner snapshot including offers and derived checklist. `PATCH` records packing, collection or changed constraints.
- `GET /api/share/[token]` returns only open public requests. `POST /api/share/[token]/offers` validates a contribution. Limit repeated submissions and ignore unrecognized fields.
- `POST /api/moves/[id]/reserve` accepts a move-item ID and an offer ID. Return the entire updated owner snapshot.
- An owner-only reset button creates a fresh fixture and share token, expiring the previous one. Protect the owner view with a demo access code that establishes an HTTP-only session cookie. Keep the public URL independent. Use fictional data only. This access model is for an event demo.

Agree on sample JSON and status names within the first 30 minutes. Build the owner UI against a static fixture while the server is being written. A single teammate owns changes to this contract.

## 4. Division of work

**A — Frontend and room interaction.** Own the mobile shell, inventory review, destination form, reusable room scene and progress states. First delivery is a room that changes on a button press. Then replace the button with server state.

**B — Shared state and deployment.** Own the repository, preview, database, owner session, public link, offer endpoint, atomic reservation and reset. First delivery is a public URL that works on two devices.

**C — Recognition and planning.** Own the image endpoint, schema, manual fallback, cost logic, sample data and tests. First delivery is a pure planner that takes the agreed fixture and returns decisions with reasons. Connect the camera only after this works.

**D — Community flow, validation and pitch.** Own the contributor form, English/Japanese labels, pickup checklist, QR demo and rehearsal. Ask one student who is moving and one resident or outgoing student to try the flow. Record what confused them and whether they can complete an offer without coaching. If D is nontechnical, A builds the form from D's specification and B supplies the public page and handlers.

**Three people.** Merge A and D, give deployment and QR to B, and let C prepare the demo narrative. Remove the second destination, custom artwork and extra settings. **Two people.** One owns both views and the pitch. The other owns data, planning and one vision call. Use seeded inventory first, a single desk request and a derived checklist on the room page. Keep the live exchange.

## 5. Build schedule in Japan time

The published window is 18 hours 15 minutes. The first work block assumes a 17:00 start in case the first 105 minutes have already passed. If starting at 15:15, use the extra time for setup and early testing. If starting closer to 18:00, use the first 15 minutes to deploy a single shared page with one seeded request. Skip camera work until the table offer arrives on the owner screen. Keep the dinner milestone, drop all P1 features and move visual polish to the morning only if rehearsal time allows.

- **15:15–17:00, optional head start.** Agree on the story, create the repo, try the vision API, publish a starter page, agree on fields and find two testers. If starting at 17:00, do the essentials in the first 20 minutes in parallel.
- **17:00–18:00, connect the pieces.** A draws the fixed room. B deploys and seeds a move. C returns a plan from the sample data. D creates a minimal mobile submission form. Confirm the public URL works outside the team.
- **18:00–19:45, first integration before dinner.** Get an offer from a second phone into the database and show it to the owner. Reserve it, update the room and reload the page. If blocked, remove QR generation temporarily, share the URL directly and use a refresh button.
- **19:45–20:30, dinner and feedback.** Ask a volunteer to try the contributor flow. Record where they hesitate. The allotted dinner length is a planning assumption.
- **20:30–22:30, finish the full flow.** Wire scan confirmation into the planner. Connect budget, timing, eligibility, room and checklist to the same state. Add English and Japanese form labels. Finish one complete run using real phones.
- **22:30–00:00, harden.** Test invalid offers, stale links, repeat taps, cancellation and loss of AI access. Add reset. Close the feature list at midnight. Record a successful backup run before stopping.
- **00:00–06:00, rest.** Keep the last working deployment intact. The event makes overnight work optional.
- **06:00–07:15, test and fix.** Try clean browsers, mobile data, small screens and a new session. Repair only issues that interrupt the core workflow. Recheck submission requirements from the organizers.
- **07:15–08:15, rehearsal.** Freeze the deployment. Run the pitch three times, rotate the contributor, check projector legibility and save a local recording. Keep sample data clearly labeled.
- **08:15–09:15, submit.** Prepare the requested links, team details and description. Verify the judging link from a logged-out device. Submit by 09:15 and check confirmation. Keep 15 minutes before the published 09:30 cutoff.

## 6. Acceptance tests and recovery

- Scan the example photo. Correct one wrong label. The plan must follow the corrected list. Temporarily disable the API. Manual input still works.
- Change available width from 90 to 110 cm. The free 110 cm sample becomes eligible on width. Restore 90 cm and verify the original choice. A Tuesday pickup must still fail the Sunday deadline.
- Set the budget to 3,000. The 3,500 plan shows a 500 shortfall. Restore 6,000. A lower valid offer must update the total and must never count twice.
- Submit from a second phone. Aim for visibility on the owner device in under five seconds. Repeat-tap reserve, reload and check exactly one reservation. Cancel and verify the outline and original estimate return.
- Open the public URL in a fresh browser. Verify there is no owner edit access or access to the private image. Reset the session and confirm the old URL is closed.
- If the network drops, use a locally saved screen recording and explicitly describe it as a recording. If no participant volunteers, a teammate uses the second phone. If imagery runs late, ship the three changing silhouettes.

## 7. Suggested 90-second pitch

- **0–15 seconds.** “Mina starts class Monday. Her desk in Seoul is 120 cm wide. In Beppu she has 90 cm and ¥6,000. Can she study on Sunday night?” Show the photo and confirm three items.
- **15–35 seconds.** Build the plan. Point out the lamp she keeps and the free desk that cannot fit. Display the QR early. Use a prefilled example offer for the volunteer.
- **35–60 seconds.** A volunteer submits the table from a second phone. Show the live offer alongside the two labeled sample alternatives. Accept the table and show the missing chair outline.
- **60–80 seconds.** Accept the seeded chair offer, show the completed plan, two pending pickups and 2,500 yen left in the budget. Explain that no goods were transferred and no payment was taken.
- **80–90 seconds.** “When Mina moves again, she can take this setup with her and offer the Beppu furniture to the next student.” Show the saved inventory.

The 90-second format is a rehearsal target. Adapt it to the pitch duration announced on site. Test the idea by measuring unassisted offer completion, time to a valid match and, in a later pilot, the fraction of confirmed pickups actually completed on time.

## Technical references

- [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Gemini image understanding](https://ai.google.dev/gemini-api/docs/image-understanding) and [structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Supabase data security](https://supabase.com/docs/guides/database/secure-data)
- [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)
