# MVP 1 verification · 20 December 2026

## Automated results

The Windows verification used Node 24.24.0, npm 10.9.4 and Playwright's headless Chromium. Dependencies were installed with `npm ci`. Playwright ran the production build on 127.0.0.1:3030 with the OpenAI key disabled. The SDK tests used a mock transport.

| Check | Outcome |
| --- | --- |
| TypeScript and ESLint | Passed, including the browser tests and scan helper |
| Vitest | 26 passed. Includes 14 transfer fixtures, malformed data, rectangle normalization, SDK request shape, provider errors, invalid uploads and origin checks |
| Production build | Next.js build completed. Neither the key nor its variable name appeared in the development or production client assets |
| Browser workflows | All eight passed on the production build |
| No-key scan | Local endpoint returned 503 with the documented recovery message. Manual entry remained available |
| Screenshots | Captured [seven views](actual) of the application using example data |

The suite checks these paths.

1. Resolve a 30 cm shortfall, undo, save a furnished plan and a wider empty room, reload, verify source inventory and search.
2. Create a room manually, leave measurements blank and see a request for missing facts.
3. Upload a photo, review a simulated detection, correct category and dimensions, search by location, rescan and preserve distinct similar chairs.
4. Reject an invalid photo, recover from missing credentials and reach manual entry.
5. Simulate unavailable IndexedDB at 360 px. The session remains usable with a warning and the preview fits the viewport.
6. Move an example item, restore the example and retain the moved item and a manually created record.
7. Use a mocked scan, correct an item, exclude an incorrect suggestion, enter the next room, fix a size conflict, save and reopen the plan. Change the source measurement and verify the old plan keeps its original result. Check stored records for image data, scan markers and the excluded item.
8. Choose one of two identically named chairs during a rescan. Edit its width and location, confirm and reload. Verify the other chair and the original depth are unchanged. Pin the updated chair, then resolve the conflict with Beppu's supplied chair.

## Live recognition

One authorized scan of [the bundled study image](../public/study.png) ran through the local browser UI and `/api/scan` using `gpt-4.1-mini`. The request returned HTTP 200 in 4.6 seconds with a wooden desk, a green chair and an orange desk lamp. All three had markers.

In an isolated browser session, the reviewer entered the example desk size of 120 × 60 cm, confirmed the inventory and reloaded. The 90 × 65 cm opening in Beppu produced the expected 30 cm shortfall. Marking the desk as provided covered all three needs. The saved plan reopened with that result.

## What remains unverified

- **Recognition quality.** One example cannot establish accuracy or typical latency for real rooms. Cost and marker precision were not measured.
- **Physical devices.** The suite exercised 360 px, 390 px and desktop Chromium layouts. Real camera hardware, Safari, native photo formats, touch keyboards and additional browsers require device testing. A JPEG, PNG or WebP can be selected manually.
- **Product outcomes.** No user study, savings measurement, local offer or actual furniture move took place. The schematic checks a rectangular desk footprint and uses user-reported availability for seats and lights.
- **Deployment.** The API handler uses an in-process request limit. Use authenticated access and durable quotas before opening a paid endpoint to the public. Storage is specific to this browser and origin. Use one editing tab at a time.

See [README](../README.md) for the commands. [Task 09](tasks/09-quality.md) gives an evaluation protocol for consented live photos.
