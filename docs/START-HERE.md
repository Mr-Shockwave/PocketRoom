# Original MVP 1 build brief, updated for OpenAI

The implementation already exists. Read ../CODEX-HANDOFF.md first. This document records the design and original acceptance criteria. The instructions for initial scaffolding are historical.

# PocketRoom MVP 1 | Master instruction for Codex

Build, run and test a fresh mobile-first Next.js application for **internationally mobile young adults who frequently relocate and have limited financial or logistical resources**. The user should be able to answer “Can I recreate my study corner in my next room, and what is still missing?” using a phone photo and a few confirmed facts.

Implement only **1. AI Digital Room** and **2. Copy & Paste Your Home**. MVP 1 ends at an editable, saved destination preview. The feature numbers refer to the revised six-feature proposal. The original Codex kit and hackathon plan are superseded. Ignore their wider scope, acceptance tests, demo data and instructions. The separate future perspectives file is planning context only. Do not implement roadmap routes, tables, buttons or placeholders.

## Execution instructions

Inspect repository instructions and existing files before writing. Preserve unrelated changes. Use this folder as a read-only specification beside the app, outside the public asset tree. If the repo is empty except for these files, scaffold in a temporary directory and merge the starter safely or initialize manually. State a short build sequence, then implement the application through verification. Do not stop after scaffolding. Use the team's existing package manager if present, otherwise npm. Do not publish the app or provision paid services.

**Stack.** Next.js App Router, React, TypeScript in strict mode, Tailwind or a small CSS layer, Zod for runtime validation, openai in one server route, IndexedDB for confirmed local records, Vitest for pure rules and Playwright if available. Keep the initial implementation single-user and single-browser. No cloud database or sign-in required. Store the two server variables OPENAI_API_KEY and OPENAI_MODEL in ignored .env.local and document empty placeholders in .env.example. Use a model available to this team that passes the image plus structured-response smoke test. Never ask anyone to paste a secret into chat. A missing key disables only live scanning.

## Read in this order

Read [Research and design decisions](RESEARCH.md) once. Open the three original screenshots in references and follow the overrides in task 08. Use [the demo fixture](../fixtures/study.json) and [acceptance vectors](../fixtures/cases.json). The JSON is example data and must not drive hard-coded outcomes. Implement the shared contracts before splitting work.

| Order | Brief | Deliverable and exit gate |
|---|---|---|
| 1 | [01 · Model and boundaries](tasks/01-model.md) | Independent source, setup and destination snapshots. |
| 2 | [05 · Destination input](tasks/05-destination.md) + [06 · Transfer rules](tasks/06-transfer.md) | Run fixture in pure TypeScript. A new fact changes the result for the correct reason. |
| 3 | [07 · Preview](tasks/07-preview.md) + [08 · Interaction and visual references](tasks/08-ui.md) | Clickable end-to-end demo with manual input and a reversible preview. |
| 4 | [04 · Inventory](tasks/04-inventory.md) | Editable review, room and item search, durable save, reuse, reset. |
| 5 | [02 · Capture](tasks/02-capture.md) + [03 · OpenAI](tasks/03-openai.md) | Real scan produces candidates for the same review form. Manual path survives failures. |
| 6 | [09 · Quality](tasks/09-quality.md) | Run tests and mobile checks. Report evidence, unfinished verification and launch instructions. |

Run an OpenAI smoke test early in parallel with planning if credentials and a consented test image are already available. Never make that a dependency of building the manual flow. The order above is the integration order. All nine briefs describe one product.

## Demo that defines done

1. Mina confirms a desk, a chair and her orange desk lamp in Seoul. The current desk is 120 × 60 cm. This measurement is user-confirmed. Her setup needs a work surface, a seat and a light.
2. She enters Beppu, a 90 × 65 cm desk space and an existing chair. She wants to keep her lamp. The preview shows a provided chair, her lamp and a missing surface. Show “2 of 3 needs covered” and “Desk is 30 cm too wide.” Highlight the exact missing slot.
3. She marks a built-in desk as provided. That closes the gap without buying a duplicate. Clear it and change the opening to 125 × 65 cm. Her original desk becomes usable by the entered measurements. Show the changed item immediately.
4. Save both destination variants. Reopen the Seoul inventory and verify it still contains the original desk, chair and lamp. A second move can start from that same inventory.

This is an illustrative setup with a footprint check, not guaranteed physical clearance, live supply, a purchasing service or proof of moving savings. Use “covered in plan”, “provided” and “needs checking”. Never claim goods were acquired or delivered.

## If time is short

Start with the fixture, hand-entered items and one changing room. In the first 45 minutes prove the 90 → 125 cm transition. By 90 minutes connect the reviewed inventory and local persistence. By 150 minutes integrate OpenAI and handle failure. Spend the remaining time on mobile polish, corrections, repeated moves and rehearsal. These are target checkpoints, not measured estimates. Cut animations, optional extra boxes, import/export and elaborate illustrations before correctness or user review. If live scanning cannot be verified, identify it as incomplete.

For four people, A owns tasks 01/06 and shared test vectors, B owns 02/03, C owns 04/05 and storage, D owns 07/08 and the demo. Everyone runs 09. Use the same domain types and agree on stable IDs before integration.

## Handback

Return working source, lockfile, env template, tests and README with exact install, run, test and build commands. Explain storage boundaries, the external image-processing step and how to clear local data. Report which of manual, sample and live scan were actually exercised, which browsers were checked and any failures. No simulated success, vendor credentials, screenshots of private test rooms or unearned accuracy claims.
