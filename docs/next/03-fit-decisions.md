# 03 · Explain what changes the fit decision

[Plan](README.md) · Copy & Paste Your Home · Owner B · First task after waking

**Decision.** The student needs to know whether a desk can come and which fact would change the answer. The [planner](../../lib/domain.ts) already calculates per-axis overruns, unknowns, exact fit, pins and supplied items. The [desk sheet](../../components/Plan.tsx) currently draws a width comparison even when depth is the only problem.

## Smallest useful change

Put one contextual sentence in the existing destination result or desk sheet. Preserve the current result text, buttons and undo behavior. Use the result’s reason and measurements from the same draft. Never silently change a pin, turn on a substitute or modify the source inventory. If the form contains an invalid intermediate edit, wait for valid values or Apply before showing a new conclusion.

| Case in cm | Expected behavior and useful next step |
| --- | --- |
| Desk 120 × 60, opening 90 × 65 | Missing, 30 too wide. “This desk needs 120 cm of clear width. Check for a built-in desk or choose a smaller one.” |
| Opening 125 × 50 | Missing, 10 too deep. Show the depth issue before any width comparison. |
| Opening 90 × 50 | Show both overruns together. Fixing width alone leaves a 10 cm problem. |
| Width 90, depth unknown | Known width already rules it out. Asking for depth first wastes time. |
| Width 125, depth unknown | Check size. “Can the host confirm at least 60 cm of usable depth?” Ask for the desk depth first if it too is unknown. |
| Opening 120 × 65 | Count as covered under current rules. Identify zero spare width and recommend rechecking. |
| Opening 125 × 65 | From home. Both axes have 5 cm spare in total. This gives no guarantee about access or installation. |
| Supplied desk and no pin | Already here. No source desk measurement required. Do not add an object to the source. |
| Supplied and pinned, or pinned and too large | Conflict. Explain the two incompatible choices. Let the user decide which fact to change. |

**Implementation boundary.** Tonight, select guidance for the committed result only. Prefer existing overrun fields and the short reason codes. For unknown values, use the missing dimension names already listed by the evaluator. If time is short, support only the oversized and unknown branches. Keep any message about “fits” specific to the rectangular footprint in the entered orientation. No rotation, circulation, door, cable or delivery checks.

## Precedent, effort and proof

[movinghouse.app](https://movinghouse.app/au) uses real measurements and a scaled layout. PocketRoom can answer a narrower question with the two opening dimensions available before arrival. [magicplan](https://help.magicplan.app/change-dimensions-of-your-floor-plan) keeps measurements directly editable. Adapt that connection between a problem and the field that resolves it.

**Medium, 30–40 minutes** for guidance using the existing results. Allow another 2–4 hours for a unified per-axis explanation shared with [the diagram](05-scaled-preview.md). No new service. Keep one authority for fit, including the existing tenth-centimeter rounding.

**Acceptance** · The [14 fixtures](../../fixtures/cases.json) retain their current outcomes. Exercise depth-only failure, blank depth, provided plus pinned and undo in the UI. Toggle the desk to provided and verify 2/3 becomes 3/3. Undo restores the gap. Do not imply that a supplied chair or lamp has passed a physical fit test.
