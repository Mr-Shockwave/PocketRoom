# PocketRoom MVP 1 | Existing solutions and engineering references

**Research question.** Which existing patterns help a young adult reconstruct a familiar setup in an unfamiliar room with little money, limited transport and incomplete information? This is a review of public product descriptions and first-party technical documentation. No product was benchmarked or integrated. Limitations below are project-specific judgments about the documented workflows. They are not claims that a competitor lacks every unmentioned capability.

## Main conclusion

Room-photo inventory and furniture fit planning already exist. A claim that PocketRoom invented either would be weak. The narrower, testable proposition is “Keep one confirmed setup across moves, tell us what is already there, and see exactly which needs remain.” Success in this release means someone can make a reliable first decision with only a phone and two measurements. A supplied desk can replace the function of a desk too large to take. It does not become a purchase or a new possession. The product still has to prove that this saves users time or money.

## Existing products

### R1 · PlaceMap — Feature 1, tasks 02–04

[Product site](https://placemap.ai/). The vendor describes converting photos or video into a searchable inventory and locating objects in their context. Borrow the relationship between a visible item, a searchable name and a location. In PocketRoom a tap on a suggested label should select the same row in review. The limitation for this project is that a link to the original photo answers where something was, while the new question is whether a need is covered after the move. We also discard original photos, so location must survive as editable text. Do not promise exact location tracking.

### R2 · Sortly — Feature 1, tasks 01 and 04

[Moving inventory](https://www.sortly.com/solutions/home-inventory-software/moving/). The product describes a visual inventory, custom details and box identifiers. Adapt its explicit identity and location model. Two visually identical chairs can be separate records. Box labeling would introduce another workflow before the user has even decided what belongs in the new room. Keep stable IDs and defer packaging.

### R3 · movinghouse.app — Feature 2, tasks 05–07

[Moving planner](https://movinghouse.app/au). It describes entering an existing furniture list, drawing or uploading a plan, arranging furniture and checking circulation. This is the closest overlap with the copy metaphor. Borrow the direct response to dimension changes and compare a smaller input burden. Someone abroad may have only an opening width and a landlord's short furnishings list. Our desk check deliberately gives a narrower answer. It cannot validate walking paths, door openings or an entire floor plan. Do not claim superior geometric precision.

### R4 · IKEA Kreativ — Feature 2, tasks 07–08

[Official overview](https://www.ikea.com/us/en/customer-service/knowledge/articles/43460e1e-dd01-4fe8-86ac-74efecd7743f.html). The documented experience includes a photograph of a room, removing objects and trying catalog pieces in context. Borrow reversible changes and instant visual feedback. A catalog placement does not itself establish ownership, access to furniture or the need to buy it. Use an explicit “already provided” state and show unmet needs without introducing shopping.

### R5 · Roomantic and Apple RoomPlan — Feature 2, tasks 05–07

[Roomantic for renters](https://www.roomantic.ai/for/renters) describes a browser-drawn or scanned plan and placement of product footprints from supported retailer links. [Apple RoomPlan overview](https://developer.apple.com/jp/augmented-reality/roomplan/) describes its camera and LiDAR capture path on compatible Apple devices. Borrow measured footprints and provenance. Requiring a scan of an unseen room or a supported listing would exclude many target users. Use manually confirmed measurements and optional unknowns. Revisit native capture only if actual users can access the destination.

## Implementation alternatives and constraints

### R6 · OpenAI image understanding — tasks 02–03

[Vision input](https://developers.openai.com/api/docs/guides/images-vision) and [structured output](https://developers.openai.com/api/docs/guides/structured-outputs). Use the Responses API to send one resized image and obtain a constrained list. The row-first 0–1000 box coordinates are PocketRoom’s prompt convention. Positions are approximate, not real-world measurements. Never infer centimeters. Keep user review and manual recovery. A mock transport test checks format only.

### R7 · Google ML Kit — alternative to task 03

[Object detection and tracking](https://developers.google.com/ml-kit/vision/object-detection). The default classifier offers broad categories, with a custom classifier available for specialization. An on-device approach is worth revisiting for connectivity and privacy, but this native integration and category tuning would consume time on a fresh web build. Keep the independent manual path. No custom training in MVP 1.

### R8 · Browser capture and resizing — task 02

[MDN capture](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/capture) and [canvas toBlob](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob). Capture is not consistent in all browsers. Provide a file picker. Use a single resized preview for the outgoing bytes and marker alignment. Handle codec errors with a visible fallback.

### R9 · Next.js and API access

[Route handlers](https://nextjs.org/docs/app/getting-started/route-handlers) and [OpenAI quickstart](https://developers.openai.com/api/docs/quickstart). Isolate the key in the server process. Restrict access before deploying a paid proxy, cap requests and handle errors without exposing provider details.

### R10 · IndexedDB — task 04

[MDN IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) and [storage limits and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). Structured local storage supports a single-device demo. Clearing data, browser storage eviction or changing origin can break continuity. Tell users what is stored. Local-only is a speed and privacy decision for this event. It does not fulfill multi-device portability on its own.
