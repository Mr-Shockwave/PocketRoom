# PocketRoom | Future perspectives after MVP 1

**Roadmap only.** This document creates no implementation obligations for MVP 1. Target audience: internationally mobile young adults who frequently relocate and have limited financial or logistical resources. First prove that they can keep a reusable inventory, distinguish an owned item from a supplied substitute and identify a genuine gap in the next room. Measure this before expanding the product.

The release order is **4 → 3 → 5 → 6**. The original feature IDs stay fixed. Pilot thresholds below are suggested decision points, not achieved results.

## First · Feature 4 — Community Room Exchange

**Hypothesis.** A resident can help more easily when a newcomer asks for one specific item with a size constraint, deadline and general pickup area. Test this before adding a cost engine. The starting example is an unresolved study surface of at most 90 × 65 cm.

- From a missing slot, create a request preview. Publish only selected constraints, broad area, chosen alias, time window and optional price ceiling. Never publish the source photo, home address, personal inventory or exact arrival details by default.
- Share an expiring link or QR. Offer English and Japanese. A local resident or departing student enters measurements, condition, price and pickup window. Explain incompatible offers. Require explicit owner acceptance.
- Add account or owner verification, revocation, reporting, abuse limits and a persistent shared backend. Use an atomic reservation and idempotent submissions. Keep offered, reserved, cancelled and physically collected distinct. Cancellation restores the gap. A confirmed collection can create an owned item only with permission.
- First pilot with two devices, three seeded examples labeled as such and one real submitted offer. Watch whether a resident understands what is requested without coaching. Track time to compatible offer, acceptance, failed pickups and fulfilled requests. If supply is thin, test a campus group before building a public directory. Do not infer availability from a successful simulated handoff.

## Second · Feature 3 — AI Relocation and Financial Optimizer

**Hypothesis.** People can make a better decision when seeing comparable total costs and transport constraints. Use real offers from Feature 4 when available, plus clearly differentiated user estimates.

- Compare incremental baggage or shipping, pickup, delivery, replacement and confirmed resale proceeds. Record currency, origin and timestamp. Convert using an identified dated rate. Do not count speculative resale as cash or imply savings without a defined baseline.
- Honor fit, deadline and must-keep choices first. Sum integer monetary amounts and expose assumptions. Show uncertainty or missing quotes. Allow overrides. Compare a whole setup using real combinations when fees are shared.
- Test with a small set of completed moves. Compare projected and actual costs, count estimates that change the decision, and check for double-counting on reservation and cancellation. A currency display does not require a wallet. Payment processing, bank integration and automated transactions remain outside this roadmap.

## Third · Feature 5 — AI Room Manager

**Hypothesis.** Once confirmed inventory, offers and cost evidence exist, users can ask specific questions that generic advice cannot resolve.

- Start with questions such as “Which of my desks works in this room?” and “What can I reuse without buying anything?” Retrieve only the owner's records. Attach item IDs and factual evidence to answers. Call the same verified fit and cost functions used in the product.
- Add opt-in alerts for newly compatible offers or lower prices, with adjustable frequency. Ask before changing data or contacting anyone. Treat listing text as untrusted.
- Test response grounding, abstention when facts are missing, correction rate and alert usefulness. Avoid deploying a broad chatbot if users can answer the question faster with the plan itself.

## Fourth · Feature 6 — Intelligent Packing Helper

**Hypothesis.** A settled plan can become a reliable checklist without asking users to re-enter everything.

- Derive tasks from confirmed choices and handoffs. Separate take, transfer, collect and already provided. Add boxes, private QR labels and arrival checks only after the basic list works.
- Model planned, packed, in transit, collected and unpacked as distinct states. Changing plans must reconcile tasks without erasing completed history. Exclude supplied furniture from packing.
- Test a rescheduled handoff, late cancellation, duplicate chair, offline edits and a lost box label. Measure missing essentials discovered on arrival, time spent checking boxes and duplicated work.

## Continuing product test

The strongest outcome is whether a person can resume their chosen routine by the intended day with an acceptable cost and effort. MVP 1 measures planning clarity. Feature 4 is the first opportunity to measure real fulfillment. Do not claim those outcomes in advance.
