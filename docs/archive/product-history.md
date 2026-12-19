# PocketRoom decision history

This is a record of the team's requests for future contributors. The current build scope is in [CODEX-HANDOFF.md](../../CODEX-HANDOFF.md).

## Original vision

An AI digital apartment for people who relocate often. The initial goals were lower costs, less time managing belongings, fewer duplicate purchases and less waste. The project began with five ideas.

| Original proposal | What it meant | Design reference supplied by the team |
| --- | --- | --- |
| Digital room | Register a photographed item, store a room and location, optionally record purchase details | [Home inventory](https://billlayne.github.io/HOME-INVENTORY/) |
| Buy and sell preparation | Decide what to keep, donate or replace. Consider buying before departure or after arrival and help prepare listings | [Roomly](https://titaninnovationawards.com/winner-info.php?id=799) |
| Room manager | Recommend additions or removals based on existing possessions. Watch prices and alert the user | [Room rearrangement](https://dribbble.com/shots/20656517-AI-AR-room-rearrangement-app) |
| Packing helper | Reuse the inventory for a destination checklist with packed, stored, sold or donated states | [Yembo](https://yembo.ai/moving/ai-surveys) |
| Currency | Display conversions and eventually consider multi-currency balances, payment providers and withdrawals | [Wallet design](https://dribbble.com/shots/24734429-Cashlio-Wallet-App) |

The team considered innovation, relevance to Topic 3, demo appeal and technical difficulty. They wanted real interactions between locals and foreigners and were willing to explore playful ideas. The later test for keeping one was whether it helps the mover, would be appreciated and can actually be built.

## What changed

- The [early concept](early-concept.md) gave the room a voice and let furniture audition for a new home. The useful part was the question it prompted. Could a person bring their routine to a place they had never seen?
- The [wider prototype](early-brief/01-Product.md) connected planning, offers, estimates and packing. Earlier screen references and work plans reflect this stage. Local exchange remains the highest-priority follow-up after MVP 1.
- The team cut the implementation to the first two features of the **revised** proposal. In that numbering, Feature 2 is now Copy & Paste Your Home. It compares functional needs in a new room. It does not post items for sale. The signed-off audience is internationally mobile young adults who frequently relocate and have limited financial or logistical resources.
- The time budget is one 18-hour hackathon. Use the prior Next.js web approach, start from a clean app, accept entered destination dimensions and a furnished-item list, and focus on an editable inventory and a trustworthy preview. The user switched the initially selected vision provider to OpenAI. They will add their key outside chat.
- The project should travel with its domain rationale, technical prompts, research, tests and all seven UI references. A ZIP or Git bundle lets a local Codex session start from the existing implementation. The team identified [Mr-Shockwave/PocketRoom](https://github.com/Mr-Shockwave/PocketRoom) as the intended repository.

Feature IDs from the first table should never be used to infer current priorities. The [active roadmap](../PocketRoom-Future-Perspectives.md) uses the revised numbering.
