> **Archived design exploration.** This predates the two-feature scope and OpenAI integration. [Current decisions](../../../CODEX-HANDOFF.md) take precedence.

# 01 | Product and scope

## One feature to sell

**Copy My Room.** “Tell us what you need to do on your first night. Bring what matters and reserve the rest from people who live there.”

The unit of success is a usable study setup by a deadline. The home profile survives the move. People in the destination can help with a single missing item, in their own language, without browsing the owner's belongings. A future move can reuse the confirmed inventory and change the constraints. This is the connection to Topic 3, The Next Billion Global Citizens.

A free desk that is too wide or arrives two days late is a poor result. Make those failures obvious. Make it equally obvious when an 80 cm table becomes available on time and the owner chooses to reserve it. Even if no one responds, the user leaves with a packing list, price estimates and a shareable request.

## The story

Mina is moving from Seoul to a private apartment in Beppu. She needs to study on Sunday night. Her 120 cm desk will not fit the 90 cm opening. She wants to keep her orange lamp. Shipping the chair costs ¥4,000. She has ¥6,000 and needs a desk and chair. Assume free pickup and no provided furnishings. The date is a fixed demo date in Japan time. Simulate the demo clock so replaying it after the deadline does not make every example expire. Share-token expiry uses the real clock.

The resident opens a limited link, sees a desk request, switches languages and submits an 80 cm table for Sunday afternoon. Mina sees the offer, checks alternatives and reserves it. The table becomes solid in her room. The chair remains a dotted outline until Mina reserves a clearly marked example chair. Both pickups remain outstanding. A second run should accept a different offer price and produce a different budget.

## Support features

- **Inventory** captures the setup once. Confirm or correct a photo or manually add items. Preserve this inventory separately from move-specific states.
- **Planner** explains what can travel, what fits, what the destination provides and how much remains. Keep explanations attached to the item.
- **Community exchange** fills missing slots. It is part of Copy My Room, with one focused public page and one owner inbox.
- **Checklist** derives next actions and due amounts from the owner's actual decisions. Avoid another set of manually synchronized checkboxes.
- **Room manager** consists of contextual reasons and suggested corrections in the existing screens. Defer standalone chat.

## Time and scope

Treat this as an 18-hour hackathon with a midnight feature freeze. Deliver the two-device exchange first. Aim for full functionality on three categories, one furnished-area layout, one currency and English/Japanese guest UI. Existing, provided and replacement items should remain distinguishable. After a successful run, allow “Plan another move” from the same inventory. Leave old reservations associated with their original move.

If time slips, remove extra destinations, custom animation, camera labels and optional notes in that order. Preserve direct manual input, the bilingual public link, real shared state, validation, room updates, a visible budget and reset. Keep the scan adapter optional at runtime. No 3D engine, social feed, general marketplace, wallet, live scraping, price alerts, owner biographies, seller automation or talking furniture. Do not add an introductory marketing page.
