# PocketRoom · Codex handoff

**Current milestone — MVP 1, 20 December 2026.** This is the implemented app. Work in this folder. Keep existing changes, inspect the tree and run the tests before extending the product. The owner's most recent decisions are recorded here. This file summarizes project decisions and points to the original artifacts. It does not import a chat session or any credentials.

## Start the next Codex task

> Continue the existing PocketRoom MVP 1. Read AGENTS.md, CODEX-HANDOFF.md and README.md. Preserve the two-feature scope, the mobile layout and source inventory isolation. Run the app and check the Seoul-to-Beppu demo. Use the documented local commands to reproduce any issue, fix it and rerun affected tests. Keep the OpenAI key on the server. Only run a paid live scan when I explicitly ask for one. Explain any remaining gaps and show how to reproduce them.

For the fast path, install Node 24, run `npm ci` and `npm run dev`, then open [the local app](http://localhost:3000). The example and manual workflow are complete without credentials. See [README](README.md) for verification and optional live testing.

## Why this exists

**Event.** JAPAN BY CHOICE, Ritsumeikan Asia Pacific University, Beppu, Japan, December 19–20, 2026. Topic 3 is theme C, *The Next Billion Global Citizens*. The team had about 18 hours to prototype everyday infrastructure for people whose homes, education or work span countries. The supplied schedule lists a 09:30 JST submission. The [event description](docs/archive/hackathon-description.md) is preserved for context.

**Target audience.** Internationally mobile young adults who frequently relocate and have limited financial or logistical resources.

**Current situation.** A student accepts a place abroad, gets a short furniture list and a few measurements, and must decide what to bring before seeing the room. The same student repeats that work on the next move. A shipping mistake or duplicate purchase can be hard to absorb.

**Goal.** Before leaving, the student can say which parts of a familiar routine will work on arrival, what is supplied, what remains unresolved and which measurement would change the answer. The same inventory can support a second destination.

**Main selling point.** Copy a routine across borders. One confirmed inventory supports many possible homes. A chair supplied in Beppu can cover the need for a seat while the original chair stays in Seoul. The UI changes one slot at a time, so changing a single fact has a visible and reversible consequence. A future local exchange could start with the one gap a resident can actually fill.

**Why a dedicated app helps.** A language model can recognize a desk and explain a comparison. PocketRoom records confirmed identities and locations, preserves competing saved plans, checks fit with reproducible calculations and makes unknowns and conflicts explicit. The user can revisit yesterday's version and change a single dimension without reconstructing the facts in a prompt. Savings, recognition accuracy and willingness to use it still need real-world testing.

## Decisions in force

1. **AI Digital Room.** Start from a labeled example, manual entry or a photo. Correct candidates, exclude mistakes, add missed items, confirm a room, update possible duplicates deliberately and search that room. The user supplies measurements. A room can hold other items even if they do not appear in the study layout.
2. **Copy & Paste Your Home.** Start with a study corner. Select surface, seat and task light needs, choose specific items and pin must-bring choices. Enter a destination city, clear desk width and depth and what is provided. Compare current and destination, investigate gaps, edit, undo, save independent copies and reopen them.
3. **Inputs and privacy.** The new room is described by entered facts. A vision model suggests items for the source room. Never infer physical dimensions, ownership or price. Only a confirmed inventory is saved. The original private photo is transient.
4. **Provider and stack.** The original provider choice was superseded. Use the OpenAI Responses API via the server route, with `OPENAI_API_KEY` and optional `OPENAI_MODEL`. Next.js App Router, React, strict TypeScript, local CSS and IndexedDB run in one browser. The local app needs no account or remote database.
5. **Scope boundary.** The earlier five-feature list, character experiment and wider six-feature prototype were narrowed to the current two features. The [roadmap](docs/PocketRoom-Future-Perspectives.md) keeps the subsequent order **4 Community Room Exchange → 3 AI Relocation and Financial Optimizer → 5 AI Room Manager → 6 Intelligent Packing Helper**. The first would bring local residents and newcomers together over one specific need. Leave marketplace, fulfillment, financial integration, packing and chat controls out of MVP 1.

## Demo and acceptance

1. Open the Seoul example. The original birch desk is 120 × 60 cm. The chair and orange lamp have separate IDs. The lamp is pinned in this example.
2. Select **Copy my room**. Beppu provides a chair. The usable opening is 90 × 65 cm. Select **Preview my new room**. The desk is 30 cm too wide and two of three needs are covered.
3. Open the desk details. Mark it provided and apply. Three needs are covered. Undo, apply the provided desk again, then save a copy called **Built-in**.
4. Reopen that plan, turn off the provided desk, change the opening width to 125 cm, apply and save **Wide room**. Reload Saved. Both versions and the unchanged original should be present.
5. Try an unknown size, an exact fit, a pinned item with a supplied substitute and a second room with two similar chairs. A plan may retain open needs. Only the desk rectangle is checked. Door clearance, delivery, compatibility, acquisition and full-room geometry are outside the calculation.

## Where to work

| Path | Responsibility |
| --- | --- |
| [components/App.tsx](components/App.tsx) | Navigation, room and item editing, saved copies, reset and local state |
| [components/Scan.tsx](components/Scan.tsx) and [lib/scan.ts](lib/scan.ts) | Consent, resizing, review, normalized image markers and duplicate hints |
| [app/api/scan/route.ts](app/api/scan/route.ts) | Server-only JPEG validation and re-encoding, model invocation, request limits and failure responses |
| [lib/domain.ts](lib/domain.ts) and [fixtures](fixtures) | Typed inventory, draft snapshots, fit calculations and 14 named cases |
| [components/Plan.tsx](components/Plan.tsx) | Setup controls, illustrated room, detail edits, coverage, undo and save |
| [lib/storage.ts](lib/storage.ts) | Version 1 IndexedDB storage. One writer per browser tab is assumed |
| [app/style.css](app/style.css), [components/Common.tsx](components/Common.tsx) and [public](public) | Responsive styling, dialogs, controls, original study image and furniture art |
| [tests](tests) and [e2e](e2e) | Vitest rule and adapter tests, plus Playwright production browser workflows |

## Design and research

- [Research](docs/RESEARCH.md) explains existing inventory and planning products, technical references and limitations.
- [Revised master brief](docs/START-HERE.md) links all nine engineering briefs. The build already exists. Treat scaffolding instructions as historical.
- [Three current design references](docs/references) and [four later screen concepts](docs/archive/future-screens) preserve the original seven mockups. [App screenshots](docs/actual) show the implementation. The current design uses direct inputs, a switchable schematic preview and a three-tab navigation. It leaves out dates, budgets and community actions from older images.
- [Archived materials](docs/archive/README.md) explain earlier alternatives. Their broader acceptance criteria, example outcomes and provider instructions are obsolete.
- [Verification notes](docs/VERIFICATION.md) separate automated checks from remaining live and physical-device validation.

## Moving the project

The ZIP is a normal project directory. Extract it and open the folder containing this file in your local Codex workspace. The optional Git bundle is an alternative delivery of the same tree. To restore the included commit in a fresh directory, run the following from the download folder.

```sh
git clone ./PocketRoom.bundle PocketRoom-codex
cd PocketRoom-codex
git remote set-url origin https://github.com/Mr-Shockwave/PocketRoom.git
git status
```

Changing the remote only sets a destination. If you want to publish and your machine is authenticated with write access, check the remote history first with `git fetch origin` and `git branch -r`. For an empty repository use `git push -u origin main`. If the remote already has work, inspect it and integrate changes on a branch. Never force-push over existing work. No credentials, local browser records or session data travel in the bundle.
