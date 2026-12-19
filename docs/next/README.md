# PocketRoom · What to build next

**Decision for 20 December 2026** · Give a mover a useful answer after one confirmed scan. Can I use my desk, rely on a built-in one, or do I need one more measurement? The strongest demonstration is two Beppu plans that both work and require different things from Seoul.

**Current handoff** · Person A implemented priorities 1–4, including the read-only comparison of two saved plans. Person B owns [independent review and testing](person-b-review.md). See the [verification results](../VERIFICATION.md). The [original schedule](two-person-plan.md) and owner estimates below describe the earlier proposal. Priorities 5–8 remain proposals for AI Digital Room and Copy & Paste Your Home.

## Choose the work

The first four rows each have a small overnight change. Each estimate covers one experienced developer working in this repository, including a focused check. Allow separate time for the combined build, browser suite and presentation. Longer estimates describe alternative experiments or later increments.

**Low** means a change to existing labels or presentation. **Medium** involves several states or a new visual component. **High** involves data recovery, device support, outside services or uncertain accuracy. These are planning judgments based on the current app.

| Order and brief | Decision improved | Smallest useful change | Difficulty and estimated effort | Owner |
| --- | --- | --- | --- | --- |
| 1 · [Review and identity](01-inventory-review.md) | Which of my items is this? | Show a known dimension even when the other is blank | Low · 30–40 min | A |
| 2 · [Measurement guidance](02-measurements.md) | What should I measure? | Explain desk axes, allow unknowns and distinguish the original from a copy | Low · 30–40 min | A |
| 3 · [Fit and next action](03-fit-decisions.md) | What prevents me from using it? | Show the decisive fact and what to check or change in desk details | Medium · 30–40 min | B |
| 4 · [Compare saved alternatives](04-plan-comparison.md) | Both plans work. Which desk comes with me? | Name the desk outcome on each saved card | Low · 25–35 min | B |
| 5 · [Scaled desk preview](05-scaled-preview.md) | Where does it overhang? | Draw both measured rectangles to a common scale | Medium · 4–8 hours | B |
| 6 · [Phone continuity and recovery](06-phone-and-recovery.md) | Will my room still be there tomorrow? | Rehearse fallback tonight, then add local backup and restore | Low for rehearsal · 20–30 min. Medium–high for recovery · 2–4 days | A |
| 7 · [Assisted sizing](07-assisted-sizing.md) | Can I enter reliable sizes with less work? | Test a known reference on a flat tabletop against a tape measure | High · 3–5 days for a controlled prototype | A |
| 8 · [Item-specific models](08-item-models.md) | Can I recognize my own item in the scene? | Try a labeled, adjustable template before testing photo reconstruction | Medium · 1–2 days for a template. High for reconstruction | B |

**If only one hour remains for development**, put the saved-card desk outcome first. Add partial dimensions only if time remains. Keep the existing fit messages and illustrated room. Preserve time for the submission itself.

## What the feedback changes

- Keep the editable properties and recognition flow. The Android test and [one live example](../VERIFICATION.md) establish a working path. They cannot establish typical accuracy. Invest in corrections and reuse before paying to change models.
- The [scan handler](../../app/api/scan/route.ts) requests labels, categories and approximate image boxes. It explicitly excludes measurements. A box in an image gives no reliable real-world scale by itself. [OpenAI documents localization and resizing limitations](https://developers.openai.com/api/docs/guides/images-vision).
- The [current scene](../../components/Plan.tsx) chooses an illustration per need. A scaled footprint explains fit, a template gives an item visual identity, and a reconstructed mesh tries to reproduce appearance. Evaluate each against its own user task.
- Phone access introduces a continuity problem. A student may revisit the same room months later on another device. Recoverable records outrank a costly rendering pipeline for that use case.

## Use one decision to judge progress

Give a tester a 120 × 60 cm desk, a 90 × 65 cm opening, a supplied chair and a pinned lamp. Ask them to make a usable plan with a built-in desk, then a second plan with a 125 × 65 cm opening and no built-in desk. Ask which plan uses their own desk and why. Change the source desk afterward and reopen both copies.

**Proposed target** · Two people unfamiliar with the app can each explain the 30 cm gap, select the correct desk in both versions and identify what remains in Seoul within 90 seconds using the example. Record time, mistakes and prompts needed. Two trials are a usability check. If people mistake supplied furniture for their own, improve the wording before adding geometry.

## Tools and costs

| When | Required | Optional or conditional |
| --- | --- | --- |
| Tonight | Existing Next.js, TypeScript, local CSS, IndexedDB, Vitest, Playwright and a browser. Use the example or manual entry for rehearsal. | The configured OpenAI Responses API is needed only for a fresh AI scan. It may use credits. No second provider, new API key, account, Expo project or 3D service is needed. |
| Next iteration | Built-in browser SVG and file handling, existing Zod validation, a ruler or tape for testing. | A stable HTTPS origin, access control and durable rate limits become priorities for a shared pilot. Hosting and authentication choices depend on who needs access. |
| Experiments | A measured test set and permission for every photo used. | OpenCV.js or equivalent for calibration, ARCore on supported Android devices, Three.js for templates, or a separately approved 3D service. See briefs 7 and 8 for trade-offs and stopping rules. |

The linked briefs use product descriptions as references for design and feasibility. No vendor was benchmarked or integrated for this plan. No marketplace, pricing, packing or chat work is scheduled.
