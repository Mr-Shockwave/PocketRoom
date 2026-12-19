# MVP 1 verification · 20 December 2026

## Isolated storage and photo repairs

The isolated repair copy started from the tracked files at `337240e78c8e58015731df19351e4e2c9c3a7662`. The earlier MVP results below are historical.

The locked offline install, Chromium installation check, typecheck, lint, 37 unit tests and production build passed. All 38 production Chromium tests passed with the existing Playwright configuration, which defaults to 390 × 844. This includes all 17 previous workflows and these 21 additions.

| Coverage | Result |
| --- | --- |
| [Storage failures and competing tabs](../e2e/persistence.spec.ts) | 12 passed. A failed first read used to replace Survivor. Competing edits used to drop Keep me. The tests now verify the stored records, temporary edits, transaction aborts, quota failures, queued writes, fresh use, racing tabs and stale resets and clears. |
| [Photo replacement](../e2e/retakes.spec.ts) | 8 passed. After a corrupt, unsupported or oversized replacement, the old build could send the previous JPEG on an explicit scan. Local intercepts now see zero requests in those cases. The suite also checks a cancelled picker, a delayed decode, URL cleanup and late responses after cancellation, navigation and replacement. |
| [Desk rehearsal](../e2e/decisions.spec.ts) | 1 added workflow passed. It covers seven openings, focus, keyboard access to Apply, a pin conflict, undo and Escape. |

There is no IndexedDB migration. The version 1 workspace revision advances even on clear. A read/write transaction compares the prior revision or absence before writing. A failed read, failed write or conflict leaves this tab in session-only mode and stops queued writes. Keep that tab open while you check the saved workspace in a fresh tab. A reload discards temporary changes. Older open clients cannot enforce these safeguards.

An additional 15 workflows passed at both 360 × 760 with touch emulation and 1280 × 850 on desktop Chromium. These included the six previous regressions, seven-opening rehearsal, read and quota failures, competing tabs, retakes and end-to-end saves. No provider credentials, live scans, physical devices or personal records were used for these repairs. The original MVP's live recognition result below is separate. Device trials and validated backup and restore remain open.

## Earlier MVP automated results

The Windows verification used Node 24.24.0, npm 10.9.4 and Playwright's headless Chromium. Dependencies were installed with `npm ci`. Playwright ran the production build on 127.0.0.1:3030 with the OpenAI key disabled. The SDK tests used a mock transport.

| Check | Outcome |
| --- | --- |
| TypeScript and ESLint | Passed, including the browser tests and scan helper |
| Vitest | 37 passed. Includes 14 transfer fixtures, item identity, partial measurements, desk decisions, snapshot comparisons, malformed data, rectangle normalization, SDK request shape, provider errors, invalid uploads and origin checks |
| Production build | Next.js build completed. Neither the key nor its variable name appeared in the development or production client assets |
| Browser workflows | All 17 passed on the production build |
| Person B's six regressions | All six also passed separately at 360 × 760 with mobile touch emulation and 1280 × 850 on desktop Chromium |
| No-key scan | Local endpoint returned 503 with the documented recovery message. Manual entry remained available |
| Screenshots | The [seven example views](actual) show the original MVP before the measurement and comparison updates |

The suite checks these paths.

1. Resolve a 30 cm shortfall, undo, save a furnished plan and a wider empty room, reload, verify source inventory and search.
2. Create a room manually, leave measurements blank and see a request for missing facts.
3. Upload a photo, review a simulated detection, correct category and dimensions, search by location, rescan and preserve distinct similar chairs.
4. Reject an invalid photo, recover from missing credentials and reach manual entry.
5. Simulate unavailable IndexedDB at 360 px. The session remains usable with a warning and the preview fits the viewport.
6. Move an example item, restore the example and retain the moved item and a manually created record.
7. Use a mocked scan, correct an item, exclude an incorrect suggestion, enter the next room, fix a size conflict, save and reopen the plan. Change the source measurement and verify the old plan keeps its original result. Check stored records for image data, scan markers and the excluded item.
8. Choose one of two identically named chairs during a rescan. Edit its width and location, confirm and reload. Verify the other chair and the original depth are unchanged. Pin the updated chair, then resolve the conflict with Beppu's supplied chair.
9. Enter width only during scan review at 360 px, reload, search by location and test missing measurements. Fill in depth in a copy and check the original still has blank depth. Save a depth-only original and reload.
10. Check a depth-only obstruction, cancel an edit, apply an exact-width change and undo it. Verify the depth comparison is shown first when depth blocks the desk.
11. Save Built-in and Wide room, change the source desk to 135 cm and reload at 360 px. Compare the two 120 cm snapshots, reopen Wide room and make a new copy using the updated source.

### Person B's regression checks

Each of these six cases failed on the earlier build and passed after the fixes. The tests are in [decisions.spec.ts](../e2e/decisions.spec.ts) and [workflow.spec.ts](../e2e/workflow.spec.ts).

1. Preview a 119.9 cm opening, edit it to 119.99 and use browser Back. The desk remains 0.1 cm too wide. Save and reopen to verify 119.9. Older snapshots with invalid dimensions display those axes as unknown without changing stored originals.
2. Set the opening width to 125 cm and desk depth to 61 cm, then mark the desk provided in the same dialog. Apply, save, reload and turn off the provided desk. The plan keeps both edits. The source stays 120 × 60 cm.
3. Type `1e` into desk width. Switching desks, hiding the measurements with Provided and applying the edit must wait for correction. A deliberate blank still means unknown.
4. Match Green chair and rename it to Blue chair when a Blue chair exists. Confirmation waits for a new choice. Choosing Update leaves one of each chair. Editing just a width or location keeps a valid match.
5. Use two Green chairs at By window. Selecting either shows its short ID in the wrapping review row. After confirmation and reload, only the chosen chair changes.
6. Replace a chair with a new one bearing the same name and location between saves. Comparison puts the changed chair first and displays distinct IDs from the saved versions.

## Live recognition

The following result is from the original MVP. The measurement and comparison checks used mocked recognition and did not require another paid scan.

One authorized scan of [the bundled study image](../public/study.png) ran through the local browser UI and `/api/scan` using `gpt-4.1-mini`. The request returned HTTP 200 in 4.6 seconds with a wooden desk, a green chair and an orange desk lamp. All three had markers.

In an isolated browser session, the reviewer entered the example desk size of 120 × 60 cm, confirmed the inventory and reloaded. The 90 × 65 cm opening in Beppu produced the expected 30 cm shortfall. Marking the desk as provided covered all three needs. The saved plan reopened with that result.

## What remains unverified

- **Recognition quality.** One example cannot establish accuracy or typical latency for real rooms. Cost and marker precision were not measured.
- **Physical devices.** The original preview opened in Android Chrome. The updated layout was checked at 360 px, 390 px and desktop width in Chromium. Physical testing of the updated controls, touch keyboard, camera, native photo formats and other browsers is still outstanding. A JPEG, PNG or WebP can be selected manually.
- **Product outcomes.** No user study, savings measurement, local offer or actual furniture move took place. The schematic checks a rectangular desk footprint and uses user-reported availability for seats and lights.
- **Deployment.** The API handler uses an in-process request limit. Use authenticated access and durable quotas before opening a paid endpoint to the public. Storage is specific to this browser and origin. Use one editing tab at a time.

See [README](../README.md) for the commands. [Task 09](tasks/09-quality.md) gives an evaluation protocol for consented live photos.
