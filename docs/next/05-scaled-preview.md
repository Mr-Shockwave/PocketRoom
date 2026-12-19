# 05 · Draw the desk and the opening at the same scale

[Plan](README.md) · Copy & Paste Your Home · Owner B · First visual improvement after submission

**Decision.** Start with a small overhead diagram inside the existing desk details. It can show exactly why the selected desk fails and what a wider opening changes. Preserve the main study illustration for atmosphere, the current and destination switch, and the existing list for accessibility.

## Visual specification

Draw the opening as a solid outline and the chosen desk as a labeled rectangle. Align both at the same back-left corner for comparison. Hatch any overhanging area and add text along the relevant edge. Use the same scale in both axes for both shapes. The top-down view models two rectangles in the entered orientation. It does not infer position in the room.

| Example | Diagram | Caption |
| --- | --- | --- |
| 120 × 60 inside a 90 × 65 opening | Draw the desk beyond the right edge. The overrun is one quarter of the desk width. | “30 cm too wide · 5 cm spare depth” |
| 120 × 60 inside 125 × 65 | Show the small gaps at the right and front. | “5 cm spare width · 5 cm spare depth” |
| 120 × 60 inside 120 × 65 | Align the width edges exactly. | “No spare width · Check before moving” |
| 120 × 60 inside 125 × 50 | Hatch the front overhang. | “10 cm too deep” |

**How to implement later**

- Use native SVG. The drawing bounds must contain the larger width and the larger depth plus space for labels. Reserve margins for text and let the smaller of the available width and depth scales control both axes. Never independently stretch a desk to fill its card.
- Example on a drawing area with 240 units of usable width and adequate height, the first case uses 2 units per cm. The desk is 240 × 120 units, the opening 180 × 130, and the overrun 60 units. This is a rendering test independent of screen density.
- Read from the same selected desk and opening as [the decision](03-fit-decisions.md). Calculate differences at the planner’s precision. A rounded drawing must never flip the stated outcome.
- For incomplete dimensions use a labeled comparison along any fully known axis and state what is missing. Never fabricate a shape from a typical depth. For a supplied desk or a pin conflict, show the choice first. A supplied desk with no recorded size has no measured footprint.
- Recompute from the active draft after applying edits or undoing. Reopened copies draw from their own snapshots. Keep the existing width bars as fallback until the diagram passes checks.

## Reference and verification

[movinghouse.app](https://movinghouse.app/au) demonstrates the value of scaled footprints. [MDN’s SVG viewBox guide](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/viewBox) describes fitting one coordinate space into the viewport. A browser SVG is sufficient for two rectangles. A scene engine adds little to this decision.

**Medium, 4–8 hours** including diagram layout, text equivalent and tests. Budget for long labels, narrow screens and near-equal measurements. No service, GPU requirement or new storage.

**Pass when** · At 360 px and desktop, no label is clipped, the diagram never scrolls sideways, both axes agree with the text, and a difference of 0.1 cm remains legible in text even if smaller than one pixel. Test a desk too large on both axes, clearing a field, selecting another desk, supplying one and undoing. Record whether a first-time tester can point to the failed edge.
