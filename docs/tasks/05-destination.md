# 05 | Describe an unfamiliar room with incomplete information

**Problem.** International movers often know what a landlord provides before they have a floor plan. A wall's length alone is insufficient to claim everything fits. Use entered measurements and a provided-furniture list. No destination photo, mapping API or special device. See RESEARCH R3, R4 and R5.

**Inputs.** Start from “Copy my room”. Let the user choose source room, destination city, editable setup and the items to recreate. Offer “Study corner” as a preset, with separate toggles for work surface, seat and light. Confirm preferred items from the inventory, with the orange lamp pinned in the example. Allow a missing need without an owned item. An unrelated object must not generate a missing requirement. Reject a plan with no selected needs.

Ask for usable width and depth specifically for the desk, in centimeters. Explain how to measure the clear rectangle where the desk would stand, excluding fixed furniture. If entering general room dimensions as well, label them optional context and never substitute them for the usable opening. A provided desk already in place covers the surface by user confirmation. Do not fit it again into the empty space. No free-space measurement is required just to use a provided item. A user may leave dimensions unknown.

For the list, use explicit checkboxes for “Usable desk or table”, “Usable chair” and “Task light”. Add “Already furnished” as a summary, not a single all-or-nothing switch. Examples should be editable. Large touch targets, numeric keyboard, units on each measurement. Blank means unknown. Reject zero, negatives, NaN and implausible values with actionable errors. Normalize to integer millimeters internally or round consistently to a tenth of a centimeter. No imaginary default dimensions on live scans.

**Choices.** Let a user prefer a particular object or accept an existing substitute. Surface a pin conflict if both are selected. A pinned desk too wide for its slot must remain unresolved, with options to change measurements, unpin or choose another desk. Changing the city alone must never invent conditions for that city. Persist each variant separately. Toggling a provided item never changes original ownership.

**Exit test.** Keep one source inventory. Try an unfurnished studio, a room with only a chair and a fully equipped dorm. Show materially different gaps. In the fully equipped case explicitly resolve a pinned-lamp conflict. Deleting a supplied chair restores the source chair only when one is selected and eligible.
