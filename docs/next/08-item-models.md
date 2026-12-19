# 08 · Make the room reflect the selected item

[Plan](README.md) · AI Digital Room supplies identity, Copy & Paste renders it · Owner B

**Question.** When someone says “model my chair,” they may want to recognize their particular chair, check its size, or see it from another angle. Test the first two separately. A realistic-looking reconstruction can still be the wrong size.

## Compare the available routes

| Route | Existing solution to study | What the user gets | Difficulty and decision |
| --- | --- | --- | --- |
| Labeled illustration | [IKEA Kreativ](https://www.ikea.com/us/en/customer-service/knowledge/articles/43460e1e-dd01-4fe8-86ac-74efecd7743f.html) lets people swap catalog pieces in a room | An immediate visual response to changing the chosen item | Low, 2–4 hours for identity labels using existing art. No external API. |
| Dimension-driven template | [Three.js BoxGeometry](https://threejs.org/docs/pages/BoxGeometry.html) supports specified width, height and depth | A recognizable simplified desk assembled from a top and legs | Medium, 1–2 days for an SVG template, roughly 3–5 days for an interactive 3D prototype. Start with SVG. |
| Multi-view reconstruction | [Apple Object Capture](https://developer.apple.com/documentation/realitykit/capturing-photographs-for-realitykit-object-capture) uses overlapping views from several angles | A mesh attempting to preserve the observed object | High, 1–3 weeks for capture, processing and evaluation on suitable devices. Furniture against a wall is difficult to photograph from all sides. |
| Generated 3D appearance | [Meshy’s multi-image API](https://docs.meshy.ai/en/api/v2/multi-image-to-3d) accepts one to four images and returns an asynchronous job | A generated model with potentially invented hidden surfaces | High, 3–5 days for a sandbox evaluation and longer for production handling. Additional provider, credentials, usage fees and privacy review. Defer. |

Effort ranges are separate planning estimates for prototypes. No listed vendor output has been tested in PocketRoom.

## First build after the scaled diagram

1. Use the exact selected item ID to display its name and reported location in the current [scene and detail sheet](../../components/Plan.tsx). A second chair must be distinguishable without a second scan. Keep unknown categories in the inventory.
2. Let the user pick a simple style or color if interviews show that labels alone are insufficient. Keep the existing furniture art as the default. Make the sample lamp visibly consistent across scenes. An unmeasured item retains a labeled illustration.
3. Use the [overhead footprint](05-scaled-preview.md) for dimensions. If a 3D view is justified, add optional user-confirmed height. When height is missing, prefer the overhead view or label the height as illustrative. Never silently promote a decorative dimension into a measured one.
4. A supplied desk uses a neutral supplied illustration. A missing desk shows an unresolved slot. Both are independent of the original item. A choice change must refresh the label and state together.
5. If style data is introduced, version the template and copy its parameters into saved plans. Supply defaults for old versions. The renderer reads the planner result and has no authority to determine coverage.

## Conditions for testing a real mesh

Use consenting participants and isolated objects. Require separate approval for any new provider, image upload and spending. Define retention and deletion before capture. Keep original photos transient. Start with temporary previews. Long-term storage of a potentially identifiable mesh would need a new product decision and immutable version references.

For a later trial, cap one pending job per item, show cancellation and failure states, ignore stale results and prevent unintended paid retries. [Google’s model-viewer](https://modelviewer.dev/) can display a returned model. It cannot determine physical measurements. Preserve the 2D route on slow devices and when a model is unavailable.

**Decision test** · Show two similarly named chairs, change the selected chair, resolve a supplied alternative and reopen an older plan. Compare label-only, template and mesh versions on the same Android device. Record selection errors, time, load failures and mistaken beliefs about fit. Continue past templates only if added realism improves a user decision without making an uncertain fit look confirmed.
