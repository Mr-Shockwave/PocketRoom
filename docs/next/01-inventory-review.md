# 01 · Keep each item recognizable through review and reuse

[Plan](README.md) · AI Digital Room · Owner A · First overnight change

**Problem.** A user enters a desk width of 120 cm, leaves depth blank and saves it. [My room](../../components/App.tsx) currently displays measurements only when both are known. The value survives in storage, yet the row makes it look lost. With two similar items, hiding the known detail also makes the next scan harder to match.

## What to change

1. In the inventory row, keep the existing name, thumbnail and location. When just one dimension is known, show it with its axis. Examples are “Width 120 cm · Depth unknown” and “Width unknown · Depth 60 cm”. With both known, keep the compact 120 × 60 cm display in width-first order. With neither, use the current category or location and a short desk-specific prompt if space allows.
2. Preserve the current tap-to-edit behavior. After saving and reloading, the user should see the same measurements. Keep other items usable without dimensions. A missing lamp measurement should never prevent a copy.
3. In the following iteration, repeat the same brief description on [review rows](../../components/Scan.tsx) and in the item picker. If two chairs share a name, show location and, if still ambiguous, the existing short ID suffix. Never use appearance or array position as identity.
4. Keep the existing explicit choice between updating a matched item and adding separately. Preserve the chosen match after editing width, depth or location. A changed name or category that invalidates it should require a new selection. A rescan that supplies no size must preserve previously entered dimensions. To clear an old dimension deliberately, edit the confirmed item directly.

## Why this approach

[Sortly's moving inventory](https://www.sortly.com/solutions/home-inventory-software/moving/) shows how item records and location help identify belongings. The [GOV.UK check-answers pattern](https://design-system.service.gov.uk/patterns/check-answers/) connects a visible value with a way to correct it. Use those interactions with PocketRoom’s transient photo policy. Persistent photo thumbnails would require a separate privacy decision.

The current [normalizer](../../lib/scan.ts) discards unsolicited fields. Keep that boundary. [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs) can constrain the response shape while still allowing factual mistakes. A user can exclude a bad suggestion or add a missed item without another paid request.

## Effort and acceptance

**Low, 30–40 minutes tonight** for the inventory display and a targeted check. **Medium, 2–4 hours later** to unify review, picker and match labels, including long names and colliding locations. No new API, data field, image retention or storage migration.

- Enter width only, save, reload and search by location. The row shows the original width. Repeat with depth only.
- Edit one of two similar chairs after selecting an update. Reload and verify exactly two chairs remain, the other is unchanged and the original depth survives. Use the [existing browser regression](../../e2e/workflow.spec.ts).
- On a 360 px viewport, long labels wrap without pushing the edit control offscreen. No private image, bounding box or excluded suggestion persists.

**Cut first** · Any redesign of the candidate list. Hand the unchanged item record to [measurement guidance](02-measurements.md).
