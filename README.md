# PocketRoom

**Copy your study setup across borders.** PocketRoom is a mobile-first room inventory and moving planner. It pairs a photo-assisted inventory with the measurements and furniture you already know about at your next home.

## Problem, customer and value

A person moving internationally may own a perfectly good desk, have only a narrow opening at the destination and have no chance to measure the entire apartment. Buying everything again can waste money. Shipping the wrong thing can be equally costly.

Our customer is an **internationally mobile young adult who frequently relocates and has limited financial or logistical resources**. International students moving into private apartments in Beppu are the first use case. The goal is to help someone resume a daily routine using what they own and what their next room already provides.

The unit of comparison is the need. A built-in desk in Beppu can cover the same study need as a desk in Seoul without being added to the user's belongings. PocketRoom preserves a source inventory across multiple plans, shows what changes and gives a specific explanation for each gap.

## Quick start

Use Node 24 and npm. Run these commands from the folder containing package.json.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The example and manual inventory work without a key. To use the camera on a phone, open the app in a secure browser context or choose a photo from the phone.

### Enable photo recognition

In the project folder, copy `.env.example` to `.env.local`. On Windows PowerShell use `Copy-Item .env.example .env.local`. On macOS or Linux use `cp .env.example .env.local`. If you already have a local file, edit it in place. Enter your server-side OpenAI API key after `OPENAI_API_KEY=` in the local file. Override OPENAI_MODEL if necessary with an image and structured-output capable Responses model available to your project. The default is gpt-4.1-mini. Restart the server. A scan may consume your OpenAI API budget. Never commit a real key, paste one into Codex, or put it in a NEXT_PUBLIC variable. Use only photos you have permission to process.

With the app running, either choose **Scan room** and upload `public/study.png`, or use the following optional command from a second terminal to send that example once. Both actions can use API credits. The command checks for the three study items and reports potential omissions. It targets localhost on port 3000. Set PORT in the second terminal if the app is running on a different port.

```sh
npm run check:scan -- --live
```

## Try it

1. Start on the labeled example in Seoul. Select a marker or inventory row to edit measurements. Use Scan room to start a different room, or Add photo to extend a room. The camera and file chooser first show a local preview. Scan photo is the explicit action that sends an image. Add manually works without a model.
2. Select Copy my room. Keep Beppu, a 90 × 65 cm desk space and a provided chair. Preview. The 120 cm desk is 30 cm too wide. The seat and lighting needs are covered.
3. Select the desk, enable Provided in Beppu and apply. Save a copy named Built-in. Reopen it, disable that option, enter 125 cm available width and save another copy as Wide room.
4. Reload Saved and compare the variants. The Seoul inventory still has the 120 cm desk. Use the M menu for local data options.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
npm start
```

The browser suite starts its own production server on 127.0.0.1:3030 after a build. Set CHROMIUM_PATH to use an existing Chromium executable. The browser suite starts its own server with the key set to an empty string, including when .env.local is present. The successful scan test uses an intercepted response. SDK tests mock the network. For a real smoke test configure the key locally, scan one authorized JPEG, check candidate accuracy, correct and confirm, reload, then create a plan.

## Privacy and scope

Photos are resized and re-encoded. A scan sends image bytes through /api/scan to OpenAI with store disabled. This does not establish a provider retention guarantee. The app does not write private photos or model responses to disk. Confirmed details and plan snapshots use IndexedDB for the current browser and origin only. Private browsing, clearing data, changing devices and storage eviction can remove access. If storage fails the app warns that the session is temporary.

The room illustration is schematic. Only a rectangular desk footprint is checked. Clearances, logistics and electrical compatibility need human verification. The local app is single-user. Before public deployment, protect API access and add durable quotas. The included in-process throttle is for a private demo. There is no user authentication, public exchange, real price search, payment or cross-device synchronization.

[View the actual desktop inventory](docs/actual/01-my-room.png) · [View the mobile preview](docs/actual/03-mobile.png) · [Read test results and limitations](docs/VERIFICATION.md)

Start a coding session with [CODEX-HANDOFF.md](CODEX-HANDOFF.md). The product rationale, task briefs, future roadmap and original MVP 1 design references are in docs/.
