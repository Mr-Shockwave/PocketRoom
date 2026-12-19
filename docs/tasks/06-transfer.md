# 06 | Translate belongings into an editable copy of the setup

**Problem.** The most important difference between a list and Copy My Room is functional substitution. A borrowed desk already at the destination can satisfy the same need as a large desk left behind. Separate the need, the user's original item and what the new room supplies.

**Implement** a pure evaluateSetup(snapshot) function. Output one stable Result per selected need, in setup order. Return machine-readable reasons plus structured measurements. Compute display copy from the reason codes. Use no network, AI, local prices, transport assumptions, retailer catalogs or random generation.

## Decision order

1. Reject malformed references. A pinned need must name a real compatible item. Handle provision plus pin as conflict / PIN_VS_PROVIDED. Let the user remove the pin or mark that particular provided item unused. Do not duplicate the slot.
2. An unpinned provided need is provided / ALREADY_THERE even if the owned item is too big. The original stays in inventory. A provided item does not silently become property.
3. With no selected source item and no provision, return missing / NO_SOURCE. Let users assign another confirmed item.
4. Seat and light have no footprint test in this MVP. A selected item becomes own / SELECTED. Make the limitation visible in details. Do not claim chair clearance, electrical compatibility or shipment feasibility.
5. For a desk compare corresponding axes in its normal orientation. If any known axis exceeds the available dimension, return missing / TOO_LARGE or conflict / PIN_TOO_LARGE when pinned. Supply overWidthCm and overDepthCm for the failed axes. A known obstruction outranks unknown values on another axis. A too-large item remains visible in the source view.
6. If no known obstruction but a required dimension is missing, return verify / MEASURE with the missing fields. Never treat null as zero. Otherwise use own / WITHIN_INPUTS. Equality passes with a “No spare clearance” note. Do not auto-rotate, infer a doorway route, guarantee ergonomics or assert an entire room fits. The preview is schematic.
7. Multiple available candidates require explicit user selection. Never replace a personally important item without confirmation. Let an owner choose a different source item and instantly rerun the same function.

Count only own and provided toward “needs covered”. Split totals into selected from home, already provided, missing, needs measurement and conflicts. Avoid counting anything twice. Identify an unnecessary duplicate as a possible choice, never as a quantified financial saving. Derive every result from the current draft, including after back, undo and reload. Before saving a partial plan clearly show what remains unknown. Snapshot its inputs rather than replacing the source inventory.

**Exit test.** Execute every case in ../fixtures/cases.json and compare each status, reason where specified, count and excess dimension. Add a test for one removed need, a second physical chair and a pinned item with no matching source. A deterministic result should be reproducible after a reload. Record which gate actually failed, rather than showing a generic AI recommendation.
