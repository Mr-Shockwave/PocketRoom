> **Archived design exploration.** This predates the two-feature scope and OpenAI integration. [Current decisions](../../../CODEX-HANDOFF.md) take precedence.

# PocketRoom | Codex implementation prompt

Implement the working PocketRoom MVP in the current repository. You are the engineer responsible for shipping a tested mobile web demo. Inspect the existing code and repo instructions, briefly state your implementation sequence, then write, run, test and refine the application in this session. Do not stop at a plan, placeholders or static screens. Preserve existing user changes. Reuse the project’s conventions, package manager and compatible dependencies. If the repo is empty, scaffold at the project root alongside this reference folder. Keep the reference folder intact and out of the public web root.

## Read before coding

Read the four numbered briefs in order and inspect all seven PNGs under Screens at native resolution with the available image viewer. Use demo.json as the canonical fictional fixture. The original PocketRoom-MVP-Plan.md is included for context. If there is a discrepancy, the numbered briefs govern behavior and the PNGs guide visual design. Report any missing references and use the text specifications to keep moving.

1. 01-Product.md covers the flagship feature, demo story and cut line.
2. 02-UI.md defines screen behavior, content, controls and visual standards.
3. 03-Engineering.md defines the planning rules, server endpoints, data flow and optional integrations.
4. 04-Verification.md contains acceptance tests and the live demonstration.

## What to ship

Build **Copy My Room**, a way to prepare a working study space in another country before arrival. A mover carries a personal setup forward, publishes the gaps and reserves local alternatives. A resident with a second phone can fill a gap. The owner's room, projected cost and pickup tasks must update together from the same saved state. This is a reservation prototype. Never imply goods have already arrived.

## Implementation sequence

1. Establish the app shell, data model, one seeded move and a shared server store. Wire an owner tab and an independent guest tab together first. Implement the real offer, reservation, room update and reset before AI or styling. A hard-coded animation that always fills the room fails.
2. Implement the pure planner, validation, budget math and checklist. Add regression tests. Turn the seeded scenario into an editable flow, including changed prices, dimensions and deadline.
3. Complete the seven screens and their supporting states. Add photo review with manual entry, the optional live vision adapter, Japanese/English guest flow and the QR link. Keep every step usable without AI keys.
4. Compare your implementation against each PNG, fix layout and interaction defects, then rehearse the two-context flow. Leave a working build and reproducible instructions.

Use Next.js App Router, TypeScript, React, Tailwind, a server-only Supabase Postgres adapter, Zod and an optional Gemini vision adapter when starting fresh. Keep a no-key local demo mode backed by one shared server process. Follow the existing stack if the app already uses an equivalent. Never make local work depend on a paid service. Do not create accounts, publish externally, connect real payments or message anyone. Prepare deployment instructions only.

## Delivery contract

Provide the app source, migrations, demo fixture and reset, .env.example without secrets, tests, dependency lockfile and a README. In the README include exact install, dev, build and test commands, owner access, database setup, local and hosted modes, how to run the two-phone demo, and which behavior is simulated. Run available lint, typecheck, tests and production build. Exercise the UI with browser tooling if available. Fix failures within scope. Report commands and real results, any blocked checks, known limitations, and the shortest route to replay the demo. Never claim that a browser, external integration or second physical device was tested unless it was.
