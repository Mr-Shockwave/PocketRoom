> **Archived design exploration.** This predates the two-feature scope and OpenAI integration. [Current decisions](../../../CODEX-HANDOFF.md) take precedence.

# 04 | Definition of done and demo rehearsal

## Automated checks to add

Run deterministic tests on the planner and state transitions. Freeze the fixture clock as specified in demo.json. Repeat with changed data so a scripted happy path cannot pass.

1. Default plan brings the lamp and requests the desk and chair. Projected cost is ¥3,500, remaining ¥2,500, due ¥0. The old 120 cm desk fails the 90 cm opening. Carrying the chair loses to the ¥1,000 replacement.
2. At 90 cm, a 110 cm free desk fails and the 85 cm Tuesday desk is too late. At 110 cm, the free desk passes. With missing width, display “Confirm size”. A changed pickup deadline should alter eligibility.
3. A ¥3,000 budget produces a ¥500 projected gap on the default estimates. A ¥2,200 table plus ¥100 pickup fee and the ¥1,000 chair project to ¥3,300. A provided chair reduces the default estimate to ¥2,500 and drops both chair tasks.
4. A guest submission alone leaves room progress and committed cost unchanged. A ¥2,500 reservation replaces the same estimate once. A second identical request cannot double the amount. Two different offers competing for one slot cannot both win.
5. Confirm that cancellation restores a missing layer, estimate and open request. Collection reduces due while keeping total spend unchanged. Attempting collection without a reservation fails.
6. Invalid share token, expired token, cross-move offer ID, guest reserve, negative prices, missing category, malicious extra fields and stale writes are handled without leaking private data or mutating another move.
7. With no vision credentials, manual inventory and the example flow still work. A changed item in photo review must affect downstream decisions. Never include a photo in a public response.

## Two-context acceptance run

Use isolated browser contexts with separate cookie jars or two devices. Do not simulate a guest by calling the owner's privileged API. Use a reachable host for a phone. If browser automation is unavailable, provide precise manual steps and state what remains untested.

1. Owner opens a clean session. Scan or choose the labeled example, confirm items, create the Beppu plan, mark the lamp packed, then share the desk and chair requests. The room should show one of three secured.
2. Guest opens the QR destination without an account. Switch to Japanese, then submit an 80 cm folding table available Sunday afternoon for ¥2,500. The owner sees a new offer within five seconds under normal network conditions. It is not present beforehand.
3. Owner compares the live table with the two ineligible examples. Reserve it. Confirm two of three secured, solid table and dashed chair, ¥2,500 due, ¥3,500 projected. Refresh. The reservation must survive.
4. Reserve the sample chair for Sunday at 16:00. Confirm three of three secured, three of five tasks completed, two pending pickups and ¥3,500 due. Collect the desk. Confirm four of five complete, ¥1,000 due and ¥3,500 total.
5. Reset as the owner. The old link cannot submit. Repeat with a ¥2,200 offer and zero pickup fee. Expect ¥3,200 projected and ¥2,800 remaining after accepting. Inspect the guest payload and verify that no private fields are present.
6. Check all seven screens at 390 px and check the guest form at 360 px. Test desktop projection, browser back, form keyboard, sticky buttons, safe area, errors, empty states and Japanese wrapping. Save screenshots for comparison if browser tooling permits. Check buttons and links manually. A visual match alone is insufficient.

## 90-second demo

- 0–15 s. Show Mina’s Seoul setup. “She wants to study on her first night in Beppu. Her desk is 30 cm too wide.” Confirm the three items.
- 15–35 s. Show budget and two missing items. Mark the lamp packed. Show a large QR code and ask a volunteer to open it.
- 35–60 s. The volunteer submits a prefilled offer. Point out why free and cheaper desks fail. Accept the live table, then pause on the room with a dashed chair.
- 60–80 s. Accept the sample chair. Reveal ¥2,500 left in the budget and two scheduled pickups. Be clear about sample listings and reservations.
- 80–90 s. “Next time Mina moves, she can reuse this same setup.” Show the saved inventory.

For a failed scan, use labeled example data. If the volunteer declines, a teammate submits. If the venue loses network access, use a clearly identified recording of a previous successful run. Never substitute a timed animation for a real contribution.
