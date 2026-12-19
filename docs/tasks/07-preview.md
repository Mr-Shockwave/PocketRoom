# 07 | Make the change visible and reversible

**Problem.** A beautiful destination rendering can falsely suggest that missing furniture is available. The preview must communicate a decision even with no art or network. See RESEARCH R3–R5.

**Implement.** Use one original 2D cutaway study nook with a fixed coordinate system. Define anchors for surface, seat and light. Compose separate layers with CSS or locally authored illustrations and position them proportionally. Keep a fixed room shell, floor, window and three individually stateful sprites. Do not regenerate artwork as inputs change. Prioritize an easily readable silhouette and recognizable item colors over simulated realism. If the desk is missing, use a dashed outline and anchor the lamp to a labeled callout so it does not float unsupported.

- **From home.** Solid, natural color with an item label. Use the same orange lamp in both cities.
- **Provided.** Solid, subtly different tint and an explicit “Already here” label.
- **Missing.** Dashed outline and a short reason, e.g. “30 cm too wide”. Tap for source dimensions and opening.
- **Needs measurement.** Neutral outline with an accessible question icon. Tap to enter the missing dimension.
- **Conflict.** Amber marker with a choice to resolve. A serious fit conflict cannot disappear behind a pin.

Use a Current / Destination switch on mobile, side-by-side on a wide screen. Each slot opens a bottom sheet listing its source, measurements, alternative confirmed items and a provided toggle. Keep a linked list below the room with the same actions accessible via keyboard. Include “Illustrative layout · desk dimensions checked separately”. Count functional needs, never pieces rendered. Add a simple scaled desk-width comparison in the details using two labeled horizontal bars with a common scale. Prefer this detail over a full room editor.

Editing should update the active layer, width comparison, explanation and counts in one render. Provide Undo for the last edit, Save as a new plan, open saved plans, and Copy again. A 200–300 ms transition is optional and respects reduced motion. A second destination must be a genuine new snapshot. No simulated reservation animations.

**Exit test.** At 90 cm the desk is a gap. Marking a provided desk closes it with “Already here”. Undo reopens it. At 125 cm the source desk appears with its own label. The lamp stays constant. Repeat at 360 px wide and with animation disabled. All meaningful changes must be visible without relying on color.
