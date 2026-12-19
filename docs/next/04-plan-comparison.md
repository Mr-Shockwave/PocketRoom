# 04 · Show why two saved plans differ

[Plan](README.md) · Copy & Paste Your Home · Owner B · Highest-value visible comparison

**Problem.** The [Saved screen](../../components/App.tsx) already restores independent copies. A student looking at two fully covered plans still has to open each one to discover whether to bring a desk. This is the most useful comparison to demonstrate to a judge.

## Tonight’s version

Keep the existing route, plan name, covered count, illustration, Open and Delete. Add one short line to each card, derived from the saved plan’s surface result. Reuse the result already computed for that card. Find the surface by need, never by array index. Look up any item label inside that saved plan only.

| Saved plan | Existing facts | Proposed line |
| --- | --- | --- |
| Built-in | 90 × 65 cm, desk and chair provided, lamp from home, 3/3 | **Desk supplied in Beppu** |
| Wide room | 125 × 65 cm, chair provided, lamp and desk from home, 3/3 | **Bring Birch desk** |
| Narrow room | 90 × 65 cm, chair provided, desk too wide, 2/3 | **Desk unresolved · 30 cm too wide** |
| Incomplete | Missing dimensions, no known overrun | **Check desk size** |
| Pinned conflict | A substitute and a must-bring item are both selected | **Choose which desk to use** |

When the source desk is unselected, use “Desk needed” instead of inventing a size. When the user removed the surface requirement, omit the line. A too-large pinned desk needs an overrun message, distinct from a substitute conflict. Keep the existing open-plan action for corrections.

## Follow-up comparison

Let the user pick exactly two saved versions. Show rows for each selected need across the union of the two plans. Present changed rows first. On a phone stack the two named outcomes in each row. Include “Not requested” for absent needs. A chair in a different source room with the same name is a different item. If room or item measurements differ, show both snapshots’ values and avoid claiming that the destination alone caused a change.

Use the existing IDs within each snapshot. Compare the actual fields that affect the result, including pin, item, supplied status and dimensions. The workspace revision also changes for unrelated edits, so it cannot by itself prove an item changed. Opening a version creates an editable draft. Saving creates another named copy.

## Evidence and acceptance

[RoomSketcher’s alternatives](https://help.roomsketcher.com/hc/en-us/articles/360000570249-How-Can-I-Make-Different-Versions-of-a-Floor-Plan) preserve separate versions. The [GOV.UK table pattern](https://design-system.service.gov.uk/components/table/) illustrates aligned comparisons. The small card change delivers the key distinction without introducing another screen.

**Low, 25–35 minutes** for the card line. **Medium, 1–2 days later** for detailed comparison, small-screen design and mixed-source tests. No new API or persistence schema.

**Pass when** · Save both example variants, reload, then change the original width to 135 cm. Both old cards keep their original outcome. Opening Wide room still uses 120 cm. A new copy from My room uses 135 cm. No new belongings appear after accepting a supplied desk.
