# 02 · Help people enter the right measurement

[Plan](README.md) · AI Digital Room, shared with Copy & Paste · Owner A

**Question.** What is the least a mover must know to make a useful decision? A user who knows a desk is 120 cm wide can already rule out a 90 cm gap even when depth is unknown. Asking them to measure every chair and lamp first adds work without changing that decision.

## Tonight’s guided entry

Keep the current [dimension controls](../../components/Common.tsx), centimeter units, decimal keyboard, validation and blank values. Add concise help adjacent to the relevant fields. Keep the rest of the form unchanged.

| Place | Suggested wording | Reason |
| --- | --- | --- |
| Desk in scan review or My room | “Width is left to right. Depth is front to back. Measure the widest points, including any overhang.” | A tabletop and its legs can have different outer edges. |
| After recognition | “We identified the item. Add measurements if you know them, or leave them blank.” | Gives users permission to finish with incomplete information. |
| Available desk space | “Measure the clear opening after fixed furniture. Use the narrowest usable width and depth.” | A listing’s wall length may overstate usable space. B owns this wording in the destination form. |
| Preview edit | “Changes here affect this copy only.” | Point back to My room for an enduring correction. The current preview already does this. |

Use the shortest helpful sentence per screen. Avoid repeating a paragraph in each row. Show instructions next to inputs and associate them with those fields for screen readers.

## Sources and handling

[magicplan’s object editor](https://help.magicplan.app/edit-furniture-objects) supports manual dimensions and optional measuring hardware. For this web app, start with a tape measure or an exact product specification. A [manufacturer’s product page](https://www.ikea.com/us/en/p/micke-desk-white-80213074/) illustrates why users should check the precise model, variant, assembled size and units. A similarly named desk or its shipping carton is poor evidence.

**Later, if assisted capture is tested**, keep a separate proposed value per axis until the user checks it. Preserve a source such as measured, confirmed specification or legacy entry. Do not label old values as tape-measured. Keep the confirmed numeric fields unchanged for the planner. Preserve evidence labels in new snapshots, handle old records without metadata and allow explicit clearing. Never store raw reference images in a plan.

## Acceptance and difficulty

**Low, 30–40 minutes tonight** for desk guidance and the incomplete-entry path. **Medium, 1–2 days later** for per-axis provenance and compatibility checks. No additional API is required.

- Blank remains unknown, never zero. Keep the existing 0.1–2,000 cm form range and 0.1 cm increments. Invalid entries cannot silently change a saved item.
- With only 120 and 90 entered for the two widths, the preview reports a 30 cm overrun. With widths 120 and 125, request missing depths before claiming fit.
- Entering a desk depth in a copy leaves the original blank. An explicit edit in My room affects future copies only. An unknown chair size does not block coverage.

[Assisted sizing](07-assisted-sizing.md) describes the experiments that would justify adding another source of values.
