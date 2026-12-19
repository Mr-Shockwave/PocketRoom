# Two people, one working demo

[Priorities and briefs](README.md) · Proposed schedule for Sunday, 20 December 2026 · All times JST

**Planning assumption.** The [supplied event schedule](../archive/hackathon-description.md) lists submission at 09:30 and pitches from 10:00. Confirm the organizer’s latest deadline, format and submission destination at kickoff. The plan targets a 09:00 submission, leaving 30 minutes for a failed upload or missing field. Nothing here has been scheduled or submitted.

## Divide the work by who answers each question

| | Person A · Inventory and measurement | Person B · Decisions and demonstration |
| --- | --- | --- |
| User question | “Which item is mine, and what do I know about it?” | “What can I use when I arrive, and what changes across plans?” |
| Work | [01 Review](01-inventory-review.md), [02 Measurements](02-measurements.md), [06 Phone rehearsal](06-phone-and-recovery.md) | [03 Fit](03-fit-decisions.md), [04 Saved cards](04-plan-comparison.md), final integration |
| Files | My room section of [App.tsx](../../components/App.tsx), [Common.tsx](../../components/Common.tsx), limited scan guidance in [Scan.tsx](../../components/Scan.tsx) | [Plan.tsx](../../components/Plan.tsx), Saved section of [App.tsx](../../components/App.tsx) after handoff |
| Proof | A partial desk measurement survives reload. A corrected chair stays distinct. | The gap, undo and both saved desk outcomes are clear. Original measurements survive. |
| Fallback | Existing labeled example and manual entry | Existing result text, named copies and opening each plan |

**Shared contract.** A hands off the existing room and item IDs, label, kind, location and nullable width and depth in cm. B uses the chosen items inside a draft and the existing evaluator. A blank stays unknown. Supplied furniture covers a need without entering the source. A preview edit stays in that draft. Saving creates another snapshot. Neither person needs new API fields, migrations or changes to the evaluator tonight.

Use the [Seoul fixture](../../fixtures/study.json) as the common input so B can proceed even if A ships nothing. The checkout currently has a staged baseline and subsequent edits. Preserve those edits before exchanging work. With one working folder, A stops editing before B takes over. Use one active writing tab per browser workspace. Keep credentials, temporary QR links and private photos out of handoffs.

## Overnight schedule

| JST | Person A | Person B | Evidence or decision |
| --- | --- | --- | --- |
| 02:00–02:10 | Confirm event details and select one demo machine. | Review the shared contract and run through the baseline story with A. | Agree on the exact two plan names and a known working fallback. |
| 02:10–02:50 | Show partial item dimensions in My room. | **Sleep** | Width 120 alone survives save and reload. |
| 02:50–03:30 | Add concise desk guidance. Keep manual entry optional. | **Sleep** | A width-only desk can be confirmed without fabricated depth. |
| 03:30–04:00 | Test the phone path on the existing preview before rebuilding. Use sample data. | **Sleep** | Record what actually worked on Android. Label this as the baseline phone build. |
| 04:00–04:40 | Check A’s changes on desktop. Preserve a working version and prepare fallback screenshots or the existing ones. | **Sleep** | Focused checks pass or drop A’s affected change. |
| 04:40–04:50 | Write the handoff below and close the editing session. | **Sleep** | B can work without waking A. |
| 04:50–06:10 | **Sleep** | **Sleep** | No unattended scans, builds or submissions are required. |
| 06:10–06:20 | **Sleep** | Read handoff. Confirm the baseline on desktop. | The temporary phone preview has expired by now. |
| 06:20–07:00 | **Sleep** | Add decisive desk guidance using existing results. If time runs short, cap this at the existing messages. | Verify width, depth, unknowns and pin conflict. |
| 07:00–07:35 | **Sleep** | Add the saved desk outcome line. Freeze feature changes at 07:35. | Built-in and Wide room both show 3/3 with different desk choices. |
| 07:35–07:50 | **Sleep** | Start the final production build and automated checks. | Log actual failures. Do not add new scope. |
| 07:50–08:10 | Prepare one slide or speaking note with the problem, decision and evidence. Check submission materials. | Finish checks. Prepare a fresh paired phone preview only if the desktop run is already stable. | At 08:10 commit to one demonstration device. |
| 08:10–08:30 | Present the story. Ask a peer what they would take. | Drive the demo and time it. Repeat once without a network scan. | Use desktop if mobile pairing takes more than five minutes. |
| 08:30–09:00 | Own the actual submission and retain its receipt. | Check the submitted artifact or link from a clean browser, then support A. | Target a confirmed submission by 09:00. |
| 09:00–09:30 | Resolve submission issues only. | Hold the last working demo and a fallback ready. | Protect the deadline. |
| 09:30–10:00 | Rehearse the opening and close. | Reset the demo to its starting screen without clearing personal data. | Both people can explain the limitations. |

**Protected sleep** · B gets four continuous hours from 02:10 to 06:10. A gets three from 04:50 to 07:50. Both can sleep during the overlap because the handoff is written. If starting late, remove work before reducing sleep or the submission buffer.

## The 04:50 handoff

Leave one short note with the following answers. Do not rely on an open tab as the only copy.

- Which folder or revision is ready, and which files changed? Which was the last working version?
- Which checks passed, on which build and device? What failed or remains unverified?
- What happens after saving a desk with width only? Can a second chair still be edited independently?
- What is the desktop fallback? Where are the sample image, screenshots and submission instructions?
- Which optional change should B drop first if behind?

**Time cuts** · Drop extra styling and candidate-list polish first. If B wakes late, start with the saved desk line and keep the current fit text. If less than 90 minutes remain before submission, use the verified baseline, rehearse and submit. Avoid any code change after the freeze except a reproducible blocker with a quick recovery path. Preserve unrelated work.

## Final checks and 60-second pitch

Follow the [README checks](../../README.md#verification). Run typecheck, lint, Vitest, production build and the Playwright browser suite using installed Chromium. Use the isolated production test server with the OpenAI key disabled. Verify the production start separately if necessary. The [previous baseline](../VERIFICATION.md) has 26 passing unit tests and eight browser workflows. Future results must be recorded separately. No additional paid scan is required.

| Elapsed | On screen | What to say |
| --- | --- | --- |
| 0–10 s | Seoul inventory | “I’m moving before I can see the room. I confirmed this 120 × 60 cm desk once.” |
| 10–22 s | Beppu at 90 × 65, chair provided | “The seat and lamp are covered. My desk is 30 cm too wide.” |
| 22–37 s | Mark desk provided, undo, reapply and save Built-in | “If the dorm supplies a desk, I can leave mine in Seoul.” |
| 37–52 s | Reopen, remove the supplied desk, widen to 125 and save Wide room | “In this other room I can use my own desk.” |
| 52–60 s | Saved, then unchanged source | “Both plans cover the same three needs. They lead to different moving decisions.” |

If a timed rehearsal runs long, prepare both copies beforehand and open them after showing the live toggle. Identify the starting inventory as the example. Explain that only the desk rectangle was checked.

## Following week, if the demo proves useful

| Time | A | B | Joint decision |
| --- | --- | --- | --- |
| Days 1–2 | Observe three movers using manual measurements. Start recovery design. | Test both saved alternatives and build the [scaled preview](05-scaled-preview.md). | Can they explain what is supplied and which measurement matters? |
| Days 3–4 | Validate backup, restore and storage failure on Android and desktop. | Develop the detailed comparison only if cards leave users uncertain. Otherwise test item identity labels. | Restore one workspace and verify both versions still agree across devices. |
| Day 5 | Prepare tape measurements and trial cases for [assisted sizing](07-assisted-sizing.md). | Compare labels with a simple [item template](08-item-models.md). | Choose one experiment based on observed mistakes. Allocate the full estimate in its brief before starting. |

No automatic measurement pipeline, generated mesh or public deployment is assumed to ship that week.
